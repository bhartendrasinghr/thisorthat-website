import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { type Audience, ICONS, type IconName, NEWS_SITES, NOT_ALLOWED } from "./news-text.ts";

/** Two series side by side, period by period. */
type Pairs = { legend: [string, string]; rows: { k: string; a: number; b: number }[]; unit: string };
/** One picture in a story. NEWS-SOP.md says when to use which. */
export type Figure = { title: string; note?: string } & (
  | { type: "bars"; rows: { k: string; v: number; show: string; quiet?: boolean }[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "timeline"; rows: [date: string, text: string][] }
  | ({ type: "pairs" } & Pairs)
  | { type: "change"; rows: { icon: IconName; k: string; was: string; now: string }[]; head?: [string, string] }
  | { type: "cards"; rows: { icon: IconName; k: string; t: string }[] }
  | { type: "paths"; rows: { name: string; steps: { icon: IconName; k: string; t: string }[] }[] }
  | { type: "ranges"; unit: string; max: number; rows: { k: string; from: number; to: number }[] }
);
/** The picture at the top of a story and on its card. `alt` says in words what it shows. */
export type Cover = { alt: string; tone: "blue" | "ink" | "tint" } & (
  | ({ type: "pairs" } & Pairs)
  | { type: "change"; icon: IconName; was: string; now: string; what: string }
  | { type: "icons"; icons: IconName[] }
  | { type: "gather"; icons: IconName[]; big: string; small: string }
);
export type Source = { name: string; url: string; kind: "official" | "press"; date?: string };
export type Story = {
  slug: string; title: string; summary: string; audience: Audience; published: string; updated?: string;
  cover: Cover; points: string[]; body: string[]; figures: Figure[]; sources: Source[];
  search: { title: string; description: string }; correction?: string; next?: { href: string; name: string; what: string };
};
export type StoryCard = Pick<Story, "slug" | "title" | "summary" | "audience" | "published" | "cover"> & { href: string; minutes: number };

const ROOT = process.env.TOT_ROOT ?? path.resolve(process.cwd(), "..");
const IST = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+05:30$/;

/** Everything wrong with a story, in words. An empty list means it can go on the site. */
export function checkStory(s: Story, file = `${s.slug}.json`): string[] {
  const bad: string[] = [], no = (wrong: boolean, say: string) => { if (wrong) bad.push(say); };
  const missing = (["slug", "title", "summary", "audience", "published", "cover", "points", "body", "figures", "sources", "search"] as const).filter((k) => !s[k]);
  if (missing.length) return [`missing: ${missing.join(", ")}`];
  const said = JSON.stringify({ ...s, sources: [] });
  no(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug) || file !== `${s.slug}.json`, "the slug must be plain words joined by hyphens, and match the file name");
  no(s.title.length > 100, "the headline is over 100 characters");
  no(s.audience !== "investors" && s.audience !== "industry", "audience must be investors or industry");
  no(!IST.test(s.published) || (!!s.updated && !IST.test(s.updated)), "times must look like 2027-01-01T12:00:00+05:30");
  no(s.points.length < 2 || s.points.length > 4, "give two to four short points");
  no(new Set(s.sources.map((x) => x.url)).size < 2, "give at least two sources");
  no(s.sources.some((x) => !/^https:\/\//.test(x.url)), "every source needs an https link");
  no(s.search.title.length > 60, "the search title is over 60 characters");
  no(s.search.description.length < 90 || s.search.description.length > 160, `the search description is ${s.search.description.length} characters, not 90 to 160`);
  no(said.includes("\u2014"), "there is an em-dash");
  const wrote = said.match(NOT_ALLOWED);
  no(!!wrote, `it reads like advice: "${wrote?.[0]}"`);
  no(said.match(/"icon":"([^"]*)"/g)?.some((x) => !(ICONS as readonly string[]).includes(x.slice(8, -1))) || ("icons" in s.cover && s.cover.icons.some((x) => !ICONS.includes(x))), "an icon isn't in the list in news-text.ts");
  no(!s.cover.alt, "the cover needs alt text");
  no(s.cover.type === "icons" && s.cover.icons.length !== 6, "a cover of icons needs six");
  no(s.cover.type === "gather" && (s.cover.icons.length < 4 || s.cover.icons.length > 7), "a gather cover needs four to seven icons");
  const drawn = [s.cover, ...s.figures];
  no(drawn.some((f) => f.type === "pairs" && f.rows.some((r) => !(r.a >= 0 && r.b >= 0))), "bars start at zero, so they can't be negative");
  no(s.figures.some((f) => f.type === "ranges" && f.rows.some((r) => !(r.from >= 0 && r.from < r.to && r.to <= f.max))), "a range runs from low to high, inside the scale");
  const site = JSON.stringify({ ...s, sources: s.sources.map((x) => x.name) }).match(NEWS_SITES);
  no(!!site, `it names a news site: "${site?.[0]}"`);
  no(!s.sources.some((x) => x.kind === "official"), "at least one source must be an original document");
  const used = s.body.map((b) => b.match(/^\{figure:(\d+)\}$/)?.[1]).filter((n) => n !== undefined).map(Number);
  no(used.some((n) => !s.figures[n - 1]) || used.length !== s.figures.length, "each figure must appear once in the body, as {figure:1}");
  no(s.figures.some((f) => f.type === "table" && f.rows.some((r) => r.length !== f.head.length)), "a table row has the wrong number of cells");
  no(s.figures.some((f) => f.type === "bars" && f.rows.some((r) => !(r.v >= 0))), "bars start at zero, so they can't be negative");
  return bad;
}

/** Every story that passes its checks, newest first. One bad story is left out and named in the build log; it never stops the site. */
export function stories(): Story[] {
  const dir = path.join(ROOT, "content/news");
  let files: string[] = [];
  try { files = readdirSync(dir).filter((f) => f.endsWith(".json")); } catch { return []; }
  return files.flatMap((f) => {
    try {
      const s = JSON.parse(readFileSync(path.join(dir, f), "utf8")) as Story, bad = checkStory(s, f);
      if (!bad.length) return [s];
      console.error(`NEWS STORY LEFT OUT, ${f}: ${bad.join("; ")}`);
    } catch (e) { console.error(`NEWS STORY LEFT OUT, ${f}: ${(e as Error).message}`); }
    return [];
  }).sort((a, b) => b.published.localeCompare(a.published));
}

export const storyHref = (slug: string) => `news-${slug}.html`;
/** The cover as a picture for WhatsApp, X and Google, made by build/news_covers.cjs. Until it is made, the site's own. */
export const shareImage = (slug: string) => (existsSync(path.join(ROOT, `news-img/${slug}.png`)) ? `/news-img/${slug}.png` : "/og-image.png");
export const minutes = (s: Story) => Math.max(1, Math.round([...s.points, ...s.body].join(" ").split(/\s+/).length / 200));
export const storyCard = (s: Story): StoryCard => ({ slug: s.slug, title: s.title, summary: s.summary, audience: s.audience, published: s.published, cover: s.cover, href: storyHref(s.slug), minutes: minutes(s) });

/** How the latest stories divide. The aim is three for investors to one for the industry. */
export function mix(list: Pick<Story, "audience">[], last = 20) {
  const recent = list.slice(0, last), investors = recent.filter((s) => s.audience === "investors").length;
  return { investors, industry: recent.length - investors, share: recent.length ? Math.round((investors / recent.length) * 100) : 0 };
}
