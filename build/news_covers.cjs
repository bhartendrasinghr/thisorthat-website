// Turns each news cover into a 1200 x 675 picture in news-img/, for WhatsApp, X and Google.
// Run it with the React pages open locally:  node build/news_covers.cjs http://127.0.0.1:3000 [slug ...]
// With no slug it makes only the pictures that are missing.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'news-img');
const [base, ...asked] = process.argv.slice(2);
if (!base) { console.error('Give the local address of the site.'); process.exit(1); }
const all = fs.readdirSync(path.join(root, 'content/news')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const slugs = asked.length ? asked : all.filter((s) => !fs.existsSync(path.join(out, s + '.png')));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (const s of slugs) {
    let r = await page.goto(`${base}/news-${s}`);
    if (!r.ok()) r = await page.goto(`${base}/news-${s}.html`);
    if (!r.ok()) throw new Error(`${s}: the page did not open`);
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: '[data-cover]{position:fixed!important;inset:0 auto auto 0!important;width:1200px!important;max-width:none!important;height:675px!important;margin:0!important;border-radius:0!important;z-index:2147483647}' });
    await page.screenshot({ path: path.join(out, s + '.png'), clip: { x: 0, y: 0, width: 1200, height: 675 } });
    console.log('Made', s);
  }
  await browser.close();
})();
