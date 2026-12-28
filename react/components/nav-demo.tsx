"use client";

import { useId, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { inr } from "@/lib/format";

const PAID = 5000, BOUGHT = 50, UNITS = PAID / BOUGHT;

/** Move today's unit price and see what the same 100 units are worth. In Hindi, for the starter guide. */
export function NavDemo() {
  const [nav, setNav] = useState(55);
  const id = useId(), worth = UNITS * nav, change = worth - PAID;
  const said = change === 0 ? "न फ़ायदा, न नुकसान" : `₹${inr(Math.abs(change))} का ${change > 0 ? "फ़ायदा" : "नुकसान"}`;
  return (
    <div className="grid overflow-hidden rounded-xl border border-border bg-background lg:grid-cols-[5fr_7fr]">
      <div className="p-6 sm:p-8">
        <p className="text-lg">आपने <strong className="num">₹{inr(PAID)}</strong> लगाए। उस दिन एक यूनिट की कीमत <strong className="num">₹{BOUGHT}</strong> थी। आपको <strong className="num">{UNITS} यूनिट</strong> मिलीं।</p>
        <div className="mt-6 flex items-baseline justify-between gap-4">
          <span id={id} className="font-semibold">आज एक यूनिट की कीमत</span>
          <span className="num text-2xl font-bold">₹{nav}</span>
        </div>
        <Slider value={[nav]} min={25} max={100} step={1} onValueChange={([n]) => setNav(n)} aria-label="आज एक यूनिट की कीमत" valueText={`₹${nav}`}
          className="mt-2 h-11 [&_[data-slot=slider-range]]:bg-primary [&_[data-slot=slider-thumb]]:size-6 [&_[data-slot=slider-thumb]]:border-[6px] [&_[data-slot=slider-thumb]]:border-primary [&_[data-slot=slider-thumb]]:bg-white [&_[data-slot=slider-track]]:bg-[#d9d7d1]" />
        <p className="mt-2 text-[15px] text-muted-foreground">इसे खिसकाकर देखें। यह उदाहरण है, किसी असली फंड की कीमत नहीं।</p>
      </div>
      <div className="flex flex-col justify-center bg-foreground p-6 text-white sm:p-8">
        <p className="text-lg text-[#c9c3b5]">आपकी {UNITS} यूनिट की आज कीमत</p>
        <p className="num mt-1 text-[clamp(48px,7vw,80px)] font-bold" style={{ lineHeight: 1.1 }}>₹{inr(worth)}</p>
        <p aria-live="polite" className="num mt-2 text-xl font-bold">{said}</p>
        <p className="mt-3 max-w-[46ch] text-[#ded9cd]">यूनिट {UNITS} ही रहती हैं। बदलती है एक यूनिट की कीमत। इस हिसाब में फ़ीस, टैक्स और एग्ज़िट लोड नहीं जोड़े गए हैं।</p>
      </div>
    </div>
  );
}
