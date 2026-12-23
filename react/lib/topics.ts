/** How the articles are sorted: by what the reader has on their mind, not by product. Each article sits in one topic. */
export const TOPICS = [
  { key: "mind", label: "Stay calm", text: "Fear, regret, patience, and the habits that decide more than the numbers do.", cats: ["Behaviour", "Career", "Slow Thought"] },
  { key: "funds", label: "Choose funds and advice", text: "What a fund does with your money, and what good help looks like.", cats: ["SIP", "Mutual Fund"] },
  { key: "wealth", label: "Plan your money", text: "Goals, saving, and knowing how much is enough.", cats: ["Wealth", "Investing"] },
  { key: "markets", label: "How markets work", text: "How prices move, and how the people who invest for a living think about it.", cats: ["Markets"] },
  { key: "beyond", label: "Gold, global and newer products", text: "Everything that is not an Indian share or fund, and what to ask about it.", cats: ["Global", "Commodities", "Crypto", "Alternates"] },
  { key: "retirement", label: "Retirement", text: "Living on what you saved, for as long as you live.", cats: ["Retirement"] },
  { key: "home", label: "Home, cover and family", text: "Couples, houses, insurance, tax and health.", cats: ["Insurance", "Tax", "Health", "Fitness", "Real Estate"] },
] as const;
export type TopicKey = (typeof TOPICS)[number]["key"];
export const topic = (key: TopicKey) => TOPICS.find((t) => t.key === key)!;
export const topicHref = (key: TopicKey) => `articles.html?topic=${key}`;

/** The topic an article names, or the one its category belongs to. */
export function topicOf(named: string | undefined, category: string): TopicKey {
  const t = named ? TOPICS.find((x) => x.key === named) : TOPICS.find((x) => (x.cats as readonly string[]).includes(category));
  if (named && !t) throw new Error(`"${named}" is not a topic`);
  return t?.key ?? "wealth";
}
