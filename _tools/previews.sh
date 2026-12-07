#!/usr/bin/env bash
# Régénère preview.png (vignette du catalogue, 1280x720) de chaque package à partir de ses valeurs de démonstration.
# Usage : _tools/previews.sh [chemin/du/package ...]   (Chrome ou Chromium requis, CHROME pour le chemin du binaire)
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="${CHROME:-$(command -v google-chrome || command -v chromium || command -v chromium-browser)}"
pkgs=("$@")
if [ ${#pkgs[@]} -eq 0 ]; then
  mapfile -t pkgs < <(find . -name manifest.json -not -path './.*' -not -path './_*' -printf '%h\n' | sort)
fi
for p in "${pkgs[@]}"; do
  "$CHROME" --headless=new --disable-gpu --no-sandbox --hide-scrollbars --allow-file-access-from-files \
    --force-device-scale-factor=1 --window-size=1280,720 --virtual-time-budget=3000 \
    --screenshot="$PWD/$p/preview.png" "file://$PWD/$p/index.html?orientation=landscape" >/dev/null 2>&1
  echo "$p/preview.png"
done
