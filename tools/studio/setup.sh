#!/usr/bin/env bash
# one-time per run: installs the renderer (about 1 min) and finds a Chromium
cd "$(dirname "$0")" && npm install --no-audit --no-fund --loglevel=error || exit 1
python3 -c 'import numpy' 2>/dev/null || pip install -q numpy || exit 1
command -v ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg) || exit 1
if ! npx remotion browser ensure; then B=$(find "${PLAYWRIGHT_BROWSERS_PATH:-/opt/pw-browsers}" ~/.cache/ms-playwright -type f \( -name chrome-headless-shell -o -name headless_shell -o -name chrome \) 2>/dev/null | head -1); [ -n "$B" ] && echo "export REMOTION_BROWSER=$B   # run this line before build.py" || { echo "no browser found"; exit 1; }; fi
