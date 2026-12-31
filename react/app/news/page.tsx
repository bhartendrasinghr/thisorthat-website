import { calcMetadata } from "@/components/calc/page";
import { NewsFigure } from "@/components/news/figure";
import { NewsList } from "@/components/news/news-list";
import { AreaPage } from "@/components/research";
import { stories, storyCard } from "@/lib/news";
import { NEWS_DISCLAIMER } from "@/lib/news-text";

const base = calcMetadata("news.html", "Mutual fund news in India, explained", "Mutual fund news explained in plain English: what changed, who it affects, and where each fact comes from. For investors and the industry.");
export const metadata = { ...base, alternates: { ...base.alternates, types: { "application/rss+xml": "/news-feed.xml" } } };

export default function Page() {
  const all = stories(), first = [all[0], all.find((s) => s.audience === "investors"), all.find((s) => s.audience === "industry")];
  const pictures = Object.fromEntries(first.filter((s) => s?.figures.length).map((s) => [s!.slug, <NewsFigure key={s!.slug} f={s!.figures[0]} plain />]));
  return (
    <AreaPage area="research" file="news.html" title="Mutual fund news" intro="What changed, who it affects, and where each fact comes from." disclaimer={NEWS_DISCLAIMER}>
      <NewsList all={all.map(storyCard)} pictures={pictures} />
    </AreaPage>
  );
}
