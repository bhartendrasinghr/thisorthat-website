/** What people are asked to do before a scam takes their money. Every line rests on the official pages in `sources`. Read them again before changing one. */
export type Source = [label: string, url: string];
export type Situation = { id: string; ask: string; message: string; know: string; steps: string[]; check?: Source; sources: Source[] };

export const READ_ON = "31 December 2026";
const OCT: Source = ["SEBI warning on stock tip groups, 22 October 2026", "https://www.sebi.gov.in/sebi_data/attachdocs/oct-2026/1792675550417.pdf"];
const NOV: Source = ["SEBI warning on people posing as SEBI, 23 November 2026", "https://www.sebi.gov.in/sebi_data/attachdocs/nov-2026/1795578311073.pdf"];
const APPS: Source = ["SEBI note on fake trading apps", "https://investor.sebi.gov.in/pdf/Fake%20trading%20app%20scam%20Landscape.pdf"];
const UPI: Source = ["SEBI circular on verified UPI IDs, June 2025", "https://www.sebi.gov.in/sebi_data/attachdocs/jun-2025/1749641449497.pdf"];
const ARREST: Source = ["Government release on digital arrest, 27 December 2026", "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2355644&reg=48&lang=2"];
export const LOSSES: Source = ["Government release, 21 August 2026", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2301973&lang=2&reg=48"];
const REGISTERED: Source = ["Look up the name on SEBI’s list", "https://www.sebi.gov.in/intermediaries.html"];

export const SITUATIONS: Situation[] = [
  { id: "tips", ask: "Join a group for stock tips", message: "Sir, our members made 40% last month. Free tips daily. Only 6 seats left in the group.",
    know: "SEBI says other members’ profits and praise in these groups may be planted. If a group is shut, people often get an invite to a new one.",
    steps: ["Don’t join a group run by someone you don’t know, and don’t act on its tips.", "Leave if you hear that the old group was banned and this is the new one.", "If the person says they are registered, look up the name yourself."],
    check: REGISTERED, sources: [OCT, NOV] },
  { id: "app", ask: "Put money in a trading app", message: "Install our app from this link. Your account already shows ₹18,000 profit. Add more today.",
    know: "A fake app can show any profit it likes. The number on the screen is not money you have.",
    steps: ["Don’t install an app from a link or file someone sends you.", "Find the app on the exchange lists that SEBI links to.", "On the Play Store, look for the “Verified” label on a stock trading app."],
    check: ["Find the lists of approved apps", "https://investor.sebi.gov.in/Investor-support.html"], sources: [APPS, NOV] },
  { id: "fee", ask: "Pay a fee to take my money out", message: "Your withdrawal is on hold. Pay 15% tax first and the full amount will be released.",
    know: "SEBI lists this as a warning sign of a fake trading app: you ask for your money, and get an excuse or a new fee.",
    steps: ["Don’t pay the fee.", "Save the chats, the numbers and your payment details.", "Call 1930 and report it, even if the app still shows your balance."],
    sources: [APPS, ARREST] },
  { id: "pay", ask: "Pay a broker, adviser or fund", message: "Please transfer to this UPI ID to start your investment. Share the screenshot once done.",
    know: "Brokers, mutual funds and others registered with SEBI have special UPI IDs. After the @ sign, they start with the word “valid”, then the bank’s name.",
    steps: ["Look for “@valid” in the UPI ID.", "Look for a white thumbs-up in a green triangle on the payment screen. If it isn’t there, stop.", "Paying by bank transfer? Check the account number on SEBI Check first."],
    check: ["Check a UPI ID or bank account", "https://siportal.sebi.gov.in/intermediary/sebi-check"], sources: [UPI, NOV] },
  { id: "arrest", ask: "Stay on a video call with the police", message: "This is the crime branch. A case is filed in your name. Do not cut the call or tell anyone.",
    know: "There is no such thing as a “digital arrest” in law. The police, CBI, customs, ED and judges don’t arrest anyone on a video call.",
    steps: ["Cut the call.", "Tell someone in your family straight away.", "Don’t pay, and don’t share an OTP, PIN or bank details."],
    sources: [ARREST] },
  { id: "sebi", ask: "Trust a letter or ID from SEBI", message: "We are SEBI registered. See our certificate and the letter from SEBI, attached.",
    know: "SEBI says fraudsters use forged letterheads and stamps, and misuse screenshots of its website. A picture of a certificate proves nothing.",
    steps: ["Don’t rely on any document they send you.", "Open SEBI’s site yourself, not through their link.", "Check that the name and contact details on SEBI’s list are the ones you are dealing with."],
    check: REGISTERED, sources: [NOV] },
];

export const SENT = ["Call 1930. It is the national helpline for online money fraud.", "Call your bank on its official helpline.", "Report it at cybercrime.gov.in.", "Keep the screenshots, phone numbers and payment details."];
export const PAGE = "https://thisorthatshow.in/check-before-you-send-money.html";
export const FAMILY = `Before you send money to anyone new:\n\n1. No tips groups from strangers.\n2. No trading apps from a link.\n3. The police don’t arrest anyone on a video call. Cut the call.\n4. Never pay a fee to get your own money back.\n5. If money has gone, call 1930 at once.\n\nIf you aren’t sure, call me before you pay.\n\nHow to check: ${PAGE}`;
