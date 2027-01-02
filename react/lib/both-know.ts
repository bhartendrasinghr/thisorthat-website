export type Answer = "yes" | "unsure" | "no";
export const ANSWERS: [Answer, string][] = [["yes", "Yes"], ["unsure", "Not sure"], ["no", "No"]];

/** `topic` heads the result. `show` is what the one who knows can do, and `find` is for when neither does. */
export type Question = { id: string; ask: string; topic: string; show: string; find: string };
export const QUESTIONS: Question[] = [
  { id: "bank", topic: "Bank accounts", ask: "Do you know every bank account the family has?", show: "Go through each account together: which bank, which branch, and in whose name.", find: "Look through old passbooks, cheque books and bank messages, and list every account you find." },
  { id: "bills", topic: "Monthly payments", ask: "Could you pay this month’s bills, rent and EMIs without any help?", show: "Pay one bill together, with the other person doing it. Then list what goes out each month, and on which date.", find: "Open last month’s bank statement and list every regular payment." },
  { id: "health", topic: "Health insurance", ask: "If someone went to hospital tonight, could you find the health insurance details?", show: "Share the policy number and the insurer’s phone number, and keep them on both phones.", find: "Check your papers and email, and ask at work if an employer covers the family." },
  { id: "life", topic: "Life insurance", ask: "Do you know who in the family has life insurance, and with which company?", show: "Show where each policy paper is kept, and who to call about it.", find: "Look for yearly premium payments in the bank statements. They show which company to ask." },
  { id: "invest", topic: "Investments", ask: "Do you know where the family’s money is invested?", show: "Name each fund house, app, broker or distributor. The amounts can wait for another day.", find: "Check email for account statements from fund houses, brokers and banks." },
  { id: "pension", topic: "Provident fund and pension", ask: "Do you know about any provident fund or pension in the family’s name?", show: "Write down each account, including PF from old jobs, and where its papers are.", find: "Look at old salary slips. They usually show whether PF was cut from the salary." },
  { id: "loans", topic: "Loans", ask: "Do you know what the family owes, and to whom?", show: "List every loan, credit card and amount borrowed from relatives or friends.", find: "Look for EMIs and card payments in the last three bank statements." },
  { id: "nominee", topic: "Nominees", ask: "Do you know who the nominee is on the main accounts and policies?", show: "Check the name on each one together. An old account may still carry a parent’s name.", find: "Ask each bank, insurer and fund house which name they have on record." },
  { id: "papers", topic: "Important papers", ask: "Could you find the house papers, ID papers and the will, if there is one?", show: "Open the cupboard, file or locker together, once, so you have both seen it.", find: "Choose one place at home for these papers, and start with the ones you can find today." },
  { id: "call", topic: "Who to call", ask: "Do you know who to call first for help with money?", show: "Introduce the person who helps you, such as your distributor, insurance agent or accountant.", find: "Agree on one relative or friend you both trust, and tell them." },
];

export type Answers = Record<string, Answer>;
export const left = (a: Answers) => QUESTIONS.filter((q) => !a[q.id]);

/** Anything short of a yes counts as not knowing yet. */
export function compare(a: Answers, b: Answers) {
  const yes = (x: Answers, q: Question) => x[q.id] === "yes";
  return {
    onlyA: QUESTIONS.filter((q) => yes(a, q) && !yes(b, q)),
    onlyB: QUESTIONS.filter((q) => !yes(a, q) && yes(b, q)),
    neither: QUESTIONS.filter((q) => !yes(a, q) && !yes(b, q)),
    both: QUESTIONS.filter((q) => yes(a, q) && yes(b, q)),
  };
}

export const nameOf = (typed: string, other: string) => typed.trim().replace(/\s+/g, " ").slice(0, 24) || other;

export function resultText(a: Answers, b: Answers, [one, two]: [string, string]) {
  const r = compare(a, b);
  const part = (title: string, l: Question[], say: "show" | "find") => l.length ? [title, ...l.map((q) => `- ${q.topic}: ${q[say]}`), ""] : [];
  return [
    "Do we both know where the money is?", "",
    ...part(`${one} can show ${two}`, r.onlyA, "show"),
    ...part(`${two} can show ${one}`, r.onlyB, "show"),
    ...part("Find out together", r.neither, "find"),
    ...(r.both.length ? [`You both know: ${r.both.map((q) => q.topic.toLowerCase()).join(", ")}.`, ""] : []),
    "Never share a PIN, password or OTP in a message.",
    "https://thisorthatshow.in/do-you-both-know.html",
  ].join("\n");
}
