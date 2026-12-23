import type { ReactNode } from "react";
import { signed } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Section({ title, intro, tone, children }: { title: string; intro?: ReactNode; tone?: "muted"; children: ReactNode }) {
  return (
    <section className={cn(tone && "border-y border-border bg-muted")}>
      <div className="shell py-16">
        <h2 className="max-w-[26ch] text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
        {intro && <p className="mt-3 max-w-[68ch] text-muted-foreground">{intro}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

/** Bars from one shared zero line, so every length can be compared. `me` marks the row the reader came for. */
export function ZeroBars({ rows, format = signed }: { rows: { k: string; v: number; me?: boolean }[]; format?: (n: number) => string }) {
  const low = Math.min(0, ...rows.map((r) => r.v)), high = Math.max(0, ...rows.map((r) => r.v)), span = high - low || 1;
  const zero = (-low / span) * 100;
  return (
    <ul className="space-y-1">
      {rows.map((r) => (
        <li key={r.k} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_5.5rem] items-center gap-3 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_6.5rem]">
          <span className={cn("leading-tight", r.me && "font-bold")}>{r.k}</span>
          <span aria-hidden className="relative h-9">
            <i className="absolute inset-y-0 w-px bg-foreground/30" style={{ left: `${zero}%` }} />
            <i className={cn("absolute top-2.5 h-4", r.v < 0 ? "rounded-l-[4px] bg-loss" : "rounded-r-[4px] bg-primary", r.me && "top-1.5 h-6")}
              style={{ left: `${r.v < 0 ? zero + (r.v / span) * 100 : zero}%`, width: `${(Math.abs(r.v) / span) * 100}%` }} />
          </span>
          <strong className={cn("num text-right", !r.me && "font-semibold")}>{format(r.v)}</strong>
        </li>
      ))}
    </ul>
  );
}

export function PlainTable({ label, head, rows, note }: { label: string; head: string[]; rows: { key: string; total?: boolean; cells: ReactNode[] }[]; note?: string }) {
  return (
    <>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
        <table className="num w-full min-w-[680px] text-right">
          <thead><tr className="text-[15px] text-muted-foreground">{head.map((h, i) => <th key={h} scope="col" className={cn("border-b border-foreground/25 py-3 pr-4 font-semibold last:pr-0", !i && "text-left")}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.key} className={cn(r.total && "font-bold")}>
              {r.cells.map((c, i) => i ? <td key={i} className="border-b border-border py-3 pr-4 whitespace-nowrap last:pr-0">{c}</td> : <th key={i} scope="row" className="border-b border-border py-3 pr-4 text-left font-semibold">{c}</th>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
      {note && <p className="mt-4 max-w-[80ch] text-[15px] text-muted-foreground">{note}</p>}
    </>
  );
}
