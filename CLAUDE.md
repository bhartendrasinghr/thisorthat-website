# This or That with Bhartendra — Website

## What this repo is
Static website for the "This or That with Bhartendra" Indian personal-finance podcast.
- Stack: Static HTML + Decap CMS + deployed on Vercel, moving to React in parts
- React pages live in `react/` (Next.js static export, shadcn, Bklit charts, Motion, NumberFlow): the pages listed in PAGES in `build.sh`. Build new tools there. A calculator is one file in `react/components/calc/` made from the parts in `kit.tsx` (fields, answer panel, chart, bars, year table) plus its sums in `react/lib/plans.ts` with a test; use the kit, not new styles. UI libraries are fixed: shadcn on Radix, cmdk, Bklit, Motion, NumberFlow, lucide. Don't mix in others. `build.sh` builds them after `build.py`; they lift the header, footer and schema from the plain-HTML page of the same name, so keep that page: it is also the fallback if the React build fails. To add a page, add its route in `react/app/` and its name to PAGES in `build.sh`. Check with `npm test` and `npx tsc --noEmit` inside `react/`.
- Episode pages (`ep-*.html`) are React too, from one file, `react/app/[slug]/page.tsx`. It makes a page for every episode in `episodes.js`, so a new episode needs no code. Episodes, guests and articles get their data from `react/lib/library.ts`.
- Repo: bhartendrasinghr/thisorthat-website (PUBLIC)
- Live: https://thisorthat-website.vercel.app

## Brand (per Brand Guidelines v1.0 · June 2026)

**Tagline:** beyond the noise
**Big idea:** Deep, honest conversations about money with the people who run India's money. Never frame the show as either/or (owner's rule, Dec 2026).

**Colors** (use brand names; legacy `navy`/`mustard`/`alert` are aliases mapped to these):
- **Marigold** #FFC21F — the brand accent; rare, see Design rules. Class: `bg-marigold` or legacy `bg-mustard`
- **This-blue** #0249B1 — "This" side; the ONE primary action per view (CTAs, links). Class: `bg-thisblue` or legacy `bg-navy`
- **That-red** #FF302D — "That" side; rare counter accent. Class: `bg-thatred` or legacy `bg-alert`
- **Page** #FFFFFF — background. Class: `bg-warmpaper` or legacy `bg-cream`
- **Surface** #F7F7F5 — secondary surface. Class: `bg-warmpaper-2` or legacy `bg-paper`
- **Ink** #1A1813 — primary text. Class: `text-ink` or legacy `text-navy-ink`
- **Gain/Loss** #1F8A5B / #E0211E — numbers only, always with +/− sign

**Accessible text tokens (use these for TEXT, always):**
- `text-goldink` #8F6600 — gold for eyebrows/labels. The brand gold #D99B00 measures **2.35:1** on warm paper and fails WCAG AA for small text; #8F6600 measures **4.99:1**. Never use `text-mustard-deep` or `text-marigold-600`.
- `text-gainink` #1B7A50 — green for small text (5.14:1). Plain `gain` #1F8A5B is 4.19:1 and fails.
- `text-loss` #E0211E passes at 4.61:1. `that-red` #FF302D is 3.55:1, so it is for graphics and large type only, never small text.
- #D99B00 and #FFC21F remain correct for **borders, backgrounds and chart fills**. The restriction is text only.

**Typography (since the Dec 2026 fintech redesign):**
- One family for everything: **Hanken Grotesk**. Headings 700, buttons and links 600, body 400. `font-serif`, `font-display`, `font-mono` and `font-script` all map to it, so older class names keep working.
- **Bricolage Grotesque** is for the "This or That" wordmark only. Beside the logo the name is always the full "This or That with Bhartendra", on two lines (`.tc-name`).

**Design rules:**
- White page, `#F7F7F5` for a second surface, `#E5E4E0` hairlines, `#5C5A54` for quiet text. No cream.
- Each area has one soft tint, used at the top of its pages (fading to white) and for its band on the homepage: Funds, Tools and general pages `#E6EFFD`, Research `#E2F3E9`, Conversations `#FFF0C2`, Learn `#FDEAE3`. Set by `data-area` on the header (build/chrome.py). Don't use a tint outside its area.
- The homepage calculator's answer is a solid this-blue panel with a marigold growth area.
- This-blue marks actions, links, the current choice and the main line on a chart. One solid blue button per view.
- Marigold is rare: the logo, the "today" dot and the calculator's growth area on charts, one closing panel on the homepage, and news covers. Never white text on it.
- Answer panels on tool pages are ink, whatever the verdict. The words carry the verdict.
- A panel has a hairline edge or a tint, not a coloured border, a shadow or a blur. Radii: controls 10px, panels 16px.
- No small label above a heading on new pages, no pills as decoration, no emoji as icons, no pulsing dots.
- Numbers use lining tabular figures and Indian separators (1,20,000). Headlines in sentence case.
- Text is at least 13px and passes 4.5:1 contrast. Every field has a label.
- 8px spacing grid.
- Shared styles: `site-chrome.css` (header, footer), `site-body.css` (inner pages), `tailwind.config.js`. The homepage carries its own styles and must not load `tw.css`.

**Voice (warm AND sharp — locked in July 2026, applies to ALL copy):**
- On the reader's side, never across the table. "A friend who has their life sorted, helping you get there" — not "a smart person correcting you."
- No shame: money confusion is never the reader's fault. Blame the system, never the reader.
- Every hard number comes with a next step: "This doesn't fit yet. Here's what would change it." No slogans, and no wise-sounding lines. Write the way a person talks.
- Still sharp and honest — the truth doesn't get softer, the hand delivering it does. Never hedgy advisor-mush.
- No em-dashes anywhere (the "AI give-away") except brand.html. Use commas, colons, or hyphens.
- No emoji spam, no cutesy tone. Disclaimers stay precise and serious.
- Gold-standard reference: calc-goal.html verdict strings.
- Naming: it's "Honest SIP" (renamed from "Brutal SIP" in the warm pass).
- Explain, show the working, hand the reader the next question. We don't pick for them, promise returns, hedge endlessly, or shout in caps.

**Only public videos (Bhartendra, 1 January 2027):** no private, unlisted or scheduled YouTube video may appear anywhere on the site. `sync.py` rewrites `content/public-videos.json` from the channel's public page each day; run `python3 build/public_videos.py` before every merge. It names any page that uses a video not on that list.

**Articles:** `content/articles/*.md`, one page each (`article-SLUG.html`). `topic` is one of the seven in `react/lib/topics.ts`; `episode` links the article, its episode and its guest to each other. An article that comes from a podcast always carries its `episode`, so that it ends with the link to the podcast, and it goes live only after that video is public on YouTube. Everything after a `---` line is shown as "Sources and working". `build/import_articles.py FOLDER` brings in finished drafts. Previews also list the episodes whose article is still being written; the live site never does. Charts and tables for an article go in `content/article-figures.json` (the same shapes as news figures) and appear where the text says `{figure:1}`. `build/article_covers.cjs` makes the share picture in `article-img/`. After changing a published article, add `updated: YYYY-MM-DD` to its front matter.

**Logo:**
- `logo.png` — square mark for cover art / avatars / app icon
- Always circular crop in nav (40px) and footer (40px)
- Clear space: 1× the cap-height of "T" on every side
- Never on blue or red — strokes disappear

## News (news.html, news-SLUG.html)
- One JSON file per story in `content/news/`, shape and checks in `react/lib/news.ts`. A story that fails its checks is left out of the build and named in the log. How to research and write one: `NEWS-SOP.md`.
- Three stories for investors to one for the industry, counted over the last 20 (`node --experimental-strip-types lib/news-check.ts` inside `react/`).
- Write from the original document where there is one, in our own words, with every source linked. Never rewrite another site's article. No story is better than a thin one.
- USER RULE (1 Jan 2027): never name another news site, in a story or in its list of sources. Trace each fact to a document (SEBI, AMFI, a court, a fund house). If only one news site has it, wait. `NEWS_SITES` in `react/lib/news-text.ts` holds back a story that names one.
- USER RULE (1 Jan 2027): stories are visual. Each has a cover drawn from its own facts (`react/components/news/cover.tsx`) and two or more figures (`figure.tsx`). Marigold is allowed on covers. `build/news_covers.cjs` saves each cover to `news-img/` as the share image.
- The news sitemap, the RSS feed and the main sitemap's dates come from `build/news_feeds.py`.

## Search titles for articles
`content/article-search.json` holds one search title (60 characters or fewer, the words people type) and one description (90 to 160 characters, what the article answers) per article slug. The headline on the page stays as written. Add an entry with every new article; without one, the page falls back to its headline and opening line. The SEBI rules below apply to these lines too.

## SEBI compliance (owner's standing rule, Dec 2026: be compliant ALL the time)
ThisOrThat is not registered with SEBI as an investment adviser or research analyst. Every page and every change must follow this:
- No recommendations: never tell a reader to buy, sell, switch, hold, tilt towards or away from any fund, scheme, category, stock or asset. No "we pick", "lean", "favoured", "best fund".
- No ratings, stars, rankings or composite scores of funds, schemes, stocks or categories.
- No claims of returns or performance for a strategy or signal (no backtests of "follow our score", no "what ₹1 became" for a method).
- Market price data on education pages is held back at least three months (SEBI's January 2025 clarification). Category Compass does this in build/category_compass.py (LAG_DAYS).
  - Owner's exception (17 Dec 2026): Market Pulse and the IPO study (ipo-checker, ipo-tracker) show the latest public data, with no hold. Keep their education framing and disclaimers.
- Calculators show illustrations with the assumption stated ("at 10% a year, an assumption, not a promise").
- Every money page carries the education disclaimer and points to a SEBI-registered investment adviser for personal decisions.
- When unsure, leave it out and ask the owner.

## What Claude should help with here
1. Adding/updating episode pages
2. Editing copy (guest bios, episode descriptions)
3. SEO — title tags, meta descriptions, structured data
4. Design updates (HTML/CSS)
5. CMS schema changes

## Money dates (money-dates.html)
- Dates and rule changes live in `content/money-dates.json`. Every entry needs who it applies to (`who`, from GROUPS in `react/lib/money-dates.ts`), a link to the body that sets the date (government, RBI, SEBI, AMFI or a registrar, not a news site), the day it was last `checked` and the day it was `added`, which marks it as new for a returning reader.
- USER RULE (25 Dec 2026): list only what an official source confirms. No expected or approximate dates, and nothing taken from a title we could not read. Leave it out until it is confirmed. If an official date moves, change `date`, keep the `id`, and add `moved: {from, on}`.
- `kind`: `do` needs action, `choice` is a cut-off that matters only if the reader wants to act, `know` and `watch` are information. Use `applies` to say who a tax date is for ("For you if ...").
- Change an entry's `checked` only after opening its source again. The top-level `checked` is the day the whole list was last gone through.
- No email signup on this page until the weekly email is really being sent.
- State dates and rules, never what to do with an investment.
- What a reader picks or types stays in their browser (`tot-money-dates`). Never send it anywhere, analytics included.
- The month calendar opens first and the list is one tap away. Both draw the same items with the same `DateItem`; the only extra on the calendar is later turns of monthly dates.
- "Add to calendar" opens Google Calendar or downloads an .ics file. Keep both as buttons, never links: `analytics.js` sends the address and text of outside links, and those would hold the name of a date the reader typed. Analytics gets only one/many and google/file.

## Family money list (family-money-list.html)
- One page where people list the family's accounts, policies, investments, loans and who to call, then print it. Sections and fields are in `react/lib/family-list.ts`; the printed sheet is `Sheet` in `react/components/family-list.tsx`, styled by the print rules in `globals.css`.
- Nothing a reader types may leave the browser: no form, no links holding their words, nothing in the page address, and analytics only learns that a blank or filled sheet was printed. Keeping a copy in the browser is off until they turn it on.
- Never add a field for a PIN, password or full account number. The blank sheet must fit one A4 page; check with a PDF after adding a line.
- The nominee note covers mutual funds and demat accounts only, because that is what SEBI's answer covers.

## One money job a month (one-money-job-a-month.html)
Twelve jobs in react/lib/money-jobs.ts, one per month, each pointing to pages we already have. Keep official dates and tax
rules out of it: they belong in content/money-dates.json with a source. Ticks sit in the reader's browser (tot-money-jobs), by year.

## Check before you send money (check-before-you-send-money.html)
- Six things a scam asks for, each with steps, SEBI's own checking page and official sources, in `react/lib/send-check.ts`. Use only SEBI and government sources. Open them again before changing a line, and update `READ_ON` when you do.
- Never say that a message, app or person is safe. Being registered is not a sign that an investment is good. The example messages are made up and stay labelled so. The 1930 box stays first.

## Find money your family forgot (find-forgotten-money.html)
- Five places to search for unclaimed money, in `react/lib/forgotten-money.ts`. Official sites and sources only. Open them again before changing a line, and update `READ_ON`.
- We never search, claim or take details for anyone. What a reader ticks is not saved or sent. Never add a field for a PAN, account number or name.
- Say there is no fee only where an official source says so (insurance, IEPF). Nominee and heir papers differ by company, so send people to ask.

## Do you both know where the money is? (do-you-both-know.html)
- Two people answer ten questions on one phone, then see what only one of them knows. Logic in `react/lib/both-know.ts`, page in `react/components/both-know.tsx`.
- Names and answers stay in memory only: nothing saved, sent or put in the address. Analytics learns only that a check was started, finished or copied.
- Never ask for amounts, account numbers or passwords, never score or blame either person, and never assume who in the home handles the money.

## Why did I buy this? (why-i-bought-it.html)
- Readers write why they bought each fund or share, then mark later whether the reason still holds. Logic in `react/lib/reasons.ts`, page in `react/components/reasons.tsx`.
- Same privacy rule as the family list: nothing typed leaves the browser, analytics learns only that a line was added, checked or printed, and keeping a copy is off until the reader turns it on.
- Never judge a reason, score a list, or say what to do with an investment. The answer to "no" must not read as "sell". The blank sheet fits one A4 page.

## Big house, little cash (calc-house-income.html)
- Four ways a home can help with monthly money. The sums are in `react/lib/house-income.ts`; a test checks them against Bank of Baroda's own example. Never rank the four or call one better. The assumptions and disclaimer stay above the calculator (the user asked for this). Tax on reverse mortgage payments is unconfirmed: state no rule until someone has read the current Act.
- Bank terms shown are one bank's, as an example, with the date they were read. Read both sources again before changing a figure or its date.

## Hindi pages (hi-*.html)
- Three pages: `hi-mutual-funds` (a short starter guide, not a translation of the 42-category page), `hi-family-money-list` and `hi-house-income` (twins of the English pages). Header and footer stay English.
- A twin shares its component with the English page. Words live in `react/lib/family-list-text.ts` and `react/lib/house-income-text.ts`; change both languages together. What people type carries across the two.
- Use everyday spoken Hindi and keep familiar English words (SIP, NAV, loan). A good Hindi reader checks every line before it goes live.
- `ask-search.js` reads Hindi script by turning known words into the Roman words it already knows (the `HINDI` list). Add words there, with a test in `react/lib/ask.test.ts`.

## Homepage search
- Episodes and articles are found by title, and by the everyday words in `react/lib/search-words.ts` when their page really covers the subject. Add a subject there with a count that keeps passing mentions out.

## Question page (ask.html), named "What’s your money worry?" on the site; code still says "ask the show"
- The homepage has its own block for it (`#ask`). The question is handed over through `sessionStorage` (`ask-q`), never in the address, so analytics can't see it.
- The page people see is React (`react/components/ask-the-show.tsx`); plain `ask.html` is the fallback. Both use the same search and data files. The question slips are in `react/lib/ask-questions.ts`, and a test checks each one has an answer.
- Search over guests' exact words. Data: `ask-data.json` (one moment per line) and `ask-guests.json` (roles). Matching: `ask-search.js`, plain words plus English and Hinglish synonyms, no AI and no server.
- Quotes are exact caption words, Hindi in Roman script. Add a moment only when its time is confirmed against the video's captions. Leave out product, allocation and return calls.
- Episode numbers and titles are read from `episodes.js`, so don't store them in the data.
- The reader's question must never be sent anywhere, analytics included. The page says so.

## Deploy
Push to main → Vercel auto-deploys.

## Don't do
- Never expose API keys or private guest contact details
- Don't make the repo private (it is intentionally public)
