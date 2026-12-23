/** SEBI's October 2017 rules: the least each category must hold in large, mid and small companies. */
export const CATEGORIES = [
  { key: "index", name: "Nifty 50 index fund", min: [100, 0, 0], rule: "Tracks the Nifty 50, so it holds the companies in that index." },
  { key: "large", name: "Large cap fund", min: [80, 0, 0], rule: "At least 80% in large companies." },
  { key: "lm", name: "Large & mid cap fund", min: [35, 35, 0], rule: "At least 35% in large and at least 35% in mid-sized companies." },
  { key: "multi", name: "Multi cap fund", min: [25, 25, 25], rule: "At least 25% each in large, mid-sized and small companies." },
  { key: "flexi", name: "Flexi cap fund", min: [0, 0, 0], rule: "At least 65% in equity, in companies of any size." },
  { key: "mid", name: "Mid cap fund", min: [0, 65, 0], rule: "At least 65% in mid-sized companies." },
  { key: "small", name: "Small cap fund", min: [0, 0, 65], rule: "At least 65% in small companies." },
];
