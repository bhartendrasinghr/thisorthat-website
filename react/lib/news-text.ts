export type Audience = "investors" | "industry";
export const AUDIENCE: Record<Audience, string> = { investors: "For investors", industry: "For the industry" };

/** The pictures a story can use, drawn in components/news/icons.tsx. */
export const ICONS = ["ban", "bell", "building", "calendar", "chart", "check", "clock", "coins", "file", "gavel", "gift", "hourglass", "landmark", "lock", "megaphone", "percent", "person", "phone", "quote", "route", "scale", "send", "shield", "star", "tag", "users", "wallet"] as const;
export type IconName = (typeof ICONS)[number];

/** Words that turn news into advice. We are not SEBI registered, so a story that uses them is not published. */
export const NOT_ALLOWED = /\b(best (mutual )?funds?|top[- ]rated|must[- ]buy|you should (buy|sell|switch|invest|exit|redeem|hold)|(guaranteed|assured) returns?|we recommend|our pick|multibagger)\b/i;

/** USER RULE: a story never names another news site. A fact we can't trace to a document waits until we can. */
export const NEWS_SITES = /\b(cafe ?mutual|value ?research|moneycontrol|ind ?money|livemint|economic times|business standard|business today|moneylife|livelaw|upstox|financial express|hindu businessline|cnbc)\b/i;

const at = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...o });
export const newsDay = (iso: string) => at(iso, { day: "numeric", month: "long", year: "numeric" });
export const newsTime = (iso: string) => `${at(iso, { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase()} IST`;

/** Splits a paragraph into plain, **bold** and [linked](https://...) parts, so a story never carries raw HTML. */
export function parts(text: string): { text: string; bold?: boolean; href?: string }[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https:\/\/|[a-z0-9-]+\.html)[^)]*\))/).filter(Boolean).map((t) => {
    const link = t.match(/^\[([^\]]+)\]\((https:\/\/[^)]+|[a-z0-9-]+\.html[^)]*)\)$/);
    return link ? { text: link[1], href: link[2] } : /^\*\*.+\*\*$/.test(t) ? { text: t.slice(2, -2), bold: true } : { text: t };
  });
}

export const NEWS_DISCLAIMER = "This news is for education only. It is not investment advice or a recommendation to buy, sell or hold any fund. This or That is not registered with SEBI as an investment adviser or research analyst. Mutual fund investments are subject to market risk; read all scheme related documents carefully. For a decision about your own money, speak to a SEBI registered investment adviser.";
