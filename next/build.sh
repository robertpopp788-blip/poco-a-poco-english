#!/bin/bash
# Builds the remake into next/dist/.  bash next/build.sh  = everything (models, then code);  bash next/build.sh js  = the code only.
set -eo pipefail
cd "$(dirname "$0")"
[ -d node_modules/esbuild ] && [ -d node_modules/three ] || npm install --silent --no-audit --no-fund
if [ "$1" != "js" ]; then
  # Models: every art3d/<area>/build.sh runs from next/ and writes into next/models/ (areas 7 and 8 add theirs; $BLENDER is ready to use).
  export BLENDER="${BLENDER:-$LOCALAPPDATA/Programs/Blender/blender-5.3.1-windows-x64/blender.exe}"
  for f in art3d/*/build.sh; do [ -f "$f" ] && bash "$f"; done
fi
node build.mjs
