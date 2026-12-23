import { cn } from "@/lib/utils";

/** Bars from zero on one shared scale. `me` is the row the sentence is about; `quiet` is what it is compared with. */
export function ShareBars({ rows, max }: { rows: { k: string; v: number; me?: boolean; quiet?: boolean }[]; max?: number }) {
  const top = max ?? Math.max(...rows.map((r) => r.v));
  return (
    <ul className="num space-y-2.5">
      {rows.map((r) => (
        <li key={r.k} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[13rem_minmax(0,1fr)_4.5rem]">
          <span className={cn("leading-tight", r.me && "font-bold")}>{r.k}</span>
          <strong className="text-right sm:order-3">{r.v}%</strong>
          <span aria-hidden className="col-span-full h-5 sm:order-2 sm:col-span-1"><i className={cn("block h-full rounded-r-[4px]", r.quiet ? "bg-[#8d8a80]" : "bg-primary")} style={{ width: `${(r.v / top) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}
