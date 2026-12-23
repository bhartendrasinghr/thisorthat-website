import { ArrowRight } from "lucide-react";
import type { Article } from "@/lib/library";
import { articleHref, day } from "@/lib/library-text";

export function ArticleList({ items, under }: { /** The list sits under a heading of its own. */ under?: boolean; items: Pick<Article, "title" | "slug" | "category" | "date" | "minutes" | "excerpt">[] }) {
  const H = under ? "h3" : "h2";
  return (
    <ul className="border-t border-border">
      {items.map((a) => (
        <li key={a.slug} className="border-b border-border">
          <a href={articleHref(a.slug)} className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-3 py-8 lg:grid-cols-[7fr_5fr_auto] lg:gap-x-12">
            <div><H className="max-w-[24ch] text-2xl leading-tight font-bold tracking-tight group-hover:text-primary sm:text-3xl">{a.title}</H><p className="num mt-3 text-muted-foreground">{[a.category, a.date && day(a.date), `${a.minutes} min read`].filter(Boolean).join(", ")}</p></div>
            <p className="col-span-2 max-w-[56ch] text-lg text-[#4d4b45] lg:col-span-1">{a.excerpt}</p>
            <ArrowRight aria-hidden className="col-start-2 row-start-1 mt-2 size-6 text-primary transition-transform group-hover:translate-x-1 lg:col-start-3" />
          </a>
        </li>
      ))}
    </ul>
  );
}
