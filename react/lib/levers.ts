/** End value of a fixed monthly amount, added at the end of each month. `ret` is a percentage. */
export function grown(monthly: number, ret: number, years: number) {
  const r = (1 + ret / 100) ** (1 / 12) - 1, n = Math.round(years * 12);
  return r === 0 ? monthly * n : monthly * (((1 + r) ** n - 1) / r);
}

export const FINISH = 60;
export type Runner = { monthly: number; start: number; stop: number };

/** What each of two people holds at every birthday up to 60, adding money only between their own start and stop ages. */
export function race(a: Runner, b: Runner, ret: number) {
  const r = (1 + ret / 100) ** (1 / 12) - 1, from = Math.min(a.start, b.start, FINISH - 1);
  const held = [0, 0], rows = [{ x: from, a: 0, b: 0 }];
  for (let age = from; age < FINISH; age++) {
    [a, b].forEach((p, i) => {
      for (let m = 0; m < 12; m++) held[i] = (held[i] + (age >= p.start && age < p.stop ? p.monthly : 0)) * (1 + r);
    });
    rows.push({ x: age + 1, a: held[0], b: held[1] });
  }
  return rows;
}
/** Money put in before 60, which is where the chart ends. */
export const paidIn = (p: Runner) => p.monthly * 12 * Math.max(0, Math.min(p.stop, FINISH) - p.start);
