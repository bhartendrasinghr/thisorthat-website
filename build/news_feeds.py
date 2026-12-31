"""The news sitemap for Google News and the RSS feed, from content/news/*.json.

Only stories whose page exists are listed, so a story the React build left out
is never offered to a search engine.
"""
import json
from datetime import datetime, timedelta, timezone
from email.utils import format_datetime
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent


def write(site):
    """Write both files. Returns {page name: date it last changed} for the main sitemap."""
    found = []
    for p in (ROOT / 'content' / 'news').glob('*.json'):
        try:
            s = json.loads(p.read_text(encoding='utf-8'))
            page = f"news-{s['slug']}.html"
            if (ROOT / page).exists():
                found.append((datetime.fromisoformat(s['published']), page, s))
        except (OSError, ValueError, KeyError) as e:
            print(f'  News story skipped in the feeds, {p.name}: {e}')
    found.sort(key=lambda x: x[0], reverse=True)
    # Google News wants only the last two days in this file.
    fresh = [x for x in found if x[0] > datetime.now(timezone.utc) - timedelta(days=2)]
    (ROOT / 'news-sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n'
        + ''.join(f'  <url><loc>{site}/{page}</loc><news:news><news:publication><news:name>This or That with Bhartendra</news:name>'
                  f'<news:language>en</news:language></news:publication><news:publication_date>{s["published"]}</news:publication_date>'
                  f'<news:title>{escape(s["title"])}</news:title></news:news></url>\n' for _, page, s in fresh)
        + '</urlset>\n', encoding='utf-8')
    (ROOT / 'news-feed.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n'
        f'<title>Mutual fund news, This or That with Bhartendra</title><link>{site}/news.html</link>'
        '<description>What changed, who it affects, and where each fact comes from.</description><language>en-in</language>\n'
        + ''.join(f'<item><title>{escape(s["title"])}</title><link>{site}/{page}</link><guid>{site}/{page}</guid>'
                  f'<pubDate>{format_datetime(when)}</pubDate><description>{escape(s["summary"])}</description></item>\n' for when, page, s in found[:30])
        + '</channel></rss>\n', encoding='utf-8')
    return {page: str(s.get('updated') or s['published'])[:10] for _, page, s in found}
