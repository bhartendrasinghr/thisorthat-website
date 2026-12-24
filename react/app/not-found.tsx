import type { Metadata } from "next";
import { AreaPage, NextLinks } from "@/components/research";

export const metadata: Metadata = { title: "Page not found, This or That with Bhartendra", robots: { index: false } };

export default function NotFound() {
  return (
    <AreaPage area="general" file="404.html" title="This page is not here" intro="It has moved, or it never existed. Hota hai. Try one of these."
      disclaimer="This or That with Bhartendra is a podcast and website. Everything on this site is education, not investment advice.">
      <div className="shell max-w-[1200px] pb-24"><div className="max-w-xl"><NextLinks links={[["/", "Go to the homepage"], ["/#search", "Search the site"], ["/episodes.html", "See the conversations"], ["/calculators.html", "Open the tools"]]} /></div></div>
    </AreaPage>
  );
}
