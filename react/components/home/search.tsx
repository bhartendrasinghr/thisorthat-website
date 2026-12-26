"use client";

import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FundSearch } from "@/components/fund-search";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { type FundIndex, readIndex } from "@/lib/fund-index";
import { type Entry, PAGES, searchSite } from "@/lib/site-search";
import { cn } from "@/lib/utils";

const TRY = ["SIP", "Retirement", "Gold", "Home loan", "Global investing"];

// One copy of the fund list, fetched the first time either box is used.
let loading: Promise<FundIndex> | null = null;
const loadFunds = () => (loading ??= fetch("/fund-index.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(readIndex).catch((e) => { loading = null; throw e; }));

export function SiteSearch({ talks }: { talks: Entry[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState<FundIndex | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const groups = useMemo(() => searchSite(query, [...talks, ...PAGES], index?.funds ?? []), [query, talks, index]);
  const wake = () => { loadFunds().then(setIndex).catch(() => { /* the rest of the search still works */ }); };

  useEffect(() => {
    const focus = () => { input.current?.focus(); input.current?.scrollIntoView({ block: "center" }); };
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const slash = (e: KeyboardEvent) => {
      if (e.key !== "/" || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return;
      e.preventDefault();
      focus();
    };
    // The shared header's own buttons. On this page they are left for us to wire.
    const find = document.getElementById("openSearch"), burger = document.getElementById("burger");
    const menu = () => { const on = document.getElementById("menu")!.classList.toggle("open"); burger!.setAttribute("aria-expanded", String(on)); };
    find?.addEventListener("click", focus);
    burger?.addEventListener("click", menu);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", slash);
    if (location.hash === "#search") focus();
    return () => {
      find?.removeEventListener("click", focus);
      burger?.removeEventListener("click", menu);
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", slash);
    };
  }, []);

  return (
    <div>
      <div ref={box} className="relative">
        <Command shouldFilter={false} label="Search the site" className="overflow-visible bg-transparent" onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
          <div className="flex h-16 items-center gap-3 rounded-xl border border-input bg-background px-5 transition-colors focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/20">
            <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            <CommandPrimitive.Input ref={input} value={query} aria-label="Search funds, tools, research and conversations" placeholder="Search a fund or a topic"
              onValueChange={(v) => { setQuery(v); setOpen(true); }} onFocus={() => { wake(); setOpen(true); }}
              className="h-full min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted-foreground sm:text-[19px]" />
          </div>
          <div className={cn("absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-border bg-popover shadow-[0_16px_40px_-16px_rgb(26_24_19/0.28)]", (!open || query.trim().length < 2) && "hidden")}>
            <CommandList className="max-h-[min(460px,60vh)]">
              {groups.length === 0 && <p className="p-6 text-muted-foreground">Nothing matches that. Try another word, or <a href="ask.html" className="font-semibold text-primary underline underline-offset-4">look through the questions our guests answered</a>.</p>}
              {groups.map((g) => (
                <CommandGroup key={g.group} heading={g.group} className="p-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[14px]">
                  {g.items.map((r) => (
                    <CommandItem key={r.href} value={r.href} onSelect={() => { location.href = r.href; }} className="flex-col items-start gap-0 rounded-lg px-3 py-2.5 data-[selected=true]:bg-tint">
                      <span className="text-base leading-snug font-semibold">{r.title}</span>
                      {(r.note || r.why) && <span className="text-[14px] text-muted-foreground">{[r.note, r.why && `Talks about ${r.why}`].filter(Boolean).join(". ")}</span>}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </div>
        </Command>
      </div>
      <div role="group" aria-label="Try a search" className="mt-3 -ml-2.5 flex flex-wrap items-center">
        <span className="mx-2.5 text-[15px] text-muted-foreground">Try</span>
        {TRY.map((t, i) => <button key={t} type="button" onClick={() => { setQuery(t); wake(); setOpen(true); input.current?.focus(); }} className={cn("min-h-11 rounded-lg px-2.5 text-[15px] font-semibold underline decoration-foreground/25 underline-offset-[5px] hover:bg-white/70 hover:decoration-primary", i > 2 && "max-sm:hidden")}>{t}</button>)}
      </div>
    </div>
  );
}

export function HomeFundSearch() {
  const [index, setIndex] = useState<FundIndex | null>(null);
  const [failed, setFailed] = useState(false);
  return (
    <div onFocusCapture={() => { if (!index) loadFunds().then((i) => { setIndex(i); setFailed(false); }).catch(() => setFailed(true)); }}>
      <FundSearch index={index} failed={failed} category={null} onCategory={() => {}} browse={false} placeholder="Type a fund or fund house" onPick={(f) => { location.href = `funds.html?fund=${f.code}`; }} />
    </div>
  );
}
