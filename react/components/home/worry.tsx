"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SLIPS: [string, string][] = [["Should I stop my SIP in a crash?", "-2deg"], ["Should I buy a house or keep renting?", "1.3deg"], ["When can I retire?", "-0.8deg"], ["How do I talk to my partner about money?", "1.9deg"], ["Mandi mein kya karein?", "-1.5deg"], ["How much health insurance do I need?", "1deg"]];

/** The question crosses to ask.html in this tab's own storage, never in the address, so analytics cannot see it. */
function hand(q: string) {
  try { if (q) sessionStorage.setItem("ask-q", q); else sessionStorage.removeItem("ask-q"); } catch { /* storage blocked: the page still opens */ }
}

export function Worry() {
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    hand(String(new FormData(e.currentTarget).get("q") ?? "").trim());
    location.href = "ask.html";
  };
  return (
    <section id="ask" aria-labelledby="askH" className="scroll-mt-[72px] overflow-hidden bg-[#fff0c2]">
      <div className="shell py-16 lg:py-20">
        <h2 id="askH" className="text-[clamp(40px,5.4vw,68px)] leading-[1.02] font-bold tracking-[-0.035em]">What’s your money worry?</h2>
        <p className="mt-4 max-w-[52ch] text-lg text-[#3d3a32] sm:text-xl">You’re not the only one with it. Type it here and hear what guests on our show said about it, from that exact minute.</p>
        <form onSubmit={send} role="search" className="mt-7 grid max-w-[860px] gap-2 sm:grid-cols-[1fr_auto]">
          <label htmlFor="askQ" className="sr-only">Your money question, in English or Hinglish</label>
          <Input id="askQ" name="q" type="search" maxLength={200} autoComplete="off" enterKeyHint="search" placeholder="Should I stop my SIP in a crash?" className="h-16 rounded-[10px] border-foreground bg-white px-5 text-lg shadow-none md:text-xl" />
          <Button type="submit" className="h-14 rounded-[10px] px-10 text-lg font-semibold sm:h-16">Ask</Button>
        </form>
        <ul aria-label="Questions people ask" className="mt-8 flex flex-wrap gap-3 sm:gap-4">
          {SLIPS.map(([q, tilt]) => (
            <li key={q} style={{ rotate: tilt }} className="transition-transform duration-200 hover:-translate-y-1">
              <a href="ask.html" data-ga-event="ask_slip" onClick={() => hand(q)} className="block min-h-12 rounded-[3px] border border-[#e3cf8d] bg-white px-4 py-3 text-[17px] font-medium hover:border-primary hover:text-primary sm:px-5">{q}</a>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-[15px] text-[#5c5a54]">For education, not advice. Your question stays on your device.</p>
      </div>
    </section>
  );
}
