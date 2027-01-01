// Makes the 1200 x 675 picture an article shows on WhatsApp, X and Google, in article-img/.
// Run it with the React pages open locally, so it uses the site's own font:
// node build/article_covers.cjs http://127.0.0.1:3000 <slug> "<headline>" "<one line under it>"
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'article-img');
const [base, slug, head, line = ''] = process.argv.slice(2);
if (!base || !slug || !head) { console.error('Give the local address, the slug and the headline.'); process.exit(1); }
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1200, height: 675 } });
  const r = await page.goto(`${base}/article-${slug}`);
  if (!r.ok()) throw new Error(`${slug}: the page did not open`);
  await page.evaluate((html) => { document.body.innerHTML = html; }, `<style>
    body{overflow:hidden;margin:0;width:1200px;height:675px;box-sizing:border-box;padding:84px 88px;background:#0249B1;color:#fff;display:flex;flex-direction:column;justify-content:space-between}
    h1{margin:0;font-size:92px;line-height:1.06;letter-spacing:-.025em;font-weight:700;max-width:1000px;text-wrap:balance}
    p{margin:30px 0 0;font-size:38px;line-height:1.35;max-width:900px}
    footer{font-size:28px;font-weight:600}</style>
    <div><h1>${esc(head)}</h1><p>${esc(line)}</p></div><footer>This or That with Bhartendra</footer>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, slug + '.png') });
  console.log('Made', slug);
  await browser.close();
})();
