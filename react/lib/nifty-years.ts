/** Nifty 50 Total Return Index, calendar years, rounded. Used by the English and Hindi fund guides. */
export const NIFTY: [number, number][] = [39.3, 41.9, 56.8, -51.3, 77.6, 19.2, -23.8, 29.4, 8.1, 32.9, -3.0, 4.4, 30.3, 4.6, 13.5, 16.1, 25.6, 5.7, 21.3, 10.1, 11.9].map((v, i) => [2005 + i, v]);
export const downYears = NIFTY.filter(([, v]) => v < 0).length;
