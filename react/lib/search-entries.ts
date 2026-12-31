import { articles, cards } from "./library";
import { stories, storyHref } from "./news";
import { siteData } from "./site";
import { wordsFor } from "./search-words";
import type { Entry } from "./site-search";
import { topic } from "./topics";

type Quote = { q: string; v: string };
const plain = (html: string) => html.replace(/<[^>]+>/g, " ");
type Notes = { summary?: string; chapters?: { label: string }[]; takeaways?: (string | { text?: string })[] };
/** Only what the episode's own page shows, so a result never promises something the reader can't find there. */
function notes(id: string) {
  let n: Notes;
  try { n = siteData<Notes>(`content/episodes/${id}.json`); } catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return ""; throw e; }
  return [n.summary ?? "", ...(n.chapters ?? []).map((c) => c.label), ...(n.takeaways ?? []).map((t) => (typeof t === "string" ? t : t.text ?? ""))].join("\n");
}

/** Every conversation and article, with the everyday words each one covers. Worked out when the site is built. */
export function searchEntries(): Entry[] {
  const said = new Map<string, string>();
  for (const { q, v } of siteData<Quote[]>("ask-data.json")) said.set(v, `${said.get(v) ?? ""}\n${q}`);
  return [
    ...cards().map((e): Entry => ({ group: "Conversations", title: e.title, note: e.guest, href: e.href, words: e.cat, covers: wordsFor(e.title, notes(e.id), said.get(e.id) ?? "") })),
    ...stories().map((s): Entry => ({ group: "News", title: s.title, note: s.summary, href: storyHref(s.slug) })),
    ...articles().map((a): Entry => ({ group: "Articles", title: a.title, note: a.guest && `From the conversation with ${a.guest}`, href: a.href, words: topic(a.topic).label, covers: wordsFor(a.title, plain(a.body)) })),
  ];
}
