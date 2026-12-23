/* Everybody in the game, alive: tap one (or none = all), then a move, a thing to wear, or a speed.
   ?ids=girl,boy  ?pose=walk|run|talk|wave...  ?hold=sit  ?wear=sunhat,glasses  ?at=0.4 (freeze at that second)  ?turn=20  ?bar=0  ?cell=200 */
import { grief } from "../../src/life/land/grief.js";
import { HemisphereLight, DirectionalLight, PerspectiveCamera, Scene, WebGLRenderer, Mesh, CircleGeometry, MeshBasicMaterial, Group } from "three";
import { make, CAST } from "../../src/world/actors/model.js";
import { MOVES, HOLDS } from "../../src/world/actors/anim.js";
import "../../../world/catalog.js";
const q = new URLSearchParams(location.search), items = (id) => window.ISLAND_CATALOG.items.find((x) => x.id === id);
const GROUPS = [["Players", ["girl", "boy"]], ["Guides", Object.keys(CAST).filter((x) => x.startsWith("guide"))], ["Companions", "bunny parrot ajo kitten puppy fox panda penguin hamster frog duckling redpanda koala dragon unicorn cloudsheep starjelly mushroom".split(" ")],
  ["Neighbours", Object.keys(CAST).filter((x) => !CAST[x].wear && !CAST[x].pet && !x.startsWith("guide") && x !== "girl" && x !== "boy").concat("chispa", "manchas", "canela")]];
const want = q.get("ids")?.split(","), groups = want ? [["", want]] : GROUPS;
const wearOf = (id, list) => { const w = {}; for (const x of list) { const it = items(x); if (it && (it.who === "pet") === !!CAST[id].pet) w[it.slot] = x; } return w; };
const worn = new Set((q.get("wear") || "").split(",").filter(Boolean)); let sel = null, speed = { walk: 3.9, run: 7.2 }[q.get("pose")] || 0, talk = q.get("pose") === "talk", reduce = q.has("calm");
if (q.has("cell")) { document.body.style.setProperty("--c", q.get("cell") + "px"); document.body.style.setProperty("--h", q.get("cell") * 1.25 + "px"); }
const r = new WebGLRenderer({ canvas: document.getElementById("cv"), antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(Math.min(2, devicePixelRatio));
const grid = document.getElementById("grid"), cells = [], disc = new CircleGeometry(0.42, 32).rotateX(-Math.PI / 2), shade = new MeshBasicMaterial({ color: "#6f9f78", transparent: true, opacity: 0.35 });
for (const [name, ids] of groups) {
  if (name) grid.append(Object.assign(document.createElement("h2"), { textContent: name }));
  for (const id of ids) {
    const b = Object.assign(document.createElement("button"), { className: "cell", textContent: q.get("bar") === "0" ? "" : id }); grid.append(b);
    const scene = new Scene(), g = new Group(), c = { id, b, scene, g }; scene.add(new HemisphereLight("#fff6ea", "#c9b7d9", 2.1), g, new Mesh(disc, shade)); const sun = new DirectionalLight("#fff1d6", 2.1); sun.position.set(-2, 4, 3.4); scene.add(sun);
    cells.push(c); b.onclick = () => { sel = sel === c ? null : c; cells.forEach((x) => x.b.classList.toggle("on", x === sel)); };
  }
}
await Promise.all(cells.map(async (c, i) => { c.m = await make(c.id, { wear: wearOf(c.id, worn), items, seed: i * 0.37 }); c.g.add(c.m.object); c.g.rotation.y = +(q.get("turn") || 18) * Math.PI / 180; if (q.get("hold")) c.m.hold(q.get("hold")); }));
const who = () => (sel ? [sel] : cells), bar = document.getElementById("bar");
const btn = (text, f, on) => { const b = Object.assign(document.createElement("button"), { textContent: text, onclick: () => { f(b); } }); if (on) b.classList.add("on"); bar.append(b); return b; };
if (q.get("bar") === "0") bar.remove(); else {
  for (const [n, v] of [["stand", 0], ["walk", 3.9], ["run", 7.2]]) btn(n, () => { speed = v; });
  btn("talk", (b) => { talk = !talk; b.classList.toggle("on", talk); }); btn("calm", (b) => { reduce = !reduce; b.classList.toggle("on", reduce); });
  for (const h of [...HOLDS, null]) btn(h || "let go", () => who().forEach((c) => c.m.hold(h)));
  for (const m of [...MOVES, "bow"]) btn(m, () => who().forEach((c) => c.m.play(m)));
  for (const it of window.ISLAND_CATALOG.items.filter((x) => x.slot && x.who)) btn(it.en, (b) => { worn.has(it.id) ? worn.delete(it.id) : worn.add(it.id); b.classList.toggle("on", worn.has(it.id)); cells.forEach((c) => c.m.wear(wearOf(c.id, worn))); }, worn.has(it.id));
}
const cam = new PerspectiveCamera(20, 1, 0.1, 30), wrap = document.getElementById("wrap");
function draw() {
  const W = innerWidth, H = innerHeight; if (r.domElement.width !== W * r.getPixelRatio() || r.domElement.height !== H * r.getPixelRatio()) r.setSize(W, H, false);
  r.setScissorTest(false); r.clear(); r.setScissorTest(true);
  for (const c of cells) {
    const b = c.b.getBoundingClientRect(); if (b.bottom < 0 || b.top > H) continue;
    r.setViewport(b.left, H - b.bottom, b.width, b.height); r.setScissor(b.left, H - b.bottom, b.width, b.height); cam.aspect = b.width / b.height;
    const h = Math.max(0.95, c.m.info.h), mid = h * 0.5, d = (h * 0.62 + 0.12) / Math.tan(Math.PI / 18); cam.position.set(0, mid + d * 0.26, d); cam.lookAt(0, mid - 0.02, 0); cam.updateProjectionMatrix(); r.render(c.scene, cam);
  }
}
const step = (dt) => cells.forEach((c) => c.m.update(dt, { speed, run: speed > 5 ? 1 : 0, turn: 0, talking: talk, reduce }));
if (q.get("pose") && !speed && !talk) cells.forEach((c) => c.m.play(q.get("pose")));
if (q.has("at")) { for (let i = 0; i < +q.get("at") * 60; i++) step(1 / 60); draw(); addEventListener("resize", draw); }
else { let last = performance.now(); r.setAnimationLoop((t) => { step(Math.min(0.05, (t - last) / 1000)); last = t; draw(); }); }
window.cells = cells; window.ready = true;
/* A small portrait (webp data URL) for the talk bar and the lists. A companion is in it whole, ears and all, standing on the bottom edge. */
window.portrait = async (id, { mood = "", grief: sad = false, size = CAST[id].pet ? 256 : 176 } = {}) => {
  const m = await make(id, { items }), s = new Scene(), sun = new DirectionalLight("#fff1d6", 2.1); sun.position.set(-2, 4, 3.4); s.add(new HemisphereLight("#fff6ea", "#c9b7d9", 2.1), sun, m.object);
  m.object.rotation.y = 0.3; m.mood(mood); for (let i = 0; i < 20; i++) m.update(1 / 30, { speed: 0, run: 0, turn: 0, talking: false, reduce: true }); if (sad) grief(m.anim);
  const y = (m.info.sock?.face?.[1] ?? m.info.h * 0.72) + 0.02, c = new PerspectiveCamera(18, 1, 0.1, 20), half = m.info.pet ? Math.max(0.35, (m.info.h + 0.02) / 2) : 0.52, mid = m.info.pet ? half + 0.03 : y, d = half / Math.tan(Math.PI / 20); c.position.set(0, mid + 0.18, d); c.lookAt(0, mid, 0);
  const p = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); p.setPixelRatio(1); p.setSize(size * 2, size * 2, false); p.render(s, c);
  const k = Object.assign(document.createElement("canvas"), { width: size, height: size }), x = k.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(p.domElement, 0, 0, size, size); p.dispose(); p.forceContextLoss();
  return k.toDataURL("image/webp", 0.86);
};
