import { calcMetadata } from "@/components/calc/page";
import { ArticleLibrary } from "@/components/library/article-library";
import { Newsletter } from "@/components/newsletter";
import { AreaPage } from "@/components/research";
import { articleCards, comingArticles } from "@/lib/library";

export const metadata = calcMetadata("articles.html", "Articles, This or That with Bhartendra", "Short essays on money and how we behave with it, each built on one idea from a conversation on the show. In plain English.");

export default function Page() {
  return (
    <AreaPage area="learn" file="articles.html" title="Articles" intro="One idea from each conversation, written to be read in five minutes." disclaimer="These articles are for education only. They are the writer's view, not investment advice or a recommendation. Mutual fund investments are subject to market risk; read all scheme related documents carefully. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <ArticleLibrary all={articleCards()} coming={comingArticles()} />
      <div id="newsletter" className="scroll-mt-24"><Newsletter page="articles" /></div>
    </AreaPage>
  );
}
