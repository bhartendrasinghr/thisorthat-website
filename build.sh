#!/bin/sh
# What Vercel runs. This exists rather than living in vercel.json because
# buildCommand there is capped at 256 characters, and the install needs more
# than that to be done safely and to report itself.
#
# Two refresh steps in build.py need libraries that are not in the standard
# library: xlrd and openpyxl read AMFI's monthly report, which is named .xls
# throughout but is really xlsx for every month up to mid 2025, and pypdf
# reads the SIP table out of the monthly note. All three are pure Python.
#
# The install has to go into the SAME interpreter that runs build.py below.
# An earlier version used whichever pip or uv happened to be on PATH; it
# reported success and build.py still could not import xlrd, because uv's
# --system target is not this python3. Hence python3 -m pip.
#
# Vercel's Python is uv-managed and refuses a plain install with
# "externally-managed-environment", so --break-system-packages is the
# supported way in; the second line is the fallback for an image without
# that restriction.

python3 -m pip install --quiet --break-system-packages xlrd openpyxl pypdf 2>/dev/null \
  || python3 -m pip install --quiet xlrd openpyxl pypdf 2>/dev/null \
  || true

# Say which it was, every build. A silent install that quietly did nothing is
# how this site served a three-week-stale page behind a green deploy once.
if python3 -c "import xlrd, openpyxl, pypdf" 2>/dev/null; then
  echo "AMFI parsers ready: the MF Pulse figures will refresh from source"
else
  echo "AMFI PARSERS MISSING: the MF Pulse step will skip and the committed"
  echo "mf-pulse-data.json will be served, carrying its own as-of date."
fi

# Tailwind, built once here instead of in every reader's browser. tw.css is
# also committed, so a failure here serves the last good stylesheet rather
# than an unstyled site: that is the one failure mode worth being paranoid
# about, since no CSS means every page is a wall of unstyled text.
if [ -f tailwind.config.js ]; then
  if npx --no-install tailwindcss -i src/tailwind.css -o tw.css --minify 2>/dev/null \
     || npx tailwindcss -i src/tailwind.css -o tw.css --minify; then
    echo "Tailwind built: $(wc -c < tw.css) bytes"
  else
    echo "TAILWIND BUILD FAILED: serving the committed tw.css"
  fi
fi

# Never fail the deploy over a data refresh. A page that is a day stale and
# says so beats a site that will not build.
python3 build.py || true

# The React pages (react/). They are built after build.py because they lift the
# finished header, footer and schema from the matching plain-HTML page, then
# replace that page. The build happens in a temporary folder so its 600 MB of
# packages never sit in the folder Vercel serves. If anything fails, the
# plain-HTML pages stay. To add a page, add its name here.
PAGES="index 404 news ask money-dates family-money-list why-i-bought-it one-money-job-a-month check-before-you-send-money find-forgotten-money do-you-both-know money-person quiet-army about be-a-guest terms privacy funds calc-sip calc-retirement calc-goal calc-crorepati calc-lifestyle calc-swp calc-dreamhome calc-rentbuy calc-prepay calc-buckets calc-house-income hi-mutual-funds hi-family-money-list hi-house-income calc-rule72 calc-sip-reality calc-crore-ladder asset-allocator calc-mf-portfolio calc-plan calculators category-compass ipo-checker ipo-tracker market-pulse mf-pulse understanding-mutual-funds asset-classes ways-to-invest-in-equity wealth-levers multicap-vs-flexicap episodes guests guest-detail articles article-detail"
if [ -d react ]; then
  ROOT_DIR=$(pwd)
  REACT_TMP=$(mktemp -d)
  cp -R react/. "$REACT_TMP"
  if (cd "$REACT_TMP" && npm ci --no-audit --no-fund --loglevel=error \
      && TOT_ROOT="$ROOT_DIR" npx --no-install next build \
      && for p in $PAGES; do [ -s "out/$p.html" ] || exit 1; done \
      && ls out/ep-*.html >/dev/null); then
    rm -rf _next
    cp -R "$REACT_TMP/out/_next" _next
    for p in $PAGES; do cp "$REACT_TMP/out/$p.html" .; done
    # One page per episode. The list comes from episodes.js, so a new one needs no change here.
    cp "$REACT_TMP"/out/ep-*.html .
    # And one per article, from content/articles. They exist only now, so the sitemap is written again.
    cp "$REACT_TMP"/out/article-*.html .
    # One per news story, from content/news.
    cp "$REACT_TMP"/out/news-*.html . 2>/dev/null || true
    python3 -c "import build; build.build_sitemap()" || true
    echo "React pages built: $PAGES and $(ls "$REACT_TMP"/out/ep-*.html | wc -l) episodes"
  else
    echo "REACT BUILD FAILED: serving the plain-HTML versions of $PAGES"
  fi
fi
