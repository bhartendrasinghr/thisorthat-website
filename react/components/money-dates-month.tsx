"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { at } from "@/components/money-dates-parts";
import { Button } from "@/components/ui/button";
import { fullDate } from "@/lib/format";
import { addDays, addMonths, isDeadline, type MoneyDate, monthGrid, shortLabel, type Who } from "@/lib/money-dates";
import { cn } from "@/lib/utils";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const name = (month: string, year = true) => new Date(at(`${month}-01`)).toLocaleDateString("en-IN", { month: "long", ...(year && { year: "numeric" }), timeZone: "UTC" });
const dates = (n: number) => `${n} ${n === 1 ? "date" : "dates"}`;
/** Filled for a deadline, hollow for news, so the difference doesn't rest on colour. */
const Mark = ({ solid }: { solid: boolean }) => <span aria-hidden className={cn("inline-block size-2 shrink-0 border-2 border-current", solid ? "bg-current" : "rounded-full")} />;

type Props = {
  items: MoneyDate[]; who: Who[]; today: string; from: string; repeats: boolean;
  month: string; day: string; onMove: (month: string, day: string) => void;
  /** Draws the dates under the calendar. */ list: (items: MoneyDate[]) => ReactNode;
};

/** The reader's dates on a month calendar, with the same dates written out underneath. */
export function MonthView({ items, who, today, from, repeats, month, day, onMove, list }: Props) {
  const now = from.slice(0, 7);
  const min = items.length && items[0].date.slice(0, 7) < now ? items[0].date.slice(0, 7) : now;
  const last = items.at(-1)?.date.slice(0, 7) ?? now, max = last > now ? last : now;
  const shown = month < min ? min : month > max ? max : month;
  const inMonth = items.filter((d) => d.date.startsWith(shown));
  const on = (date: string) => inMonth.filter((d) => d.date === date);
  const picked = day.startsWith(shown) ? day : "";
  const listed = picked ? on(picked) : inMonth;
  const nextUp = items.find((d) => d.date.slice(0, 7) > shown);

  // Buttons that vanish once pressed hand the focus on, so keyboard readers keep their place.
  // One day at a time takes the Tab key. The arrow keys move between days.
  const [cursor, setCursor] = useState("");
  const tab = cursor.startsWith(shown) ? cursor : picked || inMonth[0]?.date || `${shown}-01`;
  const grid = useRef<HTMLTableElement>(null), title = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${tab}"]`)?.focus();
  }, [tab]);

  const go = (m: string) => { if (m >= min && m <= max) { setCursor(""); onMove(m, ""); } };
  const keys = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const week = new Date(at(tab)).getUTCDay();
    const moves: Record<string, () => string> = { ArrowLeft: () => addDays(tab, -1), ArrowRight: () => addDays(tab, 1), ArrowUp: () => addDays(tab, -7), ArrowDown: () => addDays(tab, 7), Home: () => addDays(tab, -week), End: () => addDays(tab, 6 - week), PageUp: () => addMonths(tab, -1), PageDown: () => addMonths(tab, 1) };
    const to = moves[e.key]?.();
    if (!to) return;
    e.preventDefault();
    const m = to.slice(0, 7);
    if (to === tab || m < min || m > max) return;
    moved.current = true;
    setCursor(to);
    if (m !== shown) onMove(m, "");
  };
  const step = (n: number) => addMonths(`${shown}-01`, n).slice(0, 7);
  const arrow = (n: -1 | 1) => {
    const m = step(n), off = m < min || m > max, Icon = n < 0 ? ChevronLeft : ChevronRight;
    return <Button type="button" variant="outline" aria-disabled={off} onClick={() => go(m)} aria-label={off ? `No ${n < 0 ? "earlier" : "later"} dates` : `Go to ${name(m)}`} className={cn("size-11", off && "cursor-default opacity-40")}><Icon aria-hidden className="size-5" /></Button>;
  };

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center gap-2">
        <h3 id="md-month" aria-live="polite" className="num sm:order-first mr-auto basis-full text-2xl font-bold sm:basis-auto">{name(shown)}</h3>
        {arrow(-1)}{arrow(1)}
        {shown !== now && <Button type="button" variant="outline" onClick={() => { moved.current = true; go(now); }} className="h-11 px-4 text-base font-semibold sm:order-first">This month</Button>}
      </div>
      <table ref={grid} role="grid" aria-labelledby="md-month" onKeyDown={keys} className="num mt-4 w-full table-fixed border-collapse bg-background">
        <thead><tr>{DAYS.map((d) => <th key={d} scope="col" className="border border-border py-2 text-center text-[13px] font-semibold text-muted-foreground sm:px-2 sm:text-left"><span className="sr-only">{d}</span><span aria-hidden>{d.slice(0, 3)}</span></th>)}</tr></thead>
        <tbody>
          {monthGrid(shown).map((row, r) => (
            <tr key={r}>
              {row.map((date, c) => {
                if (!date) return <td key={c} className="border border-border bg-muted" />;
                const its = on(date), act = its.filter(isDeadline).length, sel = date === picked;
                const groups = [...its.reduce((g, d) => { const k = shortLabel(d, who), was = g.get(k); return g.set(k, { n: (was?.n ?? 0) + 1, solid: (was?.solid ?? false) || isDeadline(d) }); }, new Map<string, { n: number; solid: boolean }>())];
                const said = its.length ? `, ${dates(its.length)}${act ? `, ${act} to act on` : ", news only"}` : "";
                return (
                  <td key={c} aria-selected={sel} className="border border-border p-0 align-top">
                    <button
                      type="button" data-day={date} tabIndex={date === tab ? 0 : -1} aria-current={date === today ? "date" : undefined}
                      onClick={() => { setCursor(date); onMove(shown, sel ? "" : date); }}
                      className={cn("relative flex h-14 w-full flex-col items-center gap-1 p-1 focus-visible:z-10 sm:h-20 sm:items-start sm:p-2", sel ? "bg-foreground text-white" : its.length ? "hover:bg-muted" : "text-muted-foreground hover:bg-muted")}
                    >
                      <span className="sr-only">{fullDate(at(date))}{said}</span>
                      <span aria-hidden className={cn("grid h-7 min-w-7 place-items-center rounded-lg px-1 text-[15px] leading-none", its.length > 0 && "font-bold", date === today && "border-2 border-current font-bold")}>{Number(date.slice(8))}</span>
                      <span aria-hidden className="flex gap-0.5 sm:hidden">{its.slice(0, 3).map((d) => <Mark key={d.id} solid={isDeadline(d)} />)}</span>
                      <span aria-hidden className="hidden w-full text-left text-[13px] leading-tight sm:block">
                        {groups.slice(0, groups.length > 2 ? 1 : 2).map(([k, g]) => <span key={k} className="flex items-center gap-1.5 py-0.5"><Mark solid={g.solid} /><span className={cn("truncate", g.solid && "font-semibold")}>{k}</span>{g.n > 1 && <span>{g.n}</span>}</span>)}
                        {groups.length > 2 && <span className="block pl-3.5">and {groups.length - 1} more</span>}
                      </span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-muted-foreground">
        <span className="inline-flex items-center gap-2"><Mark solid />You may need to act</span>
        <span className="inline-flex items-center gap-2"><Mark solid={false} />Good to know</span>
        {today && <span className="inline-flex items-center gap-2"><span aria-hidden className="size-4 rounded border-2 border-current" />Today</span>}
      </p>
      {repeats && <p className="mt-1 text-[15px] text-muted-foreground">Dates that repeat every month show here for up to a year. The list shows only the next one.</p>}

      <div className="mt-8 flex flex-wrap items-center gap-x-5 pb-3">
        <h3 ref={title} tabIndex={-1} aria-live="polite" id="md-picked" className="num outline-none text-xl font-bold">{picked ? fullDate(at(picked)) : `All of ${name(shown, false)}`}{listed.length > 0 && <span className="font-normal text-muted-foreground"> ({listed.length})</span>}</h3>
        {picked && <button type="button" onClick={() => { onMove(shown, ""); title.current?.focus(); }} className="min-h-11 font-semibold text-primary hover:underline">Show all of {name(shown, false)}</button>}
      </div>
      {listed.length ? list(listed) : (
        <div className="border-t border-foreground/20 pt-4">
          <p className="text-lg">{picked ? "Nothing on your list for this day." : `Nothing on your list in ${name(shown, false)}.`}</p>
          {!picked && nextUp && <button type="button" onClick={() => { go(nextUp.date.slice(0, 7)); title.current?.focus(); }} className="min-h-11 font-semibold text-primary hover:underline">Go to your next date, {fullDate(at(nextUp.date))}</button>}
        </div>
      )}
    </div>
  );
}
