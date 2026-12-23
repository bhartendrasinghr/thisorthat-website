"use client";

import { ArrowRight, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Command as CommandPrimitive } from "cmdk";
import { asksForAdvice, type Fund, type FundIndex, searchFunds } from "@/lib/fund-index";
import { cn } from "@/lib/utils";

const COMMON = ["Flexi Cap Fund", "Large Cap Fund", "Mid Cap Fund", "Small Cap Fund", "ELSS", "Index Funds", "Liquid Fund", "Corporate Bond Fund"];

export function FundSearch({ index, failed, category, onCategory, onPick, placeholder, browse }: {
  index: FundIndex | null; failed: boolean; category: string | null; placeholder: string; browse: boolean;
  onCategory: (c: string | null) => void; onPick: (f: Fund) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const found = useMemo(() => (index ? searchFunds(index, query, category) : []), [index, query, category]);
  const advice = asksForAdvice(query);
  const showPanel = open && index && (advice || query.trim() !== "" || category !== null);

  useEffect(() => {
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const categories = index
    ? showAll ? index.categories : COMMON.flatMap((n) => index.categories.filter((c) => c.name === n))
    : [];

  return (
    <div>
      <div ref={box} className="relative max-w-[920px]">
        <Command shouldFilter={false} label="Search funds" className="overflow-visible bg-transparent"
          onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
          <div className="flex h-16 items-center gap-3 rounded-xl border border-input bg-background pr-2 pl-5 transition-colors focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/20">
            <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            {category && (
              <button type="button" onClick={() => { onCategory(null); input.current?.focus(); }}
                className="flex h-9 max-w-[45%] shrink-0 items-center gap-1.5 rounded-md bg-tint px-2.5 text-[15px] font-semibold text-primary">
                <span className="truncate">{category}</span><X aria-hidden className="size-4 shrink-0" />
                <span className="sr-only">Remove category</span>
              </button>
            )}
            <CommandPrimitive.Input data-search="q" ref={input} value={query} aria-label="Search any fund by name"
              onValueChange={(v) => { setQuery(v); setOpen(true); }} onFocus={() => setOpen(true)}
              placeholder={category ? "Type to narrow" : placeholder}
              className="h-full min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted-foreground sm:text-[19px]" />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); input.current?.focus(); }}
                className="grid size-11 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                <X aria-hidden className="size-5" />
              </button>
            )}
          </div>

          <div className={cn("absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-border bg-popover shadow-[0_16px_40px_-16px_rgb(26_24_19/0.28)]", !showPanel && "hidden")}>
            {advice ? (
              <div className="p-6">
                <p className="text-lg font-bold">That one we can&rsquo;t answer.</p>
                <p className="mt-1 max-w-[56ch] text-[15px] text-muted-foreground">
                  Choosing a fund for you is advice, and it needs a registration we do not hold. What this page can do is show
                  you what any fund actually did.
                </p>
                <a href="money-person.html" className="mt-4 inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
                  Ask someone who is registered <ArrowRight aria-hidden className="size-4" />
                </a>
              </div>
            ) : (
              <CommandList className="max-h-[min(420px,56vh)]">
                {found.length === 0 && <p className="p-6 text-[15px] text-muted-foreground">No fund matches that. Try the fund house, or fewer words.</p>}
                {found.length > 0 && (
                  <CommandGroup heading={`${found.length === 200 ? "First 200" : found.length} ${found.length === 1 ? "fund" : "funds"}, A to Z`}
                    className="p-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[13px]">
                    {found.map((f) => (
                      <CommandItem key={f.code} value={f.code} data-pick={f.code}
                        onSelect={() => { onPick(f); setQuery(""); setOpen(false); onCategory(null); input.current?.blur(); }}
                        className="flex-col items-start gap-0 rounded-lg px-3 py-2.5 data-[selected=true]:bg-tint">
                        <span className="text-base font-semibold">{f.name}</span>
                        <span className="text-[14px] text-muted-foreground">{f.category}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </CommandList>
            )}
          </div>
        </Command>
      </div>

      {failed && <p role="alert" className="mt-4 text-[15px] text-destructive">The fund list did not load. Refresh the page to try again.</p>}

      {browse && <div className="mt-5 -ml-2.5 flex min-h-11 flex-wrap items-center gap-x-1 gap-y-1" aria-label="Browse by category" role="group">
        <span className="mr-1 ml-2.5 text-[15px] text-muted-foreground">Or browse</span>
        {categories.map((c) => (
          <button key={c.name} type="button" aria-pressed={category === c.name}
            onClick={() => { onCategory(category === c.name ? null : c.name); setQuery(""); setOpen(true); input.current?.focus(); }}
            className="min-h-10 rounded-lg px-2.5 text-[15px] font-semibold underline decoration-foreground/25 underline-offset-[5px] transition-colors hover:bg-white/70 hover:decoration-primary aria-pressed:bg-primary aria-pressed:text-white aria-pressed:no-underline">
            {c.name.replace(/ Funds?$/, "")} <span className="num font-normal opacity-70">{c.count}</span>
          </button>
        ))}
        {index && (
          <button type="button" onClick={() => setShowAll(!showAll)} aria-expanded={showAll}
            className="min-h-10 rounded-lg px-2.5 text-[15px] font-semibold text-primary hover:bg-white/70">
            {showAll ? "Show fewer" : `All ${index.categories.length} categories`}
          </button>
        )}
      </div>}
    </div>
  );
}
