#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
root="$PWD"
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
cd "$temp"
icons=(globe panel chain code lamp box calendar folder bell)
blender -b --factory-startup --python-exit-code 1 -P "$root/tools/icons/objects.py" -- 640 112 "${icons[@]}"
for name in "${icons[@]}"; do
  convert "$name.png" -resize 440x440 -quality 92 "$root/public/media/$name.webp"
done
