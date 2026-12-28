import { type FieldDef, SECTIONS, type SectionDef, tooMuch } from "./family-list.ts";
import type { Lang } from "./lang.ts";

const en = {
  before: "Before you start",
  rules: ["Never write a PIN, a password or a full account number. The last 4 digits are enough.", "What you type is not sent to us or to anyone else.", "Keep the printed page where you keep your other important papers, and tell your family where that is."],
  printBlank: "Print a blank page", byHand: "Rather not type it? Fill it in by hand.",
  fill: "Fill in your list", fillHint: "Start with what you know. Leave the rest empty and come back to it.",
  print: "Print your list", printMine: "Print my list", nothing: "Nothing added yet.", lines: (n: number) => `${n} ${n === 1 ? "line" : "lines"} added.`,
  printHelp: "If nothing happens, open this page in Safari or Chrome. Printing often doesn’t work inside WhatsApp or Instagram.",
  keep: "Keep a copy in this browser", keepHint: "So you can change it next year. Leave this off if other people use this phone or computer.",
  kept: "Your list is now kept in this browser.", notKept: "The copy in this browser has been removed. Your list stays here until you close the page.",
  cantKeep: "This browser won’t let us keep a copy. Print the list before you close the page.",
  clearAsk: "Clear everything you typed? This can’t be undone.", clearYes: "Yes, clear it", clearNo: "No, keep it", clear: "Clear my list", cleared: "Your list has been cleared from this page and this browser.",
  yearly: "Check it once a year", yearlyHint: "Accounts close and policies change. This downloads a calendar reminder for a year from today. It holds nothing from your list.",
  remind: "Remind me next year", remindTitle: "Go through the family money list", remindText: "Check that every line is still right, then print a fresh copy.",
  reminded: (date: string) => `Calendar file downloaded for ${date}. Open it to add the reminder.`,
  added: (n: number) => `${n} added`, line: (title: string, n: number) => `${title}, line ${n}`,
  remove: "Remove", removeLine: (title: string, n: number) => `line ${n} from ${title}`, another: (one: string) => `Add another ${one}`,
  sheet: "Our family’s money list", checkedOn: "Last checked on", sheetRule: "Never write a PIN, a password or a full account number on this page.",
  page: "family-money-list.html",
};
export type ListText = typeof en;

const hi: ListText = {
  before: "शुरू करने से पहले",
  rules: ["PIN, पासवर्ड या पूरा खाता नंबर कभी न लिखें। आखिरी 4 अंक काफ़ी हैं।", "आप जो लिखते हैं, वह हमें या किसी और को नहीं भेजा जाता।", "प्रिंट किया हुआ पेज वहीं रखें जहाँ बाकी ज़रूरी कागज़ रखते हैं, और परिवार को वह जगह बता दें।"],
  printBlank: "खाली पेज प्रिंट करें", byHand: "टाइप नहीं करना? हाथ से भर लें।",
  fill: "अपनी लिस्ट भरें", fillHint: "जो पता है, उससे शुरू करें। बाकी खाली छोड़ दें और बाद में भर लें।",
  print: "अपनी लिस्ट प्रिंट करें", printMine: "मेरी लिस्ट प्रिंट करें", nothing: "अभी कुछ नहीं लिखा है।", lines: (n) => `${n} लाइन लिखी गई।`,
  printHelp: "कुछ न हो तो यह पेज Safari या Chrome में खोलें। WhatsApp या Instagram के अंदर प्रिंट अक्सर काम नहीं करता।",
  keep: "इस ब्राउज़र में एक कॉपी रखें", keepHint: "ताकि अगले साल आप इसे बदल सकें। यह फ़ोन या कंप्यूटर और लोग भी चलाते हैं तो इसे बंद रखें।",
  kept: "आपकी लिस्ट अब इस ब्राउज़र में रखी है।", notKept: "इस ब्राउज़र से कॉपी हटा दी गई है। पेज बंद करने तक लिस्ट यहाँ रहेगी।",
  cantKeep: "यह ब्राउज़र कॉपी रखने नहीं दे रहा। पेज बंद करने से पहले लिस्ट प्रिंट कर लें।",
  clearAsk: "जो लिखा है, सब मिटा दें? यह वापस नहीं आएगा।", clearYes: "हाँ, मिटा दें", clearNo: "नहीं, रहने दें", clear: "मेरी लिस्ट मिटाएँ", cleared: "आपकी लिस्ट इस पेज और इस ब्राउज़र से मिटा दी गई है।",
  yearly: "साल में एक बार देख लें", yearlyHint: "खाते बंद होते हैं और पॉलिसी बदलती हैं। इससे एक साल बाद का कैलेंडर रिमाइंडर डाउनलोड होता है। उसमें आपकी लिस्ट की कोई बात नहीं होती।",
  remind: "अगले साल याद दिलाएँ", remindTitle: "परिवार की पैसों की लिस्ट देखें", remindText: "हर लाइन सही है या नहीं देख लें, फिर नई कॉपी प्रिंट करें।",
  reminded: (date) => `${date} के लिए कैलेंडर फ़ाइल डाउनलोड हो गई है। रिमाइंडर जोड़ने के लिए उसे खोलें।`,
  added: (n) => `${n} लिखे`, line: (title, n) => `${title}, लाइन ${n}`,
  remove: "हटाएँ", removeLine: (title, n) => `${title}, लाइन ${n}`, another: (one) => `एक और ${one} जोड़ें`,
  sheet: "हमारे परिवार की पैसों की लिस्ट", checkedOn: "आखिरी बार देखा:", sheetRule: "इस पेज पर PIN, पासवर्ड या पूरा खाता नंबर कभी न लिखें।",
  page: "hi-family-money-list.html",
};
export const LIST_TEXT: Record<Lang, ListText> = { en, hi };

const WHOSE = "किसके नाम पर", LAST4 = "आखिरी 4 अंक", NOMINEE = "नॉमिनी", PAPERS = "कागज़ कहाँ हैं";
/** Hindi words for each section. The keys stay the same, so a list kept in one language opens in the other. */
const HI: Record<string, { title: string; one: string; hint: string; fields: string[] }> = {
  people: { title: "किसे फ़ोन करें", one: "व्यक्ति", hint: "मदद कर सकने वाले रिश्तेदार, बीमा एजेंट, डिस्ट्रीब्यूटर या सलाहकार, चार्टर्ड अकाउंटेंट।", fields: ["कौन हैं", "नाम", "फ़ोन नंबर"] },
  bank: { title: "बैंक खाते", one: "बैंक खाता", hint: "हर खाता लिखें, वह भी जो कम इस्तेमाल होता है। जॉइंट खाता है तो दोनों नाम लिखें।", fields: ["बैंक और ब्रांच", WHOSE, LAST4, NOMINEE, PAPERS] },
  cover: { title: "बीमा", one: "पॉलिसी", hint: "जीवन, हेल्थ, दुर्घटना और गाड़ी का बीमा। नौकरी से मिला बीमा भी लिखें।", fields: ["कंपनी और बीमे का प्रकार", "किसका बीमा है", LAST4, NOMINEE, PAPERS] },
  saved: { title: "PF, पेंशन और जमा पैसे", one: "लाइन", hint: "EPF, PPF, NPS, FD और पोस्ट ऑफ़िस की योजनाएँ।", fields: ["क्या है और कहाँ है", WHOSE, LAST4, NOMINEE, PAPERS] },
  invest: { title: "म्यूचुअल फंड और शेयर", one: "निवेश", hint: "फंड हाउस, ब्रोकर या ऐप का नाम लिखें। हर फंड लिखने की ज़रूरत नहीं है।", fields: ["क्या है और कहाँ है", WHOSE, LAST4, NOMINEE, PAPERS] },
  property: { title: "घर, ज़मीन, सोना और लॉकर", one: "लाइन", hint: "लॉकर के लिए बैंक का नाम लिखें, और यह भी कि उसे कौन खोल सकता है।", fields: ["क्या है और कहाँ है", WHOSE, PAPERS] },
  owe: { title: "लोन और उधार दिए पैसे", one: "लोन", hint: "होम लोन, क्रेडिट कार्ड, और दोस्तों या रिश्तेदारों से लिए या उन्हें दिए पैसे।", fields: ["किसके साथ", "किसे चुकाना है", "चुकाने की तारीख", PAPERS] },
  papers: { title: "ज़रूरी कागज़", one: "कागज़", hint: "वसीयत अगर बनी है, आधार, PAN, जन्म और शादी के सर्टिफ़िकेट।", fields: ["कौन सा कागज़", "कहाँ रखा है"] },
};
const HINDI_SECTIONS: SectionDef[] = SECTIONS.map((s) => {
  const h = HI[s.key];
  return { ...s, title: h.title, one: h.one, hint: h.hint, fields: s.fields.map((f, i): FieldDef => ({ ...f, label: h.fields[i] })) };
});
export const sectionsIn = (lang: Lang) => (lang === "hi" ? HINDI_SECTIONS : SECTIONS);

const WARN: Record<string, string> = {
  "Please don’t write a PIN or password here.": "यहाँ PIN या पासवर्ड न लिखें।",
  "This looks like a full number. The last 4 digits are enough.": "यह पूरा नंबर लगता है। आखिरी 4 अंक काफ़ी हैं।",
};
export const warning = (f: FieldDef, value: string, lang: Lang) => { const w = tooMuch(f, value); return lang === "hi" && w ? WARN[w] : w; };
