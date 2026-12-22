/* What stands where on the open place, and how one of those things lights up.
   Scenery is melted into a few big meshes; each remembers which piece of it came from which thing (userData.pieces, engine/batch.js). */
import { BackSide, BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial, AdditiveBlending, Box3, Raycaster, SkinnedMesh, Vector2, Vector3 } from "three";
import { wordFor, actorWord } from "./words.js";

const v = new Vector3();
/** Everything here with a word: [{ id, key, box, at: [x, y, z], size, parts | object | actor }].  nameOf(model name, place) -> its key, or null;
    only: just the scenery, no boat, no people */
export function survey(engine, app, { nameOf = wordFor, only = false } = {}) {
  const out = [], by = new Map(), place = engine.place;
  for (const mesh of engine.fixed) for (const p of mesh.userData.pieces || []) {
    let t = by.get(p.id);
    if (t === undefined) { const key = nameOf(p.name, place); t = key ? { id: p.name + "#" + p.id, name: p.name, key, box: new Box3(), parts: [] } : null; by.set(p.id, t); if (t) out.push(t); }
    if (t) { t.box.union(p.box); t.parts.push([mesh, p]); }
  }
  for (const [name, o] of engine.dynamic) { const key = nameOf(name, place); if (key && o.parent && o.visible) out.push({ id: name, name, key, box: new Box3().setFromObject(o), object: o }); }
  if (!only) {
  const berth = engine.root.children.find((o) => o.name === "berth"); if (berth?.children.length) out.push({ id: "berth", name: "berth", key: "catamaran", box: new Box3().setFromObject(berth), object: berth });
  for (const [id, a] of engine.actors) { const key = actorWord(id, { me: app.me, pet: engine.actors.get("pet")?.kindOf }); if (key && a.model && !a.hidden) out.push({ id: "actor " + id, name: id, key, actor: a }); }
  }
  for (const t of out) if (t.box) { t.size = t.box.getSize(new Vector3()); t.at = t.box.getCenter(new Vector3()).toArray(); }
  return out;
}
export const where = (t) => (t.actor ? [t.actor.position.x, t.actor.position.y + (t.actor.height || 1) / 2, t.actor.position.z] : t.at);
export const top = (t) => (t.actor ? [t.actor.position.x, t.actor.position.y + (t.actor.height || 1), t.actor.position.z] : [t.at[0], t.box.max.y, t.at[2]]);

const ray = new Raycaster(), p2 = new Vector2();
/** What a finger is on: exactly, or small things and animals close beside it. "sea" for the water, null for ground to walk on. */
export function touched(engine, list, x, y) {
  let best = null, score = 1;
  const near = (t, r) => { const [ax, ay, front] = engine.project(...where(t)); if (!front) return; const s = Math.hypot(x - ax, y - ay) / r; if (s < score) { score = s; best = t; } };
  for (const t of list) if (t.actor) near(t, Math.max(24, Math.abs(engine.project(...top(t))[1] - engine.project(...where(t))[1]) * 1.1));
  if (best) return best;
  ray.setFromCamera(p2.set(x / engine.w * 2 - 1, 1 - y / engine.h * 2), engine.rig.cam);
  const moving = list.filter((t) => t.object), hits = ray.intersectObjects([...engine.fixed, ...moving.map((t) => t.object)], true), hit = hits.find((h) => !h.object.userData.far);
  const of = hit && (list.find((t) => t.object && (() => { for (let o = hit.object; o; o = o.parent) if (o === t.object) return true; })()) || piece(list, hit));
  if (of) return of;
  score = 1; for (const t of list) if (!t.actor && Math.max(t.size.x, t.size.y, t.size.z) < 2.2) near(t, 30); // a finger is wider than a flower
  if (best) return best;
  const water = !engine.mood.indoor && (!hit || hit.point.y < 0.02); return water && engine.ground(x, y) ? { id: "sea", key: "sea", at: seaAt(engine, x, y) } : null;
}
const seaAt = (engine, x, y) => { const g = engine.ground(x, y); return [g[0], 0, g[1]]; };
/* Pieces are counted in the mesh's fine triangles. Far away it is drawn with fewer (engine/coarse.js): then the thing's own span says which one it is. */
function piece(list, hit) {
  const { coarse, things, pieces } = hit.object.userData; let i = hit.faceIndex * 3;
  if (coarse && hit.object.geometry.index === coarse.index) { const k = coarse.spans.findIndex(([a, n]) => i >= a && i < a + n); if (k < 0) return null; i = things[k].start; }
  const p = pieces?.find((q) => i >= q.start && i < q.start + q.count); return p ? list.find((t) => t.parts?.some(([m, q]) => m === hit.object && q.id === p.id)) : null;
}

/* ---------- light ---------- */
/* A rim around it, as wide at any distance, and a warm sheen over it. Normals are averaged where corners meet, so the rim has no gaps. */
function paint(color, rim) {
  const m = new MeshBasicMaterial(rim ? { color, side: BackSide, transparent: true, opacity: 0, fog: false } : { color, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false });
  m.toneMapped = false; if (!rim) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; return m; }
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <project_vertex>", `#ifdef USE_SKINNING
    vec3 out_ = objectNormal;
  #else
    vec3 out_ = normal;
  #endif
  transformed += normalize(out_) * 0.0052 * -(modelViewMatrix * vec4(transformed, 1.)).z;
  #include <project_vertex>`); };
  return m;
}
function solid(t) {
  const pos = [], src = [];
  const take = (geo, start, count, matrix, idx = geo.index) => { const p = geo.attributes.position; for (let i = start; i < start + count; i++) { v.fromBufferAttribute(p, idx ? idx.getX(i) : i); if (matrix) v.applyMatrix4(matrix); pos.push(v.x, v.y, v.z); } };
  if (t.parts) for (const [m, p] of t.parts) take(m.geometry, p.start, p.count, null, m.userData.fine || m.geometry.index);
  else { t.object.updateWorldMatrix(true, true); const back = t.object.matrixWorld.clone().invert(); t.object.traverse((o) => { if (o.isMesh && o.visible && o.parent.visible) take(o.geometry, 0, (o.geometry.index || o.geometry.attributes.position).count, back.clone().multiply(o.matrixWorld)); }); }
  const n = pos.length / 3, sum = new Map(), key = (i) => Math.round(pos[i * 3] * 500) + "," + Math.round(pos[i * 3 + 1] * 500) + "," + Math.round(pos[i * 3 + 2] * 500), a = new Vector3(), b = new Vector3(), c = new Vector3();
  for (let i = 0; i < n; i += 3) { a.fromArray(pos, i * 3); b.fromArray(pos, i * 3 + 3).sub(a); c.fromArray(pos, i * 3 + 6).sub(a); b.cross(c).normalize(); for (let k = 0; k < 3; k++) { const q = src[i + k] = key(i + k), s = sum.get(q); if (s) s.add(b); else sum.set(q, b.clone()); } }
  const nor = new Float32Array(n * 3); for (let i = 0; i < n; i++) sum.get(src[i]).toArray(nor, i * 3);
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(nor, 3)); return g;
}
/** Lights it up. -> { set(color), off() }   It comes on softly and stays; nothing blinks. */
export function light(engine, t, { color = "#ffd257", sheen = 0.16 } = {}) {
  const rim = paint(color, true), glow = paint(color, false), g = new Group(), gone = []; let on = 0, to = 1;
  if (t.actor) t.actor.object.traverse((o) => { if (!o.isMesh) return; for (const m of [rim, glow]) { const c = o.isSkinnedMesh ? new SkinnedMesh(o.geometry, m) : new Mesh(o.geometry, m); if (o.isSkinnedMesh) c.bind(o.skeleton, o.bindMatrix); c.frustumCulled = false; gone.push([o.parent, c]); } });
  else { const geo = solid(t); for (const m of [rim, glow]) { const c = new Mesh(geo, m); c.raycast = () => {}; g.add(c); } (t.object || engine.root).add(g); }
  for (const [p, c] of gone) { c.raycast = () => {}; p.add(c); }
  const step = (dt) => { on += (to - on) * (engine.reduce ? 1 : 1 - Math.exp(-9 * dt)); rim.opacity = on; glow.opacity = on * sheen; if (!to && on < 0.02) end(); };
  const end = () => { engine.frameSubs?.delete(step); g.removeFromParent(); g.children[0]?.geometry.dispose(); for (const [, c] of gone) c.removeFromParent(); rim.dispose(); glow.dispose(); };
  const mine = engine.veil.stays = new Set(t.parts ? t.parts.map(([, p]) => p.id) : t.object ? [t.object.id] : []); // it stays in the picture, also where it stands before her (veil.js)
  engine.frameSubs.add(step); engine.wake();
  return { set(c) { rim.color.copy(new Color(c)); glow.color.copy(new Color(c)); engine.wake(); }, off() { to = 0; if (engine.veil.stays === mine) engine.veil.stays = null; engine.wake(); if (!engine.live) end(); } };
}
