import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * The shared header, footer, analytics snippet and structured data are owned by
 * the Python build (build/chrome.py, build.py). React pages lift them from the
 * matching plain-HTML page, so there is one copy to edit for the whole site.
 */
const ROOT = process.env.TOT_ROOT ?? path.resolve(process.cwd(), "..");

export function sitePage(file: string) {
  const html = readFileSync(path.join(ROOT, file), "utf8");
  const grab = (label: string, re: RegExp) => {
    const m = html.match(re);
    if (!m) throw new Error(`${file}: could not find the ${label}`);
    return m[1];
  };
  // The not-found page is served at any depth, so links in the chrome must start at the root.
  const rooted = (h: string) => h.replace(/ (href|src)="(?![/#]|https?:|mailto:|tel:)/g, ' $1="/');
  return {
    header: rooted(grab("header", /(<header class="tc-top"[^>]*>[\s\S]*?<\/header>)/)),
    footer: rooted(grab("footer", /(<footer class="tc-foot"[^>]*>[\s\S]*?<\/footer>)/)),
    schema: file === "404.html" ? null : grab("schema", /<script type="application\/ld\+json" id="(?:site-schema|ld-json)">([\s\S]*?)<\/script>/),
    analytics: grab("analytics snippet", /<script>\s*(window\.dataLayer[\s\S]*?)<\/script>/),
    fonts: grab("fonts link", /<link href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/),
  };
}

/** The shared structured data with its breadcrumb replaced by this page's own. */
export function withTrail(schema: string, trail: [name: string, href: string][]) {
  const data = JSON.parse(schema) as { "@graph": Record<string, unknown>[] };
  const crumbs = [["Home", ""], ...trail].map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: `https://thisorthatshow.in/${href}` }));
  data["@graph"] = [...data["@graph"].filter((x) => x["@type"] !== "BreadcrumbList"), { "@type": "BreadcrumbList", itemListElement: crumbs }];
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** The question and answer schema of a plain-HTML page, so that text also has one copy. */
export function faqSchema(file: string) {
  const m = readFileSync(path.join(ROOT, file), "utf8").match(/<script type="application\/ld\+json">\s*(\{[^<]*"FAQPage"[\s\S]*?)<\/script>/);
  if (!m) throw new Error(`${file}: could not find the FAQ schema`);
  return m[1];
}

/** A data file as it stands after the Python build, so a page's figures are in its HTML and not fetched later. */
export const siteData = <T>(file: string): T => JSON.parse(readFileSync(path.join(ROOT, file), "utf8"));

export type Episode = { n: number; id: string; title: string; guest: string; cat: string; thumb: string };
export type Guest = { name: string; role: string; eps: number };

/** The episode and guest lists the YouTube sync writes into episodes.js. */
export function shows() {
  const js = readFileSync(path.join(ROOT, "episodes.js"), "utf8");
  const list = <T>(name: string): T[] => {
    const m = js.match(new RegExp(`window\\.${name} = (\\[[\\s\\S]*?\\n\\]);`));
    if (!m) throw new Error(`episodes.js: could not find ${name}`);
    return JSON.parse(m[1]);
  };
  const slugs = siteData<Record<string, string>>("content/episode-slugs.json");
  return {
    episodes: list<Episode>("EPISODES").map((e) => ({ n: e.n, id: e.id, title: cleanTitle(e.title), guest: e.guest, cat: e.cat, thumb: e.thumb, href: slugs[e.id] ? `${slugs[e.id]}.html` : `episode-detail.html?v=${e.id}` })),
    guests: list<Guest>("GUESTS"),
  };
}
export type Show = ReturnType<typeof shows>["episodes"][number];

/** YouTube titles carry "| Guest name" or "I Guest Name" at the end. The page shows the guest separately. */
export function cleanTitle(t: string) {
  const first = t.split(" | ")[0];
  return (first.match(/^(.{20,}?)\s+I\s*(?=[A-Z][a-z]+ [A-Z])([^0-9]*)$/)?.[1] ?? first).replace(/\s*—\s*/g, ": ").trim();
}

/** Headings and paragraphs of a legal page, word for word from its plain-HTML version, without its classes. */
export function legalText(file: string) {
  const html = readFileSync(path.join(ROOT, file), "utf8").split("</header>")[1].split('class="tc-disc"')[0];
  const plain = (h: string) => h.replace(/ (class|style)="[^"]*"/g, "").trim();
  const title = plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1]);
  const [intro, ...rest] = [...html.split("</h1>")[1].matchAll(/<(h2|p)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => ({ tag: m[1], html: plain(m[2]) }));
  return { title, intro: intro.html, blocks: rest };
}
