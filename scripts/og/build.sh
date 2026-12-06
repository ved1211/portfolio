#!/bin/sh
# Renders scripts/og/og.html to public/assets/og-image.png (1200 x 630) with headless Chrome.
# Usage: sh scripts/og/build.sh   (set CHROME=/path/to/chrome to use another browser)
set -e
cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=6000 \
  --screenshot="$PWD/public/assets/og-image.png" "file://$PWD/scripts/og/og.html" 2>/dev/null
echo "wrote public/assets/og-image.png"
