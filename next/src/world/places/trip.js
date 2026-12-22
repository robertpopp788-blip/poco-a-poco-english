/* Rides around an island, and the Ecocat that sails between them. For every island:
     moor(ctx, { at: [x, z], turn, spot: "boat" })    the Ecocat at its dock, and "Sail" at that spot
     ride(ctx, { ... })                                once around on something, then back to where she stood
     sail("es")                                        the trip itself (sea.js), then the island. Resolves when she is there */
import { el, Button, List, Sheet } from "../../ui/index.js";
import { Group } from "three";
import { one, still } from "./still.js";
import { voyage } from "./voyage.js";
import "./trip.css";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/* A smooth way through some points: at(metres) -> { x, z, turn }. */
export function course(points, closed = false) {
  const n = points.length, g = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]), line = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 14; k++) {
    const t = k / 14, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    line.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
  }
  line.push(closed ? line[0] : g(n - 1));
  const far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const length = far.at(-1);
  const spot = (m) => { m = Math.max(0, Math.min(length, m)); let i = 1; while (i < far.length - 1 && far[i] < m) i++; const t = (m - far[i - 1]) / (far[i] - far[i - 1] || 1); return [0, 1].map((q) => line[i - 1][q] + (line[i][q] - line[i - 1][q]) * t); };
  return { length, at(m) { const [x, z] = spot(m), a = spot(m - 0.6), b = spot(m + 0.6); return { x, z, turn: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } };
}

/* The line at the top and the one button. off() takes both away. */
export function chrome(text, button, onTap) {
  const box = el("div.trip", text && el("p.trip-to", { role: "status" }, el("span", text.main ?? text), text.help && el("small", text.help)), Button(button, () => onTap(), { kind: "soft" }));
  const keys = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onTap(); } };
  document.body.append(box); document.body.classList.add("on-trip"); addEventListener("keydown", keys, true);
  if (text) setTimeout(() => box.firstChild?.classList.add("gone"), 4200);
  return () => { box.remove(); document.body.classList.remove("on-trip"); removeEventListener("keydown", keys, true); };
}
/* Shuts the eyes for a moment while something is put in its place. */
export async function blink(change) {
  if (calm()) return change();
  const v = el("div.trip-veil"); document.body.append(v); v.offsetWidth; v.classList.add("on"); await wait(270);
  try { await change(); await wait(60); } finally { v.classList.remove("on"); setTimeout(() => v.remove(), 300); }
}
/* Who comes along: the player and the companion, if there is one here. */
export const riders = (world) => [world.actor("player"), world.actor("pet")].filter(Boolean);
export function sit(actors, seats, on, pose) {
  actors.forEach((a, i) => {
    const s = seats[i]; if (!s) return;
    const g = a.group; g.position.set(...s).applyMatrix4(on.matrixWorld); g.rotation.set(0, on.rotation.y + (s[3] || 0), 0);
    if (pose && a.posed !== pose) { a.posed = pose; a.model?.hold?.(pose); }
  });
}
export const stand = (actors) => actors.forEach((a) => { a.posed = null; a.model?.hold?.(null); a.group.rotation.set(0, a.walker.heading, 0); });
export const watch = (world, at, o) => { const e = world.engine; e?.rig.hold({ at, ms: 80, ...o }, e.player?.walker || { x: 0, y: 0, z: 0 }); e?.wake(); };

/* ride(ctx, { on: Object3D, seats: [[x, y, z], ...], seconds, move(k, on, t) , view(k, on, t) -> { at, dist, pitch, yaw, lift }, text, back: "spot", pose })
   move and view get how far along she is, 0..1. Free to leave at any moment. */
let riding = null;
/* Friends on a ride (story/along.js): ride() may take over, step() says who sits where, end() and bike(on) tell when it is over. Empty without friends. */
export const company = {};
export async function ride(ctx, o) {
  const { on, seats, seconds, move, view, text, back, pose = "sit", done } = o, other = company.ride?.(ctx, o); if (other) return other.done;
  const { world, app } = ctx; if (riding) return; const me = {}; riding = me;
  const who = riders(world), was = { p: on.position.clone(), r: on.rotation.clone(), v: on.visible };
  let t = 0, off = null, stop; const over = new Promise((r) => { stop = r; });
  world.freeze(true); world.engine?.hud.hush();
  const step = (dt) => {
    t += dt; const k = Math.min(1, t / seconds); on.visible = true; move(k, on, t); on.updateMatrixWorld(true); const c = company.step?.(o, t, who); sit(c?.who || who, c?.seats || seats, on, pose); watch(world, null, view(k, on, t));
    if (k >= 1) stop();
  };
  ctx.onClose(() => stop()); const quiet = app.on("screen", () => stop());
  let hide = null;
  try {
    await blink(() => { step(0); world.engine?.rig.snap(world.engine.player.walker); off = ctx.frame(step); });
    hide = chrome(text, app.t("Get off", "Bajar"), stop);
    await over; hide(); hide = null;
    await blink(() => {
      off(); off = null; on.position.copy(was.p); on.rotation.copy(was.r); on.visible = was.v; company.end?.(); stand(who); world.look(null);
      if (world.engine?.ctx === ctx || world.place === ctx.place) { if (back) { const s = ctx.spot(back); world.actor("player")?.place(s?.at || back); } world.engine?.rig.snap(world.engine.player.walker); }
    });
    done?.();
  } finally { company.end?.(); hide?.(); off?.(); quiet?.(); world.freeze(false); if (riding === me) riding = null; }
}

/* ---------- the Ecocat ---------- */
export const ISLES = {
  en: { icon: "speaking", name: ["English Island", "Isla de Inglés"], sub: ["A cozy bay with a blossom tree", "Una bahía con un árbol en flor"] },
  geo: { icon: "landmark", name: ["Geography Island", "Isla de Geografía"], sub: ["Presidents, flags and capitals", "Presidentes, banderas y capitales"] },
  es: { icon: "reading", name: ["Spanish Island", "Isla de Español"], sub: ["A plaza, a canal and a market", "Una plaza, un canal y un mercado"] },
  home: { icon: "home", name: ["My island", "Mi isla"], sub: ["Yours, as you like it", "Tuya, a tu gusto"] }
};
export async function ecocat(ctx, sailing) {
  const boat = await ctx.load("models/ecocat.glb"), part = (n) => boat.getObjectByName(n);
  if (part("dyn_sails")) part("dyn_sails").visible = !!sailing;
  for (const n of ["dyn_cover", "dyn_furled"]) if (part(n)) part(n).visible = !sailing;
  return boat;
}
export async function moor(ctx, { at, turn = 0, spot = "boat", mark }) {
  const { app } = ctx;
  ctx.add({ id: ctx.place + ":sail", at: spot, look: at, radius: 2.4, priority: 1, icon: "island", label: app.t("Ecocat", "Ecocat"), action: app.t("Sail", "Navegar"), mark: mark || undefined, run: () => harbour(ctx) });
  const berth = new Group(); berth.name = "berth"; berth.position.set(at[0], 0, at[1]); berth.rotation.y = turn; ctx.root.add(berth);
  try { berth.add(await ecocat(ctx)); await still(ctx, berth); } catch (e) { console.info("no Ecocat", e); }
}
/* Where to? */
export function harbour({ app, place }) {
  const to = Object.keys(ISLES).filter((k) => k !== place && app.unlocked(k));
  const s = Sheet(List(to.map((k) => ({ icon: ISLES[k].icon, title: app.t(...ISLES[k].name), sub: app.t(...ISLES[k].sub), onTap: () => { s.close(); sail(app, k); } }))), { title: app.t("Where to?", "¿A dónde vamos?") });
  return s;
}
let sailing = null;
export async function sail(app, to) {
  if (sailing) return sailing;
  const { default: world } = await import("../index.js"), from = world.place;
  return (sailing = (async () => {
    let left = false;
    if (!world.flat && !calm()) {
      let end; const over = new Promise((r) => { end = r; });
      Object.assign(voyage, { to, from, boat: "ecocat", end });
      const off = app.on("screen", () => { left = true; end(); }), hide = chrome(app.t(to === "home" ? "To my island" : "To the " + ISLES[to].name[0], to === "home" ? "Rumbo a mi isla" : "Rumbo a la " + ISLES[to].name[1]), app.t("Skip", "Saltar"), end);
      try { const there = world.open("sea", { fresh: true }).catch(() => end()); await Promise.race([over, there.then(() => over)]); } finally { off(); hide(); voyage.to = voyage.end = null; }
    }
    world.landing(to);
    if (left) return world.place === "sea" && world.open(from);
    if (to !== "home" && to !== app.side) { if (await app.setSide(to, { params: { walk: true, place: to } }) === false) await world.open(from); }
    else await app.go("home", { walk: true, place: to }, { replace: true });
  })().finally(() => { sailing = null; }));
}

export const tall = () => innerHeight > innerWidth;
/* A camera behind the boat and a little out at sea, so the island is always beyond it. It takes the bends slowly. */
export function chase({ dist, pitch, lift = 0, most = 80 }) {
  let yaw = null, was = 0, side = null; // side: how far round from straight behind; it doesn't jump across when she heads inland
  return (k, o, t) => {
    const back = o.rotation.y + Math.PI, out = Math.atan2(o.position.x, o.position.z), m = most * Math.PI / 180, raw = wrap(out - back), next = side === null ? raw : side + wrap(raw - side), want = back + Math.max(-m, Math.min(m, side = Math.abs(next) > 4.3 ? raw : next)), dt = Math.max(0, t - was); was = t;
    yaw = yaw === null ? want : yaw + wrap(want - yaw) * (1 - Math.exp(-1.1 * dt));
    return { at: [o.position.x, 0.4, o.position.z], dist: dist * (tall() ? 0.92 : 1), pitch, yaw: yaw * 180 / Math.PI, lift };
  };
}

/* ---------- the bikes ----------
   Lent at a rack: "Ride" gets on, then she steers as always, only faster, and "Get off" is the button wherever nothing else is near.
   The bike goes back to its rack by itself. */
export async function bikes(ctx, { spot, at, turn = 0 }) {
  const { app, world } = ctx; let bike, on = null, shut = false; ctx.onClose(() => { shut = true; });
  if (world.engine?.spec?.later) await new Promise((r) => { const off = world.on("later", () => { off(); r(); }); setTimeout(() => { off(); r(); }, 9000); }); // the island itself first
  if (shut) return;
  try { bike = (await ctx.load("models/rides.glb")).getObjectByName("dyn_bike"); await one(bike); } catch (e) { return; }
  const rack = () => { ctx.root.add(bike); bike.position.set(at[0], ctx.height(...at), at[1]); bike.rotation.set(0, turn, 0.12); ctx.dirty(); };
  const off = () => {
    if (!on) return; const { me, was, stop, gone } = on; on = null; stop(); gone(); Object.assign(me.walker, was); me.group.rotation.z = 0;
    if (me.model) { me.model.object.position.y = 0; me.model.hold?.(null); } company.bike?.(false); if (!me.gone) rack();
  };
  rack(); ctx.onClose(off);
  ctx.add({ id: ctx.place + ":bike", at: spot, look: at, radius: 1.7, icon: "play", label: app.t("Bike", "Bici"), action: app.t("Ride", "Pasear"), when: () => !on, run() {
    const me = world.actor("player"), w = me.walker, was = { walk: w.walk, run: w.run }; let lean = 0;
    w.walk = was.walk * 1.7; w.run = was.run * 1.55; me.group.add(bike); bike.position.set(0, 0, 0); bike.rotation.set(0, 0, 0);
    if (me.model) { me.model.object.position.y = 0.3; me.model.hold?.("sit"); }
    const stop = ctx.frame((dt) => { lean += (Math.max(-0.2, Math.min(0.2, -w.turn * 0.09 * Math.min(1, w.speed / 3))) - lean) * Math.min(1, dt * 6); me.group.rotation.z = lean; });
    const gone = ctx.add({ id: ctx.place + ":bike-off", at: "player", radius: 9, priority: -4, mark: [0, -60, 0], icon: "walk", label: app.t("Bike", "Bici"), action: app.t("Get off", "Bajar"), when: () => !!on, run: off });
    on = { me, was, stop, gone }; company.bike?.(true);
  } });
}
