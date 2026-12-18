#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
export MEDIA_DIR="$PWD/public/media" EGL_PLATFORM=surfaceless
RENDER_DIR=$(mktemp -d)
export RENDER_DIR
trap 'rm -rf -- "$RENDER_DIR"' EXIT
mkdir -p "$MEDIA_DIR/spin"
node tools/hero/dump.cjs
g++ -O3 -std=c++17 tools/hero/render.cpp -o "$RENDER_DIR/egl" -l:libEGL.so.1 -l:libGLESv2.so.2
generator="$PWD/tools/hero/makeframes.py"
cd "$RENDER_DIR"
for n in 0 1 2; do
  ./egl 2176 .66 .41 0 "$n" | convert -size 2176x2176 -depth 8 rgba:- -resize 1200x1200 -quality 93 "$MEDIA_DIR/layer-$n.webp"
done
python3 "$generator"
