import type { StoryCard } from "@/lib/news";
import { AUDIENCE, newsDay, newsTime } from "@/lib/news-text";

/** Stories one under another. The whole row is the link. */
export function StoryRows({ items, dated }: { items: StoryCard[]; /** Say the day as well, where no heading does. */ dated?: boolean }) {
  return (
    <ul className="border-t border-border">
      {items.map((s) => (
        <li key={s.slug} className="border-b border-border">
          <a href={s.href} className="group block py-6">
            <h3 className="text-[22px] leading-tight font-bold tracking-tight text-balance group-hover:text-primary sm:text-2xl">{s.title}</h3>
            <p className="mt-2 max-w-[66ch] text-lg text-[#4d4b45]">{s.summary}</p>
            <p className="num mt-2 text-[15px] text-muted-foreground">{AUDIENCE[s.audience]}, {dated ? newsDay(s.published) : newsTime(s.published)}, {s.minutes} min read</p>
          </a>
        </li>
      ))}
    </ul>
  );
}
