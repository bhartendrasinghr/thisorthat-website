"use client";

import type { ReactNode } from "react";
import { inr, shortINR } from "@/lib/format";
import { covers, houseIncome } from "@/lib/house-income";
import { Band, Bar, Choice, Field, MoreFields, Note, useCalc } from "./kit";

const SPECS = {
  house: { label: "What the house is worth", min: 2_000_000, max: 100_000_000, step: 500_000, start: 15_000_000, prefix: "₹", wide: true, typedMax: 1_000_000_000, help: "You can type 80L or 1.5Cr." },
  need: { label: "Extra money needed each month", min: 5_000, max: 300_000, step: 1_000, start: 40_000, prefix: "₹", wide: true, help: "What you spend, less your pension and other income." },
  smaller: { label: "Price of the next home", min: 20, max: 95, step: 5, start: 60, unit: "% of this one" },
  cost: { label: "Stamp duty, brokerage and moving", min: 0, max: 20, step: 1, start: 10, unit: "% of the next home" },
  interest: { label: "Interest on the money left over", min: 3, max: 9, step: 0.25, start: 6.5, unit: "% a year", help: "Before tax. Check what your bank pays today." },
  rent: { label: "Rent for one part of the house", min: 2_000, max: 200_000, step: 1_000, start: 15_000, prefix: "₹", wide: true, help: "Each month." },
  empty: { label: "Months without a tenant", min: 0, max: 6, step: 1, start: 1, unit: "a year" },
  lend: { label: "Loan limit, with interest", min: 30, max: 80, step: 5, start: 60, unit: "% of the house" },
  lendmax: { label: "The most the bank will lend", min: 1_000_000, max: 30_000_000, step: 500_000, start: 10_000_000, prefix: "₹", wide: true, help: "Bank of Baroda’s limit is ₹1 crore, with interest." },
  loanrate: { label: "Loan interest", min: 7, max: 15, step: 0.25, start: 10.5, unit: "% a year", help: "Bank of Baroda listed 10.5% on 27 December 2026." },
  loanyears: { label: "Payments last for", min: 5, max: 20, step: 1, start: 15, unit: "years", help: "Ask the bank for its own term." },
  children: { label: "Children sharing the cost", min: 1, max: 4, step: 1, start: 2 },
};

function Way({ name, monthly, unit, need, parts = 1, children }: { name: string; monthly: number; unit: string; need: number; parts?: number; children: ReactNode }) {
  const share = parts > 1 ? 100 : covers(monthly, need);
  return (
    <li className="border-t border-white/15 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-lg font-bold">{name}</h3>
        <p><span className="num text-2xl font-bold">₹{inr(Math.round(monthly))}</span> <span className="text-[15px] text-[#c9c3b5]">{unit}</span></p>
      </div>
      <div aria-hidden className="mt-3 flex h-2.5 gap-1 overflow-hidden rounded-r-[4px] bg-white/15">
        {Array.from({ length: parts }, (_, n) => <i key={n} className="h-full bg-white transition-[width] duration-300 ease-out" style={{ width: `${share / parts}%` }} />)}
      </div>
      <p className="mt-2 max-w-[62ch] text-[15px] text-[#ded9cd]">{children}</p>
    </li>
  );
}

/** What the sums take for granted, shown before any result. The figures follow what the reader types. */
function Assumptions({ items }: { items: [string, ReactNode][] }) {
  return (
    <section aria-labelledby="assume" className="shell pb-8">
      <div className="rounded-xl border border-border bg-background p-6 sm:p-8">
        <h2 id="assume" className="text-2xl font-bold tracking-tight">Read this before the numbers</h2>
        <p className="mt-3 max-w-[70ch]"><strong>This page is for learning. It is not financial, tax or legal advice, and it is not an offer of a loan.</strong> The figures below are our starting guesses, not quotes. Change them to match your home and your bank.</p>
        <dl className="mt-6 grid gap-x-12 border-t border-border sm:grid-cols-2">
          {items.map(([t, d]) => <div key={t} className="border-b border-border py-4"><dt className="font-semibold">{t}</dt><dd className="mt-1 text-muted-foreground">{d}</dd></div>)}
        </dl>
        <p className="mt-6 max-w-[70ch]"><strong>What we leave out:</strong> tax, rising prices, house repairs, and the bank’s own fees. Real amounts may be lower. Before you sell, rent or borrow, speak to your family, a chartered accountant and a lawyer.</p>
      </div>
    </section>
  );
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => <MoreFields title={title}>{children}</MoreFields>;

export function HouseIncome() {
  const { v, field } = useCalc("calc-house-income", SPECS);
  const r = houseIncome({
    house: v.house, need: v.need, smallerPct: v.smaller, costPct: v.cost, interestPct: v.interest, rent: v.rent, emptyMonths: v.empty,
    lendPct: v.lend, lendMax: v.lendmax, loanPct: v.loanrate, loanYears: v.loanyears, children: v.children,
  });
  const part = (monthly: number, taxed = false) => {
    const c = covers(monthly, v.need), tax = taxed ? " before tax" : "";
    return c === 100 ? `That covers what you need${tax}.` : `That is ${c}% of what you need${tax}.`;
  };
  return (
    <>
      <Assumptions items={[
        ["Moving to a smaller home", <>The next home costs {v.smaller}% of this one. Stamp duty, brokerage and moving take another {v.cost}% of its price. The money left over earns {v.interest}% a year.</>],
        ["Renting out a part", <>The rent is ₹{inr(v.rent)} a month, with {v.empty === 0 ? "no empty months" : v.empty === 1 ? "one empty month" : `${v.empty} empty months`} a year.</>],
        ["Taking a reverse mortgage", <>The loan, with its interest, can reach {v.lend}% of the house value or ₹{shortINR(v.lendmax)}, whichever is lower. Interest is {v.loanrate}% a year and the payments last {v.loanyears} years.</>],
        ["Help from the children", <>{v.children === 1 ? "One child pays the full amount." : `${v.children} children share the amount equally.`}</>],
      ]} />
      <div className="shell grid gap-6 pb-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8">
        <form onSubmit={(e) => e.preventDefault()} aria-label="Your house and your monthly need" className="min-w-0 space-y-5 rounded-xl border border-border bg-background p-6 sm:p-8">
          <Field {...field("house")} />
          <Field {...field("need")} />
          <Group title="If you move to a smaller home"><Field {...field("smaller")} /><Field {...field("cost")} /><Field {...field("interest")} /></Group>
          <Group title="If you rent out a part"><Field {...field("rent")} /><Field {...field("empty")} /></Group>
          <Group title="If you take a reverse mortgage"><Field {...field("lend")} /><Field {...field("lendmax")} /><Field {...field("loanrate")} /><Field {...field("loanyears")} /></Group>
          <Group title="If the children help"><Choice label={SPECS.children.label} value={v.children} options={[1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))} onChange={field("children").onChange} /></Group>
          <p className="border-t border-border pt-5 text-[14px] text-muted-foreground">Your numbers stay in this browser. They are not sent to us.</p>
        </form>
        <section aria-labelledby="ways" className="on-ink min-w-0 rounded-xl bg-foreground p-6 text-white sm:p-8">
          <h2 id="ways" className="text-lg leading-snug text-[#c9c3b5]">You need <strong className="num text-white">₹{inr(v.need)}</strong> more each month. Here is what each way could bring in.</h2>
          <ul className="mt-6">
            <Way name="Move to a smaller home" monthly={r.move.monthly} unit="a month" need={v.need}>
              {r.move.freed > 0
                ? <>A home for ₹{shortINR(r.move.nextHome)} would leave about ₹{shortINR(r.move.freed)} after costs. This is the interest on it. {part(r.move.monthly, true)}</>
                : <>On these numbers, the next home and the cost of moving use up all the money.</>}
            </Way>
            <Way name="Rent out a part of the house" monthly={r.rent.monthly} unit="a month" need={v.need}>
              The rent spread over the year, with {v.empty === 0 ? "no empty months" : v.empty === 1 ? "one empty month" : `${v.empty} empty months`}. Repairs are not taken off. {part(r.rent.monthly, true)}
            </Way>
            <Way name="Take a reverse mortgage" monthly={r.reverse.monthly} unit={`a month, for ${v.loanyears} years`} need={v.need}>
              The bank pays you, and the loan grows to ₹{shortINR(r.reverse.owed)} with interest. {r.reverse.capped && "The bank’s limit applies here, not the value of the house. "}{part(r.reverse.monthly)}
            </Way>
            <Way name="The children share the cost" monthly={r.family.each} unit={v.children === 1 ? "a month" : "a month from each"} need={v.need} parts={v.children}>
              {v.children === 1 ? "One child pays the full amount." : `The amount you need, split equally between ${v.children} children.`} The house is not touched.
            </Way>
          </ul>
          <Note>These are rough sums, not offers. The amounts will change with prices, interest rates and rent. They do not rise with inflation here, but your costs will.</Note>
        </section>
      </div>
      <Band title="What a reverse mortgage costs"
        text={<>
          <p>You pay nothing each month, so it can feel like free money. It is a loan. Interest is added every month until the loan is repaid.</p>
          <p>RBI says the payments stop when the term ends, but the borrower can go on living in the house. After the last borrower dies, the family can repay the loan and keep the house. They can also sell it, repay the loan and keep what is left.</p>
        </>}>
        <div className="space-y-7">
          <Bar label="Paid to you" note={`over ${v.loanyears} years`} value={`₹${shortINR(r.reverse.received)}`} share={(r.reverse.received / r.reverse.owed) * 100} strong />
          <Bar label="Interest added" value={`₹${shortINR(r.reverse.interest)}`} share={(r.reverse.interest / r.reverse.owed) * 100} />
          <Bar label="Owed at the end" note="by you or your family" value={`₹${shortINR(r.reverse.owed)}`} share={100} under="Interest can keep adding up after this if the loan is not repaid." />
        </div>
      </Band>
    </>
  );
}
