import type { Show } from "./site";

export type Advisor = { active?: boolean; name: string; reg?: string; reg_holder?: string; type?: string; firm?: string; city?: string; photo?: string; aum_band?: string; clients_band?: string };
export type Person = { slug: string; name: string; first: string; reg: string; holder: string; firm: string; city: string; photo: string; assets: string; families: string; sif: boolean; talks: { id: string; title: string; n: number; thumb: string }[] };

const plain = (n: string) => n.replace(/^CA\s+/i, "").trim();

/** Only people who are active and carry a full ARN are listed. Those heard most on the show come first. */
export function people(advisors: Advisor[], episodes: Show[]): Person[] {
  return advisors.filter((a) => a.active !== false && /^ARN-\d+$/i.test((a.reg ?? "").trim())).map((a) => {
    const name = plain(a.name), low = name.toLowerCase(), words = low.split(/\s+/), first = words[0], last = words[words.length - 1];
    const heard = episodes.filter((e) => { const g = e.guest.toLowerCase(); return g.includes(low) || e.title.toLowerCase().includes(low) || (g.includes(first) && g.includes(last)); });
    return {
      slug: low.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), name: a.name, first: name.split(" ")[0], reg: a.reg!.trim(), holder: a.reg_holder ?? "", firm: a.firm ?? "", city: a.city ?? "", photo: a.photo ?? "",
      assets: a.aum_band ?? "", families: a.clients_band ?? "", sif: /SIF/.test(a.type ?? ""), talks: heard.map(({ id, title, n, thumb }) => ({ id, title, n, thumb })),
    };
  }).sort((x, y) => y.talks.length - x.talks.length);
}
