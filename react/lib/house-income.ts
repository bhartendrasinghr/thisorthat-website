/** Four ways a home can help with monthly money. The page sets them side by side and never ranks them. */
export type HouseInput = {
  house: number; need: number;
  /** Moving: the next home as a share of this one, the costs as a share of the next home, and interest on what is left. */
  smallerPct: number; costPct: number; interestPct: number;
  rent: number; emptyMonths: number;
  /** Reverse mortgage: the loan limit includes the interest, which is how banks state it. */
  lendPct: number; lendMax: number; loanPct: number; loanYears: number;
  children: number;
};

/** The monthly payment that, with interest, grows to `limit` by the end of the term. */
export function reversePayment(limit: number, annualPct: number, years: number) {
  const r = annualPct / 1200, n = years * 12;
  return r === 0 ? limit / n : (limit * r) / ((1 + r) ** n - 1);
}

export function houseIncome(i: HouseInput) {
  const nextHome = (i.house * i.smallerPct) / 100;
  const costs = (nextHome * i.costPct) / 100;
  const freed = Math.max(0, i.house - nextHome - costs);
  const owed = Math.min((i.house * i.lendPct) / 100, i.lendMax);
  const paid = reversePayment(owed, i.loanPct, i.loanYears);
  const received = paid * i.loanYears * 12;
  return {
    move: { nextHome, costs, freed, monthly: (freed * i.interestPct) / 1200 },
    rent: { monthly: (i.rent * (12 - i.emptyMonths)) / 12 },
    reverse: { monthly: paid, received, owed, interest: owed - received, capped: (i.house * i.lendPct) / 100 > i.lendMax },
    family: { each: i.need / i.children },
  };
}

/** How much of the monthly need an amount covers, in whole percent. Never rounds a shortfall up to 100. */
export function covers(monthly: number, need: number) {
  if (need <= 0) return 100;
  const pct = (monthly / need) * 100;
  return pct >= 100 ? 100 : Math.min(99, Math.round(pct));
}
