import { calcMetadata } from "@/components/calc/page";
import { ArticleList } from "@/components/library/article-list";
import { Newsletter } from "@/components/newsletter";
import { AreaPage } from "@/components/research";
import { articles } from "@/lib/library";

export const metadata = calcMetadata("articles.html", "Writing, ThisOrThat with Bhartendra", "Essays on money, markets and behaviour from ThisOrThat with Bhartendra, in plain English.");

export default function Page() {
  return (
    <AreaPage area="learn" file="articles.html" title="Writing" intro="Essays on money and how we behave with it, for when you would rather read than watch." disclaimer="These essays are for education only. They are the writer's view, not investment advice or a recommendation. Mutual fund investments are subject to market risk; read all scheme related documents carefully. For a decision about your own money, speak to a SEBI registered investment adviser.">
      <div className="shell pb-20"><ArticleList items={articles()} /></div>
      <div id="newsletter" className="scroll-mt-24"><Newsletter page="articles" /></div>
    </AreaPage>
  );
}
