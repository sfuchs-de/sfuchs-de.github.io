#!/usr/bin/env bash
# Export any bq-atlas-slides deck to a static 16:9 conference handout PDF via headless Chrome.
#
# Usage:
#   bash scripts/export_pdf.sh                                            # default root deck -> dist/handout.pdf
#   bash scripts/export_pdf.sh starter dist/starter-handout.pdf           # light handout for decks/starter
#   bash scripts/export_pdf.sh starter dist/starter-dark.pdf --theme dark # dark handout
#   bash scripts/export_pdf.sh decks/my-talk/index.html out.pdf --appendix
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="index.html"
OUT=""
THEME=""
APPENDIX=""

POSITIONAL=()
while [ $# -gt 0 ]; do
  case "$1" in
    --theme)
      THEME="${2:-}"
      shift 2
      ;;
    --appendix)
      APPENDIX="1"
      shift
      ;;
    -h|--help)
      sed -n '2,9p' "$0"
      exit 0
      ;;
    *)
      POSITIONAL+=("$1")
      shift
      ;;
  esac
done

if [ "${#POSITIONAL[@]}" -ge 1 ]; then
  ARG0="${POSITIONAL[0]}"
  if [ -f "$ARG0" ]; then
    TARGET="$ARG0"
  elif [ -f "$ROOT/$ARG0" ]; then
    TARGET="$ROOT/$ARG0"
  elif [ -f "$ROOT/decks/$ARG0/index.html" ]; then
    TARGET="$ROOT/decks/$ARG0/index.html"
  else
    echo "Error: deck '$ARG0' not found (checked file path and decks/$ARG0/index.html)." >&2
    exit 1
  fi
else
  TARGET="$ROOT/index.html"
fi

TARGET="$(cd "$(dirname "$TARGET")" && pwd)/$(basename "$TARGET")"

if [ "${#POSITIONAL[@]}" -ge 2 ]; then
  OUT="${POSITIONAL[1]}"
  case "$OUT" in
    /*) ;;
    *) OUT="$ROOT/$OUT" ;;
  esac
else
  SUFFIX=""
  [ -n "$THEME" ] && SUFFIX="-${THEME}"
  SLUG="$(basename "$(dirname "$TARGET")")"
  [ "$TARGET" = "$ROOT/index.html" ] && SLUG="maritime-demo"
  OUT="$ROOT/dist/${SLUG}-handout${SUFFIX}.pdf"
fi

mkdir -p "$(dirname "$OUT")"

CHROME=""
for cand in \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "$(command -v google-chrome 2>/dev/null || true)" \
  "$(command -v chromium 2>/dev/null || true)" \
  "$(command -v chromium-browser 2>/dev/null || true)"; do
  if [ -n "$cand" ] && [ -x "$cand" ]; then
    CHROME="$cand"
    break
  fi
done

if [ -z "$CHROME" ]; then
  echo "Error: Google Chrome or Chromium is required for PDF export." >&2
  exit 1
fi

QUERY="print=1"
[ -n "$THEME" ] && QUERY="${QUERY}&theme=${THEME}"
[ -n "$APPENDIX" ] && QUERY="${QUERY}&appendix=1"

URL="file://${TARGET}?${QUERY}"
echo "Rendering static 16:9 PDF from $URL ..."
"$CHROME" \
  --headless=new \
  --disable-gpu \
  --no-sandbox \
  --allow-file-access-from-files \
  --virtual-time-budget=5000 \
  --no-pdf-header-footer \
  --print-to-pdf="$OUT" \
  "$URL" >/dev/null 2>&1

SIZE="$(du -h "$OUT" | awk '{print $1}')"
echo "Wrote $OUT ($SIZE)"
