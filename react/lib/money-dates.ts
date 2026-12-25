export type Who = "tax" | "advance" | "ppf" | "sgb" | "invest" | "news" | "mfd";
/** do: needs action. choice: a cut-off that matters only if the reader wants to act. know and watch: information. own: added by the reader. */
export type Kind = "do" | "choice" | "know" | "watch" | "own";
export type MoneyDate = {
  id: string; date: string; who: Who[]; kind: Kind; title: string; text: string;
  /** Said beside the date, for one we worked out from what the reader gave us. */ note?: string;
  applies?: string; source?: string; url?: string; also?: [string, string]; checked?: string; link?: [string, string];
  /** Day it joined the list. */ added?: string;
  /** Set when an official date moves: the old date and the day we changed it. */ moved?: { from: string; on: string };
  series?: string;
};
export type Monthly = Omit<MoneyDate, "date"> & { day: number };
export type Change = { id: string; date: string; who: Who[]; title: string; text: string; means: string; source: string; url: string; checked: string };
export type MoneyDates = { checked: string; dates: MoneyDate[]; monthly: Monthly[]; changes: Change[] };
export type Own = { id: string; title: string; date: string };
/** What the reader chose. Kept in their browser only. */
export type Choices = { who: Who[]; own: Own[]; arn: string; sgb: string[] };

export const GROUPS: { key: Who; label: string; covers: string }[] = [
  { key: "tax", label: "I file a tax return", covers: "Late, corrected and yearly returns, and Form 130" },
  { key: "invest", label: "I own shares or funds", covers: "Yearly tax limits, foreign assets, KYC and nominee rules" },
  { key: "news", label: "I follow rates and the economy", covers: "RBI decisions, inflation and economic growth" },
  { key: "ppf", label: "I have a PPF", covers: "Monthly and yearly deposit dates" },
  { key: "advance", label: "I pay advance tax", covers: "Instalment dates" },
  { key: "sgb", label: "I hold gold bonds", covers: "Last day to ask for early repayment, for each series" },
  { key: "mfd", label: "I distribute mutual funds", covers: "ARN renewal, GST invoices for CAMS, SEBI rules" },
];
export const DEFAULT_WHO: Who[] = ["tax", "invest", "news"];
/** Dates the reader may have to act on, as opposed to news. */
export const isDeadline = (d: MoneyDate) => d.kind === "do" || d.kind === "choice" || d.kind === "own";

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
  const src = { who: ["mfd"] as Who[], note: "Worked out from your ARN date", source: "AMFI master circular, January 2026", url: "https://www.amfiindia.com/uploads/AMFI_Master_Cicular_for_MF_Ds_3c7f5ee44f.pdf", checked: "2026-12-25" };
  return [
    { ...src, id: `arn-open-${expiry}`, date: addMonths(expiry, -6), kind: "know", title: "You can start renewing your ARN", text: "Renewal opens six months before it expires. If you are an individual, your NISM certificate has to be renewed first." },
    { ...src, id: `arn-end-${expiry}`, date: expiry, kind: "do", title: "Your ARN expires", text: "Renew before this day. Commission is held back once it has expired." },
    { ...src, id: `arn-lost-${expiry}`, date: addMonths(expiry, 3), kind: "do", title: "Last day to renew and still get held commission", text: "If you renew after this, the commission held back since your ARN expired is lost." },
  ];
}

/** Every later turn of the reader's monthly dates, for the month view. The list shows only the next one. It stops at `until`, or a year from today. */
export function laterMonthly(data: MoneyDates, who: Who[], today: string, until: string): MoneyDate[] {
  const year = addMonths(today, 12), end = until < year ? until : year;
  return data.monthly.filter((m) => m.who.some((w) => who.includes(w))).flatMap((m) => {
    const out: MoneyDate[] = [];
    for (let d = addMonths(nextMonthly(m, today).date, 1); d <= end; d = addMonths(d, 1)) out.push(nextMonthly(m, d));
    return out;
  });
}

/** The days of a month ("2026-12") in rows of seven from Sunday, with blanks around them. */
export function monthGrid(month: string): (string | null)[][] {
  const [y, m] = month.split("-").map(Number);
  const lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((lead + last) / 7) * 7 }, (_, i) => (i < lead || i >= lead + last ? null : `${month}-${String(i - lead + 1).padStart(2, "0")}`));
  return Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
}
export const addDays = (date: string, n: number) => iso(utc(date) + n * DAY);

/** One word or two for a small calendar square, taken from the reader's own choices. */
const SHORT: Record<Who, string> = { tax: "Tax", advance: "Advance tax", ppf: "PPF", sgb: "Gold bonds", invest: "Investing", news: "Economy", mfd: "Distributors" };
export const shortLabel = (d: MoneyDate, who: Who[]) => (d.kind === "own" ? d.title : SHORT[d.who.find((w) => who.includes(w)) ?? d.who[0]]);
/** Says something about this reader: a date they typed, or one worked out from what they typed. */
export const isPersonal = (d: MoneyDate) => d.kind === "own" || d.id.startsWith("arn-");

const RANK: Record<Kind, number> = { own: 0, do: 1, choice: 2, know: 3, watch: 4 };
const bySoonest = (a: MoneyDate, b: MoneyDate) => a.date.localeCompare(b.date) || RANK[a.kind] - RANK[b.kind] || a.id.localeCompare(b.id);

/** Every date that fits the reader's choices, past ones included, soonest first. On the same day, things to do come first. */
function chosen(data: MoneyDates, { who, own, arn, sgb }: Choices, today: string): MoneyDate[] {
  const mine = (d: { who: Who[]; series?: string }) => d.who.some((w) => who.includes(w)) && (!d.series || !sgb.length || sgb.includes(d.series));
  return [
    ...data.dates.filter(mine),
    ...data.monthly.filter(mine).map((m) => nextMonthly(m, today)),
    ...(arn && who.includes("mfd") ? arnDates(arn) : []),
    ...own.map((o): MoneyDate => ({ ...o, who: [], kind: "own", text: "" })),
  ].sort(bySoonest);
}
export const upcoming = (data: MoneyDates, c: Choices, today: string) => chosen(data, c, today).filter((d) => d.date >= today);

const SOON = 30, JUST_PASSED = 14;
/** Splits the list into what needs action soon, later deadlines, information, passed and done. */
export function sections(data: MoneyDates, c: Choices, today: string, done: string[]) {
  const all = chosen(data, c, today);
  const left = (d: MoneyDate) => daysTo(d.date, today);
  const open = all.filter((d) => !done.includes(d.id));
  const ahead = open.filter((d) => left(d) >= 0);
  return {
    soon: ahead.filter((d) => isDeadline(d) && left(d) <= SOON),
    later: ahead.filter((d) => isDeadline(d) && left(d) > SOON),
    news: ahead.filter((d) => !isDeadline(d)),
    /** The reader's own dates stay until they remove or tick them. Official ones stay two weeks. */
    passed: open.filter((d) => left(d) < 0 && (d.kind === "own" || (d.kind === "do" && left(d) >= -JUST_PASSED))),
    done: all.filter((d) => done.includes(d.id) && (left(d) >= 0 || d.kind === "own" || left(d) >= -JUST_PASSED)),
  };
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

const PAGE = "https://thisorthatshow.in/money-dates.html";
const compact = (d: string) => d.replace(/-/g, "");
const about = (i: MoneyDate) => [i.applies && `This is for you if ${i.applies}`, i.text, i.url && `Source: ${i.url}`, i.kind !== "own" && `Dates can move. Check before you act: ${PAGE}`].filter(Boolean).join("\n\n");

/** Google Calendar's own "new event" page with this one date filled in. Nothing is saved until the reader presses Save there. */
export function googleLink(i: MoneyDate) {
  const q = new URLSearchParams({ action: "TEMPLATE", text: i.title, dates: `${compact(i.date)}/${compact(addDays(i.date, 1))}` });
  const details = about(i);
  if (details) q.set("details", details);
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** An all-day calendar file. Deadlines get a reminder three days before, or at 9 that morning if they are closer than that. */
export function toCalendar(items: MoneyDate[], today: string, stamp = new Date()) {
  const at = `${stamp.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//This or That//Money dates//EN",
    ...items.flatMap((i) => {
      const text = about(i);
      return [
        "BEGIN:VEVENT", `UID:${i.id}@thisorthatshow.in`, `DTSTAMP:${at}`,
        `DTSTART;VALUE=DATE:${compact(i.date)}`, `DTEND;VALUE=DATE:${compact(addDays(i.date, 1))}`, "TRANSP:TRANSPARENT",
        `SUMMARY:${esc(i.title)}`,
        ...(text ? [`DESCRIPTION:${esc(text)}`] : []),
        ...(isDeadline(i) ? ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(i.title)}`, `TRIGGER:${daysTo(i.date, today) > 3 ? "-P3D" : "PT9H"}`, "END:VALARM"] : []),
        "END:VEVENT",
      ];
    }), "END:VCALENDAR", ""].map(fold).join("\r\n");
}
