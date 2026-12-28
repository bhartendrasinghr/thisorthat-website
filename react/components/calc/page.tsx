import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SitePage } from "@/components/site-page";

export function calcMetadata(file: string, title: string, description: string, /** The same page in each language, English first. */ both?: [en: string, hi: string]): Metadata {
  return {
    title, description,
    alternates: { canonical: `/${file}`, ...(both && { languages: { en: `/${both[0]}`, hi: `/${both[1]}` } }) },
    openGraph: { title, description, url: `/${file}`, siteName: "This or That with Bhartendra", type: "website", images: "/og-image.png" },
    twitter: { card: "summary_large_image", title, description, images: "/og-image.png" },
  };
}

export const TOOLS = {
  "calc-plan.html": ["Your full financial plan", "Every goal together, and whether it fits what you have left each month"],
  "calc-sip.html": ["Honest SIP", "What a monthly amount could grow to, and what more years add"],
  "calc-retirement.html": ["Real Retirement", "What you would need, after inflation"],
  "calc-goal.html": ["Goal Planner", "How much to save each month for a goal"],
  "calc-buckets.html": ["3-Bucket Strategy", "How retirement money can be split by when it is needed"],
  "calc-swp.html": ["Systematic Withdrawal", "How long a pot lasts when you draw from it every month"],
  "calc-house-income.html": ["Big house, little cash", "Four ways a home can help with monthly money"],
  "calc-crorepati.html": ["Become a Crorepati", "When a monthly amount reaches the crore"],
  "calc-dreamhome.html": ["Dream Home Plan", "How big a home loan your income can handle"],
  "calc-rentbuy.html": ["Rent vs Buy", "Both paths, with stamp duty and upkeep counted"],
  "calc-prepay.html": ["Home Loan Prepayment", "What paying early saves in interest and years"],
  "calc-lifestyle.html": ["Lifestyle Inflation", "How much of each raise you kept"],
  "calc-rule72.html": ["Rule of 72", "How many years money takes to double at any rate"],
  "calc-sip-reality.html": ["The SIP Reality Check", "The worst, average and best a Sensex SIP has done"],
  "calc-crore-ladder.html": ["The Crore Ladder", "What each crore asks for, by years and rate"],
  "asset-allocator.html": ["Asset mix explorer", "What a split across equity, debt, gold and cash holds"],
  "calc-mf-portfolio.html": ["Equity fund mix explorer", "What a mix of fund categories holds underneath"],
  "asset-classes.html": ["Asset classes", "What each kind of asset is, and how it behaves"],
} as const;
export type Tool = keyof typeof TOOLS;

export const RISK = "Mutual fund investments are subject to market risk; read all scheme related documents carefully. For a decision about your own money, speak to a SEBI registered investment adviser.";
export const EDUCATION = `It is not investment advice or a recommendation. ${RISK}`;

/** The frame every calculator shares: headline, the tool, where to go next, and the disclaimer. */
export function CalcPage({ file, title, intro, limits, next, children }: {
  file: string; title: string; intro: string;
  /** What this particular sum leaves out. The education wording is added after it. */
  limits: string; next: Tool[]; children: ReactNode;
}) {
  return (
    <SitePage file={file} disclaimer={`This page is an illustration for education only. ${limits} ${EDUCATION}`}>
      <section className="bg-linear-to-b from-tint to-background">
        <div className="shell pt-12 pb-10 sm:pt-16">
          <h1 className="max-w-[20ch] text-[clamp(40px,6vw,68px)] leading-[1.02] font-bold tracking-[-0.035em]">{title}</h1>
          <p className="mt-4 max-w-[56ch] text-lg text-[#3d3a32] sm:text-xl">{intro}</p>
        </div>
      </section>
      {children}
      <section className="shell py-16">
        <h2 className="text-3xl font-bold tracking-tight">Work out the next part</h2>
        <ul className="mt-6 border-t border-border">
          {next.map((href) => (
            <li key={href} className="border-b border-border">
              <a href={href} className="group grid min-h-20 grid-cols-[1fr_auto] items-center gap-x-4 py-4 hover:text-primary sm:grid-cols-[5fr_7fr_auto]">
                <span className="text-xl font-bold">{TOOLS[href][0]}</span>
                <span className="col-start-1 text-muted-foreground sm:col-start-auto">{TOOLS[href][1]}</span>
                <ArrowRight aria-hidden className="col-start-2 row-span-2 row-start-1 size-5 text-primary transition-transform group-hover:translate-x-1 sm:col-start-auto sm:row-span-1" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </SitePage>
  );
}
