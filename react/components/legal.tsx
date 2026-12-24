import { AreaPage } from "@/components/research";
import { legalText } from "@/lib/site";

const links = "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4";

/** The words come from the plain-HTML page, so there is one legal text to edit. */
export function LegalPage({ file }: { file: string }) {
  const { title, intro, blocks } = legalText(file);
  return (
    <AreaPage area="general" file={file} title={<span dangerouslySetInnerHTML={{ __html: title }} />} intro={<span dangerouslySetInnerHTML={{ __html: intro }} />} disclaimer="This or That with Bhartendra is a podcast and website. Everything on this site is education, not investment advice.">
      <div className={`shell pb-20 text-lg ${links}`}>
        {blocks.map((b, i) => b.tag === "h2"
          ? <h2 key={i} className="mt-12 text-2xl font-bold tracking-tight first:mt-4 sm:text-3xl" dangerouslySetInnerHTML={{ __html: b.html }} />
          : <p key={i} className="mt-4 max-w-[68ch] leading-relaxed" dangerouslySetInnerHTML={{ __html: b.html }} />)}
      </div>
    </AreaPage>
  );
}
