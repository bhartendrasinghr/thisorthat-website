#!/usr/bin/env python3
"""Every video on the site must be public on YouTube (Bhartendra, 1 January 2027).

content/public-videos.json is the channel's public list; sync.py rewrites it every day.
This reads every video id the site's pages and data use and stops if one is not on that list.
Run: python3 build/public_videos.py
"""
import json, re, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
URL = re.compile(r'(?:youtube(?:-nocookie)?\.com/(?:watch\?v=|embed/|shorts/|live/)|youtu\.be/|ytimg\.com/vi/)([\w-]{11})(?![\w-])')
FIELD = re.compile(r'["\']?(?:id|v|video|video_id|videoId|youtube_id|video_youtube_id)["\']?\s*:\s*["\']([\w-]{11})["\']')
SKIP = {'content/public-videos.json', 'sync.py', 'build/public_videos.py', 'content/money-dates.json'}

def used():
    files = subprocess.run(['git', 'ls-files', '*.html', '*.js', '*.json', '*.md', '*.tsx', '*.ts', '*.xml', '*.txt'],
                           cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\n')
    out = {}
    for f in files:
        if not f or f in SKIP or 'package-lock' in f or not (ROOT / f).exists(): continue
        s = (ROOT / f).read_text(errors='ignore')
        for i in URL.findall(s) + [x for x in FIELD.findall(s) if re.search(r'[A-Z0-9_]', x)]:
            out.setdefault(i, set()).add(f)
    return out

if __name__ == '__main__':
    public = set(json.loads((ROOT / 'content/public-videos.json').read_text()))
    found = used()
    bad = {i: sorted(f) for i, f in found.items() if i not in public}
    for i, f in sorted(bad.items()):
        print(f'NOT PUBLIC: {i} in {", ".join(f[:4])}{" and more" if len(f) > 4 else ""}')
    if bad: sys.exit(1)
    print(f'All {len(found)} videos on the site are public.')
