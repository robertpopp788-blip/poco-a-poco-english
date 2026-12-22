/* The world's front door. Small on purpose: it's in the first screen, and has no three.js in it. README.md in this folder explains places,
   things to do, people and light. The engine loads when a place opens; calls made before that wait for it.
   If 3D can't run here, `world.flat` is true and engine/flat.js shows the same things to do as buttons on the drawn picture. */
import app from "../core/app.js";
import { cover } from "./engine/cover.js";
import { fetchModel, life, unpacker } from "./engine/fetch.js";

const PLACES = {
  en: () => import("./places/en.js"), geo: () => import("./places/geo.js"), es: () => import("./places/es.js"),
  home: () => import("./places/home.js"), house: () => import("./places/house.js"), sea: () => import("./places/sea.js"),
  tavern: () => import("./places/tavern.js"), bunks: () => import("./places/bunks.js"), test: () => import("./places/test.js")
};
const ISLAND = new Set(["en", "geo", "es"]); // their model is models/<name>.glb: no need to wait for the code to say so
const MOOD = { en: "cozy", home: "cozy", house: "indoor", tavern: "indoor", bunks: "indoor", geo: "fiesta", es: "talavera", sea: "sea" };
const things = new Map(), events = new Map(), makers = new Map(), reasons = new Set();
const stood = new Map(); // where she was in each place, to put her back there
let engine = null, guest = null, loading = null, place = null, opening = null, sheet = null, flat = null, inset = { top: 0, right: 0, bottom: 0, left: 0 };

/* Leaving: the sea and a friend's island don't count. */
const remember = () => { const w = engine?.live && place && place !== "sea" && !guest && engine.player?.walker; if (w) stood.set(place, { at: [w.x, w.z], turn: w.heading }); };
const host = () => document.getElementById("world") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "world" }));
const emit = (e, data) => { for (const f of [...(events.get(e) || [])]) { try { f(data); } catch (x) { console.error("world " + e, x); } } };
export const accent = () => getComputedStyle(document.body).getPropertyValue("--main").trim() || "#c21d58";

const early = { me: [] }; // she herself, asked for before the place is ready for her
const shell = {
  app, things, emit, accent: () => accent(), frozen: false, goal: null, touch: null,
  models: { make: (kind, o) => (kind === "player" && !o?.look && early.me ? early.me.splice(0)[0] : null) ?? makers.get(kind)?.(o) ?? null, define: (kind, make) => { makers.set(kind, make); } },
  cover(on) { if (on) sheet = sheet || cover(host(), MOOD[place]); else if (sheet) { sheet.lift(); sheet = null; } },
  /* 3D can't run here (any more). Everything keeps working on the drawn picture. */
  fail(error) {
    console.warn("The 3D world can't run here:", error); world.flat = true; engine = null; host().querySelectorAll(".w-hud, .w-cv").forEach((x) => x.remove());
    shell.cover(true); flatten(); emit("fail", { error }); app.emit("world:flat", { place });
  },
  get world() { return world; }
};
async function flatten() { flat = flat || await import("./engine/flat.js"); flat.draw({ host: host(), things, place, inset }); }
function start() {
  return loading = loading || import("./engine/engine.js").then(async (m) => {
    m.early(ISLAND.has(place) && glbOf(place)); await new Promise((r) => setTimeout(r)); // the unpackers get going while the graphics card is set up
    engine = new m.Engine(host(), shell); engine.rig.inset = inset; engine.hud.setInset(inset); engine.guide.tint(accent());
    for (const w of reasons) engine.hold(w, true);
    return engine;
  }).catch((e) => { loading = null; throw e; });
}
const glbOf = (name) => `models/${name}.glb`;
/* Files that will be needed, before anybody asks: nothing runs yet. */
function load(name, later) { unpacker().catch(() => {}); if (ISLAND.has(name) && !later) fetchModel(glbOf(name)).catch(() => {}); if (makers.has("player")) fetchModel(`models/actors/${app.me === "boy" ? "boy" : "girl"}.glb`).catch(() => {}); }
async function show(name, o) {
  if (!world.flat && !engine) { start().catch(() => {}); load(name); if (!early.me.length) { const me = makers.get("player")?.(); me?.catch?.(() => {}); early.me = me ? [me] : []; } } // everything at once: the engine, the place, its model, and she
  const spec = await PLACES[name]();
  const without = async () => { try { await spec.build?.(flatCtx(name)); } catch (e) { /* it wanted 3D */ } await flatten(); app.emit("world", { place: name }); };
  if (spec.before) { await Promise.race([spec.before(o), new Promise((r) => setTimeout(r, 4000))]).catch(() => {}); if (place !== name) return; } // whose island it is
  if (world.flat) return without();
  const file = typeof spec.glb === "function" ? spec.glb(app) : spec.glb;
  if (file && !engine) fetchModel(file).catch(() => {});
  let e;
  try { e = await start(); } catch (x) {
    if (/import|fetch|load/i.test(String(x.message)) && !/webgl/i.test(String(x.message))) throw x;
    shell.fail(x); return without();
  }
  if (place !== name) return;
  const ok = await e.open(name, spec, { ...o, progress: (p) => sheet?.progress(p) });
  if (!ok || place !== name) return;
  if (shell.goal) e.setGoal(shell.goal, shell.goalName);
  shell.cover(false); emit("ready", { place: name }); app.emit("world", { place: name });
}

/* Opening never hangs: when nothing arrives and nothing gets done for a while (or a file really doesn't come), the picture says so and offers to try again. */
const SILENCE = 25; let doubt = false; // seconds; once its code stayed away, a few are enough to say so again
function silence() {
  let was = -1, n = 0, t; const p = new Promise((_, no) => { t = setInterval(() => { if (document.hidden) return; const now = life.at + performance.getEntriesByType("resource").length; if (now !== was) { was = now; n = 0; } else if (++n >= (doubt && !engine ? 3 : SILENCE)) no(new Error("The island doesn't load")); }, 1000); });
  p.catch(() => {}); return { p, stop: () => clearInterval(t) };
}
async function arrive(name, o) {
  const mine = sheet, watch = silence();
  try { await Promise.race([show(name, o), watch.p]); }
  catch (x) {
    if (place === name && sheet === mine) {
      place = null; doubt = !engine; engine?.close();
      const { Button, el, words } = await import("../ui/index.js"); if (sheet !== mine || !mine) throw x;
      // Without the engine only a new start of the page asks for its code again.
      mine.stuck(el("div.w-stuck", el("div.panel", { role: "alert" }, el("p", words(app.t("The island didn’t load.", "La isla no cargó."))), Button(app.t("Try again", "Intentar de nuevo"), () => (engine ? world.open(name, o).catch(() => {}) : location.reload()), { icon: "refresh" }))));
    }
    throw x;
  } finally { watch.stop(); }
}

let own = inset; const covers = new Map(); // what the screen covers, and the panels over it for a while: name -> their inset
const world = {
  /* The game just started and this island will open in a moment: its files are on their way beside the first screen. code: the engine too. */
  warm(name, code) { if (engine || loading || world.flat || !PLACES[name]) return; const glb = () => ISLAND.has(name) && fetchModel(glbOf(name)).catch(() => {}); load(name, true); if (!code) return void glb(); PLACES[name]().catch(() => {}); import("./engine/engine.js").then(glb, glb); },
  flat: false, models: shell.models,
  get place() { return place; },
  /* Resolves when the place is on screen (or, without 3D, when its buttons are). */
  async open(name, o = {}) {
    if (!PLACES[name]) throw new Error("No such place: " + name);
    world.resume("closed");
    if (name === place && !o.fresh) {
      await opening;
      if (o.at && place === name && engine?.live) { engine.player.place(o.at); engine.rig.snap(engine.player.walker); }
      return;
    }
    if (place !== name) { remember(); if (o.at == null && !o.visit && stood.has(name)) o = { ...stood.get(name), ...o, at: stood.get(name).at }; }
    place = name; guest = o.visit || null; sheet?.lift(true); sheet = cover(host(), MOOD[name]);
    await (opening = arrive(name, o));
  },
  /* Build the open place again after something in it changed (more land, a new field). She stays where she is. */
  async refresh() {
    if (!place || world.flat) return;
    const w = engine?.player?.walker; await world.open(place, { fresh: true, at: w && [w.x, w.z], turn: w?.heading });
  },
  /* Coming by boat: she steps off at the dock, not where she stood last time. */
  landing(name) { stood.delete(name); },
  close() { if (!place) return; remember(); const was = place; place = null; engine?.close(); emit("close", { place: was }); },
  /* Stop drawing while something covers the world. Any number of reasons; it runs again when all are gone. */
  pause(why = "app") { reasons.add(why); engine?.hold(why, true); },
  resume(why = "app") { reasons.delete(why); engine?.hold(why, false); },
  add(o) {
    const t = Object.defineProperties({ radius: 1.9, priority: 0 }, Object.getOwnPropertyDescriptors(o)); things.set(t.id, t); engine?.wake(); if (world.flat) flatten();
    return () => { if (things.get(t.id) === t) { things.delete(t.id); if (world.flat) flatten(); } };
  },
  thing: (id) => things.get(id) || null,
  async walkTo(ref, o) {
    await opening?.catch(() => {});
    if (world.flat) { const t = things.get(ref); t?.run?.(t); return !!t; }
    return engine?.live ? engine.walkTo(ref, o) : false;
  },
  /* The goal: a quiet trail, a pin, an arrow when it's out of sight. null clears it. Remembered between places. */
  guide(ref, name) { shell.goal = ref || null; shell.goalName = name; if (engine?.live) engine.setGoal(ref, name); },
  /* The very first steps: a hand shows a tap on the ground, once in a lifetime of the save (S.next.walked). -> true when she has walked */
  async teach(o) { await opening?.catch(() => {}); return engine?.live ? engine.teach(o) : false; },
  follow(id) { if (engine?.live) engine.follow(id); },
  actor: (id) => engine?.actors.get(id) || null,
  say(id, text, o = {}) {
    if (!engine?.live) { app.toast(text?.main ?? text); return () => {}; }
    engine.wake(); return engine.hud.say(id, text, { name: engine.actors.get(id)?.name, ...o });
  },
  hush(id) { engine?.hud.hush(id); },
  /* Borrow the camera: { at, dist, pitch, yaw, lift, ms }, or null to give it back. */
  look(o) { if (!engine?.live) return; engine.rig.hold(o && { ...o, at: o.at && (Array.isArray(o.at) ? o.at : engine.where(o.at)) }, engine.player.walker); engine.wake(); },
  /* Pixels covered by your sheet or dock: the picture and the button move out from under it. */
  inset(i) { own = { top: 0, right: 0, bottom: 0, left: 0, ...i }; world.cover(); },
  /* The same for a panel that comes and goes (a talk, the camera): cover("talk", { bottom }) while it is open, cover("talk", null) when it closes.
     What it doesn't name stays, and afterwards everything is as the screen underneath wants it now. */
  cover(who, i) { if (who) { covers.delete(who); if (i) covers.set(who, i); } inset = Object.assign({}, own, ...covers.values()); if (engine) { engine.rig.inset = inset; engine.hud.setInset(inset); engine.wake(); } if (world.flat) flatten(); },
  freeze(on) { shell.frozen = !!on; if (engine) { engine.frozen = !!on; if (on) { engine.keys.release(); engine.player?.walker.halt(); } engine.wake(); } },
  /* Taps are yours for a while: fn(x, y) in pixels of the picture, true = taken, false = she walks there as always. The action button, the pin and the
     trail rest meanwhile. null gives everything back. */
  touch(fn) { shell.touch = fn || null; engine?.wake(); },
  /* { rain, wet, rainbow }, each 0 to 1. For tests and pictures: weather({ rain: 1, wet: 1 }) holds it, weather(null) lets it go. */
  weather(set) { const w = engine?.weather; if (set !== undefined && w) { w.held = set; engine.setTime?.(true); engine.wake(); } return w ? { ...w.now } : { rain: 0, wet: 0, rainbow: 0 }; },
  photo: () => (engine?.live ? engine.photo() : null),
  /* Hold an hour ("21:30"), or null for the real clock. */
  time(h) { if (engine) { engine.clock.set(h); if (engine.live) engine.setTime(true); engine.wake(); } },
  state: () => ({ place, ready: !!engine?.live, flat: world.flat, player: engine?.player?.at, moving: !!engine?.player?.moving, action: engine?.near?.id || null, weather: engine?.weather?.now, today: engine?.signs?.ids || [], time: engine?.time, stats: engine?.stats, ratio: engine?.quality.ratio }),
  on(e, fn) { if (!events.has(e)) events.set(e, new Set()); events.get(e).add(fn); return () => events.get(e).delete(fn); },
  get engine() { return engine; } // for the tests
};
/* build(ctx) without 3D: adding things to do works, everything else quietly does nothing. */
function flatCtx(name) {
  const nothing = new Proxy(function () {}, { get: (_, k) => (k === "then" || typeof k === "symbol" ? undefined : nothing), apply: () => nothing, construct: () => nothing, set: () => true });
  const own = { place: name, app, world, add: (o) => world.add({ place: name, ...o }), light: () => ({ darkness: 0, warmth: 0, isNight: false, phase: "day", hour: 12 }), load: async () => nothing, spot: () => null, on: world.on };
  return new Proxy(own, { get: (t, k) => (k in t ? t[k] : nothing) });
}
app.on("screen", ({ full }) => (full ? world.pause("screen") : world.resume("screen")));
app.on("covered", ({ all }) => (all ? world.pause("page") : world.resume("page"))); // screens/shell.js: a page over next to all of it (a phone)
for (const e of ["state", "day", "content", "memory", "round:end"]) app.on(e, () => engine?.news());
app.on("side", () => requestAnimationFrame(() => engine?.guide.tint(accent())));
export default world;
