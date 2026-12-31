import { NewsIcon } from "@/components/news/icons";
import type { Cover } from "@/lib/news";
import { cn } from "@/lib/utils";

const TONE = { blue: "bg-primary text-white", ink: "bg-foreground text-white", tint: "bg-tint text-foreground" };

/** The picture at the top of a story. It is drawn from the story's own facts and sized from its own width,
 *  so one drawing serves the page, a card and the share image. Small words drop out on a card. */
export function NewsCover({ c, className }: { c: Cover; className?: string }) {
  const dark = c.tone !== "tint", soft = dark ? "text-white/75" : "text-muted-foreground";
  return (
    <div role="img" aria-label={c.alt} className={cn("@container relative aspect-video w-full overflow-hidden", TONE[c.tone], className)}>
      {c.type === "pairs" && (() => {
        const top = Math.max(...c.rows.flatMap((r) => [r.a, r.b])), last = c.rows.length - 1;
        return (
          <div className="absolute inset-0 flex flex-col px-[6cqw] pt-[5cqw]">
            <div className="num flex gap-[7cqw]">
              {([["a", "bg-white"], ["b", "bg-marigold"]] as const).map(([s, dot], i) => (
                <p key={s} className="text-[7.4cqw] leading-none font-bold tracking-tight">{c.rows[last][s]}<span className="text-[3.6cqw]"> {c.unit}</span>
                  <span className={cn("mt-[1.4cqw] flex items-center gap-[1.2cqw] text-[max(13px,2.3cqw)] font-semibold tracking-normal", soft)}><i className={cn("size-[2cqw] rounded-full", dot)} />{c.legend[i]}</span></p>
              ))}
            </div>
            <div className="mt-[4cqw] flex min-h-0 flex-1 items-end gap-[2.4cqw]">
              {c.rows.map((r) => <span key={r.k} className="flex h-full flex-1 items-end gap-[0.4cqw]"><i className="flex-1 rounded-t-[0.8cqw] bg-white" style={{ height: `${(r.a / top) * 100}%` }} /><i className="flex-1 rounded-t-[0.8cqw] bg-marigold" style={{ height: `${(r.b / top) * 100}%` }} /></span>)}
            </div>
          </div>
        );
      })()}
      {c.type === "change" && (
        <>
          <NewsIcon name={c.icon} thin className={cn("absolute -right-[5cqw] -bottom-[7cqw] size-[50cqw]", dark ? "text-white/15" : "text-primary/15")} />
          <div className="num absolute inset-0 flex flex-col justify-center px-[6cqw]">
            <p className={cn("text-[7cqw] leading-none font-semibold line-through decoration-[0.5cqw]", soft)}>{c.was}</p>
            <p className={cn("mt-[2.4cqw] text-[19cqw] leading-none font-bold tracking-[-0.04em]", dark ? "text-marigold" : "text-primary")}>{c.now}</p>
            <p className="mt-[2.4cqw] text-[4.4cqw] leading-tight font-semibold">{c.what}</p>
          </div>
        </>
      )}
      {c.type === "icons" && (
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-2 gap-[2.4cqw] p-[5cqw]">
          {c.icons.map((n, i) => <span key={n} className={cn("grid place-items-center rounded-[2.4cqw]", i === 0 ? "bg-primary text-white" : i === 4 ? "bg-foreground text-white" : dark ? "bg-white/10" : "bg-white text-primary")}><NewsIcon name={n} className="size-[10cqw]" /></span>)}
        </div>
      )}
      {c.type === "gather" && (() => {
        const n = c.icons.length, y = (i: number) => 8 + (i / (n - 1)) * 40.25;
        return (
          <>
            <svg aria-hidden viewBox="0 0 100 56.25" className="absolute inset-0 size-full">{c.icons.map((k, i) => <path key={k} d={`M${i % 2 ? 24 : 13} ${y(i)} C38 ${y(i)} 36 28.1 54 28.1`} fill="none" stroke="currentColor" strokeWidth="0.35" opacity="0.5" />)}</svg>
            {c.icons.map((k, i) => <span key={k} className={cn("absolute grid size-[8.6cqw] -translate-1/2 place-items-center rounded-full", dark ? "bg-white text-primary" : "bg-primary text-white")} style={{ left: `${i % 2 ? 24 : 13}%`, top: `${(y(i) / 56.25) * 100}%` }}><NewsIcon name={k} className="size-[4.4cqw]" /></span>)}
            <div className="absolute top-1/2 left-[54%] flex aspect-square w-[37cqw] -translate-y-1/2 flex-col justify-center rounded-[3cqw] bg-marigold p-[3.6cqw] text-foreground">
              <strong className="num text-[17cqw] leading-[0.9] tracking-[-0.04em]">{c.big}</strong><span className="mt-[1.6cqw] text-[4cqw] leading-tight font-bold">{c.small}</span>
            </div>
          </>
        );
      })()}
    </div>
  );
}
