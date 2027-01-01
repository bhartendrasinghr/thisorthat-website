"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AMOUNTS, ONE_PLACE, ONE_PLACE_SOURCE, PLACES, placesFor, planText, READ_ON, WHO, type Who } from "@/lib/forgotten-money";
import { track } from "@/lib/format";

const out = { target: "_blank", rel: "noopener noreferrer" };
const link = "font-semibold text-primary underline underline-offset-4";
const pick = "flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 text-lg font-semibold hover:border-primary has-checked:border-primary has-checked:bg-tint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary";

/** Say whose money it is and what turned up at home, and get the official places to search. Nothing picked is kept or sent. */
export function ForgottenMoney() {
  const [who, setWho] = useState<Who>("me");
  const [clues, setClues] = useState<string[]>([]);
  const [said, setSaid] = useState("");
  const places = placesFor(clues);
  const change = (f: () => void) => { f(); setSaid(""); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(planText(who, clues)); setSaid("Copied. Paste it in a message or your notes."); track("forgotten_money_copied", {}); }
    catch { setSaid("This browser didn’t let us copy. You can print this page instead."); }
  };

  return (
    <>
      <section className="shell grid gap-10 pb-16 lg:grid-cols-[5fr_7fr] lg:gap-14" aria-label="Find where to look">
        <div className="space-y-8 self-start lg:sticky lg:top-28">
          <fieldset>
            <legend className="text-2xl font-bold">Whose money are you looking for?</legend>
            <div className="mt-4 space-y-2">{WHO.map(([id, label]) => <label key={id} className={pick}><input type="radio" name="who" checked={who === id} onChange={() => change(() => setWho(id))} className="size-5 shrink-0 accent-primary" />{label}</label>)}</div>
          </fieldset>
          <fieldset>
            <legend className="text-2xl font-bold">What have you found at home?</legend>
            <p className="mt-1 text-muted-foreground">Tick all that fit. If you have found nothing, leave these empty and check all five places.</p>
            <div className="mt-4 space-y-2">{PLACES.map((p) => <label key={p.id} className={pick}><input type="checkbox" checked={clues.includes(p.id)} onChange={(e) => change(() => setClues(e.target.checked ? [...clues, p.id] : clues.filter((c) => c !== p.id)))} className="size-5 shrink-0 accent-primary" />{p.clue}</label>)}</div>
          </fieldset>
          <p className="text-muted-foreground">What you tick here isn’t saved or sent to us.</p>
        </div>

        <div>
          <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-[42px]">Where to look</h2>
          <p role="status" className="mt-2 text-lg text-muted-foreground">{places.length === 1 ? "1 place to check" : `${places.length} places to check`}</p>
          <p className="mt-5 max-w-[56ch] rounded-lg bg-tint px-5 py-4 text-lg">{WHO.find(([id]) => id === who)![2]}</p>
          <ol className="mt-2 divide-y divide-border">
            {places.map((p) => (
              <li key={p.id} className="py-8">
                <h3 className="text-2xl font-bold">{p.title}</h3>
                <p className="mt-2 max-w-[60ch] text-lg">{p.why}</p>
                <h4 className="mt-5 font-bold">Keep ready</h4>
                <p className="mt-1 max-w-[60ch]">{p.ready}</p>
                <h4 className="mt-5 font-bold">What to do</h4>
                <ol className="mt-1 max-w-[60ch] list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-muted-foreground">{p.look.map((x) => <li key={x} className="pl-1">{x}</li>)}</ol>
                <p className="mt-5 font-semibold">{p.claim}</p>
                <Button asChild className="mt-4 h-auto min-h-12 px-5 text-base font-semibold whitespace-normal"><a href={p.go[1]} {...out}>{p.go[0]}<ExternalLink aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a></Button>
                <p className="mt-4 text-muted-foreground">Source: {p.sources.map(([label, url], i) => <span key={url}>{i > 0 && ", "}<a href={url} {...out} className={link}>{label}</a></span>)}. Read on {READ_ON}.</p>
              </li>
            ))}
          </ol>
          <div className="border-t border-border pt-8">
            <Button variant="outline" onClick={copy} className="h-auto min-h-12 px-5 text-base font-semibold">{said.startsWith("Copied") ? <Check aria-hidden /> : <Copy aria-hidden />}Copy this list</Button>
            <p role="status" className="mt-3 font-semibold empty:hidden">{said}</p>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted" aria-labelledby="fm-how">
        <div className="shell grid gap-10 py-16 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 id="fm-how" className="text-3xl font-bold tracking-tight">How much is lying unclaimed</h2>
            <dl className="mt-6 divide-y divide-border border-y border-border">
              {[["Public sector banks", "₹60,518 crore", "31 January 2026"], ["Insurance companies", "₹8,974 crore", "28 February 2026"], ["Mutual funds", "₹3,749 crore", "28 February 2026"]].map(([name, sum, day]) => (
                <div key={name} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4"><dt className="text-lg">{name}<span className="block text-base text-muted-foreground">As on {day}</span></dt><dd className="text-2xl font-bold tabular-nums">{sum}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-muted-foreground">The bank figure is what these banks had moved to the Reserve Bank’s fund. Source: <a href={AMOUNTS[1]} {...out} className={link}>{AMOUNTS[0]}</a>.</p>
          </div>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Be careful who you pay</h2>
            <p className="mt-4 max-w-[52ch] text-lg">Someone may call and say they have found money in your name, and ask for a fee to release it. Don’t pay, and don’t share an OTP. Open the official site yourself and search there.</p>
            <p className="mt-4"><a href="/check-before-you-send-money.html" className={`${link} inline-flex min-h-11 items-center text-lg`}>Check before you send money</a></p>
            <h3 className="mt-6 text-xl font-bold">One site for most of these</h3>
            <p className="mt-2 max-w-[52ch] text-lg">In May 2026 the government opened <a href={ONE_PLACE[1]} {...out} className={link}>{ONE_PLACE[0]}</a>. It brings together the searches for bank deposits, insurance, mutual funds, shares and dividends. Its announcement doesn’t mention PF. Source: <a href={ONE_PLACE_SOURCE[1]} {...out} className={link}>{ONE_PLACE_SOURCE[0]}</a>.</p>
          </div>
        </div>
      </section>
    </>
  );
}
