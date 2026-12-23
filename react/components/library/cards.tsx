import type { Card } from "@/lib/library";
import { day, initials } from "@/lib/library-text";
import { cn } from "@/lib/utils";

export const facts = (e: Card) => [`Episode ${e.n}`, e.date && day(e.date), e.minutes && `${e.minutes} min`].filter(Boolean).join(", ");

/** One conversation in a grid. The whole card is the link. */
export function EpisodeCard({ e, className }: { e: Card; className?: string }) {
  return (
    <li className={className}>
      <a href={e.href} className="group block">
        <img src={e.thumb} alt="" width={480} height={270} loading="lazy" className="aspect-video w-full rounded-xl bg-foreground/10 object-cover" />
        <h3 className="mt-3 text-lg leading-snug font-bold group-hover:text-primary">{e.title}</h3>
        <p className="mt-1 text-[15px]">{e.guest}</p>
        <p className="num text-[15px] text-muted-foreground">{facts(e)}</p>
      </a>
    </li>
  );
}

export function Portrait({ name, photo, className }: { name: string; photo: string; className: string }) {
  return photo
    ? <img src={photo} alt="" loading="lazy" className={cn("shrink-0 rounded-xl bg-muted object-cover object-top", className)} />
    : <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-xl bg-tint font-bold", className)}>{initials(name)}</span>;
}
