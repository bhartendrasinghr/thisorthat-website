"use client";

import { useEffect, useState } from "react";
import { plainSlug } from "@/lib/library-text";

/** Articles used to share this one address. An old link goes to the article's own page. */
export function ArticleMoved({ known }: { known: Record<string, string> }) {
  const [lost, setLost] = useState(false);
  useEffect(() => {
    const slug = new URLSearchParams(location.search).get("slug"), to = slug === null ? "articles.html" : known[plainSlug(slug)];
    if (to) location.replace(to + location.hash); else setLost(true);
  }, [known]);
  return (
    <div className="shell pt-12 pb-12">
      <h1 className="max-w-[22ch] text-[clamp(36px,5vw,60px)] leading-[1.03] font-bold tracking-[-0.035em]">{lost ? "We could not find that article" : "Opening the article"}</h1>
      <p className="mt-4 text-lg">{lost ? "The link may be old. " : "If it does not open, "}<a href="articles.html" className="font-semibold text-primary underline underline-offset-4">{lost ? "See every article" : "see every article"}</a>.</p>
    </div>
  );
}
