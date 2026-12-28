/** Future value of a monthly SIP, stepped up once a year. `ret` and `step` are fractions. */
export function sipCorpus(monthly: number, years: number, ret: number, step: number) {
  if (years <= 0) return 0;
  const m = (1 + ret) ** (1 / 12) - 1;
  let total = 0;
  let sip = monthly;
  for (let y = 0; y < years; y++) {
    total += sip * (((1 + m) ** 12 - 1) / m) * (1 + ret) ** (years - y - 1);
    sip *= 1 + step;
  }
  return total;
}

export function totalPaidIn(monthly: number, years: number, step: number) {
  let total = 0;
  let sip = monthly;
  for (let y = 0; y < years; y++) {
    total += sip * 12;
    sip *= 1 + step;
  }
  return total;
}

/** Reads "25k", "1.5 lakh", "1 cr", "₹10,000". */
export function parseAmount(text: string) {
  let s = text.normalize("NFC").replace(/[₹\s,%\u093c]/g, "").toLowerCase().replace(/करोड$/, "cr").replace(/लाख$/, "l").replace(/हजार$/, "k");
  let m = 1;
  if (/cr(ore)?$/.test(s)) { m = 1e7; s = s.replace(/cr(ore)?$/, ""); }
  else if (/l(akh|ac)?$/.test(s)) { m = 1e5; s = s.replace(/l(akh|ac)?$/, ""); }
  else if (/k$/.test(s)) { m = 1e3; s = s.replace(/k$/, ""); }
  const n = Number.parseFloat(s);
  return Number.isNaN(n) ? null : n * m;
}
