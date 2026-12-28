import type { ReactNode } from "react";
import { calcMetadata } from "@/components/calc/page";
import { Questions } from "@/components/calc/questions";
import { Out as Link } from "@/components/money-dates-parts";
import { NavDemo } from "@/components/nav-demo";
import { Section } from "@/components/pulse";
import { YearBars } from "@/components/pulse-charts";
import { AreaPage, NotesAndNext } from "@/components/research";
import { EDUCATION_HI, ENGLISH } from "@/lib/lang";
import { downYears, NIFTY } from "@/lib/nifty-years";

export const metadata = calcMetadata("hi-mutual-funds.html", "म्यूचुअल फंड कैसे काम करते हैं, आसान हिंदी में, This or That with Bhartendra", "म्यूचुअल फंड क्या है, यूनिट और NAV क्या होते हैं, SIP में क्या होता है, और डायरेक्ट और रेगुलर प्लान में क्या फ़र्क है। आसान हिंदी में, सिर्फ़ जानकारी के लिए।");

const Out = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} says="(नए टैब में खुलेगा)">{children}</Link>;
const FAQ = "https://www.sebi.gov.in/sebi_data/faqfiles/sep-2024/1727242783639.pdf";
const KINDS: [string, string, string][] = [
  ["इक्विटी फंड", "कंपनियों के शेयर", "शेयर बाज़ार के साथ ऊपर-नीचे होता है। गिरावट बड़ी हो सकती है।"],
  ["डेट फंड", "सरकार और कंपनियों के बॉन्ड, यानी उन्हें दिया गया उधार", "ब्याज दरें बदलने से कीमत बदलती है। उधार लेने वाला पैसा न लौटाए, यह जोखिम भी रहता है।"],
  ["हाइब्रिड फंड", "शेयर और बॉन्ड, दोनों", "जोखिम इस पर टिका है कि शेयर कितने हैं।"],
  ["इंडेक्स फंड", "वही शेयर जो किसी इंडेक्स में हैं, जैसे Nifty 50", "इंडेक्स गिरेगा तो फंड भी गिरेगा।"],
];
// SEBI's own example: ₹1,000 on the first of each month.
const SIP: [string, number][] = [["1 जनवरी", 10], ["1 फ़रवरी", 10.5], ["1 मार्च", 11], ["1 अप्रैल", 9.5], ["1 मई", 9]];
const units = SIP.reduce((n, [, nav]) => n + 1000 / nav, 0);
const worth = Math.round(units * 9);

export default function Page() {
  return (
    <AreaPage area="learn" lang="hi" file="hi-mutual-funds.html" twin={ENGLISH("understanding-mutual-funds.html", "See all 42 fund categories, in English")} title="म्यूचुअल फंड कैसे काम करते हैं"
      intro="बहुत से लोग अपना पैसा एक जगह मिलाते हैं। एक फंड मैनेजर उस पैसे से शेयर और बॉन्ड खरीदता है। जितना पैसा आपका, उतना हिस्सा आपका।"
      disclaimer={`यह पेज सिर्फ़ जानकारी के लिए है। इसमें किसी फंड या योजना की रैंकिंग नहीं है। पुराने रिटर्न बताते हैं कि क्या हुआ था, यह नहीं कि आगे क्या होगा। ${EDUCATION_HI}`}>
      <section className="shell pb-16">
        <h2 className="text-3xl font-bold tracking-tight">आपका हिस्सा कैसे गिना जाता है</h2>
        <p className="mt-3 mb-8 max-w-[62ch] text-lg text-muted-foreground">आपके हिस्से को यूनिट कहते हैं। एक यूनिट की कीमत को NAV कहते हैं। फंड ने जो खरीदा है उसकी कीमत बदलती है, तो NAV भी बदलता है।</p>
        <NavDemo />
      </section>

      <Section tone="muted" title="फंड आपका पैसा कहाँ लगाता है" intro="हर फंड पहले से बताता है कि वह क्या खरीदेगा। मोटे तौर पर ये चार तरह के हैं।">
        <ul className="grid gap-x-12 border-t border-foreground/20 sm:grid-cols-2">
          {KINDS.map(([name, holds, risk]) => (
            <li key={name} className="border-b border-foreground/20 py-6">
              <h3 className="text-xl font-bold">{name}</h3>
              <dl className="mt-2 max-w-[52ch] space-y-2">
                <div><dt className="font-semibold">क्या खरीदता है</dt><dd className="text-muted-foreground">{holds}</dd></div>
                <div><dt className="font-semibold">क्या हो सकता है</dt><dd className="text-muted-foreground">{risk}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="SIP क्या है" intro="SIP किसी फंड का नाम नहीं है। यह फंड में हर महीने तय रकम लगाने का तरीका है। कीमत कम हो तो उसी रकम में ज़्यादा यूनिट मिलती हैं।">
        <div className="grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <table className="num w-full text-left">
            <caption className="pb-3 text-left font-semibold">हर महीने ₹1,000, SEBI का उदाहरण</caption>
            <thead><tr className="border-b border-foreground/20 text-[15px] text-muted-foreground"><th scope="col" className="py-2 font-medium">तारीख</th><th scope="col" className="py-2 text-right font-medium">एक यूनिट की कीमत</th><th scope="col" className="py-2 text-right font-medium">कितनी यूनिट मिलीं</th></tr></thead>
            <tbody>{SIP.map(([d, nav]) => <tr key={d} className="border-b border-border"><th scope="row" className="py-3 font-normal">{d}</th><td className="py-3 text-right">₹{nav}</td><td className="py-3 text-right font-bold">{(1000 / nav).toFixed(2)}</td></tr>)}</tbody>
          </table>
          <div className="self-center">
            <h3 className="text-2xl font-bold">SIP में भी नुकसान हो सकता है</h3>
            <p className="mt-3 max-w-[46ch] text-muted-foreground">इस उदाहरण में पाँच महीने में ₹5,000 लगे और करीब {Math.round(units)} यूनिट मिलीं। 1 मई को ₹9 के भाव पर इनकी कीमत करीब ₹{worth.toLocaleString("en-IN")} थी। यानी लगाए हुए पैसों से कम।</p>
            <p className="mt-3 max-w-[46ch] text-muted-foreground">SIP से हर महीने पैसा लगाने की आदत बनती है। इससे फ़ायदा पक्का नहीं होता।</p>
          </div>
        </div>
      </Section>

      <Section tone="muted" title="सबसे अच्छा साल सबसे बुरे साल के ठीक बाद आया" intro="यह Nifty 50 का हर साल का रिटर्न है, डिविडेंड जोड़कर। 2008 में यह आधे से भी कम रह गया। 2009 इस रिकॉर्ड का सबसे अच्छा साल रहा।">
        <YearBars rows={NIFTY} label={`2005 से 2025 तक Nifty 50 का हर साल का रिटर्न। सबसे अच्छा साल 2009, करीब 77.6 प्रतिशत ऊपर। सबसे बुरा साल 2008, 51.3 प्रतिशत नीचे। ${NIFTY.length} में से ${downYears} साल नुकसान के रहे।`} />
        <p className="mt-8 max-w-[68ch]">51% की गिरावट के बाद पुरानी जगह पहुँचने के लिए करीब 105% बढ़ना पड़ता है। इसलिए 2009 की तेज़ी से भी 2008 का पूरा नुकसान नहीं भरा।</p>
        <p className="mt-3 max-w-[80ch] text-[15px] text-muted-foreground">Nifty 50 Total Return Index, कैलेंडर साल, पूरे अंकों के करीब। 2009 का आँकड़ा अलग-अलग स्रोतों में 75.8% से 77.6% तक मिलता है। 2026 अभी पूरा नहीं हुआ है, इसलिए यहाँ नहीं है।</p>
      </Section>

      <Section title="फ़ीस, और डायरेक्ट या रेगुलर प्लान" intro="फंड चलाने का खर्च हर साल आपके ही पैसों से कटता है। इसका अलग बिल नहीं आता। NAV में से यह पहले ही घटा होता है।">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
          {[["डायरेक्ट प्लान", "आप सीधे फंड हाउस से लेते हैं। इसमें डिस्ट्रीब्यूटर का कमीशन नहीं होता, इसलिए खर्च कम होता है। फंड चुनना और उस पर नज़र रखना आपका काम है।"],
            ["रेगुलर प्लान", "आप डिस्ट्रीब्यूटर के ज़रिए लेते हैं। फंड हाउस उन्हें कमीशन देता है, और वह फंड के खर्च में जुड़ा होता है। पूछ लें कि बदले में आपको क्या मदद मिलेगी।"]].map(([t, d]) => (
            <div key={t} className="border-t border-foreground/20 pt-5"><h3 className="text-xl font-bold">{t}</h3><p className="mt-2 max-w-[52ch] text-muted-foreground">{d}</p></div>
          ))}
        </div>
        <p className="mt-10 max-w-[72ch]">दोनों प्लान में फंड वही होता है, पर NAV अलग होता है। कुछ फंड जल्दी पैसा निकालने पर एक फ़ीस काटते हैं, जिसे एग्ज़िट लोड कहते हैं। टैक्स बचाने वाले ELSS फंड से तीन साल तक पैसा नहीं निकाल सकते।</p>
      </Section>

      <div className="border-t border-border">
        <Questions title="पैसा लगाने से पहले ये सवाल पूछें" items={[
          ["यह पैसा कब चाहिए?", "जो पैसा जल्दी चाहिए, उसके लिए बाज़ार की गिरावट से उबरने का समय नहीं मिलता।"],
          ["फंड आधा रह जाए तो मैं क्या करूँगा?", "2008 में शेयर बाज़ार के साथ ऐसा हुआ था। जवाब पहले सोच लें।"],
          ["इस फंड में क्या-क्या है?", "फंड की फ़ैक्टशीट देखें। उसमें लिखा होता है कि पैसा कहाँ लगा है।"],
          ["कुल खर्च कितना है?", "फंड का सालाना खर्च और एग्ज़िट लोड, दोनों देखें।"],
        ]} />
        <NotesAndNext title="यह भी जान लें" next={[["hi-family-money-list.html", "परिवार के लिए पैसों की लिस्ट बनाएँ"], ["hi-house-income.html", "घर बड़ा है, पर हाथ में पैसे कम"], ["ask.html", "पैसों का कोई सवाल है? यहाँ पूछें"], ["funds.html", "कोई भी फंड देखें (अंग्रेज़ी में)"]]} notes={[
          ["म्यूचुअल फंड FD नहीं है", "इसमें रिटर्न पहले से तय नहीं होता। लगाया हुआ पैसा कम भी हो सकता है।"],
          ["यह जानकारी कहाँ से आई", <>म्यूचुअल फंड, यूनिट और NAV की बात <Out href="https://www.amfiindia.com/investor/knowledge-center-info?zoneName=IntroductionMutualFunds">AMFI के पेज</Out> से है। SIP का उदाहरण, डायरेक्ट प्लान, कमीशन और एग्ज़िट लोड <Out href={FAQ}>निवेशकों के लिए SEBI के सवाल-जवाब</Out> से हैं। ELSS के तीन साल <Out href="https://www.amfiindia.com/investor/knowledge-center-info?zoneName=CategorizationOfMutualFundSchemes">AMFI</Out> बताता है। 28 दिसंबर 2026 को देखा गया।</>],
        ]} />
      </div>
    </AreaPage>
  );
}
