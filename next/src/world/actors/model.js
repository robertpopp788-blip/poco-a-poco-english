/* One person or animal: a small GLB, a skeleton of 18 bones that everybody shares, and what they wear.
     const m = await make("bunny", { wear: { head: "pbow", scarf: "scarf_sky" } })
     m.object   one skinned mesh, feet at y = 0, facing +Z, one draw
     m.update(dt, { speed, run, turn, talking, t, reduce })     m.play("wave")     m.mood("happy" | "sleepy" | "")     m.hold("carry" | "fish" | "sit" | null)
     m.wear({ slot: itemId })                                   m.dispose()
   A character is downloaded and read once; every copy after that shares its geometry (worn things make one of their own). */
import { Bone, BufferAttribute, BufferGeometry, Color, Matrix4, MeshLambertMaterial, Skeleton, SkinnedMesh, Sphere, Vector3 } from "three";
import CAST from "./cast.json";
import { model as readModel } from "../engine/load.js";
import { Animator, BONES } from "./anim.js";

export { CAST };
export const file = (id) => `models/actors/${id}.glb`;
export const has = (id) => id in CAST;

/* ---------- reading ---------- */
const cache = new Map(), KEEP = 28; // the last people met stay in memory
function read(id) {
  let c = cache.get(id);
  if (c) { cache.delete(id); cache.set(id, c); return c; }
  c = readModel(file(id)).then((scene) => {
    let mesh; scene.updateMatrixWorld(true); scene.traverse((o) => { if (o.isMesh) mesh = o; });
    const g = plain(mesh), bones = BONES.map(() => new Vector3());
    // Files keep only the bones they use, in their own order: put them in ours. Every bone points up at rest, so its place is all there is to it.
    if (mesh.isSkinnedMesh) {
      const to = mesh.skeleton.bones.map((b) => BONES.indexOf(b.name)), j = g.getAttribute("skinIndex");
      for (let i = 0; i < j.array.length; i++) j.array[i] = Math.max(0, to[j.array[i]]);
      scene.traverse((o) => { const i = BONES.indexOf(o.name); if (i >= 0) o.getWorldPosition(bones[i]); });
    }
    // a bird has no smile, it moves its beak
    const mouth = BONES.indexOf("mouth"), beak = mesh.isSkinnedMesh && !g.getAttribute("skinIndex").array.some((x, i) => x === mouth && g.getAttribute("skinWeight").array[i] > 0.5);
    return { geometry: g, bones, info: { ...CAST[id], beak }, users: 0 };
  });
  c.catch(() => cache.delete(id));
  cache.set(id, c);
  for (const [k, old] of cache) { if (cache.size <= KEEP) break; cache.delete(k); old.then((x) => { x.old = true; if (!x.users) x.geometry.dispose(); }, () => {}); }
  return c;
}
/* Our own plain arrays, whatever the file packed them in. */
function plain(mesh) {
  const s = mesh.geometry, n = s.attributes.position.count, g = new BufferGeometry(), m = mesh.matrixWorld;
  const get = (name, size, Type = Float32Array) => {
    const a = s.getAttribute(name), out = new Type(n * size); if (!a) return out;
    for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) out[i * size + k] = a.getComponent(i, k);
    return out;
  };
  g.setAttribute("position", new BufferAttribute(get("position", 3), 3)); g.setAttribute("normal", new BufferAttribute(get("normal", 3), 3));
  g.setAttribute("color", new BufferAttribute(get("color", 3), 3));
  g.setAttribute("skinIndex", new BufferAttribute(get("skinIndex", 4, Uint8Array), 4));
  g.setAttribute("skinWeight", new BufferAttribute(get("skinWeight", 4), 4));
  g.setAttribute("zone", new BufferAttribute(get("uv", 2), 2)); // which part it is (for dyes), and how much shade is baked there
  g.setIndex(s.index ? Array.from(s.index.array) : [...Array(n).keys()]);
  if (!mesh.isSkinnedMesh) g.applyMatrix4(m);
  return g;
}

/* For the small, soft shadow map a rough body will do: corners that share a 10 cm cell become one. Its triangles follow the real ones in the
   index, and the shadow pass draws only those (a fifth of them). */
const CELL = 0.1;
function rough(g) {
  if (g.userData.full) return g;
  const p = g.getAttribute("position"), idx = g.index.array, cells = new Map(), rep = new Uint32Array(p.count), more = [], seen = new Set();
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) / CELL) + "," + Math.round(p.getY(i) / CELL) + "," + Math.round(p.getZ(i) / CELL); if (!cells.has(k)) cells.set(k, i); rep[i] = cells.get(k); }
  for (let t = 0; t < idx.length; t += 3) {
    const a = rep[idx[t]], b = rep[idx[t + 1]], c = rep[idx[t + 2]]; if (a === b || b === c || a === c) continue;
    const k = [a, b, c].sort((x, y) => x - y).join(); if (seen.has(k)) continue; seen.add(k); more.push(a, b, c);
  }
  g.userData.full = idx.length; g.userData.rough = more.length; g.setIndex([...idx, ...more]); g.setDrawRange(0, idx.length);
  return g;
}
const inShadow = (r, scene, cam, g) => { if (scene.overrideMaterial) g.setDrawRange(g.userData.full, g.userData.rough); }, after = (r, scene, cam, g) => g.setDrawRange(0, g.userData.full);

/* ---------- dressing ---------- */
const ZONE = { dress: 1, scarf: 2 }, TINT = [0.5, 0.3, 0.46];
/* What an item of world/catalog.js does: a model on a socket, or a dye on a zone. */
export function outfit(wear, items) {
  const add = [], dye = {};
  for (const [slot, id] of Object.entries(wear || {})) {
    if (!id) continue;
    const color = items?.(id)?.color || COLORS[id];
    if (slot === "dress") { if (color) dye.dress = color; }
    else if (slot === "scarf") add.push({ id: "wear_scarf", color: color || "#e4327c" });
    else if (has("wear_" + id)) add.push({ id: "wear_" + id });
  }
  return { add, dye, key: JSON.stringify([add, dye]) };
}
const COLORS = { dye_mint: "#8fd6bf", dye_lav: "#b9a7f0", dye_sun: "#ffd86b", dye_sky: "#9ab8f4", scarf_sky: "#5b8def", scarf_sun: "#ffc94d", scarf_mint: "#3cc2a8" };
function paintZone(g, zone, hex, from = 0) {
  const c = new Color(hex), rgb = [c.r, c.g, c.b], z = g.getAttribute("zone"), col = g.getAttribute("color");
  for (let i = from; i < z.count; i++) {
    if (Math.floor(z.getX(i) * 16) !== zone) continue;
    const s = Math.max(0, Math.min(1, (z.getY(i) - 0.38) / 0.62));
    for (let k = 0; k < 3; k++) col.array[i * 3 + k] = rgb[k] * (TINT[k] + (1 - TINT[k]) * s);
  }
}
const NAMES = { hat: "head", face: "head", back: "chest", neck: "chest", hand: "foreR" };
function join(base, extra) {
  const names = ["position", "normal", "color", "skinIndex", "skinWeight", "zone"], out = new BufferGeometry(), all = [base, ...extra.map((x) => x.geometry)];
  for (const k of names) {
    const a = base.getAttribute(k), arr = new a.array.constructor(all.reduce((n, g) => n + g.getAttribute(k).array.length, 0)); let at = 0;
    for (const g of all) { arr.set(g.getAttribute(k).array, at); at += g.getAttribute(k).array.length; }
    out.setAttribute(k, new BufferAttribute(arr, a.itemSize));
  }
  const idx = []; let n = 0; for (const g of all) { const last = g.userData.full || g.index.array.length; for (let i = 0; i < last; i++) idx.push(g.index.array[i] + n); n += g.getAttribute("position").count; }
  out.setIndex(idx); return out;
}
/* Hair under a hat lies flat: whatever sticks out of the top of the head is pressed down to just above the skin. */
const COVERS = new Set(["wear_sunhat", "wear_beanie"]), HAIR = 3, SKULL = [0.35, 0.325, 0.318];
function flatten(g, s) {
  const p = g.getAttribute("position"), z = g.getAttribute("zone"), n = 2.35;
  for (let i = 0; i < p.count; i++) {
    if (Math.floor(z.getX(i) * 16) !== HAIR) continue;
    const q = [0, 1, 2].map((k) => (p.getComponent(i, k) - s[k]) / (SKULL[k] * s[3 + k]));
    const d = q.reduce((a, v) => a + Math.abs(v) ** n, 0) ** (1 / n); if (d < 1.08) continue;
    const f = Math.min(1, Math.max(0, (q[1] / d - 0.3) / 0.25)); // none at the ears, all of it from the brim up
    for (let k = 0; k < 3; k++) p.setComponent(i, k, s[k] + (p.getComponent(i, k) - s[k]) * (1 + (1.075 / d - 1) * f));
  }
}
async function dress(base, look) {
  if (!look.add.length && !look.dye.dress) return rough(base.geometry);
  const quad = base.info.stance === "quad", extra = [];
  for (const { id, color } of look.add) {
    const w = await read(id), kind = w.info.wear, s = base.info.sock[kind]; if (!s) continue;
    const g = w.geometry.clone(), m = new Matrix4(), r = w.info.ref;
    // from the pattern figure to this body's socket; on four feet a bag lies on the back and a scarf leans forward
    m.makeTranslation(-r[0], -r[1], -r[2]);
    if (quad && kind === "back") m.premultiply(new Matrix4().makeRotationX(Math.PI / 2));
    if (quad && kind === "neck") m.premultiply(new Matrix4().makeRotationX(0.45));
    m.premultiply(new Matrix4().makeScale(s[3], s[4], s[5])).premultiply(new Matrix4().makeTranslation(s[0], s[1], s[2]));
    g.applyMatrix4(m);
    if (color) paintZone(g, ZONE.scarf, color);
    const b = BONES.indexOf(NAMES[kind]), si = g.getAttribute("skinIndex").array, sw = g.getAttribute("skinWeight").array;
    for (let i = 0; i < si.length; i += 4) { si[i] = b; si[i + 1] = si[i + 2] = si[i + 3] = 0; sw[i] = 1; sw[i + 1] = sw[i + 2] = sw[i + 3] = 0; }
    extra.push({ geometry: g });
  }
  const g = extra.length ? join(base.geometry, extra) : base.geometry.clone(); g.userData = { full: extra.length ? 0 : base.geometry.userData.full, rough: base.geometry.userData.rough }; // a clone shares its userData
  if (look.add.some((x) => COVERS.has(x.id))) flatten(g, base.info.sock.hat);
  if (look.dye.dress) paintZone(g, ZONE.dress, look.dye.dress);
  extra.forEach((x) => x.geometry.dispose());
  g.userData.own = true;
  return rough(g);
}

/* ---------- a character ---------- */
const PARENT = { chest: "hips", head: "chest", armL: "chest", armR: "chest", foreL: "armL", foreR: "armR", legL: "hips", legR: "hips", tail: "hips", earL: "head", earR: "head", eyes: "head", happy: "head", mouth: "head", open: "head", browL: "head", browR: "head" };
const material = new MeshLambertMaterial({ vertexColors: true, name: "actor" });
material.shared = true; // engine/load.js leaves shared things alone when it cleans up

export async function make(id, { wear, items, seed = 0 } = {}) {
  if (!has(id)) throw new Error("Nobody is called " + id);
  const base = await read(id); let look = outfit(wear, items), g = await dress(base, look);
  const bones = BONES.map((name) => Object.assign(new Bone(), { name })), inv = base.bones.map((p) => new Matrix4().makeTranslation(-p.x, -p.y, -p.z));
  bones.forEach((b, i) => {
    const p = BONES.indexOf(PARENT[b.name]);
    b.position.copy(base.bones[i]); if (p >= 0) { b.position.sub(base.bones[p]); bones[p].add(b); }
  });
  const mesh = new SkinnedMesh(g, material); mesh.name = id; mesh.onBeforeRender = inShadow; mesh.onAfterRender = after;
  mesh.add(bones[0]); mesh.bind(new Skeleton(bones, inv), new Matrix4());
  const h = base.info.h; mesh.boundingSphere = new Sphere(new Vector3(0, h / 2, 0), h * 0.95);
  g.userData.keep = true; // disposed by us, not by the scene
  const anim = new Animator(bones, base.info, seed);
  let gone = false, turn = 0; base.users++;
  const me = {
    id, object: mesh, anim, height: h, radius: base.info.pet ? 0.2 : 0.3, info: base.info,
    update: (dt, m) => anim.update(dt, m),
    play: (name, o) => anim.play(name, o), hold: (name, o) => anim.hold(name, o), mood: (x) => anim.mood(x),
    /* Change clothes. Resolves when the new ones are on. */
    async wear(next) {
      const l = outfit(next, items); if (l.key === look.key) return me;
      const my = ++turn, ng = await dress(base, l);
      if (gone || my !== turn) { if (ng.userData.own) ng.dispose(); return me; }
      const old = mesh.geometry; look = l; ng.userData.keep = true; mesh.geometry = ng; if (old.userData.own) old.dispose(); return me;
    },
    dispose() { if (gone) return; gone = true; if (!--base.users && base.old) base.geometry.dispose(); if (mesh.geometry.userData.own) mesh.geometry.dispose(); mesh.skeleton.dispose(); }
  };
  return me;
}
/* Fetch now, use later (the next place's people). */
export const warm = (ids) => Promise.all(ids.filter(has).map((id) => read(id).catch(() => {})));
