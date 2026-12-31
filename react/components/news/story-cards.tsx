import { NewsCover } from "@/components/news/cover";
import type { StoryCard } from "@/lib/news";
import { AUDIENCE, newsDay } from "@/lib/news-text";

/** Stories side by side, each under its own picture. The whole card is the link. */
export function StoryCards({ items }: { items: StoryCard[] }) {
  return (
    <ul className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((s) => (
        <li key={s.slug}>
          <a href={s.href} className="group block">
            <NewsCover c={s.cover} className="rounded-2xl" />
            <p className="num mt-4 text-[15px] text-muted-foreground">{AUDIENCE[s.audience]}, {newsDay(s.published)}</p>
            <h3 className="mt-1.5 text-[22px] leading-tight font-bold tracking-tight text-balance group-hover:text-primary">{s.title}</h3>
            <p className="mt-2 text-base text-[#4d4b45]">{s.summary}</p>
          </a>
        </li>
      ))}
    </ul>
  );
}
