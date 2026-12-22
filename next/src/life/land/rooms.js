/* What belongs to the cottage and isn't furniture she bought, as in v90: the television with the radio beside it on one shelf, and the
   washstand with its mirror. They take a free piece of wall, and step aside for whatever she puts there; when every wall is full they wait.
     await fixtures(land) -> things for land.offer("rooms", …) */
import { BoxGeometry, CircleGeometry, CylinderGeometry, Group, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { app, T, W } from "../kit.js";
import world from "../../world/index.js";
import { item } from "../eco.js";
import { part, put } from "./extras.js";
import { arranging, me, say } from "./things.js";

const TALL = new Set(["bookshelf", "fridge", "dresser", "stove", "clock"]);
/* Where along the walls: z -4.5 is the wall with the window, x -5 the one with the door. half: how wide it is to each side. */
/* above: it hangs, so a low piece may stand under it; tried only when no bare wall is left. */
function wall(land, half, taken, order, above = false) {
  const list = land.out(), k = land.ctx.spot("kitchen")?.at, spots = [];
  for (let x = 4.1; x >= -4.2; x -= 0.2) spots.push({ x, z: -4.5, turn: 0 }); for (let z = -3.7; z <= 0.7; z += 0.2) spots.push({ x: -5, z, turn: Math.PI / 2 });
  const ok = (s) => {
    const north = !s.turn, along = north ? s.x : s.z, far = (q, d) => Math.abs((north ? q.x : q.z) - along) > d, cx = s.x + (north ? 0 : 0.35), cz = s.z + (north ? 0.35 : 0);
    if (north ? Math.abs(s.x + 0.85) < 1.25 + half || s.x + half > 4.8 || s.x - half < -4.6 : s.z + half > 1.35 || s.z - half < -4.2) return false;
    if (north && k && Math.abs(k[0] - s.x) < 1.35 + half) return false;
    if (taken.some((q) => q.turn === s.turn && !far(q, q.half + half + 0.15)) || taken.some((q) => Math.hypot(q.x - s.x, q.z - s.z) < 1.2)) return false;
    return !list.some((p) => { const it = item(p.id); if (!it?.r || it.rug || (above && !it.hang && !TALL.has(p.id))) return false; const q = { x: +p.x, z: +p.z };
      return it.hang ? (north ? q.z < -4.3 : q.x < -4.8) && !far(q, it.r + half) : Math.hypot(q.x - cx, q.z - cz) < it.r * (TALL.has(p.id) ? 1.1 : 0.9) + half * 0.8; });
  };
  const free = spots.filter(ok).sort((a, b) => order(a) - order(b)); return free[0] ? { ...free[0], half } : null;
}
const WOOD = "#b9783f", DARK = "#5a3a52", GOLD = "#ffc02e", CREAM = "#fff3df";
function television(g) {
  part(g, new BoxGeometry(1.7, 0.08, 0.46), WOOD, [0, 1.08, 0.23]); for (const x of [-0.6, 0.6]) part(g, new BoxGeometry(0.07, 0.26, 0.34), "#8a5630", [x, 0.92, 0.17]);
  const x = -0.3; part(g, new BoxGeometry(0.98, 0.7, 0.32), "#ef7fa1", [x, 1.5, 0.21]); part(g, new BoxGeometry(0.9, 0.62, 0.04), "#ffd3df", [x, 1.5, 0.385]); part(g, new BoxGeometry(0.62, 0.48, 0.03), DARK, [x - 0.1, 1.5, 0.405]);
  part(g, new BoxGeometry(0.54, 0.4, 0.02), "#96ddeb", [x - 0.1, 1.5, 0.418], { kind: "glow" }); part(g, new BoxGeometry(0.54, 0.12, 0.012), "#6fbf73", [x - 0.1, 1.36, 0.428], { kind: "glow" }); part(g, new CircleGeometry(0.06, 20), "#ffd45c", [x + 0.04, 1.6, 0.431], { kind: "glow" });
  for (const y of [1.66, 1.5]) part(g, new CylinderGeometry(0.05, 0.05, 0.04, 16), CREAM, [x + 0.35, y, 0.42], { turn: [Math.PI / 2, 0, 0] }); for (const y of [1.37, 1.32, 1.27]) part(g, new BoxGeometry(0.12, 0.02, 0.02), "#c2185b", [x + 0.35, y, 0.41]);
  for (const s of [-1, 1]) { part(g, new CylinderGeometry(0.012, 0.012, 0.42, 6), DARK, [x + s * 0.14, 2.03, 0.2], { turn: [0, 0, -s * 0.55] }); part(g, new SphereGeometry(0.03, 10, 8), GOLD, [x + s * 0.25, 2.21, 0.2]); part(g, new BoxGeometry(0.08, 0.05, 0.2), DARK, [x + s * 0.34, 1.14, 0.21]); }
  const r = 0.56; part(g, new BoxGeometry(0.48, 0.32, 0.2), "#4fb7a5", [r, 1.29, 0.21]); part(g, new BoxGeometry(0.42, 0.26, 0.02), CREAM, [r, 1.29, 0.32]); part(g, new CylinderGeometry(0.095, 0.095, 0.03, 24), "#2f8f86", [r - 0.09, 1.28, 0.335], { turn: [Math.PI / 2, 0, 0] });
  for (const q of [0.03, 0.06]) part(g, new TorusGeometry(q, 0.006, 6, 20), CREAM, [r - 0.09, 1.28, 0.352]); part(g, new CylinderGeometry(0.035, 0.035, 0.04, 14), GOLD, [r + 0.11, 1.24, 0.335], { turn: [Math.PI / 2, 0, 0] }); part(g, new BoxGeometry(0.13, 0.05, 0.01), "#ffb072", [r + 0.11, 1.35, 0.333], { kind: "glow" });
  part(g, new TorusGeometry(0.15, 0.016, 8, 20, Math.PI), "#2f8f86", [r, 1.45, 0.21]);
}
function washstand(g) {
  const lathe = (l, n = 26) => new LatheGeometry(l.map(([r, y]) => new Vector2(r, y)), n);
  part(g, lathe([[0, 0], [0.24, 0], [0.24, 0.05], [0.13, 0.16], [0.11, 0.5], [0.17, 0.64], [0, 0.64]]), CREAM, [0, 0, 0.34], { kind: "gloss" });
  part(g, lathe([[0, 0.62], [0.2, 0.62], [0.4, 0.74], [0.45, 0.88], [0.41, 0.89], [0.37, 0.8], [0, 0.76]]), "#ffffff", [0, 0, 0.42], { scale: [1.12, 1, 0.86], kind: "gloss" }); part(g, new CircleGeometry(0.385, 28), "#8fdcf5", [0, 0.835, 0.42], { turn: [-Math.PI / 2, 0, 0], scale: [1.12, 0.86, 1], kind: "gloss" });
  part(g, new CylinderGeometry(0.026, 0.03, 0.22, 10), GOLD, [0, 0.98, 0.1], { kind: "gloss" }); part(g, new TorusGeometry(0.08, 0.024, 8, 16, Math.PI), GOLD, [0, 1.08, 0.18], { turn: [0, Math.PI / 2, 0], kind: "gloss" }); for (const s of [-1, 1]) part(g, new SphereGeometry(0.045, 12, 8), GOLD, [s * 0.15, 0.92, 0.1], { kind: "gloss" });
  // bubbles waiting, and a duck
  for (const [x, z, r] of [[-0.22, 0.5, 0.075], [-0.12, 0.6, 0.06], [-0.27, 0.38, 0.055], [-0.1, 0.47, 0.05]]) part(g, new SphereGeometry(r, 14, 10), "#ffffff", [x, 0.86, z], { kind: "gloss" });
  part(g, new SphereGeometry(0.075, 14, 10), "#ffd45c", [0.18, 0.88, 0.5], { scale: [1.25, 0.8, 1] }); part(g, new SphereGeometry(0.05, 14, 10), "#ffd45c", [0.13, 0.965, 0.52]); part(g, new SphereGeometry(0.022, 10, 8), "#ff8a3c", [0.075, 0.96, 0.53], { scale: [1.4, 0.6, 1] });
  part(g, new CylinderGeometry(0.4, 0.4, 0.05, 36), GOLD, [0, 1.72, 0.03], { turn: [Math.PI / 2, 0, 0], kind: "gloss" }); part(g, new CylinderGeometry(0.34, 0.34, 0.06, 36), "#cfeef7", [0, 1.72, 0.04], { turn: [Math.PI / 2, 0, 0], kind: "gloss" }); for (const [x, l] of [[-0.09, 0.3], [0.02, 0.36]]) part(g, new BoxGeometry(0.035, l, 0.01), "#ffffff", [x, 1.74, 0.075], { turn: [0, 0, -0.6] });
  part(g, new TorusGeometry(0.075, 0.012, 8, 20), GOLD, [0.52, 1.2, 0.06]); part(g, new BoxGeometry(0.2, 0.42, 0.05), "#ef7fa1", [0.52, 0.98, 0.07]); part(g, new BoxGeometry(0.2, 0.05, 0.055), CREAM, [0.52, 0.84, 0.07]);
}
let last = null; // { land, key, off, things }: drawn again only when a wall changed
export async function fixtures(land) {
  const near = (x, z) => (s) => Math.hypot(s.x - x, s.z - z), east = near(2.3, -4.5), bare = wall(land, 0.95, [], east), tv = bare || wall(land, 0.95, [], east, true), wash = wall(land, 0.68, tv ? [tv] : [], near(-5, -1.6)), key = JSON.stringify([tv, wash]);
  if (last?.land === land && last.key === key) return last.things;
  const at = (s, side, out, up) => { const c = Math.cos(s.turn), n = Math.sin(s.turn), x = s.x + side * c + out * n, z = s.z - side * n + out * c; return up === undefined ? [x, z] : [x, up, z]; };
  const offs = [], root = (s, draw) => { const g = new Group(); g.position.set(s.x, 0, s.z); g.rotation.y = s.turn; draw(g); return g; }, all = new Group(), was = last; last = { land, key, things: [] };
  if (tv) all.add(root(tv, television)); if (wash) all.add(root(wash, washstand));
  const meshes = await put(land, all, offs); if (land.over || last?.land !== land || last.key !== key) { offs.forEach((f) => f()); return null; }
  was?.off?.(); last.off = () => offs.forEach((f) => f()); if (!meshes) return [];
  const things = [], when = () => !arranging(), stand = (s, side) => { const p = at(s, side, 1.05); return land.ctx.free(p[0], p[1], 0.3) ? p : land.ctx.nav.nearest(p[0], p[1]) || p; };
  const thing = (id, s, side, up, o) => things.push({ id: "house:" + id, at: at(s, side, 0.3, up), stand: stand(s, s === tv && !bare ? side * 1.9 : side), radius: 1.15, priority: -6 /* like the furniture: the nearest one wins */, when, ...o });
  if (tv) {
    thing("tv", tv, -0.35, 1.5, { icon: "play", label: T(["The TV", "La tele"]), action: T(["Watch", "Ver"]), run: () => { me()?.face?.(at(tv, -0.35, 0)); import("../enjoy.js").then((m) => m.tv()); } });
    thing("radio", tv, 0.62, 1.3, { icon: "sound", label: T(["The radio", "La radio"]), action: T(["Listen", "Escuchar"]), run: () => { me()?.face?.(at(tv, 0.6, 0)); import("../../world/places/rooms/jukebox.js").then((m) => m.jukebox(land.ctx, { title: W("Island radio", "Radio de la isla"), look: null })); } });
  }
  if (wash) thing("wash", wash, 0, 1.1, { icon: "drop", label: T(["The washstand", "El lavabo"]), action: T(["Bubble bath", "Baño de burbujas"]), run() {
    const who = me(), p = who?.position; if (!p) return; who.face?.(at(wash, 0, 0)); who.play?.("cheer"); say(["So many bubbles!", "¡Cuántas burbujas!"], 3200); app.life.note("use");
    if (app.calm()) return; world.actor("pet")?.play?.("hop"); const spray = (i) => !land.over && land.models?.drops([p.x + Math.sin(i * 2.4) * 0.35, 0.5 + i * 0.28, p.z + Math.cos(i * 2.4) * 0.3], i % 2 ? "#ffffff" : "#8fdcf5", 11);
    for (let i = 0; i < 6; i++) setTimeout(() => spray(i), i * 170);
  } });
  return (last.things = things);
}
