import { readdirSync } from "node:fs";
import { mix, shareImage, stories } from "./news.ts";

/** Run before a story goes up: says what is wrong with any story, and how the latest ones divide. */
const good = stories(), files = readdirSync(new URL("../../content/news", import.meta.url)).filter((f) => f.endsWith(".json")).length, m = mix(good);
console.log(`${good.length} of ${files} stories are ready. Last ${m.investors + m.industry}: ${m.investors} for investors, ${m.industry} for the industry (${m.share}% investors, the aim is 75%).`);
if (good.length !== files) process.exitCode = 1;
for (const s of good) if (shareImage(s.slug) === "/og-image.png") console.log(`No share image yet for ${s.slug}: run build/news_covers.cjs (NEWS-SOP.md, step 5).`);
