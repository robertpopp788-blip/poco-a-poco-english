#!/bin/bash
# bash next/art3d/actors/build.sh [names...]   (no names = everybody)
BL="${BLENDER:-$LOCALAPPDATA/Programs/Blender/blender-5.3.1-windows-x64/blender.exe}"
"$BL" --background --factory-startup --python-exit-code 1 --python "$(dirname "$0")/build.py" -- "$@" 2>&1 | grep -E "BUILT|Error|Traceback|line [0-9]|^  "
