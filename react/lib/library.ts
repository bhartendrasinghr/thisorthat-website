import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { TOOLS, type Tool } from "@/components/calc/page";
import { articleHref, bio, clock, isBlank, pageTitle, plainSlug, tidy, tidyMeta } from "./library-text";
import type { Figure } from "./news";
import { shows, siteData, type Show } from "./site";
import { topicOf, type TopicKey } from "./topics";

const ROOT = process.env.TOT_ROOT ?? path.resolve(process.cwd(), "..");
type Line = string | { text?: string };
type Notes = { summary?: string; durationISO?: string; uploadDate?: string; takeaways?: Line[]; chapters?: { t: number; label: string }[]; guestDisclosure?: string; disclaimer?: string; tool?: { slug?: string } };

export type Card = Show & { solo: boolean; minutes: number | null; date: string | null; views: number };
export type Profile = { name: string; slug: string; category: string; role: string; photo: string; linkedin: string; twitter: string; website: string; featured: boolean; quote: string; quoteVideo: string; bio: string; excerpt: string; count: number; soon: boolean };

const notes = (id: string): Notes => { try { return siteData<Notes>(`content/episodes/${id}.json`); } catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return {}; throw e; } };
const minutes = (iso?: string) => { const m = iso?.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/); return m ? Math.max(1, Math.round(+(m[1] ?? 0) * 60 + +(m[2] ?? 0) + +(m[3] ?? 0) / 60)) : null; };
const viewCount = (v: unknown) => { const m = String(v ?? "").match(/^([\d.]+)\s*([KM]?)/i); return m ? +m[1] * ({ K: 1e3, M: 1e6 }[m[2].toUpperCase()] ?? 1) : 0; };

/** Every conversation, newest first, with its length and date where the notes hold them. */
export function cards(): Card[] {
  const views = new Map((JSON.parse(readFileSync(path.join(ROOT, "episodes.js"), "utf8").match(/window\.EPISODES = (\[[\s\S]*?\n\]);/)![1]) as { id: string; views: unknown }[]).map((e) => [e.id, viewCount(e.views)]));
  return shows().episodes.map((e) => {
    const c = notes(e.id), solo = /\(solo\)/i.test(e.guest);
    return { ...e, solo, guest: solo ? "Bhartendra Singh" : e.guest, minutes: minutes(c.durationISO), date: c.uploadDate ?? null, views: views.get(e.id) ?? 0 };
  }).sort((a, b) => b.n - a.n);
}

/** What one conversation's own page shows. */
export function episode(slug: string) {
  const all = cards(), e = all.find((x) => x.href === `${slug}.html`);
  if (!e) throw new Error(`${slug}: not in episodes.js`);
  const c = notes(e.id);
  const tool = c.tool?.slug && c.tool.slug in TOOLS ? (c.tool.slug as Tool) : null;
  const same = all.filter((x) => x.id !== e.id && !e.solo && x.guest === e.guest);
  const rest = all.filter((x) => x.id !== e.id && !same.includes(x));
  const more = [...same, ...rest.filter((x) => x.cat === e.cat), ...rest.filter((x) => x.cat !== e.cat)].slice(0, 4);
  return {
    ...e, more, tool: tool && { href: tool, name: TOOLS[tool][0], what: TOOLS[tool][1] },
    summary: tidy(c.summary ?? ""), takeaways: (c.takeaways ?? []).map((t) => (typeof t === "string" ? t : t.text ?? "")).filter(Boolean),
    chapters: (c.chapters ?? []).map((x) => ({ t: x.t, at: clock(x.t), label: x.label })), disclosure: c.guestDisclosure ?? "", disclaimer: c.disclaimer ?? "",
  };
}
export type Conversation = ReturnType<typeof episode>;

/** The title and description build/episode_pages.py wrote into the plain page, so a shared link reads the same. */
export function episodeHead(slug: string) {
  const html = readFileSync(path.join(ROOT, `${slug}.html`), "utf8");
  const text = (h: string) => h.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  const pick = (re: RegExp) => { const m = html.match(re); if (!m) throw new Error(`${slug}: head has changed`); return text(m[1]); };
  return { title: pick(/<title>([\s\S]*?)<\/title>/), description: tidyMeta(pick(/id="meta-desc" content="([^"]*)"/)), image: pick(/id="og-image" content="([^"]*)"/) };
}

type Raw = Partial<Record<"name" | "slug" | "category" | "role" | "photo" | "linkedin" | "twitter" | "website" | "quote" | "quote_video" | "bio_html" | "excerpt", string>> & { featured?: boolean };

/** Everyone who has been on the show, most conversations first, then the people whose episode is on its way. */
export function profiles(): Profile[] {
  const raw = siteData<Raw[]>("content/guests.json"), seen = shows().guests;
  const make = (name: string, role: string, count: number): Profile => {
    const r = raw.find((x) => x.name === name) ?? {}, real = (s?: string) => (isBlank(s) ? "" : s!);
    return {
      name, slug: r.slug ?? "", category: r.category ?? "", role: (r.role || role || "").replace(/^Guest expert$/i, ""), photo: r.photo ?? "", linkedin: r.linkedin ?? "", twitter: r.twitter ?? "", website: r.website ?? "", featured: !!r.featured,
      quote: real(r.quote), quoteVideo: r.quote_video ?? "", bio: bio(r.bio_html ?? ""), excerpt: real(r.excerpt), count, soon: count === 0,
    };
  };
  const on = seen.filter((g) => !/\(solo\)/i.test(g.name)).map((g) => make(g.name, g.role, g.eps)).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  return [...on, ...raw.filter((r) => r.name && !seen.some((g) => g.name === r.name)).map((r) => make(r.name!, "", 0))];
}

/** What a list needs. The words of the article stay on its own page. */
export type ArticleCard = { title: string; slug: string; href: string; topic: TopicKey; date: string; minutes: number; excerpt: string; guest: string; photo: string; episode: number | null; episodeId: string };
export type Article = ArticleCard & { author: string; subtitle: string; body: string; notes: string; heads: { id: string; text: string }[]; from: Card | null; search: { title: string; description: string }; updated: string; figures: Figure[]; image: string };
/** An episode whose article is still being written. Shown on previews only, never on the live site. */
export type Coming = { n: number; guest: string; topic: TopicKey };

/** An opening line that ends in a colon promises something, so the next paragraph comes with it. */
const teaser = (s: string, html: string) => (s.endsWith(":") ? `${s} ${html.match(/<\/p>\s*<p>([\s\S]*?)<\/p>/)?.[1].replace(/<[^>]+>/g, "") ?? ""}`.trim() : s);

/** Every article, newest first. The CMS keeps "### Heading" as a paragraph; readers should see a heading. */
/** The title and description search engines show, in the words people search. The headline on the page stays as written. */
type Search = Record<string, { title: string; description: string }>;

/** Where a picture from content/article-figures.json goes: {figure:1} on a line of its own. */
export const FIGURE = /<p>\{figure:(\d+)\}<\/p>/g;

export function articles(): Article[] {
  type A = { title: string; slug: string; category?: string; topic?: string; episode?: number; date?: string; author?: string; read_minutes?: number; subtitle?: string; excerpt?: string; updated?: string; body_html: string; notes_html?: string };
  const talks = cards(), people = profiles(), search = siteData<Search>("content/article-search.json"), figures = siteData<Record<string, Figure[]>>("content/article-figures.json");
  return siteData<A[]>("content/articles.json").map((a) => {
    const heads: Article["heads"] = [];
    const body = a.body_html.replace(/<p>\s*#{2,4}\s+([\s\S]*?)<\/p>/g, "<h2>$1</h2>").replace(/\s—\s/g, ", ").replace(/<h2>([\s\S]*?)<\/h2>/g, (_, h: string) => {
      const text = h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&"), id = `part-${heads.length + 1}`;
      heads.push({ id, text });
      return `<h2 id="${id}">${h}</h2>`;
    });
    const from = a.episode ? talks.find((e) => e.n === Number(a.episode)) ?? null : null;
    if (a.episode && !from) throw new Error(`${a.slug}: there is no episode ${a.episode}`);
    const drawn = figures[plainSlug(a.slug)] ?? [], placed = [...body.matchAll(FIGURE)].map((m) => +m[1]);
    if (placed.length !== drawn.length || placed.some((n) => !drawn[n - 1])) throw new Error(`${a.slug}: each figure in article-figures.json must appear once, as {figure:1}`);
    const own = `article-img/${plainSlug(a.slug)}.png`;
    const guest = from && !from.solo ? from.guest : "";
    return {
      title: a.title, slug: plainSlug(a.slug), href: articleHref(a.slug), topic: topicOf(a.topic, a.category ?? from?.cat ?? ""), date: a.date ?? "", author: (a.author ?? "Bhartendra Singh").replace(/ Rajawat$/, ""),
      minutes: a.read_minutes ?? 5, subtitle: a.subtitle ?? "", excerpt: teaser(a.excerpt ?? "", a.body_html), body, notes: a.notes_html ?? "", heads, from,
      guest, photo: people.find((p) => p.name === guest)?.photo ?? "", episode: from?.n ?? null, episodeId: from?.id ?? "",
      updated: a.updated ?? a.date ?? "", figures: drawn, image: existsSync(path.join(ROOT, own)) ? `/${own}` : from?.thumb ?? "/og-image.png",
      search: search[plainSlug(a.slug)] ?? { title: pageTitle(a.title), description: teaser(a.excerpt ?? "", a.body_html) },
    };
  }).sort((a, b) => b.date.localeCompare(a.date) || (b.episode ?? 0) - (a.episode ?? 0));
}
export const articleCards = (): ArticleCard[] => articles().map(({ title, slug, href, topic, date, minutes, excerpt, guest, photo, episode, episodeId }) => ({ title, slug, href, topic, date, minutes, excerpt, guest, photo, episode, episodeId }));

export function comingArticles(): Coming[] {
  if (process.env.VERCEL_ENV !== "preview" && process.env.TOT_SHOW_COMING !== "1") return [];
  const have = new Set(articles().map((a) => a.episode));
  return cards().filter((e) => !have.has(e.n)).map((e) => ({ n: e.n, guest: e.guest, topic: topicOf(undefined, e.cat) }));
}
