/**
 * What each kind of asset is. `range` is a rough long-run yearly return, given
 * only where the page can name a public source for it. The words for loss,
 * swings and selling are our own description, not a regulated measure.
 */
export const FAMILIES = {
  equity: { label: "Equity", says: "You own part of a business." },
  fixed: { label: "Fixed income", says: "You lend money and earn interest." },
  gold: { label: "Gold", says: "You hold a metal people turn to when they are worried." },
  property: { label: "Real estate", says: "You own property, or a share of one." },
  commodity: { label: "Commodities", says: "You take a view on the price of oil, metals or crops." },
  currency: { label: "Currency", says: "You take a view on one country's money against another's." },
  other: { label: "Everything else", says: "Newer, rarer or harder to sell." },
} as const;
export type FamilyKey = keyof typeof FAMILIES;
export type Asset = {
  id: string; fam: FamilyKey; name: string; what: string; range?: [number, number];
  loss: string; swings: string; selling: string; min: string; tax: string; know: string;
};

export const ASSETS: Asset[] = [
  { id: "equity-mf", fam: "equity", name: "Equity mutual funds", what: "A basket of shares run by a fund house. Index funds hold whatever the index holds.", range: [11, 13], loss: "High", swings: "High", selling: "Easy, in a few days", min: "₹100 to ₹500 a month",
    tax: "12.5% on gains above ₹1.25 lakh a year if held over a year, 20% if sooner.", know: "One purchase spreads your money across many companies. It still falls when the market falls, and the yearly fee comes out whether the fund does well or not." },
  { id: "direct-equity", fam: "equity", name: "Shares you pick yourself", what: "Buying individual companies on the stock exchange.", loss: "Very high", swings: "Very high", selling: "Easy, on any trading day", min: "One share",
    tax: "12.5% on gains above ₹1.25 lakh a year if held over a year, 20% if sooner.", know: "Results depend on which companies you hold, so no single range describes it. Following companies well takes real hours, and there is no shame in not having them." },
  { id: "pms", fam: "equity", name: "PMS", what: "Portfolio Management Services. A manager runs a portfolio held in your own demat account.", loss: "High", swings: "High", selling: "Moderate, after notice", min: "₹50 lakh",
    tax: "You own the shares, so each sale is taxed in your hands.", know: "You can see every holding. Fees can include a share of the gains, and frequent buying and selling adds tax." },
  { id: "sif", fam: "equity", name: "SIF", what: "Specialised Investment Fund, a newer kind that sits between mutual funds and PMS.", loss: "High", swings: "High", selling: "Moderate, set by the scheme", min: "₹10 lakh",
    tax: "Follows what it holds, equity or debt.", know: "The category began in 2025, so there is very little record to read. Strategies are wider than a mutual fund is allowed." },
  { id: "aif", fam: "equity", name: "AIF", what: "Alternative Investment Funds, which pool money for strategies mutual funds cannot run.", loss: "Very high", swings: "High", selling: "Hard, often locked for years", min: "₹1 crore",
    tax: "Depends on the category. Some are taxed inside the fund.", know: "Results between managers differ widely, and the terms are in the fund's own document rather than a common rulebook." },
  { id: "unlisted", fam: "equity", name: "Unlisted shares", what: "Shares of companies that are not on an exchange yet.", loss: "Very high", swings: "Very high", selling: "Very hard", min: "Often ₹50,000 or more",
    tax: "12.5% if held over 24 months, your slab rate if sooner.", know: "Prices are quoted by dealers, not found in an open market. The listing people are waiting for may never come." },
  { id: "fd", fam: "fixed", name: "Fixed deposit", what: "Lending to a bank for a set time at a set rate.", range: [6, 7.5], loss: "Very low", swings: "None", selling: "Easy, with a penalty", min: "₹1,000",
    tax: "Interest is added to your income and taxed at your slab rate.", know: "You know the amount on day one. After tax, the interest can be less than the rise in prices, so the money may buy a little less later. Deposits are insured up to ₹5 lakh per bank." },
  { id: "bonds", fam: "fixed", name: "Bonds", what: "Lending to the government or to a company for regular interest.", range: [6.5, 9], loss: "Low to moderate", swings: "Low", selling: "Moderate", min: "₹1,000 to ₹10,000",
    tax: "Interest at your slab rate. Gains depend on how long you held it.", know: "Government bonds carry the least risk of not being repaid. A company bond that pays more is telling you there is more risk, so the question is who you are lending to." },
  { id: "debt-mf", fam: "fixed", name: "Debt mutual funds", what: "Funds that hold bonds and short-term loans.", range: [6, 8], loss: "Low", swings: "Low", selling: "Easy, in a day or two", min: "₹500",
    tax: "Gains on units bought since April 2023 are taxed at your slab rate.", know: "They can lose value when interest rates rise or when a borrower fails to pay. The category name tells you which of the two matters more." },
  { id: "gold", fam: "gold", name: "Gold", what: "Jewellery and coins, exchange traded funds, or older Sovereign Gold Bonds.", range: [8, 10], loss: "Moderate", swings: "Moderate", selling: "Easy", min: "A few hundred rupees in a fund",
    tax: "12.5% once held long enough: 12 months for an exchange traded fund, 24 for metal. Since April 2026, gold bond gains at maturity are tax free only for the first buyer who held to the end.", know: "Gold pays no interest or rent. It has often moved differently from shares. With jewellery, making charges and purity come off what you get back." },
  { id: "property", fam: "property", name: "Real estate", what: "A house or shop, or a REIT, which is a listed trust that owns rented buildings.", range: [7, 11], loss: "High", swings: "Moderate", selling: "Hard for property, easy for a REIT", min: "Very large, or one unit of a REIT",
    tax: "12.5% on property held over 24 months. Rent is taxed at your slab rate.", know: "Stamp duty, repairs and empty months are easy to leave out of the sum. Prices are averages, and one flat is not the average." },
  { id: "commodity", fam: "commodity", name: "Oil, metals and crops", what: "Traded through futures or through funds.", loss: "High", swings: "High", selling: "Moderate", min: "Varies",
    tax: "Depends on the product. Often treated as business income.", know: "A barrel of oil earns nothing while you hold it. All the gain or loss comes from the price, and prices move in cycles." },
  { id: "currency", fam: "currency", name: "Currency", what: "Contracts that gain or lose as one currency moves against another.", loss: "Very high", swings: "Very high with borrowing", selling: "Easy", min: "Varies",
    tax: "Depends on the product. Often treated as business income.", know: "One side gains what the other loses, before costs. Many foreign apps offering this to Indians are not permitted; the RBI keeps an alert list." },
  { id: "crypto", fam: "other", name: "Crypto", what: "Digital assets such as Bitcoin and Ethereum.", loss: "Very high", swings: "Very high", selling: "Easy most days", min: "₹100",
    tax: "30% on gains, 1% deducted on each sale, and losses cannot be set off.", know: "Falls of 60% to 80% have happened more than once. It earns nothing while you hold it, and it is not regulated by SEBI." },
  { id: "art", fam: "other", name: "Art and collectibles", what: "Paintings, watches and rare objects.", loss: "High", swings: "Hard to know", selling: "Very hard", min: "High",
    tax: "Depends on the object and how long you held it.", know: "There is no daily price. The value is whatever the next buyer agrees to, and storage and insurance cost money." },
  { id: "pe-vc", fam: "other", name: "Private equity and venture capital", what: "Funds that buy stakes in private companies.", loss: "Very high", swings: "Hidden until the exit", selling: "Very hard, often ten years", min: "₹1 crore or more",
    tax: "Depends on how the fund is set up.", know: "Many of the companies fail and a few carry the fund. Early values are estimates, because nothing has been sold yet." },
];
