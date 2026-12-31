"""Put the homepage's header and footer on every other page.

The homepage (index.html) carries its own copy of the same header and footer.
Run after any page is generated (episode, guest and article pages included).
Page-specific disclaimers that lived inside an old footer are kept, in a band
just above the new footer.
"""
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = {'index.html', 'home-preview.html', 'brand.html'}

SECTIONS = [
    ('Funds', 'funds.html', r'^(funds|category-compass)\.html$'),
    ('Tools', 'calculators.html', r'^(calculators|calc-.*|asset-allocator)\.html$'),
    ('Research', 'index.html#research', r'^(market-pulse|mf-pulse|ipo-checker|ipo-tracker|feed)\.html$'),
    ('News', 'news.html', r'^(news|news-.*)\.html$'),
    ('Podcast', 'episodes.html', r'^(episodes|ask|episode-detail|ep-.*|guests|guest-detail|quiet-army)\.html$'),
    ('Articles', 'articles.html', r'^(articles|article-.*)\.html$'),
    ('Learn', 'index.html#learn', r'^(asset-classes|understanding-mutual-funds|ways-to-invest-in-equity|wealth-levers|multicap-vs-flexicap)\.html$'),
]

STUBS = ('<span hidden aria-hidden="true"><button id="mobile-menu-toggle" type="button" tabindex="-1"></button>'
         '<span id="icon-open"></span><span id="icon-close"></span></span><div id="mobile-menu" hidden></div>')

def header(name):
    links, area = [], 'home'
    for t, h, rx in SECTIONS:
        cur = ' aria-current="page"' if re.match(rx, name) else ''
        if cur:
            area = {'Articles': 'learn', 'Podcast': 'conversations', 'News': 'research'}.get(t, t.lower())   # site-body.css gives each area its own tint
        links.append(f'<a href="{h}"{cur}>{t}</a>')
    cur_g = ' aria-current="page"' if name == 'be-a-guest.html' else ''
    cur_h = ' aria-current="page"' if name == 'money-person.html' else ''
    return (f'<header class="tc-top" data-area="{area}">\n'
            '  <div class="tc-wrap">\n'
            '    <a class="tc-brand" href="index.html"><img src="logo.png" alt="" width="44" height="44" /><span class="tc-name"><b>This or That</b> <span>with Bhartendra</span></span></a>\n'
            '    <nav class="tc-menu" id="tc-menu" aria-label="Main">' + ''.join(links) + f'<a class="tc-phone" href="be-a-guest.html"{cur_g}>Be a guest</a><a class="tc-phone" href="index.html#search">Search</a><a class="tc-tiny" href="money-person.html"{cur_h}>Meet a distributor</a></nav>\n'
            '    <a class="tc-find" href="index.html#search" aria-label="Search the site"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.8 3.8"/></svg></a>\n'
            f'    <a class="tc-guest" href="be-a-guest.html"{cur_g}>Be a guest</a>\n'
            f'    <a class="tc-human" href="money-person.html"{cur_h}>Meet a distributor</a>\n'
            '    <button class="tc-burger" type="button" id="tc-burger" aria-expanded="false" aria-controls="tc-menu">Menu</button>\n'
            '  </div>\n</header>' + STUBS)

FOOTER = '''<footer class="tc-foot">
  <div class="tc-wrap">
    <div class="tc-fcols">
      <div>
        <a class="tc-brand" href="index.html"><img src="logo.png" alt="" width="44" height="44" /><span class="tc-name"><b>This or That</b> <span>with Bhartendra</span></span></a>
        <p class="tc-about">A podcast and website that explains money to Indian investors, with free tools and fund data.</p>
      </div>
      <div><h3>Explore</h3><ul>
        <li><a href="funds.html">Funds</a></li><li><a href="episodes.html">Podcast</a></li><li><a href="news.html">News</a></li><li><a href="articles.html">Articles</a></li><li><a href="ask.html">What’s your money worry?</a></li><li><a href="guests.html">Guests</a></li><li><a href="calculators.html">Tools</a></li><li><a href="money-dates.html">Money dates</a></li><li><a href="family-money-list.html">Family money list</a></li><li><a href="money-person.html">Meet a distributor</a></li>
      </ul></div>
      <div><h3>Research</h3><ul>
        <li><a href="market-pulse.html">Market Pulse</a></li><li><a href="mf-pulse.html">Industry Pulse</a></li><li><a href="ipo-checker.html">IPO study</a></li>
      </ul></div>
      <div><h3>About</h3><ul>
        <li><a href="about.html">About</a></li><li><a href="be-a-guest.html">Be a guest</a></li><li><a href="https://www.youtube.com/@ThisOrThatPodcastIndia" rel="noopener">YouTube</a></li><li><a href="https://instagram.com/officialthisorthat" rel="noopener">Instagram</a></li><li><a href="privacy.html">Privacy</a></li>
      </ul></div>
    </div>
    <p class="tc-legal">&copy; 2026 This or That. For education only. Nothing on this site is investment advice, and no fund here is a recommendation. Speak to a SEBI-registered adviser before you act on your own money.</p>
  </div>
</footer>'''

def strip_div(s, start):
    """Remove the <div ...> starting at index start, with everything nested in it."""
    depth, i = 0, start
    for m in re.finditer(r'<(/?)div\b[^>]*>', s[start:]):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return s[:start] + s[start + m.end():]
    return s

def kept_notes(old_footer):
    notes = []
    for p in re.findall(r'<p\b[^>]*>(.*?)</p>', old_footer, re.S):
        text = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', p)).strip()
        if len(text) >= 60 and not text.startswith('©') and '&copy;' not in text[:8]:
            notes.append(text)
    return notes

def apply(path):
    s = path.read_text(encoding='utf-8')
    orig = s
    m = re.search(r'<header\b[^>]*>.*?</header>', s, re.S)
    if not m:
        return False
    s = s.replace(STUBS, '')   # stubs from an earlier run; header() adds them back
    m = re.search(r'<header\b[^>]*>.*?</header>', s, re.S)
    s = s[:m.start()] + header(path.name) + s[m.end():]
    # drop the old phone menu
    s = s.replace(STUBS, '\x00', 1)
    while True:
        mm = re.search(r'<div id="mobile-menu"(?! hidden></div>)[^>]*>', s)
        if not mm:
            break
        s = strip_div(s, mm.start())
    s = s.replace('\x00', STUBS, 1)
    f = re.search(r'(?:<section class="tc-disc">.*?</section>\s*)?<footer\b[^>]*>.*?</footer>', s, re.S)
    if f:
        old = f.group(0)
        if 'tc-foot' in old:
            disc = re.search(r'<section class="tc-disc">.*?</section>\s*', old, re.S)
            band = disc.group(0) if disc else ''
        else:
            notes = kept_notes(old)
            band = ('<section class="tc-disc"><div class="tc-wrap">' +
                    ''.join(f'<p>{n}</p>' for n in notes) + '</div></section>\n') if notes else ''
        s = s[:f.start()] + band + FOOTER + s[f.end():]
    # mark the opening panel so site-body.css can give it the page heading style
    s = s.replace(' data-tc-hero', '')
    h = s.find('</header>')
    win = s[h:h+4000]
    for hm in re.finditer(r'<section(\s[^>]*class="([^"]*)")', win):
        cls = hm.group(2).split()
        if any(c in cls for c in ('bg-marigold', 'bg-mustard', 'bg-navy', 'bg-navy-ink', 'bg-thisblue', 'bg-ink')) \
                and not any(c.startswith('rounded') for c in cls):
            at = h + hm.start(1)
            s = s[:at] + ' data-tc-hero' + s[at:]
            break
    # one main landmark per page, so a screen reader can jump past the header
    if '<main' not in s:
        a = s.find('</header>') + len('</header>')
        if s.startswith(STUBS, a):
            a += len(STUBS)
        z = s.find('<section class="tc-disc">', a)
        if z < 0:
            z = s.find('<footer class="tc-foot">', a)
        if z > 0:
            s = s[:a] + '\n<main id="main">' + s[a:z] + '</main>\n' + s[z:]
    if 'site-body.css' not in s:
        s = s.replace('</head>', '<link rel="stylesheet" href="site-body.css" />\n</head>', 1)
    if 'site-chrome.css' not in s:
        s = s.replace('</head>', '<link rel="stylesheet" href="site-chrome.css" />\n</head>', 1)
    if 'site-chrome.js' not in s:
        s = s.replace('</body>', '<script src="site-chrome.js" defer></script>\n</body>', 1)
    if s != orig:
        path.write_text(s, encoding='utf-8')
        return True
    return False

def main():
    n = 0
    for path in sorted(ROOT.glob('*.html')):
        if path.name in SKIP or path.name.endswith('-mock.html'):
            continue
        n += apply(path)
    print(f'  Homepage header and footer applied to {n} pages')

if __name__ == '__main__':
    main()
