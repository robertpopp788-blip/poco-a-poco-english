/* Decorating: putting owned things out and away. The save is v90's: eco.placed / eco.indoor = [{ uid, id, x, z, rot }], eco.wall, eco.floor.
   In the 3D island world.js lets you walk a thing to its spot; without it a free spot is chosen here. */
import { ECO, item, save, emit } from "./eco.js";
import { root } from "./rules/links.js";
import { nameOf } from "./words.js";

export const FINISH = (id) => (/^wall_/.test(id) ? "wall" : /^floor_/.test(id) ? "floor" : "");
const INDOOR = (it) => it.cat === "home";
export const canPlace = (id) => { const it = item(id); return !!it?.r && !it.noPlace; };
export const listOf = (id, e = ECO()) => (INDOOR(item(id)) ? (e.indoor ||= []) : (e.placed ||= []));
export const out = (id, e = ECO()) => (e.placed || []).concat(e.indoor || []).filter((p) => p.id === id).length;
export const spare = (id, e = ECO()) => Math.max(0, (e.inv[id] || 0) - out(id, e));
export const inside = (id) => INDOOR(item(id));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const told = (type, id, text) => { save(); emit("island", { type, id }); return { ok: true, text }; };

/* Pictures hang on the two walls you can see, not over the window (north wall, x -0.85) or the door (west wall, z 2.25). */
const wallSpots = () => [...[1.4, 2.6, 3.8, -3.2, -4.2].map((x) => ({ x, z: -4.5, rot: 0 })), ...[-1, 0.4, -2.4, -3.6].map((z) => ({ x: -5, z, rot: Math.PI / 2 }))];
export function wallFree(id, at, uid, list = listOf(id)) {
  const r = item(id).r || 0.5;
  if (at.x > -4.9 ? Math.abs(at.x + 0.85) < 1.1 + r : at.z + r > 1.4) return false;
  return !list.some((q) => q.uid !== uid && item(q.id)?.hang && Math.hypot(q.x - at.x, q.z - at.z) < r + item(q.id).r);
}
/* How far from the middle there is grass, for each land size (v90's outlines, on the safe side). */
const REACH = [0, 5.2, 6.8, 8.4, 10];
export function freeSpot(id, e = ECO()) {
  const it = item(id), list = listOf(id, e), r = it.r || 0.6;
  if (it.hang) return wallSpots().find((s) => wallFree(id, s, null, list)) || null;
  const clear = (x, z) => list.every((p) => Math.hypot(p.x - x, p.z - z) > r + (item(p.id)?.r || 0.5) + 0.15) && (inside(id) ? Math.abs(x) < 3.2 && z > -3 && z < 2.2 : Math.hypot(x, z + 3.5) > 2.6 + r && !(Math.abs(x - 2) < 1.2 && z > 2.5));
  const max = inside(id) ? 3.2 : REACH[Math.min(4, e.land?.size || 1)];
  for (let ring = 1; ring <= max; ring += 0.7) for (let k = 0; k < 14; k++) { const a = Math.PI / 2 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * (Math.PI / 7), x = +(Math.cos(a) * ring).toFixed(2), z = +(Math.sin(a) * ring).toFixed(2); if (clear(x, z)) return { x, z, rot: 0 }; }
  return null;
}
export function put(id, at) {
  if (FINISH(id)) return finish(id);
  if (!spare(id)) return { ok: false, why: ["They are all out", "Ya están todos afuera"] };
  const spot = at || freeSpot(id);
  if (!spot) return { ok: false, why: ["No room. Put something away first", "No hay lugar. Guarda algo primero"] };
  const p = { id, uid: uid(), x: spot.x, z: spot.z, rot: spot.rot || 0 };
  listOf(id).push(p);
  root.MISSIONS?.note?.("place");
  return { ...told("place", id, inside(id) ? ["In your cottage", "En tu casita"] : ["On your island", "En tu isla"]), uid: p.uid };
}
export function move(id, u, at) { const p = listOf(id).find((x) => x.uid === u); if (!p) return { ok: false }; Object.assign(p, at); return told("place", id, nameOf(id)); }
/* Put one away: the given one, or the last one put out. Nothing is ever lost, it goes back to the bag. */
export function away(id, u) {
  const l = listOf(id), i = u ? l.findIndex((p) => p.uid === u) : l.map((p) => p.id).lastIndexOf(id);
  if (i < 0) return { ok: false, why: ["Not out", "No está afuera"] };
  l.splice(i, 1);
  return told("away", id, ["Back in your bag", "De vuelta en tu bolsa"]);
}
export function finish(id) {
  const e = ECO(), k = FINISH(id), on = e[k] !== id;
  e[k] = on ? id : null;
  return { ...told("finish", id, on ? ["Looks lovely", "Se ve precioso"] : ["Back to plain", "Como antes"]), on };
}
