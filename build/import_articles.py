#!/usr/bin/env python3
"""Bring finished episode articles into content/articles.

    python3 build/import_articles.py FOLDER [YYYY-MM-DD]

Each draft is ep-NN-slug.md with title, episode, guest and (usually) topic in its
front matter. The two closing lines every draft carries, the credit and the
disclaimer, are left out: the page shows both itself. The sources stay, after a ---.
An article already imported keeps its date.
"""
import json
import re
import sys
from datetime import date
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'content' / 'articles'
# The same seven as react/lib/topics.ts. A draft may name one by its key or its label.
TOPICS = {'stay calm': 'mind', 'choose funds and advice': 'funds', 'plan your money': 'wealth', 'how markets work': 'markets',
          'gold, global and newer products': 'beyond', 'retirement': 'retirement', 'home, cover and family': 'home'}


def main(folder, day):
    done = 0
    for f in sorted(Path(folder).glob('ep-*.md')):
        head, body = re.match(r'---\n(.*?)\n---\n(.*)$', f.read_text(encoding='utf-8'), re.S).groups()
        meta = dict(re.findall(r'^(\w+):\s*(.*?)\s*$', head, re.M))
        slug = re.sub(r'^ep-\d+-', '', f.stem)
        text, _, notes = body.partition('\n---\n')
        keep = [p.strip() for p in notes.split('\n\n') if p.strip()
                and not re.match(r'\*(This article grew|For education only)', p.strip())]
        # The whole note is in italics in the draft. The page has its own quiet style for it.
        keep = [re.sub(r'^\*(.*)\*$', r'\1', p, flags=re.S) for p in keep]
        topic = meta.get('topic', '').strip('"').lower()
        topic = TOPICS.get(topic, topic)
        if topic and topic not in TOPICS.values():
            raise SystemExit(f'{f.name}: topic "{topic}" is not one of {", ".join(TOPICS)}')
        have = list(OUT.glob(f'*-{slug}.md'))
        when = have[0].name[:10] if have else day
        if have and not topic:   # set by hand since
            topic = (re.search(r'^topic: (\w+)$', have[0].read_text(encoding='utf-8'), re.M) or ['', ''])[1]
        title = json.dumps(meta['title'].strip('"'), ensure_ascii=False)
        front = [f'title: {title}', f'slug: {slug}', f'date: {when}', 'author: Bhartendra Singh', f'episode: {int(meta["episode"])}']
        if topic:
            front.append(f'topic: {topic}')
        out = '---\n' + '\n'.join(front) + '\n---\n' + text.strip() + '\n'
        if keep:
            out += '\n---\n\n' + '\n\n'.join(keep) + '\n'
        (OUT / f'{when}-{slug}.md').write_text(out, encoding='utf-8')
        done += 1
    print(f'{done} articles imported')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else date.today().isoformat())
