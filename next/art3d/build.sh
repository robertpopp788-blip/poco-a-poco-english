#!/bin/bash
# Build models with headless Blender:  bash next/art3d/build.sh kit | en | home | house | geo | es | sea ...
set -eo pipefail
cd "$(dirname "$0")"
BL="${BLENDER:-$LOCALAPPDATA/Programs/Blender/blender-5.3.1-windows-x64/blender.exe}"
for a in "$@"; do
  f=$a/build.py; [ "$a" = kit ] && f=kit/sheet.py
  "$BL" --background --factory-startup --python-exit-code 1 --python "$f" 2>&1 | grep -vE "^(Blender|Read |Info: |$)|glTF|Draco|INFO"
done
