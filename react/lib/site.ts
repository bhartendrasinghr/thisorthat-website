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
