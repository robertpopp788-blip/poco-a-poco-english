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
npx esbuild world3d=world.js --bundle --format=esm --splitting --minify --charset=utf8 --target=es2020 \
  --outdir=.. --chunk-names='chunks/[name]-[hash]' --legal-comments=none --metafile=node_modules/world-meta.json
# Count all synchronous imports. Prune only obsolete hashed output after a successful build.
node <<'NODE'
const fs = require("node:fs"), {gzipSync} = require("node:zlib");
const {outputs} = require("./node_modules/world-meta.json");
for (const file of fs.readdirSync("../chunks")) {
  const path = "../chunks/" + file;
  if (/^[\w-]+-[A-Z0-9]{8}\.js$/.test(file) && !outputs[path]) fs.unlinkSync(path);
}
const first = new Set();
function include(path) {
  if (first.has(path)) return;
  first.add(path);
  for (const dep of outputs[path].imports) if (dep.kind === "import-statement") include(dep.path);
}
include("../world3d.js");
let size = 0;
for (const path of first) size += gzipSync(fs.readFileSync(path)).length;
console.log("First island JS (entry + static chunks):", size, "bytes gzip");
NODE
mkdir -p ../draco && cp node_modules/three/examples/jsm/libs/draco/gltf/draco_decoder.wasm node_modules/three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js ../draco/
ls -la ../world3d.js ../island.glb ../geo.glb ../es.glb ../home.glb ../house.glb ../characters.glb ../items.glb ../farms.glb ../kitchen.glb ../draco
