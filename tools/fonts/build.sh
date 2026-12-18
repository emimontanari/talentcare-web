#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
: "${INTER_DIR:?Indicá la ruta absoluta de la carpeta de fuentes Inter}"
RENDER_DIR=$(mktemp -d)
export RENDER_DIR
trap 'rm -rf -- "$RENDER_DIR"' EXIT
python3 tools/fonts/medium.py
subset=(--unicodes="U+0000-00FF,U+0100-017F,U+2000-206F,U+20AC,U+2122" --flavor=woff --layout-features='*')
for weight in 400Regular 700Bold; do
  pyftsubset "$INTER_DIR/Inter_$weight.ttf" "${subset[@]}" --output-file="public/media/inter-$weight.woff"
done
pyftsubset "$RENDER_DIR/medium.ttf" "${subset[@]}" --no-hinting --output-file=public/media/medium.woff
cp "$INTER_DIR/OFL.txt" public/media/inter-license.txt
