import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { type Audience, NOT_ALLOWED } from "./news-text.ts";

/** One picture in a story: bars from zero, a small table, or dates in order. */
export type Figure =
  | { type: "bars"; title: string; note?: string; rows: { k: string; v: number; show: string; quiet?: boolean }[] }
  | { type: "table"; title: string; note?: string; head: string[]; rows: string[][] }
  | { type: "timeline"; title: string; note?: string; rows: [date: string, text: string][] };
export type Source = { name: string; url: string; kind: "official" | "press"; date?: string };
export type Story = {
  slug: string; title: string; summary: string; audience: Audience; published: string; updated?: string;
  points: string[]; body: string[]; figures: Figure[]; sources: Source[];
  search: { title: string; description: string }; correction?: string; next?: { href: string; name: string; what: string };
};
export type StoryCard = Pick<Story, "slug" | "title" | "summary" | "audience" | "published"> & { href: string; minutes: number };

const ROOT = process.env.TOT_ROOT ?? path.resolve(process.cwd(), "..");
const IST = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+05:30$/;

/** Everything wrong with a story, in words. An empty list means it can go on the site. */
export function checkStory(s: Story, file = `${s.slug}.json`): string[] {
  const bad: string[] = [], no = (wrong: boolean, say: string) => { if (wrong) bad.push(say); };
  const missing = (["slug", "title", "summary", "audience", "published", "points", "body", "figures", "sources", "search"] as const).filter((k) => !s[k]);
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
export const minutes = (s: Story) => Math.max(1, Math.round([...s.points, ...s.body].join(" ").split(/\s+/).length / 200));
export const storyCard = (s: Story): StoryCard => ({ slug: s.slug, title: s.title, summary: s.summary, audience: s.audience, published: s.published, href: storyHref(s.slug), minutes: minutes(s) });

/** How the latest stories divide. The aim is three for investors to one for the industry. */
export function mix(list: Pick<Story, "audience">[], last = 20) {
  const recent = list.slice(0, last), investors = recent.filter((s) => s.audience === "investors").length;
  return { investors, industry: recent.length - investors, share: recent.length ? Math.round((investors / recent.length) * 100) : 0 };
}
