/** Where a family can look for money it has lost track of. Every line rests on the official pages in `sources`. Read them again before changing one. */
export type Source = [label: string, url: string];
export type Place = { id: string; clue: string; title: string; why: string; ready: string; look: string[]; go: Source; claim: string; sources: Source[] };

export const READ_ON = "1 January 2027";
const PIB: Source = ["Government release, 26 December 2025", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2208730"];
export const AMOUNTS: Source = ["Government release, 24 March 2026", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2244475"];
export const ONE_PLACE: Source = ["unclaimedassetsportal.in", "https://www.unclaimedassetsportal.in"];
export const ONE_PLACE_SOURCE: Source = ["Government release, 29 May 2026", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2266714"];

export const PLACES: Place[] = [
  { id: "bank", clue: "An old passbook or FD receipt", title: "Old bank accounts and FDs",
    why: "If nobody uses an account for ten years, the bank moves the money to a fund at the Reserve Bank. It still belongs to the account holder or their heirs, and there is no last date to claim it.",
    ready: "The account holder’s name, the bank’s name, and their PAN, voter ID, passport, driving licence number or date of birth. If you have none of these, you can use their address.",
    look: ["Sign up on UDGAM, the Reserve Bank’s search site, with your own name and mobile number.", "Search in the account holder’s name. You can pick more than one bank.", "Can’t find the bank there? Ask at the branch. UDGAM may not have every bank."],
    go: ["Search on UDGAM", "https://udgam.rbi.org.in/unclaimed-deposits/#/login"], claim: "The bank pays you, not UDGAM.",
    sources: [["Reserve Bank’s questions and answers on UDGAM", "https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=3579"], PIB] },
  { id: "insurance", clue: "A policy bond or premium receipt", title: "Insurance policies",
    why: "A payout counts as unclaimed if it is still unpaid 12 months after it was due. After ten years it moves to a government fund for senior citizens. You can still claim it for up to 25 years after that.",
    ready: "The policyholder’s name, date of birth and PAN, and the policy number if you have it.",
    look: ["Open the unclaimed amount form on Bima Bharosa, the insurance regulator’s site.", "Choose up to five insurance companies to ask in one go.", "Know the company already? You can ask it directly."],
    go: ["Ask on Bima Bharosa", "https://bimabharosa.irdai.gov.in/Home/UnclaimedAmountsQuery"], claim: "The insurance company pays you. There is no fee.",
    sources: [PIB] },
  { id: "funds", clue: "An old mutual fund statement", title: "Mutual funds",
    why: "Some people bought units long ago and forgot. For others, the money was sent to a bank account that had closed. MITRA looks for both.",
    ready: "Any old statement. The folio number on it helps most.",
    look: ["Sign in to MF Central and open MITRA.", "Search with the details you have. A match shows the name of the fund house.", "Write to that fund house, or to the registrar that keeps its records."],
    go: ["Search on MF Central", "https://app.mfcentral.com/investor/signin"], claim: "The fund house pays you.",
    sources: [["AMFI’s questions and answers on unclaimed money", "https://www.amfiindia.com/uploads/SOP_FA_Qs_Grievance_Redressal_Mutual_Funds_dc21fb5330.pdf"], PIB] },
  { id: "shares", clue: "Share certificates or dividend letters", title: "Shares and dividends",
    why: "If a dividend isn’t claimed for seven years in a row, the company moves it to a government body called the IEPF Authority. You can ask for it back at any time.",
    ready: "The holder’s name or PAN, the company’s name, and the folio or demat number if you have it.",
    look: ["Search for the holder on the IEPF Authority’s site.", "Less than seven years old? Ask the company, because the money may still be with it."],
    go: ["Go to the IEPF Authority", "https://www.iepf.gov.in/content/iepf/global/master/Home/Home.html"], claim: "The IEPF Authority refunds you. There is no charge.",
    sources: [PIB] },
  { id: "pf", clue: "A salary slip from an old job", title: "Provident fund from an old job",
    why: "Many people change jobs and leave the old PF account where it was. The PF number called UAN stays the same for life, so old accounts can be joined to it.",
    ready: "The UAN, if you have it. Look for it on a salary slip. If it isn’t there, note the old employer’s name and the PF number.",
    look: ["Sign in to the EPFO member site and open the passbook.", "Check each member ID listed there. Each one is a job.", "If an old one still has a balance, ask for it to be moved to the current account.", "If the old employer ran its own PF trust, ask the employer. It won’t show here.", "If the person has died, ask the employer or the EPFO office how the family can claim."],
    go: ["Go to the EPFO member site", "https://unifiedportal-mem.epfindia.gov.in/memberinterface"], claim: "EPFO pays or moves the money. A PF trust does it for its own members.",
    sources: [["EPFO’s questions and answers", "https://www.epfindia.gov.in/site_en/FAQ.php"]] },
];

export type Who = "me" | "them" | "gone";
export const WHO: [Who, string, string][] = [
  ["me", "Myself", "Search with every name you have used, such as a name before marriage or with initials."],
  ["them", "A parent or relative", "Sit with them while you do it. The codes will come to their phone, and the money is theirs to claim."],
  ["gone", "Someone who has died", "Search in their name, not yours. If you find something, ask the company which papers it needs from a nominee or legal heir before you travel or pay for any document."],
];

/** The places that match what someone found at home. No clue picked means all of them. */
export const placesFor = (clues: string[]) => clues.length ? PLACES.filter((p) => clues.includes(p.id)) : PLACES;

export const PAGE = "https://thisorthatshow.in/find-forgotten-money.html";
export const planText = (who: Who, clues: string[]) => [
  "Looking for forgotten money", "", WHO.find(([id]) => id === who)![2], "",
  ...placesFor(clues).flatMap((p, i) => [`${i + 1}. ${p.title}`, `Keep ready: ${p.ready}`, `Look here: ${p.go[1]}`, p.claim, ""]),
  "Don’t pay anyone who calls and says they have found money for you.", "", `All the steps: ${PAGE}`,
].join("\n");
