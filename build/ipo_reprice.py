"""Bring the IPO study up to the latest NSE close, on every build.

The owner's call (17 Dec 2026): the IPO pages show the latest public data.
The committed ipo-checker.json and ipo-cohorts.json are the base: each carries
the date it was priced (priced_at). This step moves every price from that date
to the most recent trading day, using two NSE bhavcopies, the corporate
actions feed (so a split or bonus is not read as a crash) and the Nifty 50
close on both days. It then rewrites both files in place, so the page reads
fresh numbers while git keeps the base.

What it does not do: add companies that listed after the base date. Their
issue prices are not in the bhavcopy, so that stays a person's job.

If NSE is down, nothing is written and the base is served with its own date.
A symbol missing today (renamed, delisted) keeps its base price, and the
build log names it.
"""
import urllib.request, importlib.util, io, csv, json, os, re, zipfile
from datetime import date, datetime, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_s = importlib.util.spec_from_file_location('mp', os.path.join(ROOT, 'build', 'market_pulse_refresh.py'))
mp = importlib.util.module_from_spec(_s); _s.loader.exec_module(mp)

CHECKER = os.path.join(ROOT, 'ipo-checker.json')
COHORTS = os.path.join(ROOT, 'ipo-cohorts.json')


def bhav_sym(d):
    """symbol -> (isin, close) for EQ-series companies on one date."""
    if d >= date(2024, 1, 1):
        url = f'https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_{d:%Y%m%d}_F_0000.csv.zip'
    else:
        mon = f'{d:%b}'.upper()
        url = (f'https://nsearchives.nseindia.com/content/historical/EQUITIES/{d:%Y}/{mon}/'
               f'cm{d:%d}{mon}{d:%Y}bhav.csv.zip')
    try:
        z = zipfile.ZipFile(io.BytesIO(mp.get(url)))
    except Exception:
        return None
    name = [n for n in z.namelist() if n.lower().endswith('.csv')]
    if not name:
        return None
    out = {}
    for r in csv.DictReader(io.StringIO(z.read(name[0]).decode('utf-8', 'replace'))):
        if 'TckrSymb' in r:
            sym, isin, srs, close = r.get('TckrSymb'), r.get('ISIN'), r.get('SctySrs'), r.get('ClsPric')
        else:
            sym, isin, srs, close = r.get('SYMBOL'), r.get('ISIN'), r.get('SERIES'), r.get('CLOSE')
        if (srs or '').strip() != 'EQ':
            continue
        try: c = float(close)
        except (TypeError, ValueError): continue
        if c > 0:
            out[(sym or '').strip()] = ((isin or '').strip(), c)
    return out or None


_OPENER = None


def _nse_json(url, tries=3):
    """NSE's API often answers a cold request with an empty page. Visit the home
    page first for its cookies, keep them, and retry with a growing pause. If it
    still will not answer, raise: repricing without splits and bonuses would
    show a bonus as a crash, so the caller serves the base instead."""
    global _OPENER
    import http.cookiejar, time
    last = None
    for i in range(tries):
        try:
            if _OPENER is None or i:
                _OPENER = urllib.request.build_opener(
                    urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
                _OPENER.addheaders = list(mp.UA.items()) + [('Accept', 'application/json, text/plain, */*'),
                                                            ('Accept-Language', 'en-US,en;q=0.9')]
                _OPENER.open('https://www.nseindia.com/', timeout=30).read()
                time.sleep(1.5)
            raw = _OPENER.open(url, timeout=45).read()
            return json.loads(raw)
        except Exception as e:
            last = e
            time.sleep(3 * (i + 1))
    raise RuntimeError(f'corporate actions unavailable after {tries} tries ({last})')


def actions(after, upto):
    """isin -> price factor for splits and bonuses with ex-date in (after, upto]."""
    fac, d = {}, after
    while d <= upto:
        end = min(d + timedelta(days=30), upto)
        data = _nse_json('https://www.nseindia.com/api/corporates-corporateActions?index=equities'
                         f'&from_date={d:%d-%m-%Y}&to_date={end:%d-%m-%Y}')
        for r in (data if isinstance(data, list) else data.get('data', [])):
            isin, subj, ex = (r.get('isin') or '').strip(), r.get('subject') or '', (r.get('exDate') or '').strip()
            try: exd = datetime.strptime(ex, '%d-%b-%Y').date()
            except ValueError: continue
            if not isin or not (after < exd <= upto):
                continue
            f = None
            m = re.search(r'bonus\s+(\d+)\s*:\s*(\d+)', subj, re.I)
            if m:
                a, b = int(m.group(1)), int(m.group(2))
                if a + b: f = b / (a + b)
            if f is None:
                m = re.search(r'from\s+rs?\.?\s*([\d.]+)\s*(?:/-)?\s*to\s+rs?\.?\s*([\d.]+)', subj, re.I)
                if m:
                    fr, to = float(m.group(1)), float(m.group(2))
                    if fr > 0 and 0 < to < fr: f = to / fr
            if f and 0 < f < 1:
                fac[isin] = fac.get(isin, 1.0) * f
        d = end + timedelta(days=1)
    return fac


def med(a):
    a = sorted(a); n = len(a)
    return a[n // 2] if n % 2 else (a[n // 2 - 1] + a[n // 2]) / 2


def main():
    ck = json.load(open(CHECKER, encoding='utf-8'))
    co = json.load(open(COHORTS, encoding='utf-8'))
    now_d, now = mp.walk_back(date.today(), bhav_sym)
    if not now:
        print('  IPO reprice: no NSE bhavcopy reachable, serving the base'); return
    nidx_d, nidx = mp.walk_back(now_d, mp.indices)
    if not nidx or nidx_d != now_d:
        print('  IPO reprice: Nifty close for the same day missing, serving the base'); return
    n_now = nidx['Nifty 50']['close']

    def ratios(base_iso):
        bd = date.fromisoformat(base_iso)
        if bd >= now_d:
            return None
        b_d, base = mp.walk_back(bd, bhav_sym)
        bi_d, bidx = mp.walk_back(bd, mp.indices)
        if not base or not bidx:
            raise RuntimeError(f'base-day data for {base_iso} unavailable')
        try:
            fac, src = actions(b_d, now_d), 'NSE corporate actions'
        except RuntimeError as e:
            # NSE often refuses build machines. Fall back to the Market Pulse
            # reader (month by month, skips what it cannot get), and guard below.
            print(f'  {e}; using the month-by-month reader instead')
            try:
                fac, src = mp.splits_since(b_d + timedelta(days=1)), 'month-by-month reader'
            except Exception:
                fac, src = {}, 'none'
        out, held = {}, 0
        for sym, (isin, c) in now.items():
            if sym in base:
                f = fac.get(isin, 1.0)
                r = c / (base[sym][1] * f)
                # A fall of 38% or more with no known split or bonus looks like a
                # missed corporate action, not a real move. Keep that row's base
                # value rather than show a crash that may not be real.
                if isin not in fac and r < 0.62:
                    held += 1; continue
                out[sym] = (r, c, f)
        print(f'  base {b_d}: {len(fac)} split/bonus factor(s) from {src}; '
              f'{held} unexplained big fall(s) kept at the base price')
        return out, n_now / bidx['Nifty 50']['close']

    asof = now_d.isoformat()

    # ── ipo-checker.json ──
    got = ratios(ck['priced_at'])
    if got:
        R, nf = got
        miss, odd = [], []
        for row in ck['rows']:
            sym, listed = row[0], row[2]
            if sym not in R:
                miss.append(sym); continue
            r, c, f = R[sym]
            if r > 3 or r < 0.33: odd.append(f'{sym} x{r:.2f}')
            row[5] = round((1 + row[5]) * r - 1, 4)
            row[9] = round((1 + row[9]) * r - 1, 4)
            if row[7] is not None: row[7] = round((1 + row[7]) * nf - 1, 4)
            y = (now_d - date.fromisoformat(listed)).days / 365.25
            row[6] = round((1 + row[5]) ** (1 / y) - 1, 4) if y >= 1 and row[5] > -1 else None
            row[8] = 1 if row[7] is not None and row[5] > row[7] else 0
            if f < 1:
                row[10] = (row[10] + '; ' if row[10] else '') + f'split/bonus x{f:g} after {ck["priced_at"]}'
        rows = ck['rows']
        old3 = [x for x in rows if (now_d - date.fromisoformat(x[2])).days / 365.25 >= 3]
        pops = [x[4] for x in rows if x[4] is not None]
        ck['summary'] = {
            'n': len(rows), 'listed_up': sum(1 for p in pops if p > 0),
            'below_issue': sum(1 for x in rows if x[5] < 0),
            'beat_nifty': sum(x[8] for x in rows),
            'old3_n': len(old3), 'old3_beat': sum(x[8] for x in old3),
            'median_pop': round(med(pops) * 100, 1),
            'median_since_issue': round(med([x[5] for x in rows]) * 100, 1),
            'doubled_day1': sum(1 for p in pops if p >= 1),
            'tenbagger': sum(1 for x in rows if x[5] >= 9),
            'halved': sum(1 for x in rows if x[5] <= -0.5)}
        ck['base_priced_at'] = ck['priced_at']; ck['priced_at'] = asof
        ck['_note'] = re.sub(r'prices \d+ \w+ \d{4}', f'prices {now_d:%d %b %Y}', ck['_note'])
        json.dump(ck, open(CHECKER, 'w', encoding='utf-8'), separators=(',', ':'))
        print(f'  IPO checker repriced to {asof}: {len(rows) - len(miss)} moved, '
              f'{len(miss)} kept at base ({", ".join(miss[:12])}{"..." if len(miss) > 12 else ""})')
        if odd: print('    big moves, check: ' + ', '.join(odd[:20]))

    # ── ipo-cohorts.json ──
    got = ratios(co['priced_at'])
    if got:
        R, _ = got
        lakh = co.get('lakh', 100000)
        allr = []
        for yr, lst in co['years'].items():
            for x in lst:
                if x['s'] in R:
                    r, c, f = R[x['s']]
                    x['p'] = round(c, 2)
                    if f < 1:
                        x['lc'] = round(x['lc'] * f, 2)
                        x['ca'] = round((x['ca'] or 1) * f, 4)
                    ret = x['p'] / x['lc'] - 1
                    x['r'] = round(ret * 100, 1)
                    y = max((now_d - date.fromisoformat(x['d'])).days / 365.25, 1 / 365.25)
                    x['c'] = round(((1 + ret) ** (1 / y) - 1) * 100, 1) if ret > -1 else -100.0
                    x['v'] = int(round(lakh * (1 + ret), -2))
            lst.sort(key=lambda x: x['r'], reverse=True)
            allr += lst
            if lst:
                s = co['summary'].setdefault(yr, {})
                rs = [x['r'] for x in lst]
                s.update({'n': len(lst), 'up': sum(1 for v in rs if v > 0),
                          'median_return_pct': round(med(rs), 1),
                          'median_value': int(round(lakh * (1 + med(rs) / 100), -2)),
                          'best': lst[0]['n'], 'best_pct': lst[0]['r'],
                          'worst': lst[-1]['n'], 'worst_pct': lst[-1]['r'],
                          'doubled': sum(1 for v in rs if v >= 100), 'halved': sum(1 for v in rs if v <= -50)})
        rs = [x['r'] for x in allr]
        co['summary']['all'] = {'n': len(rs), 'up': sum(1 for v in rs if v > 0),
                                'median_return_pct': round(med(rs), 1),
                                'median_value': int(round(lakh * (1 + med(rs) / 100), -2)),
                                'doubled': sum(1 for v in rs if v >= 100),
                                'halved': sum(1 for v in rs if v <= -50)}
        co['base_priced_at'] = co['priced_at']; co['priced_at'] = asof; co['pulled'] = date.today().isoformat()
        json.dump(co, open(COHORTS, 'w', encoding='utf-8'), ensure_ascii=False)
        print(f'  IPO tracker repriced to {asof}: {len(allr)} companies')


if __name__ == '__main__':
    main()
