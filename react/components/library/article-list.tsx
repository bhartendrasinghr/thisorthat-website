import { ArrowRight } from "lucide-react";
import type { ArticleCard } from "@/lib/library";
import { cn } from "@/lib/utils";

/** Where an article came from and how long it takes, in one line. */
export const about = (a: ArticleCard) => [a.guest && `From the conversation with ${a.guest}`, `${a.minutes}\u00a0min\u00a0read`].filter(Boolean).join(", ");

/** Articles one under another. The whole row is the link. */
export function ArticleRows({ items, as: H = "h3", className }: { items: ArticleCard[]; as?: "h2" | "h3"; className?: string }) {
  return (
    <ul className={cn("border-t border-border", className)}>
      {items.map((a) => (
        <li key={a.slug} className="border-b border-border">
          <a href={a.href} className="group grid grid-cols-[1fr_auto] items-start gap-x-6 py-6">
            <div className="min-w-0">
              <H className="text-[22px] leading-tight font-bold tracking-tight text-balance group-hover:text-primary sm:text-[26px]">{a.title}</H>
              <p className="mt-2 line-clamp-2 max-w-[62ch] text-lg text-[#4d4b45]">{a.excerpt}</p>
              <p className="num mt-2 text-[15px] text-muted-foreground">{about(a)}</p>
            </div>
            <ArrowRight aria-hidden className="mt-1.5 size-5 text-primary transition-transform group-hover:translate-x-1" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Three across, for the homepage and the end of an article. */
export function ArticleCards({ items }: { items: ArticleCard[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-10 lg:grid-cols-3">
      {items.map((a) => (
        <li key={a.slug} className="border-t-2 border-foreground pt-5">
          <a href={a.href} className="group block">
            <h3 className="text-[26px] leading-tight font-bold tracking-tight text-balance group-hover:text-primary">{a.title}</h3>
            <p className="mt-3 line-clamp-3 text-lg text-[#4d4b45]">{a.excerpt}</p>
            <p className="num mt-3 text-[15px] text-muted-foreground">{about(a)}</p>
          </a>
        </li>
      ))}
    </ul>
  );
}
