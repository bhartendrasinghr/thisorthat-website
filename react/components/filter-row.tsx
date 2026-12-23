"use client";

import { cn } from "@/lib/utils";

/** One row of choices that narrows the list below it. Scrolls sideways on a phone. */
export function FilterRow<K extends string>({ label, value, options, onChange }: { label: string; value: K; options: { key: K; label: string; count?: number }[]; onChange: (k: K) => void }) {
  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto pb-2 lg:flex-wrap">
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={o.key === value} onClick={() => onChange(o.key)}
          className={cn("num min-h-11 shrink-0 rounded-lg border px-4 font-semibold whitespace-nowrap transition-colors", o.key === value ? "border-foreground bg-foreground text-white" : "border-border bg-background hover:border-foreground")}>
          {o.label}{o.count != null && <span className={cn("ml-2 font-normal", o.key === value ? "text-[#c9c3b5]" : "text-muted-foreground")}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
