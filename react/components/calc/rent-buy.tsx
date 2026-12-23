"use client";

import { shortINR } from "@/lib/format";
import { RENT_RISE, rentOrBuy } from "@/lib/plans-more";
import { Band, BIG, Field, Figures, GOLD, MoneyChart, MoreFields, Note, Rupees, useCalc, Verdict, WHITE, Workbench, YearTable } from "./kit";

const SPECS = {
  "in-price": { label: "House price", min: 2_000_000, max: 100_000_000, step: 500_000, start: 10_000_000, prefix: "₹", wide: true, typedMax: 1_000_000_000, help: "You can type 80L or 1.5Cr." },
  "in-down": { label: "Down payment", min: 0, max: 50_000_000, step: 50_000, start: 2_000_000, prefix: "₹", wide: true, typedMax: 1_000_000_000 },
  "in-rent": { label: "Rent for the same house", min: 5_000, max: 500_000, step: 1_000, start: 35_000, prefix: "₹", wide: true, help: "Every month, today. It rises 6% a year here." },
  "in-years": { label: "You would stay for", min: 1, max: 30, step: 1, start: 10, unit: "years" },
  "in-loanrate": { label: "Loan rate", min: 6, max: 14, step: 0.25, start: 8.5, unit: "% a year" },
  "in-loanyrs": { label: "Loan length", min: 5, max: 30, step: 1, start: 20, unit: "years" },
  "in-appr": { label: "House price growth", min: 0, max: 15, step: 0.5, start: 5, unit: "% a year", help: "An assumption. Prices can also stay flat or fall." },
  "in-eqret": { label: "Return on money invested", min: 6, max: 15, step: 0.5, start: 11, unit: "% a year", help: "An assumption, not a promise." },
  "in-stamp": { label: "Stamp duty and registration", min: 0, max: 12, step: 0.5, start: 7, unit: "%" },
  "in-maint": { label: "Society and upkeep, monthly", min: 0, max: 50_000, step: 500, start: 5_000, prefix: "₹", wide: true },
};
const years = (n: number) => `${n} ${n === 1 ? "year" : "years"}`;

export function RentBuyCalculator() {
  const calc = useCalc("calc-rentbuy", SPECS);
  const { v, field } = calc;
  const input = {
    price: v["in-price"], down: v["in-down"], rent: v["in-rent"], years: v["in-years"], loanPct: v["in-loanrate"], loanYears: v["in-loanyrs"],
    growthPct: v["in-appr"], returnPct: v["in-eqret"], stampPct: v["in-stamp"], upkeep: v["in-maint"],
  };
  const p = rentOrBuy(input);
  const long = rentOrBuy({ ...input, years: 30 });
  const gap = Math.abs(p.buy - p.rent);
  const close = gap <= 0.05 * Math.min(p.buy, p.rent);
  const buying = p.buy > p.rent;
  const turn = long.path.findIndex((x) => x.year > 0 && x.buy > x.rent);
  const ratio = Math.round(input.price / (input.rent * 12));
  const verdict = close ? { id: "tie", title: "The money does not decide this one", text: "Both paths land within 5% of each other. You are free to choose on how you want to live: roots, or the freedom to move." }
    : buying ? { id: "buy", title: "Buying ends ahead on these numbers", text: `You would own ₹${shortINR(p.buy)} after the loan, against ₹${shortINR(p.rent)} if you rented and invested. It holds only if you stay the full ${years(input.years)}.` }
    : { id: "rent", title: "Renting ends ahead on these numbers", text: `Renting and investing the difference leaves ₹${shortINR(p.rent)}, against ₹${shortINR(p.buy)} in the house. It holds only if the difference is really invested, every month.` };
  const label = close ? `After ${years(input.years)}, the gap is only` : `After ${years(input.years)}, ${buying ? "buying" : "renting"} is ahead by`;
  const first = ["in-price", "in-down", "in-rent", "in-years"] as const;
  const more = ["in-loanrate", "in-loanyrs", "in-appr", "in-eqret", "in-stamp", "in-maint"] as const;
  return (
    <>
      <Workbench calc={calc} formLabel="Your two choices" label={label} short={<>₹{shortINR(gap)}</>} answer={<Rupees value={gap} className={BIG} />}
        fields={<>
          {first.map((k) => <Field key={k} {...field(k)} />)}
          {input.down > input.price && <p className="text-[15px] font-semibold text-[#c21b18]">The down payment is more than the house costs, so the full price is used.</p>}
          <MoreFields title="Loan, growth and costs">{more.map((k) => <Field key={k} {...field(k)} />)}</MoreFields>
        </>}>
        <Figures items={[{ label: "If you buy", value: `₹${shortINR(p.buy)}`, line: GOLD }, { label: "If you rent", value: `₹${shortINR(p.rent)}`, line: WHITE }]} />
        <Verdict id={verdict.id} title={verdict.title}>{verdict.text}</Verdict>
        <MoneyChart rows={p.path.map((r) => ({ x: r.year, buy: Math.max(0, r.buy), rent: r.rent }))} lines={[{ key: "buy", name: "Buy", color: GOLD, fill: 0.35 }, { key: "rent", name: "Rent", color: WHITE }]}
          tick={(x) => (x === 0 ? "Today" : `Year ${x}`)} summary={`After ${years(input.years)}: buying ₹${shortINR(p.buy)}, renting ₹${shortINR(p.rent)}.`} />
        <Note>House prices growing {v["in-appr"]}% a year, investments {v["in-eqret"]}%. Both are assumptions, not promises.</Note>
      </Workbench>
      <Band title="Both people spend the same every month"
        text={<>
          <p>That is what makes it a fair race. Whoever has the cheaper month invests the difference. The renter also starts with the down payment and stamp duty still invested.</p>
          <p>{turn > 0 ? <>On these numbers buying first pulls ahead in <strong className="text-foreground">year {turn}</strong>.</> : <>On these numbers buying does not pull ahead within 30 years.</>} The house costs {ratio} times a year&apos;s rent. The higher that number, the harder buying has to work.</p>
          <p>What no sum can price is a home you can paint without asking anyone. That is real, and it is allowed to win.</p>
        </>}>
        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {[
            { name: "If you buy", rows: [["EMI, every month", p.emi], ["Stamp duty and registration", p.stamp], ["Everything you pay in", p.ownerPaid], ["The house is worth", p.house], ["Loan still owed", p.left], ...(p.buyerInvested > 0 ? [["Difference, invested", p.buyerInvested]] : [])] },
            { name: "If you rent", rows: [["Rent in the first year, monthly", input.rent], ["Rent in the last year, monthly", input.rent * (1 + RENT_RISE) ** (input.years - 1)], ["All the rent you pay", p.rentPaid], ["Your investments are worth", p.rent]] },
          ].map((side) => (
            <div key={side.name}>
              <h3 className="text-xl font-bold">{side.name}</h3>
              <dl className="mt-3 border-t border-border">
                {side.rows.map(([k, n]) => <div key={k as string} className="flex items-baseline justify-between gap-4 border-b border-border py-3"><dt className="text-muted-foreground">{k}</dt><dd className="num font-bold whitespace-nowrap">₹{shortINR(n as number)}</dd></div>)}
              </dl>
            </div>
          ))}
        </div>
      </Band>
      <YearTable title="See the working, year by year" intro="What each person would own at the end of every year. The buyer's figure is the house, less the loan still owed, plus anything invested." head={["Year", "If you buy", "If you rent", "Ahead"]}
        rows={p.path.slice(1).map((r) => [String(r.year), r.buy < 0 ? `−₹${shortINR(-r.buy)}` : `₹${shortINR(r.buy)}`, `₹${shortINR(r.rent)}`, r.buy > r.rent ? "Buying" : "Renting"])} />
    </>
  );
}
