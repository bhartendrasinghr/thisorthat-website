"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/format";

/** The phone's own share sheet where there is one, otherwise the link is copied. */
export function ShareButton({ title, kind }: { title: string; kind: string }) {
  const [said, setSaid] = useState("");
  const share = async () => {
    const url = `${location.origin}${location.pathname}${location.search}`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setSaid("Link copied"); }
      track("share", { content_type: kind });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setSaid("Copy the link from the address bar");
    }
  };
  return (
    <span className="flex items-center gap-3">
      <Button variant="outline" onClick={share} className="h-11 rounded-[10px] bg-background px-4 text-base font-semibold shadow-none"><Share2 aria-hidden className="size-5" />Share</Button>
      <span role="status" className="text-[15px] text-muted-foreground">{said}</span>
    </span>
  );
}
