#!/usr/bin/env bash
# Renders og-template.html into home.png and one PNG per slug (1200×630) with headless Edge.
# Needs network for Google Fonts. Usage: bash design/og/render-og.sh
set -euo pipefail
cd "$(dirname "$0")"
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
TEMPLATE="file:///$(cygpath -m "$PWD")/og-template.html"
for slug in home hh-goa-2026 musify voice-rag financial-agent; do
  "$EDGE" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=1200,630 --virtual-time-budget=8000 \
    --screenshot="$(cygpath -w "$PWD/$slug.png")" "$TEMPLATE#$slug" >/dev/null 2>&1
  echo "wrote $slug.png"
done
