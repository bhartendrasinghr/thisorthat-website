import type { Metadata } from "next";
import { AskTheShow } from "@/components/ask-the-show";
import { SitePage } from "@/components/site-page";
import { episodeMap } from "@/lib/episode-map";

const title = "What’s your money worry? This or That with Bhartendra";
const description = "Type a money question and see what guests of This or That said about it, in their own words, and play the episode from that minute.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/ask.html" },
  openGraph: { title, description, url: "/ask.html", siteName: "This or That with Bhartendra", type: "website", images: "/og-image.png" },
  twitter: { card: "summary_large_image", title, description, images: "/og-image.png" },
};

export default function Page() {
  return (
    <SitePage file="ask.html" disclaimer="This page is for education. It shows what guests said on the podcast. It is not advice, and it does not recommend any fund, stock or product. Some episodes are months old, so numbers and tax rules may have changed. For a decision about your own money, speak to a SEBI-registered investment adviser. Quotes come from YouTube's automatic captions, so a word may be wrong, and Hindi is written in Roman script. Play the moment to hear exactly what was said.">
      <AskTheShow episodes={episodeMap()} />
    </SitePage>
  );
}
