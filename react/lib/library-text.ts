export const clock = (t: number) => {
  const p = (n: number) => String(n).padStart(2, "0"), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60);
  return h ? `${h}:${p(m)}:${p(t % 60)}` : `${m}:${p(t % 60)}`;
};
export const day = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** Typed words stay with this step of the browser's history, so Back brings them within reach. They never go into the address, which analytics reads. */
export const keepTyped = (q: string, url: string, how: "pushState" | "replaceState" = "replaceState") => history[how]({ ...history.state, typed: q.trim() }, "", url);
export const typedBefore = () => String(history.state?.typed ?? new URLSearchParams(location.search).get("q") ?? "");
export const initials = (n: string) => { const w = n.replace(/^(CA|Mr\.?|Dr\.?)\s+/i, "").split(/\s+/); return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); };
export const guestHref = (name: string) => `guest-detail.html?g=${encodeURIComponent(name)}`;
/** An address of plain words. One early article was saved with its whole title as its slug. */
export const plainSlug = (s: string) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const articleHref = (slug: string) => `article-${plainSlug(slug)}.html`;

/** Summaries copied from YouTube start with a dash, carry emoji, or stop mid-sentence. Keep whole sentences only. */
export function tidy(s: string) {
  const t = s.replace(/^[-\s]+/, "").replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/\s+/g, " ").trim();
  if (/[.!?]["”’)]?$/.test(t) && !/\.\.\.$/.test(t)) return t;
  const whole = t.match(/^[\s\S]*[.!?]["”’)]?(?=\s)/)?.[0].trim();
  if (whole) return whole;
  return /\.\.\.$/.test(t) ? `${t.replace(/\s*\S*\.\.\.$/, "")}…` : t.replace(/:$/, ".");
}
/** A search description. A whole sentence when that says enough, otherwise the longer cut with an ellipsis. */
export function tidyMeta(s: string) {
  const t = tidy(s);
  if (t.length >= 60) return t;
  return `${s.replace(/^[-\s]+/, "").replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/\s+/g, " ").replace(/[\s,.:]+$/, "").trim()}…`;
}
export const matches = (q: string, ...fields: string[]) => { const hay = fields.join(" ").toLowerCase(); return q.toLowerCase().trim().split(/\s+/).every((w) => hay.includes(w)); };

const BLANK = /add a memorable quote|write a few paragraphs about this guest|tell us about this guest|bio to be written/i;
export const isBlank = (s?: string) => !s || BLANK.test(s);
/** A guest's biography without the lines the CMS leaves for the author, and without the quote, which has its own place. */
export function bio(html: string) {
  return html.split(/(?=<h2)/).map((part) => {
    const [, head, title, body] = part.match(/^(<h2[^>]*>([\s\S]*?)<\/h2>)?([\s\S]*)$/)!.map((x) => x ?? "");
    if (/in their own words/i.test(title)) return "";
    const kept = body.split(/(?<=<\/p>)/).filter((p) => p.trim() && !BLANK.test(p)).join("").trim();
    return kept && head + kept;
  }).join("");
}

export const pageTitle = (name: string) => `${name}, This or That with Bhartendra`;

/** Guests and articles each share one file, so the browser writes which address is the real one. */
export function setCanonical(address: string) {
  const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]') ?? document.head.appendChild(Object.assign(document.createElement("link"), { rel: "canonical" }));
  link.href = `https://thisorthatshow.in/${address}`;
}
