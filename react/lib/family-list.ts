export type FieldDef = { key: string; label: string; hint?: string; phone?: boolean };
export type SectionDef = { key: string; title: string; one: string; hint: string; blanks: number; fields: FieldDef[] };
export type Row = { id: string } & Record<string, string>;
export type FamilyList = Record<string, Row[]>;

const WHOSE: FieldDef = { key: "whose", label: "In whose name" };
const LAST4: FieldDef = { key: "last4", label: "Last 4 digits" };
const NOMINEE: FieldDef = { key: "nominee", label: "Nominee" };
const PAPERS: FieldDef = { key: "papers", label: "Where the papers are" };

/** The first field names the thing. `blanks` is how many lines the sheet for filling in by hand gets, so it stays on one A4 page. */
export const SECTIONS: SectionDef[] = [
  { key: "people", title: "People to call", one: "person", blanks: 4, hint: "A relative who can help, your insurance agent, your distributor or adviser, your chartered accountant.",
    fields: [{ key: "what", label: "Who they are", hint: "Insurance agent" }, { key: "name", label: "Name" }, { key: "phone", label: "Phone number", phone: true }] },
  { key: "bank", title: "Bank accounts", one: "bank account", blanks: 4, hint: "Every account, even one you hardly use. If it is a joint account, write both names.",
    fields: [{ key: "what", label: "Bank and branch" }, WHOSE, LAST4, NOMINEE, PAPERS] },
  { key: "cover", title: "Insurance", one: "policy", blanks: 4, hint: "Life, health, accident and vehicle. Include the cover your employer gives you.",
    fields: [{ key: "what", label: "Company and type" }, { key: "whose", label: "Who is covered" }, LAST4, NOMINEE, PAPERS] },
  { key: "saved", title: "Provident fund, pension and deposits", one: "item", blanks: 4, hint: "EPF, PPF, NPS, fixed deposits and post office schemes.",
    fields: [{ key: "what", label: "What and where" }, WHOSE, LAST4, NOMINEE, PAPERS] },
  { key: "invest", title: "Mutual funds and shares", one: "investment", blanks: 3, hint: "Write the fund house, broker or app. You don’t need to list each fund.",
    fields: [{ key: "what", label: "What and where" }, WHOSE, LAST4, NOMINEE, PAPERS] },
  { key: "property", title: "Property, gold and locker", one: "item", blanks: 3, hint: "For a locker, write the bank and who can open it.",
    fields: [{ key: "what", label: "What and where" }, WHOSE, PAPERS] },
  { key: "owe", title: "Loans, and money you have lent", one: "loan", blanks: 3, hint: "Home loan, credit cards, and money between friends or relatives.",
    fields: [{ key: "what", label: "With whom" }, { key: "whose", label: "Who owes it" }, { key: "when", label: "Payment date" }, PAPERS] },
  { key: "papers", title: "Important papers", one: "paper", blanks: 3, hint: "The will if there is one, Aadhaar, PAN, birth and marriage certificates.",
    fields: [{ key: "what", label: "Which paper" }, { key: "papers", label: "Where it is kept" }] },
];

export const isFilled = (s: SectionDef, r: Row) => s.fields.some((f) => (r[f.key] ?? "").trim() !== "");
export const filled = (s: SectionDef, l: FamilyList) => (l[s.key] ?? []).filter((r) => isFilled(s, r));
export const total = (l: FamilyList) => SECTIONS.reduce((n, s) => n + filled(s, l).length, 0);

/** What a saved copy holds, with anything odd dropped, so an old or broken copy never breaks the page. */
export function clean(v: unknown): FamilyList {
  const from = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return Object.fromEntries(SECTIONS.map((s) => {
    const rows = Array.isArray(from[s.key]) ? (from[s.key] as unknown[]) : [];
    return [s.key, rows.filter((r): r is Record<string, unknown> => !!r && typeof r === "object").map((r, i) => ({
      id: typeof r.id === "string" ? r.id : `${s.key}-${i}`,
      ...Object.fromEntries(s.fields.map((f) => [f.key, typeof r[f.key] === "string" ? (r[f.key] as string) : ""])),
    } as Row))];
  }));
}

/** A gentle stop for the two things that should never be on a sheet of paper at home. */
export function tooMuch(f: FieldDef, typed: string): string {
  // Hindi digits and the Hindi words for PIN and password count too.
  const value = typed.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)).replace(/(?<!\p{L})पिन(?![\p{L}\p{M}])(?!\s*कोड)/gu, "pin").replace(/पासवर्ड|ओटीपी/g, "password").replace(/(pin|password)\s+(है|नंबर)/g, "$1");
  if (/\b(pin(?!\s*code)|password|passcode|otp|cvv)\b\W*(is|no\.?|number|code)?\W*\S*\d/i.test(value)) return "Please don’t write a PIN or password here.";
  if (!f.phone && /\d(?:[\s-]?\d){7,}/.test(value)) return "This looks like a full number. The last 4 digits are enough.";
  return "";
}
