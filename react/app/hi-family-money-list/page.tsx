import type { ReactNode } from "react";
import { calcMetadata } from "@/components/calc/page";
import { FamilyMoneyList } from "@/components/family-list";
import { Out as Link } from "@/components/money-dates-parts";
import { AreaPage, NotesAndNext } from "@/components/research";
import { ENGLISH } from "@/lib/lang";

export const metadata = calcMetadata("hi-family-money-list.html", "परिवार के लिए पैसों की लिस्ट, This or That with Bhartendra", "बैंक खाते, बीमा, निवेश, लोन और किसे फ़ोन करना है, सब एक पेज पर लिखें। प्रिंट करें या हाथ से भरें। आप जो लिखते हैं, वह हमारे पास नहीं आता।", ["family-money-list.html", "hi-family-money-list.html"]);

const Out = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} says="(नए टैब में खुलेगा)">{children}</Link>;
const SEARCH: [string, string, string][] = [
  ["पुराने बैंक खाते", "https://udgam.rbi.org.in/unclaimed-deposits/#/login", "UDGAM, रिज़र्व बैंक की वेबसाइट"],
  ["बीमा", "https://bimabharosa.irdai.gov.in/", "बीमा भरोसा, बीमा नियामक की वेबसाइट"],
  ["म्यूचुअल फंड", "https://app.mfcentral.com/investor/signin", "MITRA, MF Central पर"],
  ["शेयर और डिविडेंड", "https://www.iepf.gov.in/content/iepf/global/master/Home/Home.html", "IEPF Authority"],
];

export default function Page() {
  return (
    <AreaPage area="general" lang="hi" file="hi-family-money-list.html" twin={ENGLISH("family-money-list.html")} title="परिवार के लिए पैसों की लिस्ट"
      intro="कल आप बीमार पड़ जाएँ तो क्या परिवार को पता होगा कि किस बैंक को फ़ोन करना है? सब कुछ एक पेज पर लिखें, प्रिंट करें और घर में रखें।"
      disclaimer="यह पेज सिर्फ़ जानकारी के लिए है। यह कानून, टैक्स या निवेश की सलाह नहीं है, और यहाँ बनाई गई लिस्ट वसीयत नहीं है। वसीयत के लिए, या किसे क्या मिलेगा यह जानने के लिए, वकील से बात करें।">
      <FamilyMoneyList lang="hi" />
      <NotesAndNext title="यह भी जान लें" next={[["hi-mutual-funds.html", "म्यूचुअल फंड कैसे काम करते हैं"], ["hi-house-income.html", "घर बड़ा है, पर हाथ में पैसे कम"], ["ask.html", "पैसों का कोई सवाल है? यहाँ पूछें"]]} notes={[
        ["यह लिस्ट वसीयत नहीं है", "इससे परिवार को पता चलता है कि क्या है और कहाँ है। किसे क्या मिलेगा, यह इससे तय नहीं होता।"],
        ["नॉमिनी हमेशा मालिक नहीं होता", <>शेयर और म्यूचुअल फंड के बारे में SEBI कहता है कि नॉमिनी पैसा लेता है और उसे कानूनी वारिसों के लिए संभालकर रखता है। बाकी चीज़ों के नियम अलग हो सकते हैं, इसलिए अपने मामले में वकील से पूछें। स्रोत: <Out href="https://www.sebi.gov.in/sebi_data/faqfiles/jan-2026/1767611333081.pdf">निवेशकों के लिए SEBI के सवाल-जवाब, सवाल 32</Out>। 26 दिसंबर 2026 को देखा गया।</>],
        ["किसी का छूटा हुआ पैसा ढूँढ रहे हैं?", <>इन सरकारी जगहों पर ढूँढें।<ul className="mt-2 space-y-1.5">{SEARCH.map(([what, href, name]) => <li key={what}><strong className="text-foreground">{what}:</strong> <Out href={href}>{name}</Out></li>)}</ul><span className="mt-2 block">इनके नाम <Out href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2208730">26 दिसंबर 2025 की सरकारी प्रेस रिलीज़</Out> में हैं।</span></>],
      ]} />
    </AreaPage>
  );
}
