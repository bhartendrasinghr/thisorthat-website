import { readFileSync } from "node:fs";
import path from "node:path";

/** Episode number and title by video id, read from the synced list when the site is built. */
export function episodeMap(): Record<string, [number, string]> {
  const js = readFileSync(path.join(process.env.TOT_ROOT ?? path.resolve(process.cwd(), ".."), "episodes.js"), "utf8");
  const start = js.indexOf("[", js.indexOf("window.EPISODES"));
  const list = JSON.parse(js.slice(start, js.indexOf("\n];", start) + 2)) as { n: number; id: string; title: string }[];
  return Object.fromEntries(list.map((e) => [e.id, [e.n, e.title.split("|")[0].trim()]]));
}
