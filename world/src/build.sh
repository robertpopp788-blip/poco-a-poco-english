#!/bin/bash
# Rebuilds the four islands, players, shop models and icons, then the three.js bundle. Run from the repo root.
set -eo pipefail
if [ ! -d world/src/node_modules/three ] || [ ! -d world/src/node_modules/esbuild ] ||
   [[ "$1" != "js" && ! -d world/src/node_modules/sharp ]]; then
  npm install --prefix world/src --no-save --silent
fi
BL="${BLENDER:-$LOCALAPPDATA/Programs/Blender/blender-5.3.1-windows-x64/blender.exe}"
if [ "$1" != "js" ]; then
  build_model() {
    "$BL" --background --factory-startup --python-exit-code 1 --python "$1" 2>&1 | grep -E "BUILT|Error|Traceback|line [0-9]"
  }
  ISLAND=en build_model world/src/build_island.py
  ISLAND=geo build_model world/src/build_island.py
  ISLAND=es build_model world/src/build_island.py
  ISLAND=home build_model world/src/build_island.py
  build_model world/src/build_house.py
  build_model world/src/build_items.py
  build_model world/src/build_farms.py
  build_model world/src/build_kitchen.py
  build_model world/src/build_companions.py
  node world/src/pack-icons.mjs
fi
cd world/src
npx esbuild world.js --bundle --format=esm --minify --target=es2020 --outfile=../world3d.js --legal-comments=none
mkdir -p ../draco && cp node_modules/three/examples/jsm/libs/draco/gltf/draco_decoder.wasm node_modules/three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js ../draco/
ls -la ../world3d.js ../island.glb ../geo.glb ../es.glb ../home.glb ../house.glb ../characters.glb ../items.glb ../farms.glb ../kitchen.glb ../draco
