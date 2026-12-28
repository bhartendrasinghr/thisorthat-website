export type Lang = "en" | "hi";

/** 28 दिसंबर 2026 */
export const hindiDate = (ts: number) =>
  new Date(ts).toLocaleDateString("hi-IN-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The same page in the other language, for the link at the top and for search engines. */
export type Twin = { href: string; label: string; lang: Lang };
export const HINDI = (href: string, label = "यह पेज हिंदी में पढ़ें"): Twin => ({ href, label, lang: "hi" });
export const ENGLISH = (href: string, label = "Read this page in English"): Twin => ({ href, label, lang: "en" });

export const EDUCATION_HI = "यह निवेश की सलाह या सिफ़ारिश नहीं है। म्यूचुअल फंड निवेश बाज़ार के जोखिम के अधीन हैं। योजना से जुड़े सभी दस्तावेज़ ध्यान से पढ़ें। अपने पैसों का कोई फ़ैसला लेने से पहले SEBI में रजिस्टर्ड निवेश सलाहकार से बात करें।";
