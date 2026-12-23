"use client";

import { useState } from "react";
import { FilterRow } from "@/components/filter-row";
import data from "@/content/equity-routes.json";

const SHORT: Record<string, string> = { direct: "Own the shares", managed: "Managed for you", pooled: "Own fund units", wrapper: "Inside something else", synthetic: "Track the price", global: "Outside India" };

export function EquityRoutes() {
  const [group, setGroup] = useState("all");
  return (
    <div>
      <FilterRow label="What you end up holding" value={group} onChange={setGroup}
        options={[{ key: "all", label: "All routes", count: data.routes.length }, ...data.groups.map((g) => ({ key: g.k, label: SHORT[g.k], count: data.routes.filter((r) => r.g === g.k).length }))]} />
      {data.groups.filter((g) => group === "all" || group === g.k).map((g) => (
        <section key={g.k} aria-labelledby={`g-${g.k}`} className="mt-12">
          <h3 id={`g-${g.k}`} className="text-2xl font-bold tracking-tight sm:text-3xl">{g.t}</h3>
          <p className="mt-1 text-lg text-muted-foreground">{g.d}</p>
          <div className="mt-5 border-t border-foreground/25">
            {data.routes.filter((r) => r.g === g.k).map((r) => (
              <article key={r.n} className="grid gap-x-12 gap-y-4 border-b border-border py-7 lg:grid-cols-[5fr_7fr]">
                <div><h4 className="text-xl font-bold">{r.n}</h4><p className="text-[15px] text-muted-foreground">{r.s}</p><p className="mt-2">{r.d}</p></div>
                <dl className="num grid content-start gap-x-8 gap-y-4 sm:grid-cols-[1fr_1fr_2fr]">
                  {[["To start", r.min], ["Getting out", r.liq], ["The catch", r.catch]].map(([t, d], i) => <div key={t}><dt className="text-[15px] text-muted-foreground">{t}</dt><dd className={i < 2 ? "mt-0.5 leading-snug font-semibold" : "mt-0.5"}>{d}</dd></div>)}
                </dl>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
