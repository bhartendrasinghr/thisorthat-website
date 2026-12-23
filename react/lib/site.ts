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
  return {
    header: grab("header", /(<header class="tc-top"[^>]*>[\s\S]*?<\/header>)/),
    footer: grab("footer", /(<footer class="tc-foot"[^>]*>[\s\S]*?<\/footer>)/),
    schema: grab("schema", /<script type="application\/ld\+json" id="site-schema">([\s\S]*?)<\/script>/),
    analytics: grab("analytics snippet", /<script>\s*(window\.dataLayer[\s\S]*?)<\/script>/),
    fonts: grab("fonts link", /<link href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/),
  };
}

/** The question and answer schema of a plain-HTML page, so that text also has one copy. */
export function faqSchema(file: string) {
  const m = readFileSync(path.join(ROOT, file), "utf8").match(/<script type="application\/ld\+json">\s*(\{[^<]*"FAQPage"[\s\S]*?)<\/script>/);
  if (!m) throw new Error(`${file}: could not find the FAQ schema`);
  return m[1];
}

/** A data file as it stands after the Python build, so a page's figures are in its HTML and not fetched later. */
export const siteData = <T>(file: string): T => JSON.parse(readFileSync(path.join(ROOT, file), "utf8"));
