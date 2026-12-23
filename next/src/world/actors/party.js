/* What stands on an island because of the day: a tree with lights, an ofrenda, market stalls, bunting in a country's colors, fireworks.
   story/events.js says what is on; the models are models/party-*.glb (art3d/party), and only the files this day needs are loaded. Each piece looks for room by itself near its spot,
   so a changed island needs no change here. All of it is merged into one or two draws. */
import { Color, Group, Vector3 } from "three";
import app from "../../core/app.js";
import world from "../index.js";
import { active } from "../../story/events.js";
import { model, dispose } from "../engine/load.js";
import { merge, survey } from "../engine/batch.js";
import { Fx } from "./fx.js";
import { things } from "../places/home.js";
import { landSize } from "../places/plan.js";
import { friendly } from "../../life/world.js";

/* [piece, near which spots] · radius r it needs, or two posts and a string */
const R = { holiday: 1.35, ofrenda: 1.55, stall_a: 1.2, stall_b: 1.2, stall_c: 1.2, balloons: .3, hearts: .3 }, STRING = 3;
const SET = {
  christmas: { en: [["holiday", "green", "stage"]], es: [["holiday", "fountain", "church"]], geo: [["holiday", "looks2", "looks", "photo"]], home: [["holiday", "mailbox", "light"]] },
  posadas: { es: [["lights", "pinata"], ["lantern", "dock", "church"]] },
  muertos: { es: [["ofrenda", "church", "fountain"], ["petals", "dock", "church"]] },
  newyear: { en: [["lights", "stage"], ["balloons", "green"]], es: [["lights", "mariachi"], ["balloons", "fountain"]], geo: [["lights", "photo"], ["balloons", "waltz"]], home: [["balloons", "mailbox"], ["balloons", "tree"]] },
  friendship: { en: [["hearts", "green"], ["hearts", "stage"]], es: [["hearts", "fountain"], ["hearts", "mariachi"]], home: [["hearts", "mailbox"], ["hearts", "tree"]] },
  nation: { geo: [["flags", "flagpole"], ["flags", "signs", "photo"]] },
  grito: { es: [["flags", "church", "fountain"], ["flags", "mariachi"]] },
  birthday: { home: [["balloons", "mailbox"], ["balloons", "tree"]] },
  market: { en: [["stall_a", "stage", "green"], ["stall_b", "stage", "green"]], es: [["stall_c", "mercado", "fountain"], ["stall_a", "mercado", "fountain"]], geo: [["stall_a", "signs", "waltz"], ["stall_b", "signs", "photo"]] },
  fiesta: { es: [["lights", "mariachi"], ["balloons", "mariachi"]] },
  tournament: { home: [["flags", "dock"]] }
};
const FILE = { holiday: "tree", ofrenda: "ofrenda", stall_a: "stalls", stall_b: "stalls", stall_c: "stalls", lights: "strings", flags: "strings", balloons: "small", hearts: "small", lantern: "small", petals: "small" };
const TWO = ["#ff8ea6", "#fff6e8", "#69bfae"];
let now = null; // { root, sig, meshes, lamps, timer, fx, next }

const list = (place) => active(place).filter((x) => SET[x.id]?.[place]);
export async function start(place) {
  stop(); const e = world.engine; if (!e?.live || !(place === "home" || ["en", "es", "geo"].includes(place))) return;
  const me = now = { e, root: e.root, place, sig: "", meshes: [], lamps: [], taken: [], hers: "", next: 0 };
  const tick = () => { if (now !== me || e.root !== me.root) return stop(me); if (me.place === "home") { if (busy(me)) return; if (crowded(me)) me.sig = ""; } build(me).catch((x) => console.error("party", x)); works(me); };
  if (e.spec?.later) await new Promise((r) => { const off = world.on("later", () => { off(); r(); }); setTimeout(() => { off(); r(); }, 6000); }); // first the rest of the scenery: it needs room too
  if (now !== me) return; me.timer = setInterval(tick, 1000); tick();
}
export function stop(me = now) {
  if (!me) return; clearInterval(me.timer); me.fx?.end(); if (me.e.root === me.root) clear(me); if (me === now) now = null;
}
function clear(me) {
  const { e } = me; for (const m of me.meshes) { e.root.remove(m); m.geometry.dispose(); const i = e.fixed.indexOf(m); if (i >= 0) e.fixed.splice(i, 1); }
  me.lamps.forEach((l) => l.remove()); if (me.meshes.length) { e.nav.block("party", null); e.dirty(); } me.meshes = []; me.lamps = [];
}

/* On her own island nothing of the day is in the way of her things: it stands outside the round where v90 let her put them, for each size of land
   (REACH in life/place.js, and a thing's own half), and if a thing of hers stands there all the same, it looks for another place. */
const HERS = [0, 5.2, 6.8, 8.4, 10], margin = .9;
const hers = () => (now?.place === "home" ? things().map((x) => [...x.at, x.r || .5]) : []), zone = (me) => (me.place === "home" ? HERS[landSize(friendly()?.eco || app.eco?.())] + margin : 0);
const crowded = (me) => { const l = hers(), key = l.join("|"); if (key === me.hers) return false; me.hers = key; return l.some(([x, z, r]) => me.taken.some((t) => Math.hypot(t[0] - x, t[1] - z) < t[2] + r + .2)); };
/* While she arranges her things nothing of the day blocks the ground; afterwards it stands where there is room. */
function busy(me) {
  const on = app.current()?.name === "decorate"; if (on !== !!me.open) { me.open = on; me.e.nav.block("party", on || !me.walls ? null : me.walls); if (!on) me.hers = ""; } return on;
}

/* ---------- where there is room ---------- */
function room(me, r, near, taken) {
  const { nav, spots } = me.e, out = zone(me), far = out ? 16 : 8; let best = null;
  for (const name of near) {
    const s = spots[name]; if (!s) continue;
    for (let d = r + 1.4; d < r + far; d += .5) for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, at = [s.at[0] + Math.sin(a) * d, s.at[1] + Math.cos(a) * d];
      if (nav.dist(...at) < r + .7 || Object.values(spots).some((o) => Math.hypot(o.at[0] - at[0], o.at[1] - at[1]) < r + 1.25) || taken.some((t) => Math.hypot(t[0] - at[0], t[1] - at[1]) < t[2] + r + .8)) continue;
      const cost = d + 1.6 * Math.cos(a) + (out ? 8 * Math.max(0, out + r - Math.hypot(...at)) + 5 * Math.max(0, Math.abs(at[0]) - .3 * (14 - at[1])) + (at[1] > -2 && Math.abs(at[0]) < 3.4 ? 14 : 0) + (spots.tree && Math.abs(at[0] - spots.tree.at[0]) < 2.6 && at[1] < spots.tree.at[1] + 1 ? 12 : 0) : 0); if (!best || cost < best.cost) best = { at, cost }; // rather behind the spot than in front of it; at home outside her round, and in the picture when she arrives
    }
    if (best) return best.at;
  }
  return null;
}
function string(me, near, taken) {
  const { nav, spots } = me.e, ok = (x, z) => nav.dist(x, z) > .45 && !Object.values(spots).some((o) => Math.hypot(o.at[0] - x, o.at[1] - z) < .9) && !taken.some((t) => Math.hypot(t[0] - x, t[1] - z) < t[2] + .5);
  for (const name of near) {
    const s = spots[name]; if (!s) continue;
    for (const d of [-1.6, -2.4, -3.2, -.8, 1.6, 2.6]) for (const dx of [0, 1, -1, 2, -2]) for (const turn of [0, .3, -.3, .7, -.7]) {
      const x = s.at[0] + dx, z = s.at[1] + d, c = Math.cos(turn) * STRING, n = -Math.sin(turn) * STRING;
      if (ok(x - c, z - n) && ok(x + c, z + n)) return { at: [x, z], turn, posts: [[x - c, z - n, .16], [x + c, z + n, .16]] };
    }
  }
  return null;
}
/* Along the way from one spot to another. */
function along(me, a, b, gap) {
  const { nav, spots } = me.e; if (!spots[a] || !spots[b]) return []; const p = nav.path(spots[a].at, spots[b].at) || [], out = []; let left = gap, was = spots[a].at;
  for (const q of p.map((v) => (Array.isArray(v) ? v : [v.x, v.z]))) {
    let L = Math.hypot(q[0] - was[0], q[1] - was[1]); if (L < .01) continue; const u = [(q[0] - was[0]) / L, (q[1] - was[1]) / L]; let t = 0;
    while (L - t >= left) { t += left; left = gap; out.push([was[0] + u[0] * t, was[1] + u[1] * t, u]); } left -= L - t; was = q;
  }
  return out;
}

async function build(me) {
  const { e, place } = me, on = list(place), sig = on.map((x) => x.uid).join(); if (sig === me.sig) return; me.sig = sig; clear(me); if (!on.length) return;
  const lib = new Group(), files = [...new Set(on.flatMap((x) => SET[x.id][place].map(([piece]) => FILE[piece])))];
  lib.add(...await Promise.all(files.map((f) => model(`models/party-${f}.glb`)))); if (now !== me || e.root !== me.root) return dispose(lib);
  const out = new Group(), taken = [], walls = [], lampAt = [], y = (x, z) => e.nav.height(x, z);
  const put = (name, [x, z], turn = 0, color = null, lift = 0) => {
    const o = lib.getObjectByName(name)?.clone(); if (!o) return; o.position.set(x, y(x, z) + lift, z); o.rotation.set(0, turn, 0); out.add(o);
    if (color) o.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color = new Color(color); } });
  };
  const own = taken.push(...hers());
  for (const x of on) for (const [piece, ...near] of SET[x.id][place]) {
    if (R[piece]) {
      const at = room(me, R[piece], near, taken); if (!at) continue; const s = e.spots[near[0]], turn = piece.startsWith("stall") ? Math.max(-.5, Math.min(.5, Math.atan2(s.at[0] - at[0], 4))) : 0;
      put(piece, at, turn); taken.push([...at, R[piece]]); walls.push([...at, R[piece] * (piece === "holiday" ? .8 : .9)]);
      if (piece === "holiday" || piece === "ofrenda") lampAt.push([[at[0], y(...at) + 1.5, at[1] + 1.1], 4.5]);
    } else if (piece === "lights" || piece === "flags") {
      const s = string(me, near, taken); if (!s) continue; const h = Math.max(...s.posts.map((p) => y(p[0], p[1])), y(...s.at)) - y(...s.at);
      if (piece === "lights") { put("lights", s.at, s.turn, null, h); for (const k of [-.6, 0, .6]) lampAt.push([[s.at[0] + Math.cos(s.turn) * STRING * k, y(...s.at) + 2.2, s.at[1] - Math.sin(s.turn) * STRING * k], 3.6]); }
      else { put("poles", s.at, s.turn, null, h); const c = x.colors?.length ? x.colors : TWO; ["a", "b", "c"].forEach((k, i) => put("flags_" + k, s.at, s.turn, c[i % c.length], h)); }
      taken.push(...s.posts); walls.push(...s.posts);
    } else if (piece === "petals") along(me, ...near, 1.15).slice(1, 22).forEach(([px, pz], i) => put("petals", [px, pz], i * 1.3));
    else if (piece === "lantern") along(me, ...near, 2.3).slice(0, 14).forEach(([px, pz, u], i) => { for (const k of [-1, 1]) { const at = [px + u[1] * 1.2 * k, pz - u[0] * 1.2 * k]; if (e.nav.dist(...at) < .45 || Object.values(e.spots).some((o) => Math.hypot(o.at[0] - at[0], o.at[1] - at[1]) < .8) || taken.some((t) => Math.hypot(t[0] - at[0], t[1] - at[1]) < t[2] + .4)) continue; put("lantern", at, i); walls.push([...at, .1]); if (i % 2 === 0) lampAt.push([[at[0], y(...at) + .35, at[1]], 2]); } });
  }
  const meshes = await merge(survey(out).parts, { cell: 40 }); dispose(lib);
  if (now !== me || e.root !== me.root) return meshes.forEach((m) => m.geometry.dispose());
  // the ones who stand where something is now step aside: folk.js looks for room again
  me.meshes = meshes; for (const m of meshes) m.userData.added = true; if (meshes.length) me.root.add(...meshes); e.fixed.push(...meshes); me.taken = taken.slice(own); me.walls = walls; if (walls.length) e.nav.block("party", walls);
  me.lamps = lampAt.map(([at, r]) => e.lampAt(at, { r, color: "#ffb869" })); e.dirty(); app.emit("party", { place });
}

/* Fireworks, one at a time, always where the camera sees them; in calm mode they stand still. */
const ray = new Vector3();
function works(me) {
  const { e } = me; if (!active(me.place).some((x) => x.fireworksNow) || !e.player || !e.running) return;
  const t = Date.now(); if (t < me.next) return; me.next = t + (app.calm() ? 7000 : 2600);
  me.fx ||= new Fx(e, app.calm()); const s = Math.floor(t / 100), { cam } = e.rig, far = e.rig.distance + s % 4;
  ray.set(((s * 7) % 13) / 9 - .67, .5, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(far).add(cam.position);
  const ground = Math.max(e.nav.height(ray.x, ray.z) || 0, ray.y - 9);
  me.fx.firework(ray.x, ray.z, s, { big: s % 4 === 0, y: ground, up: Math.max(3, ray.y - ground) });
}
