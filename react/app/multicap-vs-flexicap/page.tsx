import { calcMetadata } from "@/components/calc/page";
import { PlainTable, Section } from "@/components/pulse";
import { AreaPage, NotesAndNext } from "@/components/research";
import { signed } from "@/lib/format";
import { faqSchema, siteData } from "@/lib/site";
import { cn } from "@/lib/utils";

type Window = { n: number; med: number; worstMed: number };
type Mix = { n: number; large: number; mid: number; small: number; r2: number; midSmall: number[]; midSmallMed: number; under40: number; schemes: number; bornAfterRule: number; medianStart: string; ruleWindow?: Window; w3y?: Window };
type CapMix = { asOf: string; window: { from: string; to: string }; cats: Record<string, Mix> };

export const metadata = calcMetadata("multicap-vs-flexicap.html", "Multi Cap vs Flexi Cap Funds: What They Actually Hold · This or That with Bhartendra", "The rules, the history, and what multi cap and flexi cap funds really hold, worked out from their daily prices. No ranking and no recommendation.");

const ORDER = ["Large Cap", "Flexi Cap", "Multi Cap", "Mid Cap", "Small Cap"];
const SIZES = [["large", "Large companies", "bg-primary text-white"], ["mid", "Mid-sized", "bg-marigold text-foreground"], ["small", "Small", "bg-[#5c5a54] text-white"]] as const;
const RULES = [
  ["Minimum in equity", "75%", "65%"], ["Minimum in large companies", "25%", "None"], ["Minimum in mid-sized companies", "25%", "None"], ["Minimum in small companies", "25%", "None"],
  ["Left to the manager", "The last 25%, and which companies to hold", "The whole split by size, and up to 35% outside equity"],
  ["Where the rule comes from", "SEBI circular, 11 September 2020", "SEBI circular, 6 November 2020"],
];
const pct = (n: number) => `${Math.round(n)}%`;
const word = (s: string) => s.replace(" Cap", " cap");

function Dots({ name, m }: { name: string; m: Mix }) {
  const seen: Record<number, number> = {};
  const dots = m.midSmall.map((v) => { const slot = Math.round(v / 2.5); const up = seen[slot] ?? 0; seen[slot] = up + 1; return { x: slot * 2.5, up }; });
  const tall = Math.max(...dots.map((d) => d.up)) + 1;
  return (
    <div>
      <p className="flex flex-wrap justify-between gap-x-6"><strong className="text-xl">{name}</strong><span className="num text-muted-foreground">{m.n} funds. The middle one holds {pct(m.midSmallMed)} outside large companies</span></p>
      <div role="img" aria-label={`${m.n} ${name} funds. Their holding outside large companies runs from ${pct(Math.min(...m.midSmall))} to ${pct(Math.max(...m.midSmall))}, with the middle fund at ${pct(m.midSmallMed)}.`} className="relative mx-2 mt-3 border-b border-foreground/40" style={{ height: tall * 14 + 14 }}>
        <i className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground" style={{ left: `${m.midSmallMed}%` }} />
        {dots.map((d, i) => <i key={i} className="absolute size-3 -translate-x-1/2 rounded-full border-2 border-muted bg-primary" style={{ left: `${d.x}%`, bottom: d.up * 13 + 3 }} />)}
      </div>
    </div>
  );
}

export default function Page() {
  const d = siteData<CapMix>("cap-mix.json"), multi = d.cats["Multi Cap"], flexi = d.cats["Flexi Cap"];
  const cell = (w?: Window) => (w ? <>{signed(w.med)}{w.n < 10 && " *"}<span className="block text-[14px] font-normal text-muted-foreground">{w.n} funds</span></> : "Not enough history");
  return (
    <AreaPage area="learn" file="multicap-vs-flexicap.html" title="Multi cap or flexi cap?" intro="The names sound alike. In one, a rule sets how much goes into large, mid-sized and small companies. In the other, a person decides."
      disclaimer="Every figure on this page is arithmetic on fund prices published by AMFI, and the rules are summarised from SEBI circulars. It is for education only. It is not investment advice, not a recommendation, and not a ranking of any scheme or category. Past returns tell you what happened, not what will. Mutual fund investments are subject to market risk; read all scheme related documents carefully. Before you act on any of it, speak to a SEBI registered investment adviser.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqSchema("multicap-vs-flexicap.html") }} />
      <section className="shell pb-16">
        <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2">
          {[["Multi cap", "A rule decides the mix", "At least a quarter each in large, mid-sized and small companies, always. The manager moves only the last quarter. You know roughly what is inside before you buy."],
            ["Flexi cap", "A person decides the mix", "No minimum for any size. The manager can hold 90% in large companies one year and half in small ones the next. You are relying on their judgement."]].map(([n, h, t]) => (
            <div key={n} className="bg-background p-6 sm:p-8"><h2 className="text-3xl font-bold tracking-tight">{n}</h2><p className="mt-2 text-xl font-semibold">{h}</p><p className="mt-2 max-w-[48ch] text-muted-foreground">{t}</p></div>
          ))}
        </div>
      </section>

      <Section tone="muted" title="So what do they actually hold?" intro={`A minimum is a floor, not a description. We estimated each fund's mix from how its price moved each week, ${d.window.from} to ${d.window.to}.`}>
        <p className="mb-6 flex flex-wrap gap-x-6 gap-y-1">{SIZES.map(([k, l, c]) => <span key={k} className="flex items-center gap-2"><i aria-hidden className={cn("size-3.5 rounded-[3px]", c)} />{l}</span>)}</p>
        <ul className="space-y-5">
          {ORDER.map((n) => {
            const m = d.cats[n], main = n === "Multi Cap" || n === "Flexi Cap";
            return (
              <li key={n} className="grid items-center gap-x-6 gap-y-1.5 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <span><strong className={cn("text-lg", !main && "font-semibold")}>{word(n)}</strong><span className="num block text-[15px] text-muted-foreground">{m.n} funds{!main && ", for reference"}</span></span>
                <span role="img" aria-label={`${word(n)}: about ${pct(m.large)} large, ${pct(m.mid)} mid-sized and ${pct(m.small)} small companies`} className={cn("num flex gap-0.5 overflow-hidden rounded-[4px] font-bold", main ? "h-12" : "h-8")}>
                  {SIZES.filter(([k]) => m[k] >= 0.5).map(([k, , c]) => <span key={k} aria-hidden className={cn("flex items-center justify-center", c)} style={{ width: `${m[k]}%` }}>{m[k] >= 9 && pct(m[k])}</span>)}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 max-w-[70ch] text-lg"><strong>Multi cap funds sit close to equal thirds, because they must. The average flexi cap fund is free to go anywhere, and about {pct(flexi.large)} of it behaves like large companies.</strong></p>
        <p className="mt-3 max-w-[80ch] text-[15px] text-muted-foreground">Simple averages across the funds in each category. Large, mid and small cap funds are shown because their rules are already known, which makes them a fair test of the method.</p>
      </Section>

      <Section title="Two flexi caps can have very little in common" intro="Each dot is one fund, placed by how much it holds outside large companies. The line marks the middle fund.">
        <div className="rounded-xl bg-muted p-5 sm:p-8">
          <div className="space-y-10"><Dots name="Multi cap" m={multi} /><Dots name="Flexi cap" m={flexi} /></div>
          <p aria-hidden className="num mt-2 flex justify-between text-[14px] text-muted-foreground"><span>0%</span><span>Share outside large companies</span><span>100%</span></p>
        </div>
        <p className="mt-6 max-w-[70ch] text-lg">{flexi.under40} of {flexi.n} flexi cap funds hold less than 40% outside large companies. The full spread runs from {pct(Math.min(...flexi.midSmall))} to {pct(Math.max(...flexi.midSmall))}. The label tells you who decides, not what you hold. The fund&apos;s monthly factsheet tells you that.</p>
      </Section>

      <Section tone="muted" title="The rules, side by side">
        <PlainTable label="Multi cap and flexi cap rules" head={["Rule", "Multi cap", "Flexi cap"]} rows={RULES.map(([k, a, b]) => ({ key: k, cells: [k, <span key="a" className="whitespace-normal">{a}</span>, <span key="b" className="whitespace-normal">{b}</span>] }))}
          note="AMFI ranks listed companies by market value and publishes the list twice a year. The first 100 are large, 101 to 250 are mid-sized, and the rest are small. Every fund uses the same list." />
      </Section>

      <Section title="Why India has both">
        <ol className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {[["October 2017", "SEBI gives every fund a category", "Multi cap meant at least 65% in equity, of any size. In practice many of these funds leaned heavily on large companies."],
            ["11 September 2020", "Multi cap must mean multi", "The new rule asked for 75% in equity and at least 25% in each size, by January 2021. Fund houses objected that large funds would be forced into small companies."],
            ["6 November 2020", "Flexi cap is created", "A new category with the earlier freedom: 65% in equity and no minimum by size. Funds could move across after telling their investors."],
            ["Since then", "The older funds moved", `${multi.bornAfterRule} of the ${multi.schemes} multi cap funds in our data started after the rule took effect. The typical one dates from ${multi.medianStart}. The typical flexi cap dates from ${flexi.medianStart}.`]].map(([when, t, x]) => (
            <li key={when} className="border-t-2 border-foreground pt-4"><p className="text-muted-foreground">{when}</p><h3 className="mt-1 text-xl leading-tight font-bold">{t}</h3><p className="mt-2 text-muted-foreground">{x}</p></li>
          ))}
        </ol>
      </Section>

      <Section tone="muted" title="Change the dates and the order changes" intro="The same categories over two windows. Read it for how much the figures move, not for which is highest.">
        <PlainTable label="Typical return a year in two windows" head={["Category", `Feb 2021 to ${d.asOf}`, `Aug 2023 to ${d.asOf}`, "Typical worst 12 months"]}
          rows={ORDER.map((n) => { const c = d.cats[n]; return { key: n, cells: [word(n), cell(c.ruleWindow), cell(c.w3y), c.ruleWindow ? signed(c.ruleWindow.worstMed) : "Not enough history"] }; })}
          note="Return a year for the middle fund in each category, counting only funds that existed for the whole window. An asterisk marks fewer than ten funds, too few to lean on. The worst 12 months is from the first window. Large to small, not in order of merit." />
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <div><h3 className="text-xl font-bold">Five year comparisons rest on few funds</h3><p className="mt-2 text-muted-foreground">Most multi cap funds are younger than the rule that defines them. A five year figure covers a handful, or includes years when the fund followed different rules.</p></div>
          <div><h3 className="text-xl font-bold">These years were kind to smaller companies</h3><p className="mt-2 text-muted-foreground">Multi cap funds must hold more of them, so they gained more. When smaller companies fall, a multi cap fund still has to hold at least a quarter in each size. A flexi cap manager may step aside, and may also get the timing wrong.</p></div>
        </div>
      </Section>

      <NotesAndNext title="Four questions to ask yourself" next={[["funds.html", "Look up any fund"], ["understanding-mutual-funds.html", "See all the categories"], ["category-compass.html", "Each size against its own past"], ["money-person.html", "Ask someone registered"]]}
        notes={[
          ["Who should set the mix?", "A rule you can read, or a person whose mind can change?"],
          ["If a person, will you check?", "Do you know who manages it, and will you look at what they hold once a year?"],
          ["Could you sit through a hard fall?", "A multi cap fund always holds at least half in mid-sized and small companies."],
          ["What do you already hold?", "If you own separate mid and small cap funds, a multi cap fund gives you more of the same companies."],
          ["How we worked out the mix", `We found the blend of large, mid-sized and small company indices that best follows each fund's weekly moves. It explains about ${pct((multi.r2 + flexi.r2) / 2)} of them. It is an estimate with an error of a few points, not a list of holdings, so we do not name funds. Direct plans, growth option, AMFI prices to ${d.asOf}.`],
        ]} />
    </AreaPage>
  );
}
