"use client";

import { useEffect, useRef } from "react";

/** How far down the article the reader is. Decorative: the scrollbar says the same. */
export function ReadingProgress({ of }: { of: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const draw = () => { raf = 0; const r = document.getElementById(of)?.getBoundingClientRect(); if (r && bar.current) bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height))})`; };
    const queue = () => { raf ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
  }, [of]);
  return <div aria-hidden className="fixed inset-x-0 top-0 z-[70] h-1"><div ref={bar} className="h-full origin-left scale-x-0 bg-primary" /></div>;
}
