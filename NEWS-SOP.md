# How a news story is made

Two runs a day, for 12 noon and 11 PM India time. Each run covers what happened since the last one and produces one good story, or none.

## 1. Look
- Trade and money press: cafemutual.com/news/archive (the dated list; /news/industry does not load for a reader tool), Value Research, Moneycontrol, INDmoney, Economic Times, Business Standard, Mint, Moneylife.
- Official: SEBI circulars, orders, press releases and reports; AMFI notices and monthly data; SAT and court orders; fund house notices.
- Read `content/news/` so the same story isn't written twice. If an old story has moved on, update it and set `updated`.

## 2. Choose
Ask, in this order: does it change what a reader pays, owns, can do or should know? Is it confirmed? Can we explain it better than the reports do? Keep three investor stories to one industry story. Industry means distributors, advisers, fund houses, and changes of CEO or fund manager.

Leave out fund tips, "top funds" lists, new fund offers written as promotion, daily market moves and rumours.

## 3. Research
- Find the original document and read it. A press report tells you where to look. It is not proof.
- At least two sources. Where reports disagree, say so. Where only one outlet has it, say so.
- Check every number, date, name and title against a source. Work out every percentage again.
- Open every link before listing it. Cafemutual links need their full address, not only the number.

## 4. Write
- Our own words and our own order. Start with what happened, then what it means, then what is not known.
- Explain each term the first time. Short sentences. No slogans, no em-dash.
- Say nothing that tells a reader to buy, sell, switch or hold. No ratings or rankings. State rules and facts.
- One or two figures (`bars`, `table`, `timeline`), only where they explain better than a sentence.
- 350 to 800 words. If there isn't enough to explain, there isn't a story.
- `search.title` holds the words people type.

## 5. Check
Inside `react/`: `node --experimental-strip-types lib/news-check.ts`, then `node --experimental-strip-types --test lib/news.test.ts`. Look at the page on a phone width if the story has a new kind of figure.

## 6. If we get something wrong
Fix it, set `updated`, and say what changed in `correction`. Don't delete the story quietly.
