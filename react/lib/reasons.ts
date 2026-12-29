/** "Why did I buy this?" What a reader writes about each fund or share they own. It never leaves their browser. */
export type Answer = "yes" | "no" | "unsure";
export type Check = { date: string; answer: Answer };
export type Reason = { id: string; name: string; why: string; goal: string; wrong: string; written: string; changed: string; checks: Check[] };
export type Draft = Pick<Reason, "name" | "why" | "goal" | "wrong">;

export const EMPTY: Draft = { name: "", why: "", goal: "", wrong: "" };
export const QUESTIONS: { key: keyof Draft; label: string; hint: string; blanks: string }[] = [
  { key: "name", label: "Which fund or share is it?", hint: "", blanks: "Fund or share" },
  { key: "why", label: "Why did you buy it?", hint: "Be honest. “A friend mentioned it” is a real answer. If you can’t remember, leave this empty.", blanks: "Why I bought it" },
  { key: "goal", label: "What is the money for?", hint: "A goal and a year, such as college fees in 2038.", blanks: "What it is for" },
  { key: "wrong", label: "What would show you that you were wrong?", hint: "Write something you can check later. A lower price on its own doesn’t tell you much.", blanks: "What would show I was wrong" },
];
export const ANSWERS: { key: Answer; label: string; said: string; noted: string }[] = [
  { key: "yes", label: "Yes", noted: "You said your reason still held", said: "Noted. You think your reason still holds." },
  { key: "no", label: "No", noted: "You said your reason no longer held", said: "Noted. This page can’t tell you whether to keep it or sell it. Look at it closely, or ask a SEBI-registered investment adviser." },
  { key: "unsure", label: "Not sure", noted: "You weren’t sure your reason still held", said: "Noted. Write down what you would need to find out, then come back to it." },
];

const text = (v: unknown) => (typeof v === "string" ? v : "");
const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** What a saved copy holds, with anything odd dropped, so an old or broken copy never breaks the page. */
export function clean(v: unknown): Reason[] {
  if (!Array.isArray(v)) return [];
  return v.filter((r): r is Record<string, unknown> => !!r && typeof r === "object" && text((r as Record<string, unknown>).name).trim() !== "").map((r, i) => ({
    id: text(r.id) || `r-${i}`, name: text(r.name), why: text(r.why), goal: text(r.goal), wrong: text(r.wrong),
    written: isDay(r.written) ? r.written : "", changed: isDay(r.changed) ? r.changed : "",
    checks: (Array.isArray(r.checks) ? r.checks : []).filter((c): c is Check => !!c && isDay(c.date) && ANSWERS.some((a) => a.key === c.answer)),
  }));
}

const trim = (d: Draft): Draft => ({ name: d.name.trim(), why: d.why.trim(), goal: d.goal.trim(), wrong: d.wrong.trim() });
export const add = (list: Reason[], d: Draft, today: string, id: string): Reason[] => [{ id, ...trim(d), written: today, changed: "", checks: [] }, ...list];
/** The first date stays, so a reason rewritten after the price moved says so. */
export const edit = (list: Reason[], id: string, d: Draft, today: string) => list.map((r) => {
  if (r.id !== id) return r;
  const next = trim(d), same = (Object.keys(next) as (keyof Draft)[]).every((k) => next[k] === r[k]);
  return same ? r : { ...r, ...next, changed: today === r.written ? r.changed : today };
});
/** One answer a day for each line. A second one the same day replaces the first. */
export const check = (list: Reason[], id: string, answer: Answer, today: string) =>
  list.map((r) => (r.id === id ? { ...r, checks: [...r.checks.filter((c) => c.date !== today), { date: today, answer }] } : r));
