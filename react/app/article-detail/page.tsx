import { calcMetadata } from "@/components/calc/page";
import { ArticleReader } from "@/components/library/article-reader";
import { Newsletter } from "@/components/newsletter";
import { TintPage } from "@/components/research";
import { articles } from "@/lib/library";

// Every article shares this file, so its title and real address are only known in the browser, which writes both.
export const metadata = { ...calcMetadata("article-detail.html", "Article, ThisOrThat with Bhartendra", "Plain-English writing on money, markets and behaviour from ThisOrThat with Bhartendra."), title: null, alternates: {} };

export default function Page() {
  return (
    <TintPage area="learn" file="article-detail.html" disclaimer="This essay is for education only. It is the writer's view, not investment advice or a recommendation. Figures are illustrations, not promises. Mutual fund investments are subject to market risk; read all scheme related documents carefully. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <ArticleReader items={articles()} />
      <Newsletter page="article-detail" />
    </TintPage>
  );
}
