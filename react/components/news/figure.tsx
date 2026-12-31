import { ArrowRight } from "lucide-react";
import { NewsIcon } from "@/components/news/icons";
import type { Figure } from "@/lib/news";
import { cn } from "@/lib/utils";

/** The picture in a story. Every number is written out, so nothing depends on reading a bar's length. */
export function NewsFigure({ f }: { f: Figure }) {
  const top = f.type === "bars" ? Math.max(...f.rows.map((r) => r.v)) : 0;
  return (
    <figure className={"num rounded-2xl border border-border p-5 sm:p-7"}>
      <figcaption className="text-xl leading-snug font-bold tracking-tight text-balance">{f.title}</figcaption>
      {f.type === "bars" && (
        <ul className="mt-5 !list-none space-y-4 !pl-0">
          {f.rows.map((r) => (
            <li key={r.k}>
              <span className="flex items-baseline justify-between gap-4 text-base leading-snug"><span>{r.k}</span><strong className="shrink-0 text-lg">{r.show}</strong></span>
              <span aria-hidden className="mt-1.5 block h-4"><i className={cn("block h-full rounded-r-[4px]", r.quiet ? "bg-[#8d8a80]" : "bg-primary")} style={{ width: `${(r.v / top) * 100}%` }} /></span>
            </li>
          ))}
        </ul>
      )}
      {f.type === "table" && (
        <table className="mt-4 w-full !min-w-0 border-collapse text-left !text-base leading-snug">
          <thead><tr>{f.head.map((h, i) => <th key={h} scope="col" className={cn("border-b border-foreground/30 py-2.5 pr-3 align-bottom font-semibold text-muted-foreground", i > 0 && (f.head.length === 2 ? "w-1/2" : "w-[29%]"))}>{h}</th>)}</tr></thead>
          <tbody>{f.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => i === 0 ? <th key={i} scope="row" className="border-b border-border py-3 pr-3 align-top font-normal">{c}</th> : <td key={i} className={"border-b border-border py-3 pr-3 align-top font-semibold"}>{c}</td>)}</tr>)}</tbody>
        </table>
      )}
      {f.type === "timeline" && (
        <ol className="mt-5 !list-none !pl-0">
          {f.rows.map(([d, t], i) => (
            <li key={d + t} className="relative grid gap-x-5 pb-5 pl-7 last:pb-0 sm:grid-cols-[8.5rem_1fr]">
              {i < f.rows.length - 1 && <span aria-hidden className="absolute top-3 bottom-[-0.5rem] left-[5px] w-0.5 bg-border" />}
              <span aria-hidden className="absolute top-1.5 left-0 size-3 rounded-full bg-primary" />
              <strong className="text-base leading-snug">{d}</strong><span className="text-base leading-snug">{t}</span>
            </li>
          ))}
        </ol>
      )}
      {f.type === "pairs" && (() => {
        const top = Math.max(...f.rows.flatMap((r) => [r.a, r.b]));
        return (
          <>
            <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-base">{f.legend.map((l, i) => <span key={l} className="flex items-center gap-2"><i aria-hidden className={cn("size-3 rounded-[3px]", i ? "bg-(--chart-2)" : "bg-primary")} />{l}</span>)}</p>
            {/* Lying down on a phone, where eight pairs of columns would be too thin to label. */}
            <ul className="mt-5 !list-none space-y-4 !pl-0 sm:hidden">
              {f.rows.map((r) => <li key={r.k} className="grid grid-cols-[3rem_1fr] items-center gap-3 text-[15px]"><span>{r.k}</span><span className="space-y-0.5">{[r.a, r.b].map((v, i) => <span key={i} className="flex items-center gap-2"><i aria-hidden className={cn("h-3 shrink-0 rounded-r-[4px]", i ? "bg-(--chart-2)" : "bg-primary")} style={{ width: `${(v / top) * 74}%` }} /><b className="leading-tight">{v.toFixed(1)}</b></span>)}</span></li>)}
            </ul>
            <ul className="mt-7 hidden h-72 !list-none items-stretch gap-4 !pl-0 sm:flex">
              {f.rows.map((r) => <li key={r.k} className="!m-0 flex flex-1 flex-col text-center text-[15px]"><span className="flex min-h-0 flex-1 items-end gap-0.5 border-b border-foreground/30">{[r.a, r.b].map((v, i) => <span key={i} className="flex h-full flex-1 flex-col justify-end"><b className="text-[13px] leading-tight tracking-tight">{v.toFixed(1)}</b><i aria-hidden className={cn("mt-1 block rounded-t-[4px]", i ? "bg-(--chart-2)" : "bg-primary")} style={{ height: `${(v / top) * 88}%` }} /></span>)}</span><span className="pt-2">{r.k}</span></li>)}
            </ul>
            <p className="mt-3 text-[15px] text-muted-foreground">In {f.unit}.</p>
          </>
        );
      })()}
      {f.type === "change" && (
        <ul className="mt-5 !list-none divide-y divide-border !pl-0">
          {f.rows.map((r) => (
            <li key={r.k} className="!m-0 grid grid-cols-[2.75rem_1fr] gap-x-4 py-5 first:pt-0 last:pb-0">
              <span className="row-span-2 grid size-11 place-items-center rounded-full bg-tint"><NewsIcon name={r.icon} className="size-5" /></span>
              <span className="text-base text-muted-foreground">{r.k}</span>
              <span className="mt-1 grid gap-x-4 gap-y-1 text-lg leading-snug sm:grid-cols-[1fr_1.25rem_1fr] sm:items-center">
                <span className="text-muted-foreground"><span className="sr-only">{f.head?.[0] ?? "Before"}: </span>{r.was}</span><ArrowRight aria-hidden className="size-5 rotate-90 text-primary sm:rotate-0" /><strong className="text-xl"><span className="sr-only">{f.head?.[1] ?? "Now"}: </span>{r.now}</strong>
              </span>
            </li>
          ))}
        </ul>
      )}
      {f.type === "cards" && (
        <ul className="mt-5 grid !list-none gap-3 !pl-0 sm:grid-cols-2">
          {f.rows.map((r) => <li key={r.k} className="!m-0 rounded-xl bg-muted p-5"><NewsIcon name={r.icon} className="size-6 text-primary" /><strong className="mt-3 block text-lg leading-snug">{r.k}</strong><span className="mt-1 block text-base leading-snug text-[#4d4b45]">{r.t}</span></li>)}
        </ul>
      )}
      {f.type === "paths" && f.rows.map((p) => (
        <div key={p.name} className="mt-6 border-t border-border pt-5 first-of-type:border-0 first-of-type:pt-0">
          <strong className="block text-lg">{p.name}</strong>
          <ol className="mt-4 grid !list-none gap-5 !pl-0 sm:auto-cols-fr sm:grid-flow-col sm:gap-4">
            {p.steps.map((x, i) => (
              <li key={x.k} className="relative !m-0 grid grid-cols-[3rem_1fr] gap-x-4 sm:block">
                {i < p.steps.length - 1 && <span aria-hidden className="absolute top-12 -bottom-5 left-6 w-0.5 bg-border sm:top-6 sm:-right-4 sm:bottom-auto sm:left-12 sm:h-0.5 sm:w-auto" />}
                <span className="relative grid size-12 place-items-center rounded-full bg-primary text-white"><NewsIcon name={x.icon} className="size-5" /></span>
                <span className="sm:mt-3 sm:block"><strong className="block text-base leading-snug">{x.k}</strong><span className="mt-0.5 block text-base leading-snug text-[#4d4b45]">{x.t}</span></span>
              </li>
            ))}
          </ol>
        </div>
      ))}
      {f.type === "ranges" && (
        <ul className="mt-5 !list-none space-y-4 !pl-0">
          {f.rows.map((r) => (
            <li key={r.k} className="!m-0 grid gap-x-5 gap-y-1.5 text-base sm:grid-cols-[9.5rem_1fr_6.5rem] sm:items-center">
              <span className="flex justify-between gap-4">{r.k}<strong className="sm:hidden">{r.from} to {r.to}{f.unit}</strong></span>
              <span aria-hidden className="relative h-5 rounded-[4px] bg-muted"><i className="absolute inset-y-0 rounded-[4px] bg-primary" style={{ left: `${(r.from / f.max) * 100}%`, width: `${((r.to - r.from) / f.max) * 100}%` }} /></span>
              <strong className="hidden text-right sm:block">{r.from} to {r.to}{f.unit}</strong>
            </li>
          ))}
        </ul>
      )}
      {f.note && <p className="mt-4 text-[15px] leading-snug text-muted-foreground">{f.note}</p>}
    </figure>
  );
}
