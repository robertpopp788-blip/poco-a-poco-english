#!/bin/bash
# Build models with headless Blender:  bash next/art3d/build.sh kit | en | home | house | things | geo | es | sea ...
# ONLY="3 4" bash next/art3d/build.sh home      passes words to the script (some take what to build)
set -o pipefail
cd "$(dirname "$0")"
BL="${BLENDER:-$LOCALAPPDATA/Programs/Blender/blender-5.3.1-windows-x64/blender.exe}"
for a in "$@"; do
  f=$a/build.py; [ "$a" = kit ] && f=kit/sheet.py
  "$BL" --background --factory-startup --python-exit-code 1 --python "$f" -- $ONLY 2>&1 | grep -E "^(BUILT|SHADE|NOTE|Traceback|  File|\w*Error|    \S)" || true
  [ "${PIPESTATUS[0]}" = 0 ] || { echo "FAILED $a"; exit 1; }
done
