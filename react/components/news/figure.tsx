import type { Figure } from "@/lib/news";
import { cn } from "@/lib/utils";

/** The picture in a story. Every number is written out, so nothing depends on reading a bar's length. */
export function NewsFigure({ f, plain }: { f: Figure; /** Inside a panel that already has an edge. */ plain?: boolean }) {
  const top = f.type === "bars" ? Math.max(...f.rows.map((r) => r.v)) : 0;
  return (
    <figure className={cn("num", !plain && "rounded-2xl border border-border p-5 sm:p-7")}>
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
      {f.note && <p className="mt-4 text-[15px] leading-snug text-muted-foreground">{f.note}</p>}
    </figure>
  );
}
