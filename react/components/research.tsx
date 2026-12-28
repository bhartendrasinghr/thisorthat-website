import { ArrowRight, Languages } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { SitePage } from "@/components/site-page";
import type { Lang, Twin } from "@/lib/lang";

const TINT = { research: "#e2f3e9", learn: "#fdeae3", conversations: "#fff0c2", general: "#e6effd" };
type Frame = { file: string; title: ReactNode; intro: ReactNode; disclaimer: string; children: ReactNode; lang?: Lang; /** The same page in the other language. */ twin?: Twin };

/** The site's frame in an area's tint, for a page that lays out its own top. */
export function TintPage({ area, ...page }: { area: keyof typeof TINT; file: string; disclaimer: string; children: ReactNode; lang?: Lang; trail?: [name: string, href: string][] }) {
  return <div className="contents" style={{ "--tint": TINT[area] } as CSSProperties}><SitePage {...page} /></div>;
}

/** The frame every reading page shares: the area's tint, one heading, one sentence of purpose. */
export function AreaPage({ area, file, title, intro, disclaimer, children, lang, twin }: Frame & { area: keyof typeof TINT }) {
  return (
    <TintPage area={area} file={file} disclaimer={disclaimer} lang={lang}>
        <section className="bg-linear-to-b from-tint to-background">
          <div className="shell pt-12 pb-10 sm:pt-16">
            {twin && <a href={`/${twin.href}`} hrefLang={twin.lang} lang={twin.lang} className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-foreground/25 bg-white/70 px-4 font-semibold hover:border-primary hover:text-primary"><Languages aria-hidden className="size-5" />{twin.label}</a>}
            <h1 className="max-w-[20ch] text-[clamp(40px,6vw,68px)] leading-[1.02] font-bold tracking-[-0.035em]">{title}</h1>
            <p className="mt-4 max-w-[58ch] text-lg text-[#3d3a32] sm:text-xl">{intro}</p>
          </div>
        </section>
        {children}
    </TintPage>
  );
}

export const ResearchPage = (p: Frame) => <AreaPage area="research" {...p} />;

export function NotesAndNext({ title, notes, next }: { title: string; notes: [string, ReactNode][]; next: [string, string][] }) {
  return (
    <section className="shell grid gap-12 py-16 lg:grid-cols-[7fr_5fr] lg:gap-16">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
        <dl className="mt-6 space-y-6">{notes.map(([t, d]) => <div key={t}><dt className="text-xl font-bold">{t}</dt><dd className="mt-1 max-w-[62ch] text-muted-foreground">{d}</dd></div>)}</dl>
      </div>
      <NextLinks links={next} />
    </section>
  );
}

export function NextLinks({ links }: { links: [string, string][] }) {
  return (
    <ul className="self-start border-t border-border">
      {links.map(([href, label]) => (
        <li key={href} className="border-b border-border"><a href={href} className="group flex min-h-16 items-center justify-between gap-4 text-lg font-semibold hover:text-primary">{label}<ArrowRight aria-hidden className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" /></a></li>
      ))}
    </ul>
  );
}
