import type { ReactNode } from "react";
import { HouseIncome } from "@/components/calc/house-income";
import { calcMetadata } from "@/components/calc/page";
import { Questions } from "@/components/calc/questions";
import { Out as Link } from "@/components/money-dates-parts";
import { AreaPage, NotesAndNext } from "@/components/research";
import { EDUCATION_HI, ENGLISH } from "@/lib/lang";

export const metadata = calcMetadata("hi-house-income.html", "अपना घर है पर पैसे कम हैं? चार रास्ते, This or That with Bhartendra", "छोटे घर में जाना, एक हिस्सा किराए पर देना, रिवर्स मॉर्गेज लेना या बच्चों के साथ खर्च बाँटना। देखिए हर रास्ते से महीने का कितना मिल सकता है और उसकी मुश्किलें क्या हैं।", ["calc-house-income.html", "hi-house-income.html"]);

const Out = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} says="(नए टैब में खुलेगा)">{children}</Link>;
const WAYS: { name: string; house: string; watch: string; back: string }[] = [
  { name: "छोटे घर में जाएँ", house: "आप यह घर बेचते हैं और छोटे घर के मालिक बनते हैं।", watch: "घर बेचने पर टैक्स लग सकता है। जाने-पहचाने पड़ोसी, डॉक्टर और दुकानें भी छूट जाती हैं।", back: "नहीं। पुराना घर वापस खरीद पाना बहुत मुश्किल होता है।" },
  { name: "घर का एक हिस्सा किराए पर दें", house: "घर आपका ही रहता है और आप उसी में रहते हैं।", watch: "किराए की कमाई पर टैक्स लगता है। आपको जगह बाँटनी पड़ती है। लिखा हुआ एग्रीमेंट और भरोसे का किराएदार चाहिए।", back: "हाँ, एग्रीमेंट खत्म होने पर।" },
  { name: "रिवर्स मॉर्गेज लें", house: "घर आपका ही रहता है और आप उसी में रहते हैं, लेकिन वह बैंक के पास गिरवी होता है।", watch: "बैंक आम तौर पर एक तय समय तक ही पैसे देता है। बाद में परिवार को लोन चुकाना होता है।", back: "हाँ, अगर आप लोन ब्याज के साथ चुका दें।" },
  { name: "बच्चे मिलकर खर्च उठाएँ", house: "कुछ नहीं बदलता।", watch: "यह उनकी नौकरी और उनके अपने खर्चों पर टिका है। हो सकता है एक बच्चा बाकियों से ज़्यादा दे।", back: "हाँ, लेकिन इस पर पहले ही बात कर लें।" },
];

export default function Page() {
  return (
    <AreaPage area="general" lang="hi" file="hi-house-income.html" twin={ENGLISH("calc-house-income.html")} title="घर बड़ा है, पर हाथ में पैसे कम"
      intro="करोड़ों का घर होने पर भी हर महीने पैसे कम पड़ सकते हैं। यहाँ चार रास्ते हैं जिनसे घर या परिवार मदद कर सकता है, उनके हिसाब और उनकी मुश्किलों के साथ। कौन सा रास्ता चुनना है, यह पेज नहीं बताता।"
      disclaimer={`यह पेज सिर्फ़ समझने के लिए एक उदाहरण है। इसमें ब्याज एक जैसा माना गया है, और टैक्स, महंगाई और हर बैंक के अपने खर्च नहीं जोड़े गए हैं। यह कानून या टैक्स की सलाह नहीं है। ${EDUCATION_HI}`}>
      <HouseIncome lang="hi" />
      <section className="shell pt-16">
        <h2 className="text-3xl font-bold tracking-tight">हर रास्ते में क्या होता है</h2>
        <ul className="mt-6 grid gap-x-12 border-t border-border sm:grid-cols-2">
          {WAYS.map((w) => (
            <li key={w.name} className="border-b border-border py-7">
              <h3 className="text-xl font-bold">{w.name}</h3>
              <dl className="mt-3 max-w-[54ch] space-y-3">
                {[["घर का क्या होगा", w.house], ["किस बात का ध्यान रखें", w.watch], ["क्या बाद में मन बदल सकते हैं?", w.back]].map(([t, d]) => <div key={t}><dt className="font-semibold">{t}</dt><dd className="text-muted-foreground">{d}</dd></div>)}
              </dl>
            </li>
          ))}
        </ul>
      </section>
      <Questions title="पहले ये सवाल पूछ लें" items={[
        ["80 की उम्र में आप कहाँ रहना चाहेंगे?", "सीढ़ियाँ, लिफ़्ट, पास का अस्पताल, और कौन जल्दी आपके पास पहुँच सकता है, यह सब सोच लें।"],
        ["घर के कागज़ किसके नाम पर हैं?", "घर बेचने या उस पर लोन लेने के लिए कागज़ साफ़ होने चाहिए। पैसों की ज़रूरत पड़ने से पहले इन्हें देख लें।"],
        ["क्या बच्चे मानकर चल रहे हैं कि घर उन्हें मिलेगा?", "अभी पूछ लें। फ़ैसले के बाद सुनने से बेहतर है कि जवाब पहले पता हो।"],
        ["आप दोनों में से एक अकेला रह गया तो?", "एक व्यक्ति के हिसाब से महीने का खर्च फिर से जोड़ें, और देख लें कि दस्तखत कौन कर सकता है।"],
      ]} />
      <NotesAndNext title="यह भी जान लें" next={[["hi-family-money-list.html", "परिवार के लिए पैसों की लिस्ट बनाएँ"], ["hi-mutual-funds.html", "म्यूचुअल फंड कैसे काम करते हैं"], ["ask.html", "पैसों का कोई सवाल है? यहाँ पूछें"]]} notes={[
        ["रिवर्स मॉर्गेज कौन ले सकता है", <>RBI के मुताबिक 60 साल से ऊपर के घर मालिक ले सकते हैं, अगर कागज़ साफ़ हों और वे मुख्य रूप से उसी घर में रहते हों। पति-पत्नी में से कम से कम एक की उम्र 60 से ऊपर होनी चाहिए। घर का टैक्स और देखभाल मालिक के ज़िम्मे रहती है। स्रोत: <Out href="https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=77">RBI के सवाल-जवाब, सवाल 18</Out>।</>],
        ["हर बैंक की शर्तें अलग होती हैं", <>Bank of Baroda 15 साल की अवधि बताता है जो बढ़ाई जा सकती है, ब्याज मिलाकर ₹1 करोड़ की सीमा और 10.5% ब्याज। वह हर पाँच साल में घर की कीमत दोबारा लगाकर आपकी रकम बदल भी सकता है। स्रोत: <Out href="https://bankofbaroda.bank.in/loans/other-loans/baroda-ashray-reverse-mortgage-loan">Bank of Baroda</Out>। यह सिर्फ़ एक उदाहरण है। किसी भी बैंक से उसकी शर्तें लिखित में लें।</>],
        ["टैक्स", "आज के कानून में रिवर्स मॉर्गेज से मिले पैसों पर टैक्स कैसे लगता है, यह हम पक्का नहीं कर पाए हैं। इसलिए यहाँ कोई नियम नहीं लिखा है। इसके बारे में, और घर बेचने या किराए पर लगने वाले टैक्स के बारे में, चार्टर्ड अकाउंटेंट से पूछें।"],
        ["हमने कब देखा", "हमने दोनों स्रोत 27 दिसंबर 2026 को पढ़े थे। ब्याज और नियम बदलते रहते हैं, इसलिए फ़ैसला लेने से पहले इन्हें दोबारा देख लें।"],
      ]} />
    </AreaPage>
  );
}
