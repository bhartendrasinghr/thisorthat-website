import { calcMetadata } from "@/components/calc/page";
import { MyGoals } from "@/components/my-goals";
import { TintPage } from "@/components/research";

// A preview: kept out of search engines, the menu, the footer and the site's own search until real logins exist.
export const metadata = { ...calcMetadata("my-goals.html", "My goals, This or That with Bhartendra", "Put your money behind each of your goals, and see once a month how far each one has come."), robots: { index: false, follow: true } };

export default function Page() {
  return (
    <TintPage area="general" file="my-goals.html"
      disclaimer="This page is for education only. It does sums on the numbers you type. It is not investment advice, a financial plan or a recommendation. This or That with Bhartendra is a podcast and website, not a SEBI-registered investment adviser or a mutual fund distributor. Mutual fund investments are subject to market risks; read all scheme-related documents carefully.">
      <p className="bg-marigold print:hidden"><span className="shell block py-2.5 text-base font-medium">This is a preview. Real accounts aren’t switched on. What you type here isn’t sent or saved, and a refresh clears it.</span></p>
      <MyGoals />
    </TintPage>
  );
}
