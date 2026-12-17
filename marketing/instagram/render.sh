#!/bin/zsh
# Gera os PNGs dos posts (1080×1350) e das fotos de perfil (perfil-*, 1080×1080) com o Chromium headless que o Playwright instala.
# Uso: ./render.sh            (todos os .html desta pasta)
#      ./render.sh 02-*.html  (só os indicados)
set -e
cd "${0:A:h}"
CHROME=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell 2>/dev/null | tail -1)
[[ -x "$CHROME" ]] || { echo "chrome-headless-shell não encontrado (rode: npx playwright install chromium-headless-shell)"; exit 1; }
mkdir -p out
files=("$@"); (( ${#files} )) || files=(*.html)
for f in $files; do
  size=1080,1350; [[ $f == perfil-* ]] && size=1080,1080
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=$size --virtual-time-budget=4000 \
    --screenshot="$PWD/out/${f:r}.png" "file://$PWD/$f" >/dev/null 2>&1
  echo "out/${f:r}.png"
done
