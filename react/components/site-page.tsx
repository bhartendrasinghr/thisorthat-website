import type { ReactNode } from "react";
import type { Lang } from "@/lib/lang";
import { sitePage, withTrail } from "@/lib/site";

type Props = { file: string; disclaimer: string; children: ReactNode; /** The language of the page itself. The shared header and footer are in English. */ lang?: Lang; /** Where the page sits, for search engines, when it has no plain-HTML page of its own to say so. */ trail?: [name: string, href: string][] };

/** Wraps a React page in the site's own header, footer, analytics and disclaimer. */
export function SitePage({ file, disclaimer, children, trail, lang }: Props) {
  const site = sitePage(file), schema = site.schema && trail ? withTrail(site.schema, trail) : site.schema;
  return (
    <>
      <link rel="stylesheet" href={site.fonts} precedence="default" />
      {lang === "hi" && <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap" precedence="default" />}
      <link rel="stylesheet" href="/site-chrome.css" precedence="default" />
      <script async src="https://www.googletagmanager.com/gtag/js?id=G-QDF1DKH66W" />
      <script dangerouslySetInnerHTML={{ __html: site.analytics }} />
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className="contents" dangerouslySetInnerHTML={{ __html: site.header }} />
      <main id="main" lang={lang}>{children}</main>
      <section className="tc-disc" lang={lang}>
        <div className="tc-wrap"><p>{disclaimer}</p></div>
      </section>
      <div dangerouslySetInnerHTML={{ __html: site.footer }} />
      <script src="/analytics.js" defer />
      <script src="/site-chrome.js" defer />
    </>
  );
}
