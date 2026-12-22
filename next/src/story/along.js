/* Two on a ride, as in v90: when a friend here is on the carousel, the balloon, a bike ..., "Ride along" gives her the second seat, and a friend can take hers.
   The one who got on first leads. Every client moves its own copy of the vehicle by the leader's clock, so it is smooth however the packets arrive.
     mv { ..., riding: { kind, trip, guest, t, y, s } }   v90's fields; s: how long the ride takes, 0 = until they get off (the bike)
   places/trip.js asks `company` before and during a ride. A friend's ride runs through the same code as hers: the thing's own run(), without her in it. */
import app from "../core/app.js";
import world from "../world/index.js";
import { company, blink, chrome, sit, stand, watch } from "../world/places/trip.js";
import * as L from "./live.js";
import * as M from "./moves.js";

const KINDS = ["carousel", "swing", "zipline", "balloon", "trajinera", "kayak", "bike"], ONE = new Set(["swing"]), PAIR = { zipline: [[-.37, -1.92, 0], [.37, -1.92, 0]] };
const t = app.t, kindOf = (o) => (o.back === "zip_end" ? "zipline" : o.back), player = () => world.actor("player"), pet = () => world.actor("pet"), hide = (a, on) => { if (a) a.hidden = on; };
const num = (v, lo, hi) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0);
export const read = (r) => (r && typeof r === "object" && KINDS.includes(r.kind) ? { kind: r.kind, trip: Math.floor(num(r.trip, 0, 0xffffffff)), guest: !!r.guest, t: num(r.t, 0, 3600), y: num(r.y, -5, 40), s: r.kind === "bike" ? 0 : num(r.s, 1, 120) || 20 } : null);

let mine = null; // her own ride: { kind, trip, guest, t, s, lead?: the friend she is with, stop? }
const ghosts = new Map(), waits = new Map(); // the rides of friends, by friend; who a thing is started for, by kind
const isHere = (f) => L.friend(f.id) === f && !!f.actor, guestOf = (trip) => L.friends().find((f) => f.ride?.guest && f.ride.trip === trip) || null, leadOf = (kind) => L.friends().find((f) => f.ride?.kind === kind && !f.ride.guest) || null;
export const now = () => mine && { kind: mine.kind, trip: mine.trip, guest: mine.guest, t: +mine.t.toFixed(2), y: +(player()?.group.position.y || 0).toFixed(2), s: +mine.s.toFixed(1) };
const newTrip = () => Math.floor(Math.random() * 0xffffffff);

/* ---------- what trip.js asks ---------- */
company.ride = (ctx, o) => {
  const kind = kindOf(o), id = waits.get(kind);
  if (id) { waits.delete(kind); const f = L.friend(id); return { done: f?.ride?.kind === kind && !f.ride.guest ? ghost(ctx, o, kind, f) : undefined }; }
  const lead = leadOf(kind); if (lead && ghosts.has(lead.id)) { hop(lead); return {}; } // somebody is on it: sit down with them
  return null;
};
company.step = (o, at, who) => {
  mine ||= { kind: kindOf(o), trip: newTrip(), guest: false, t: 0, s: o.seconds }; mine.t = at;
  const f = !ONE.has(mine.kind) && (guestOf(mine.trip) || leadOf(mine.kind)); hide(pet(), !!f); // both got on at the same moment: they share it too
  return f ? { who: [who[0], f.actor], seats: PAIR[mine.kind] } : null;
};
company.end = () => { if (!mine || mine.guest) return; const f = guestOf(mine.trip) || leadOf(mine.kind); mine = null; hide(pet(), false); if (f) stand([f.actor]); };
company.bike = (on) => { if (on) mine = { kind: "bike", trip: newTrip(), guest: false, t: 0, s: 0 }; else if (mine && !mine.guest) mine = null; };

/* ---------- friends getting on and off ---------- */
/** A friend's packet. -> true while the vehicle carries them, so they don't walk */
export function got(f, r) {
  const was = f.ride; if (!r && !was) return false;
  const other = !r || !was || was.trip !== r.trip || was.guest !== r.guest || was.kind !== r.kind; if (was && other) off(f, was);
  f.ride = r && { ...r, at: performance.now() }; if (r && other) on(f);
  return !!r && (r.kind !== "bike" || r.guest);
}
function on(f) {
  const { kind, guest } = f.ride; M.rest(f.actor); f.actor.walker.halt(); if (guest) return hide(f.pet, true); if (kind === "bike") return pedal(f);
  if (!f.offer) offer(f);
  const thing = world.thing(`${world.place}:${kind}`); if (!thing || (mine && !mine.guest && mine.kind === kind) || waits.has(kind) || [...ghosts.values()].some((g) => g.kind === kind)) return;
  waits.set(kind, f.id); const drop = () => { if (waits.get(kind) === f.id) waits.delete(kind); }; setTimeout(drop, 8000); Promise.resolve(thing.run()).catch(drop);
}
function off(f, was) {
  f.ride = null; f.offer?.(); f.offer = null; hide(f.pet, false); ghosts.get(f.id)?.end(); f.bike?.(); f.bike = null; if (f.actor) stand([f.actor]);
  if (mine?.lead === f && mine.trip === was.trip) mine.stop();
}
/* Beside the ride her button is for joining them, wherever they are on their round; further away for what is nearest. */
function offer(f) { f.offer = world.add({ id: "along:" + f.id, place: world.place, at: f.actor.id, radius: 9, get priority() { const s = world.engine?.spots?.[f.ride?.kind]?.at, p = world.engine?.player?.at; return s && p && Math.hypot(s[0] - p[0], s[1] - p[1]) < 3.5 ? 9 : 1.5; }, icon: "play", label: f.name, action: t("Ride along", "Acompañar"), when: () => !mine && !!f.ride && !ONE.has(f.ride.kind) && !guestOf(f.ride.trip), run: () => hop(f) }); }

/* A friend's ride, seen from here. Ends when they get off. */
function ghost(ctx, o, kind, f) {
  const { on, seats, move, pose = "sit" } = o, was = { p: on.position.clone(), r: on.rotation.clone(), v: on.visible }, trip = f.ride.trip; let at = f.ride.t, sat = [];
  return new Promise((done) => {
    const g = { kind, o, ctx, end() { if (ghosts.get(f.id) !== g) return; ghosts.delete(f.id); stop(); world.engine?.closers.delete(g.end); on.position.copy(was.p); on.rotation.copy(was.r); on.visible = was.v; stand(sat.filter((a) => !a.gone)); if (mine?.lead === f) mine.stop(); done(); } };
    const stop = ctx.frame((dt) => {
      const r = f.ride; if (!isHere(f) || r?.trip !== trip) return g.end();
      const age = (performance.now() - r.at) / 1000, aim = r.t + age; if (age > 9 || aim > r.s + 3) return g.end();
      at += dt; at += (aim - at) * Math.min(1, dt * 3); const k = Math.max(0, Math.min(1, at / r.s)), her = mine?.lead === f, two = her ? player() : guestOf(trip)?.actor || null;
      on.visible = true; move(k, on, at); on.updateMatrixWorld(true); if (!ONE.has(kind)) hide(f.pet, !!two);
      const now = [f.actor, two || f.pet].filter(Boolean); stand(sat.filter((a) => !now.includes(a) && !a.gone)); sit(sat = now, (two && PAIR[kind]) || seats, on, pose);
      if (her) { mine.t = at; watch(world, null, o.view(k, on, at)); } world.engine?.wake();
    });
    ctx.onClose(g.end); ghosts.set(f.id, g);
  });
}
/* A friend's bike: it goes with them, and they ride as fast as she would. */
async function pedal(f) {
  const a = f.actor, w = a.walker, was = { walk: w.walk, run: w.run }, ctx = world.engine.ctx; let bike = null, over = false; if (!f.offer) offer(f);
  f.bike = () => { over = true; bike?.removeFromParent(); Object.assign(w, was); if (a.model) { a.model.object.position.y = 0; a.model.hold?.(null); } };
  w.walk = was.walk * 1.7; w.run = was.run * 1.55; const got = (await ctx.load("models/rides.glb")).getObjectByName("dyn_bike"); await a.ready; if (over || a.gone || !got) return;
  bike = got; bike.position.set(0, 0, 0); bike.rotation.set(0, 0, 0); a.group.add(bike); if (a.model) { a.model.object.position.y = .3; a.model.hold?.("sit"); } world.engine.wake();
}
/* The second one on a bike sits behind the first. */
function behind(lead, a) {
  const { x, y, z } = lead.group.position, h = lead.group.rotation.y, p = a.group.position; p.set(x - Math.sin(h) * .52, y + .3, z - Math.cos(h) * .52); a.group.rotation.set(0, h, 0);
  if (a.posed !== "sit") { a.posed = "sit"; a.model?.hold?.("sit"); }
  if (a === player()) Object.assign(a.walker, { x: p.x, z: p.z, y, heading: h });
}
function bikes() {
  for (const f of L.friends()) if (f.ride?.kind === "bike" && f.ride.guest) { const lead = mine && !mine.guest && mine.trip === f.ride.trip ? player() : L.friends().find((x) => x.ride?.trip === f.ride.trip && !x.ride.guest)?.actor; if (lead) behind(lead, f.actor); }
  if (mine?.kind === "bike") { mine.t = Math.min(3600, mine.t + 1 / 60); if (mine.guest && isHere(mine.lead)) { behind(mine.lead.actor, player()); world.engine.wake(); } }
}

/* ---------- she takes the second seat ---------- */
export async function hop(f) {
  const r = f.ride, g = ghosts.get(f.id), e = world.engine, ctx = e?.ctx, p = player(); if (mine || !r || !p || (!g && r.kind !== "bike")) return;
  if (ONE.has(r.kind)) return void app.toast(t("There's only one seat here.", "Aquí solo hay un lugar.")); if (guestOf(r.trip)) return void app.toast(t("Both seats are taken.", "Los dos lugares están ocupados."));
  let stop; const over = new Promise((done) => { stop = done; }), me = { kind: r.kind, trip: r.trip, guest: true, t: r.t, s: r.s, lead: f, stop }, quiet = app.on("screen", stop); ctx.onClose(stop); let bar = null;
  M.rest(p); p.walker.halt(); world.freeze(true); e.hud.hush();
  try {
    await blink(() => { if (f.ride?.trip === r.trip) mine = me; else stop(); hide(pet(), true); }); bar = chrome(t(`Riding with ${f.name}`, `De paseo con ${f.name}`), t("Get off", "Bajar"), stop);
    await over; bar(); bar = null;
    await blink(() => {
      mine = null; hide(pet(), false); stand([p]); world.look(null); if (e.ctx !== ctx) return;
      const s = (g && ctx.spot(g.o.back)?.at) || f.actor?.at || p.at, at = e.nav.nearest(s[0] + .8, s[1] + .3, s) || s; p.place(at); const c = pet(); if (c) c.place(e.nav.nearest(at[0] - .8, at[1] + .4, at) || at); e.rig.snap(p.walker);
    });
  } finally { bar?.(); mine = null; hide(pet(), false); quiet?.(); e.closers.delete(stop); world.freeze(false); }
}

export function start() {
  const e = world.engine; if (!e?.live) return () => {}; e.frameSubs.add(bikes);
  const stop = L.on((x) => { if (x.type === "gone") for (const [id, g] of [...ghosts]) if (id === x.id) g.end(); });
  return () => { e.frameSubs.delete(bikes); stop(); [...ghosts.values()].forEach((g) => g.end()); waits.clear(); mine?.stop?.(); };
}
