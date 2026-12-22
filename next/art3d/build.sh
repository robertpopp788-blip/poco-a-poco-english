#!/bin/bash
# Build one or more art files: bash next/art3d/build.sh sea/build_boats.py geo/build_geo.py ...
cd "$(dirname "$0")"
BL="${BLENDER:-$LOCALAPPDATA/Programs/Blender/blender-5.3.1-windows-x64/blender.exe}"
for f in "$@"; do "$BL" --background --factory-startup --python-exit-code 1 --python "$f" 2>&1 | grep -E "BUILT|NOTE|Error|Traceback|line [0-9]+"; done
