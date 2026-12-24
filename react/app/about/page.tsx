import { calcMetadata, TOOLS } from "@/components/calc/page";
import { AreaPage } from "@/components/research";
import { WriteToMe } from "@/components/write-to-me";
import { inr } from "@/lib/format";
import { shows, siteData } from "@/lib/site";

export const metadata = calcMetadata("about.html", "About This or That with Bhartendra", "Bhartendra Singh hosts This or That, a podcast where he asks experts about money, health and careers. Why he started it, and how he runs it.");

type About = {
  host: { name: string; tagline: string; photo: string; linkedin_url: string; twitter_url: string; instagram_url: string; contact_cta: string };
  story_heading: string; story_paragraphs: string[]; values_heading: string; values: { title: string; body: string }[];
  stats_extra_value: string; contact_body: string; press_kit_url: string;
};

export default function Page() {
  const a = siteData<About>("content/about.json"), { episodes, guests } = shows();
  const names = new Set(guests.map((g) => g.name));
  const people = guests.length + siteData<{ name: string }[]>("content/guests.json").filter((g) => !names.has(g.name)).length;
  const social = ([["LinkedIn", a.host.linkedin_url], ["X", a.host.twitter_url], ["Instagram", a.host.instagram_url]] as const).filter(([, u]) => u);
  const facts = [[inr(episodes.length), "conversations"], [inr(people), "guests"], [String(Object.keys(TOOLS).length - 1), "calculators"], [a.stats_extra_value, "year of the first episode"]];
  return (
    <AreaPage area="general" file="about.html" title={a.host.name} intro={<span className="lg:whitespace-nowrap">{a.host.tagline}</span>} disclaimer="This or That with Bhartendra is a podcast and website. It is not registered with SEBI as an investment adviser or a research analyst. Everything here is for education. Nothing here is investment advice.">
      <section className="shell grid gap-10 pb-16 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:pb-20">
        <div>
          <img src={a.host.photo} alt={`${a.host.name}, host of This or That`} width={800} height={800} className="aspect-square w-full max-w-[460px] rounded-xl object-cover" />
          {social.length > 0 && <p className="mt-4 flex gap-6">{social.map(([l, u]) => <a key={l} href={u} rel="noopener" className="flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">{l}</a>)}</p>}
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{a.story_heading.replace(/\.$/, "")}</h2>
          <div className="mt-5 max-w-[64ch] space-y-5 text-lg leading-relaxed">{a.story_paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
        </div>
      </section>
      <section className="border-y border-border bg-muted">
        <dl className="shell num grid grid-cols-2 gap-x-6 gap-y-8 py-12 lg:grid-cols-4">
          {facts.map(([n, l]) => <div key={l} className="flex flex-col-reverse"><dt className="text-lg text-muted-foreground">{l}</dt><dd className="text-5xl font-bold tracking-[-0.03em] sm:text-6xl">{n}</dd></div>)}
        </dl>
      </section>
      <section className="shell grid gap-x-16 gap-y-6 py-16 lg:grid-cols-[5fr_7fr] lg:py-20">
        <h2 className="max-w-[14ch] text-3xl font-bold tracking-tight sm:text-4xl">{a.values_heading.replace(/\.$/, "")}</h2>
        <dl className="border-t border-border">{a.values.map((v) => <div key={v.title} className="border-b border-border py-5"><dt className="text-xl font-bold">{v.title.replace(/\.$/, "")}</dt><dd className="mt-1 max-w-[60ch] text-lg text-muted-foreground">{v.body}</dd></div>)}</dl>
      </section>
      <section className="shell pb-20">
        <div className="flex flex-wrap items-center justify-between gap-8 rounded-xl bg-tint p-8 sm:p-12">
          <div><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Get in touch</h2><p className="mt-2 max-w-[52ch] text-lg">{a.contact_body} If you'd like to come on the show, use the <a href="be-a-guest.html" className="text-primary underline underline-offset-4">Be a guest form</a>.</p></div>
          <div className="flex flex-wrap items-center gap-5"><WriteToMe label={a.host.contact_cta} />{a.press_kit_url && <a href={a.press_kit_url} className="font-semibold text-primary underline underline-offset-4">Press kit</a>}</div>
        </div>
      </section>
    </AreaPage>
  );
}
