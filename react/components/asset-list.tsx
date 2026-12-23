"use client";

import { useState } from "react";
import { FilterRow } from "@/components/filter-row";
import { ASSETS, FAMILIES, type FamilyKey } from "@/content/asset-classes";

const KEYS = Object.keys(FAMILIES) as FamilyKey[];

export function AssetList() {
  const [fam, setFam] = useState<FamilyKey | "all">("all");
  return (
    <div>
      <FilterRow label="Family" value={fam} onChange={setFam} options={[{ key: "all" as const, label: "All", count: ASSETS.length }, ...KEYS.map((k) => ({ key: k, label: FAMILIES[k].label, count: ASSETS.filter((a) => a.fam === k).length }))]} />
      {KEYS.filter((k) => fam === "all" || fam === k).map((k) => (
        <section key={k} aria-labelledby={`fam-${k}`} className="mt-12">
          <h3 id={`fam-${k}`} className="text-2xl font-bold tracking-tight sm:text-3xl">{FAMILIES[k].label}</h3>
          <p className="mt-1 text-lg text-muted-foreground">{FAMILIES[k].says}</p>
          <div className="mt-5 border-t border-foreground/25">
            {ASSETS.filter((a) => a.fam === k).map((a) => (
              <article key={a.id} id={a.id} className="grid scroll-mt-24 gap-x-12 gap-y-5 border-b border-border py-7 lg:grid-cols-[5fr_7fr]">
                <div><h4 className="text-xl font-bold">{a.name}</h4><p className="mt-1">{a.what}</p><p className="mt-3 text-muted-foreground">{a.know}</p></div>
                <dl className="num grid grid-cols-2 content-start gap-x-6 gap-y-4 sm:grid-cols-4">
                  {[["Chance of loss", a.loss], ["Price swings", a.swings], ["Selling it", a.selling], ["To start", a.min]].map(([t, d]) => <div key={t}><dt className="text-[15px] text-muted-foreground">{t}</dt><dd className="mt-0.5 leading-snug font-semibold">{d}</dd></div>)}
                  <div className="col-span-full border-t border-border pt-4"><dt className="text-[15px] text-muted-foreground">Tax</dt><dd className="mt-0.5">{a.tax}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
