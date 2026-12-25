export type Who = "tax" | "advance" | "ppf" | "sgb" | "invest" | "news" | "mfd";
export type Kind = "do" | "know" | "watch" | "own";
export type MoneyDate = {
  id: string; date: string; who: Who[]; kind: Kind; title: string; text: string;
  source?: string; url?: string; approx?: string; link?: [string, string]; added?: string;
};
export type Monthly = Omit<MoneyDate, "date"> & { day: number };
export type Change = { id: string; date: string; who: Who[]; title: string; text: string; means: string; source: string; url: string };
export type MoneyDates = { checked: string; dates: MoneyDate[]; monthly: Monthly[]; changes: Change[] };
export type Own = { id: string; title: string; date: string };

export const GROUPS: { key: Who; label: string }[] = [
  { key: "tax", label: "I file a tax return" },
  { key: "invest", label: "I own shares or funds" },
  { key: "news", label: "I follow rates and the economy" },
  { key: "ppf", label: "I have a PPF" },
  { key: "advance", label: "I pay advance tax" },
  { key: "sgb", label: "I hold gold bonds" },
  { key: "mfd", label: "I distribute mutual funds" },
];
export const DEFAULT_WHO: Who[] = ["tax", "invest", "news"];

const DAY = 86_400_000;
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Today's date in India, wherever the reader is. */
export const todayInIndia = (now = Date.now()) => new Date(now).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const daysTo = (date: string, today: string) => Math.round((utc(date) - utc(today)) / DAY);

/** Moves by whole months. A day the month doesn't have becomes its last day. */
export function addMonths(date: string, n: number) {
  const [y, m, d] = date.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return iso(Date.UTC(y, m - 1 + n, Math.min(d, last)));
}

/** The next time a monthly date comes round, today included. */
export function nextMonthly(m: Monthly, today: string): MoneyDate {
  const { day, ...rest } = m;
  const here = `${today.slice(0, 8)}${String(day).padStart(2, "0")}`;
  const date = here >= today ? here : addMonths(here, 1);
  return { ...rest, id: `${m.id}-${date.slice(0, 7)}`, date };
}

/** AMFI: renew in the six months before expiry. Up to three months late, held commission may be released. After that it is lost. */
export function arnDates(expiry: string): MoneyDate[] {
  const src = { who: ["mfd"] as Who[], source: "AMFI master circular", url: "https://www.amfiindia.com/uploads/AMFI_Master_Cicular_for_MF_Ds_3c7f5ee44f.pdf" };
  return [
    { ...src, id: `arn-open-${expiry}`, date: addMonths(expiry, -6), kind: "know", title: "You can start renewing your ARN", text: "Renewal opens six months before it expires. If you are an individual, your NISM certificate has to be renewed first." },
    { ...src, id: `arn-end-${expiry}`, date: expiry, kind: "do", title: "Your ARN expires", text: "Renew before this day. Commission is held back once it has expired." },
    { ...src, id: `arn-lost-${expiry}`, date: addMonths(expiry, 3), kind: "do", title: "Last day to renew and still get held commission", text: "If you renew after this, the commission held back since your ARN expired is lost." },
  ];
}

/** Everything still to come for this reader, soonest first. */
export function upcoming(data: MoneyDates, who: Who[], today: string, own: Own[] = [], arn = ""): MoneyDate[] {
  const mine = (d: { who: Who[] }) => d.who.some((w) => who.includes(w));
  return [
    ...data.dates.filter(mine),
    ...data.monthly.filter(mine).map((m) => nextMonthly(m, today)),
    ...(arn && who.includes("mfd") ? arnDates(arn) : []),
    ...own.map((o): MoneyDate => ({ ...o, who: [], kind: "own", text: "" })),
  ].filter((d) => d.date >= today).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** Calendar files wrap at 75 bytes. */
function fold(line: string) {
  const out: string[] = [];
  let cur = "", size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > 73) { out.push(cur); cur = " "; size = 1; }
    cur += ch; size += n;
  }
  return [...out, cur].join("\r\n");
}

/** An all-day calendar file. Things to do get a reminder three days before. */
export function toCalendar(items: MoneyDate[], stamp = new Date()) {
  const at = `${stamp.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
  const day = (d: string) => d.replace(/-/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//This or That//Money dates//EN",
    ...items.flatMap((i) => [
      "BEGIN:VEVENT", `UID:${i.id}@thisorthatshow.in`, `DTSTAMP:${at}`,
      `DTSTART;VALUE=DATE:${day(i.date)}`, `DTEND;VALUE=DATE:${day(iso(utc(i.date) + DAY))}`,
      `SUMMARY:${esc(i.approx ? `${i.title} (${i.approx.toLowerCase()})` : i.title)}`,
      `DESCRIPTION:${esc(`${i.text}${i.text ? "\n\n" : ""}Check the date before you act: https://thisorthatshow.in/money-dates.html`)}`,
      ...(i.kind === "do" || i.kind === "own" ? ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(i.title)}`, "TRIGGER:-P3D", "END:VALARM"] : []),
      "END:VEVENT",
    ]), "END:VCALENDAR", ""].map(fold).join("\r\n");
}
