import { addMonths, type MoneyDate } from "./money-dates.ts";

/** One small money job for each month. Each uses a page the site already has. No dates or tax rules here: Money dates holds those, with their sources. */
export type Job = { month: string; title: string; why: string; steps: string[]; links: [href: string, label: string][] };
export const JOBS: Job[] = [
  { month: "January", title: "Show your family where the money is", why: "In many homes one person handles the money and the other has never seen the accounts.",
    steps: ["Write down your accounts, policies, investments and loans on one page.", "Add who to call for each one.", "Ask someone at home to find next month’s bills using only that page. Add whatever they couldn’t find."],
    links: [["family-money-list.html", "Make the list"], ["article-if-only-one-of-you-knows-where-the-money-is.html", "Read: If only one of you knows where the money is"]] },
  { month: "February", title: "Check your provident fund records", why: "A small mismatch in a name or a date can hold up your money when you need it.",
    steps: ["Log in with your UAN and check that the mobile number and bank account are ones you still use.", "Match your name and date of birth with your Aadhaar, and check the nominee.", "Look for every past employer, each with a joining date and a leaving date."],
    links: [["article-find-your-pf-while-you-dont-need-it.html", "Read: Find your provident fund while you don’t need it"]] },
  { month: "March", title: "Close the tax year calmly", why: "The tax year ends on 31 March, and hurried choices in the last week can stay with you for years.",
    steps: ["Look at which year-end dates apply to you.", "If you have a PPF, check that you have paid in this year.", "Before you buy anything to save tax, ask if you would buy it without the tax benefit."],
    links: [["money-dates.html", "See your dates"], ["article-march-is-the-worst-month-to-plan-your-tax.html", "Read: March is the worst month to plan your tax"]] },
  { month: "April", title: "Plan this year’s tax while there is time", why: "In April you have a whole year to decide. In March you have a few days.",
    steps: ["Compare the old and new tax regimes with your own numbers.", "List what you expect to earn, and anything you may sell, this year.", "Look at what you bought last March. Would you buy it again?"],
    links: [["article-march-is-the-worst-month-to-plan-your-tax.html", "Read: March is the worst month to plan your tax"]] },
  { month: "May", title: "Read your health and life policies", why: "A claim can be checked against the answers on your form, so a mistake is better found now.",
    steps: ["Find the form you signed when you bought each policy.", "Read your answers on illness, medicines and tobacco. If one is wrong, write to the company.", "Check the nominee, and tell that person where the policy is kept."],
    links: [["article-the-form-you-didnt-fill-in.html", "Read: The most important page of your policy"], ["article-buy-health-cover-for-the-person-youll-be.html", "Read: You are buying health cover for a stranger aged 65"]] },
  { month: "June", title: "Check your emergency money", why: "It lets a bad month pass without breaking into your long-term savings.",
    steps: ["Add up what your home spends in a normal month.", "Count how many months your easy-to-reach money would cover.", "Decide how many months would let you sleep well, and what you can add each month."],
    links: [["article-the-savings-nobody-has-to-raid.html", "Read: Build the savings that nobody has to raid"]] },
  { month: "July", title: "File your tax return", why: "For many people the last date falls at the end of July. Yours may be different.",
    steps: ["Check which date applies to you.", "Match the income and tax in your papers with what the tax department’s site shows.", "File it, then verify it. A return isn’t finished until it is verified."],
    links: [["money-dates.html", "See your dates"]] },
  { month: "August", title: "Write down why you own each investment", why: "When prices fall, your own reason is more useful than the news.",
    steps: ["List each fund and share you own.", "Write one line on why you bought it and what the money is for.", "Mark the ones you can’t explain. Those need your attention first."],
    links: [["why-i-bought-it.html", "Write yours"], ["article-write-down-why-you-bought-it.html", "Read: Write down why you bought it"]] },
  { month: "September", title: "Look at what you owe", why: "It is easy to know your EMI and not know how many years are left.",
    steps: ["List every loan and card balance, with its interest rate and what is left to pay.", "Ask your lender for the current rate and the end date of your home loan.", "See what paying a little extra would do to the years and the interest."],
    links: [["calc-prepay.html", "Try the home loan calculator"]] },
  { month: "October", title: "Put a date and an amount on one goal", why: "“Save for college” is hard to plan. A year and a cost are easier.",
    steps: ["Pick the goal that matters most to you.", "Write the year you need the money and what it costs today.", "See what that could mean each month, and change the date or the goal if it doesn’t fit."],
    links: [["calc-goal.html", "Try the goal planner"]] },
  { month: "November", title: "Work out your own retirement number", why: "A round figure like ₹1 crore says nothing about your life or how long the money must last.",
    steps: ["Write down what you spend in a normal month.", "Take out what will end, like school fees. Add what will begin, like more medical bills.", "Put it in the calculator, then try again with a lower return."],
    links: [["calc-retirement.html", "Try the retirement calculator"], ["article-retirement-is-a-length-of-time.html", "Read: Retirement is a length of time"]] },
  { month: "December", title: "Look back at your year", why: "You control how much you put in and how long you leave it. The return is not in your hands.",
    steps: ["Write down how much you put away this year.", "If your income went up, check whether your saving went up too.", "Open your family’s money list and correct what has changed. If you don’t have one yet, that is January’s job."],
    links: [["article-the-only-number-you-dont-control.html", "Read: The one number in your plan you don’t control"], ["family-money-list.html", "Update the family list"]] },
];

export const monthOf = (day: string) => Number(day.slice(5, 7)) - 1;

/** What this browser saved: the months ticked in each year. Anything odd is dropped. */
export type Ticks = Record<string, number[]>;
export function cleanTicks(v: unknown): Ticks {
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  return Object.fromEntries(Object.entries(v).filter(([y, m]) => /^\d{4}$/.test(y) && Array.isArray(m))
    .map(([y, m]) => [y, [...new Set((m as unknown[]).filter((n): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 12))]]));
}
export const tick = (t: Ticks, year: string, m: number): Ticks => {
  const had = t[year] ?? [];
  return { ...t, [year]: had.includes(m) ? had.filter((x) => x !== m) : [...had, m] };
};

/** The first Saturday of the month a day falls in. */
export function firstSaturday(day: string) {
  const first = `${day.slice(0, 7)}-01`;
  const gap = (6 - new Date(`${first}T00:00:00Z`).getUTCDay() + 7) % 7;
  return `${day.slice(0, 7)}-${String(1 + gap).padStart(2, "0")}`;
}

/** The next twelve first Saturdays, today included, each with its month's job. */
export function yearAhead(today: string): MoneyDate[] {
  const start = `${today.slice(0, 7)}-01`, from = firstSaturday(today) >= today ? 0 : 1;
  return Array.from({ length: 12 }, (_, i) => {
    const date = firstSaturday(addMonths(start, from + i)), job = JOBS[monthOf(date)];
    return { id: `money-job-${date.slice(0, 7)}`, date, who: [], kind: "own", title: `Money job: ${job.title}`,
      text: `${job.steps.map((s, n) => `${n + 1}. ${s}`).join("\n")}\n\nhttps://thisorthatshow.in/one-money-job-a-month.html` };
  });
}
