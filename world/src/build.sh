#!/bin/bash
# Rebuilds the 3D island. 1) the model in Blender, 2) the three.js bundle. Run from the repo root.
set -e
BL="${BLENDER:-$LOCALAPPDATA/Programs/Blender/blender-5.3.1-windows-x64/blender.exe}"
if [ "$1" != "js" ]; then
  "$BL" --background --factory-startup --python world/src/build_island.py 2>&1 | grep -E "BUILT|Error|Traceback|line [0-9]"
  ISLAND=geo "$BL" --background --factory-startup --python world/src/build_island.py 2>&1 | grep -E "BUILT|Error|Traceback|line [0-9]"
fi
cd world/src
[ -d node_modules/three ] || npm install --no-save --silent three@0.187.0 esbuild@0.25
npx esbuild world.js --bundle --format=esm --minify --target=es2020 --outfile=../world3d.js --legal-comments=none
mkdir -p ../draco && cp node_modules/three/examples/jsm/libs/draco/gltf/draco_decoder.wasm node_modules/three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js ../draco/
ls -la ../world3d.js ../island.glb ../draco
