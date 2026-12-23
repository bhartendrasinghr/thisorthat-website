import { ArrowRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { SitePage } from "@/components/site-page";

/** The frame every Research page shares: green tint, one heading, one sentence of purpose. */
export function ResearchPage({ file, title, intro, disclaimer, children }: { file: string; title: string; intro: string; disclaimer: string; children: ReactNode }) {
  return (
    <div className="contents" style={{ "--tint": "#e2f3e9" } as CSSProperties}>
      <SitePage file={file} disclaimer={disclaimer}>
        <section className="bg-linear-to-b from-tint to-background">
          <div className="shell pt-12 pb-10 sm:pt-16">
            <h1 className="max-w-[20ch] text-[clamp(40px,6vw,68px)] leading-[1.02] font-bold tracking-[-0.035em]">{title}</h1>
            <p className="mt-4 max-w-[58ch] text-lg text-[#3d3a32] sm:text-xl">{intro}</p>
          </div>
        </section>
        {children}
      </SitePage>
    </div>
  );
}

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
