import { calcMetadata } from "@/components/calc/page";
import { ArticleMoved } from "@/components/library/article-moved";
import { TintPage } from "@/components/research";
import { articles } from "@/lib/library";

export const metadata = { ...calcMetadata("articles.html", "Article, This or That with Bhartendra", "Plain-English writing on money, markets and behaviour from This or That with Bhartendra."), robots: { index: false } };

export default function Page() {
  return (
    <TintPage area="learn" file="article-detail.html" disclaimer="This site is for education only. Nothing here is investment advice or a recommendation. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <ArticleMoved known={Object.fromEntries(articles().map((a) => [a.slug, a.href]))} />
    </TintPage>
  );
}
