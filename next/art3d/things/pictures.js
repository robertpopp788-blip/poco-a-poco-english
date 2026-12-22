/* In the page: window.picture(name, size) draws one model of the libraries by itself on nothing, as a webp. See pictures.mjs. */
import { Box3, DirectionalLight, Group, HemisphereLight, MeshStandardMaterial, OrthographicCamera, SRGBColorSpace, Scene, Vector3, WebGLRenderer } from "three";
import { model } from "../../src/world/engine/load.js";
import { make, CAST } from "../../src/world/actors/model.js";
import "../../../world/catalog.js";
import { FIELD, plotAt } from "../../src/world/places/plan.js";
const r = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.outputColorSpace = SRGBColorSpace; r.shadowMap.enabled = true;
const nodes = new Map(); for (const f of ["things", "room", "crops", "home-4"]) for (const o of (await model(`models/${f}.glb`)).children) nodes.set(o.name, o);
const paint = (o, stay) => { const c = o.clone(true); c.traverse((m) => { if (!m.isMesh) return; const k = m.material.name || ""; m.castShadow = m.receiveShadow = true; m.material = new MeshStandardMaterial({ vertexColors: !!m.geometry.attributes.color, color: m.material.color, roughness: /gloss/.test(k) ? 0.35 : 0.85, side: m.material.side, ...(/glow/.test(k) ? { emissive: "#ffcf7a", emissiveIntensity: 0.6 } : {}) }); }); if (!stay) c.position.set(0, 0, 0); return c; };
/* A field: its raft, the landmark and one of each plant in the front row, ripe. */
function field(key) {
  const g = new Group(), f = FIELD[key], add = (n, x = 0, y = 0, z = 0, s = 1) => { const src = nodes.get(n); if (!src) return; const o = paint(src); o.position.set(x, y, z); o.scale.setScalar(s); g.add(o); };
  const crops = window.CROPS_OF[key], plots = Array.from({ length: f.max }, (_, n) => plotAt(key, n, [0, 0]));
  const raft = [...nodes.keys()].find((n) => /^raft/.test(n)); add(raft); g.children[0]?.rotation.set(0, 0, 0); add("farm_" + key, 0, 0.05); add("mark_" + key, 0, 0.05);
  plots.forEach(([x, z], n) => { if (f.bed) add(f.bed === "log" ? "crop_log" : "crop_soil", x, 0.02, z, f.cols === 4 ? 0.92 : f.max === 6 ? 1.15 : 1); if (n < f.cols) add(`crop_${crops[n % crops.length]}_ready`, x, f.up ?? 0.1, z, f.size || 1); });
  return g;
}
const items = (id) => window.ISLAND_CATALOG.items.find((x) => x.id === id);
/* A companion on its own feet, something to wear by itself. */
async function animal(id) { const m = await make(id, { items }); for (let i = 0; i < 20; i++) m.update(1 / 30, { speed: 0, run: 0, turn: 0, talking: false, reduce: true }); m.object.updateMatrixWorld(true); return m.object; }
async function worn(id) { const it = items(id), base = id.split("_")[0]; const root = await model(`models/actors/wear_${base}.glb`).catch(() => null); if (!root) return null; const g = paint(root); if (/_/.test(id) && it.color) g.traverse((m) => { if (m.isMesh) m.material.color.set(it.color); }); return g; }
/* The island after it grew, without rafts and boardwalks. */
async function land(n) { const g = new Group(); for (const o of (await model(`models/home-${n}.glb`)).children) if (!/^(raft|spot|lamp|shot|col|find|ground_dock_|bld_tavern|bld_bunk|far)/.test(o.name)) { const c = o.clone(true); g.add(paint(c, true)); } return g; }
window.special = async (id) => { const g = CAST[id] ? await animal(id) : /^land\d/.test(id) ? await land(+id[4]) : items(id)?.slot ? await worn(id) : null; if (g) extra.set(id, g); return !!g; };
const extra = new Map();
window.names = () => [...nodes.keys()];
window.picture = (name, size = 256, turn = -28, pitch = 27) => {
  const key = /^farm_(?!sprinkler)(.+)/.exec(name)?.[1]; if (!key && !nodes.has(name) && !extra.has(name)) return null;
  const o = key ? field(key) : new Group(); if (extra.has(name)) o.add(extra.get(name)); else if (!key) { o.add(paint(nodes.get(name))); if (/^crop_(seed|sprout|wilted)$/.test(name)) { o.children[0].position.y = 0.1; o.add(paint(nodes.get("crop_soil"))); } }
  const scene = new Scene(), g = new Group(); g.add(o); g.rotation.y = turn * Math.PI / 180; scene.add(g, new HemisphereLight("#fff8ee", "#c7b4d8", 2.3));
  const sun = new DirectionalLight("#fff0d2", 2.6); sun.position.set(-3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.03; if (/^land/.test(name)) sun.castShadow = false; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 20 }); scene.add(sun);
  g.updateMatrixWorld(true); const cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200), a = pitch * Math.PI / 180; cam.position.set(0, Math.sin(a) * 80, Math.cos(a) * 80); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const box = new Box3(), v = new Vector3(); g.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) box.expandByPoint((m.isSkinnedMesh ? m.getVertexPosition(i, v) : v.fromBufferAttribute(p, i)).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse)); });
  const s = Math.max(box.max.x - box.min.x, box.max.y - box.min.y) / 2 * 1.04, cx = (box.max.x + box.min.x) / 2, cy = (box.max.y + box.min.y) / 2; Object.assign(cam, { left: cx - s, right: cx + s, bottom: cy - s, top: cy + s }); cam.updateProjectionMatrix();
  r.setSize(size * 3, size * 3); r.setClearColor(0, 0); r.render(scene, cam);
  const c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; const h = document.createElement("canvas"); h.width = h.height = size * 1.5; const y = h.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(r.domElement, 0, 0, size * 1.5, size * 1.5); x.drawImage(h, 0, 0, size, size);
  return c.toDataURL("image/webp", 0.86);
};
window.ready = true;
