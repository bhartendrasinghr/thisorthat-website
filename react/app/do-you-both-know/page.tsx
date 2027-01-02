import { BothKnow } from "@/components/both-know";
import { calcMetadata } from "@/components/calc/page";
import { AreaPage, NotesAndNext } from "@/components/research";

export const metadata = calcMetadata("do-you-both-know.html", "Do you both know where the money is? This or That with Bhartendra", "Ten questions for two people at home. Answer on your own, then see what only one of you knows about the family’s money, and what to show each other.");

export default function Page() {
  return (
    <AreaPage area="general" file="do-you-both-know.html" title="Do you both know where the money is?"
      intro="In many homes, one person handles the money. Take ten minutes with your husband, wife, parent or grown-up child, and see what the other one would struggle to find."
      disclaimer="This page is for education only. It is not financial, legal or tax advice. It doesn’t ask how much you have, and it can’t tell whether your money plans are right for you.">
      <BothKnow />
      <NotesAndNext title="Good to know" next={[["family-money-list.html", "A money list for your family"], ["article-if-only-one-of-you-knows-where-the-money-is.html", "Read: If only one of you knows where the money is"], ["ep-061-nominee-vs-legal-heir-vs-will-the-truth-every.html", "Watch: Nominee, legal heir or will"], ["find-forgotten-money.html", "Find money your family forgot"]]} notes={[
        ["Knowing is not the same as sharing a password", "Your family needs to know which accounts exist and who to call. They don’t need your PIN, password or OTP."],
        ["Do it again in six months", "People open accounts, change jobs and take loans. The answers change too."],
        ["If it doesn’t feel safe to ask", "Don’t use this page together if money is a cause of fear or threats at home. Speak to someone you trust first."],
      ]} />
    </AreaPage>
  );
}
