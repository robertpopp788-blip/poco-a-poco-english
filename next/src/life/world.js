/* Island life in the 3D world: called each time a place is on screen (register.js). It gives the one action button something to do at the
   fields, the pens, the piers, the shops, the kitchen and everything that was put out, and lays out today's finds.
   Drawing is not done here: home.js and house.js (world/places) draw the farms, the furniture and the animals by themselves whenever an
   "island" event comes. This only asks them to leave something out while it is in the hand: redraw({ hide }).
   Everything also works without 3D (world.flat): then the next job and the doors are offered as buttons on the drawn picture. */
import { app } from "./kit.js";
import world from "../world/index.js";
import { ECO, collect, crops, farm, item, today } from "./eco.js";
import { nameOf } from "./words.js";
import { wallFree } from "./place.js";
import * as T3 from "./land/things.js";
import { Crew } from "./land/crew.js";
import { onGrass } from "./land/soil.js";
import { tidy } from "./guest.js";
import { sites, taken } from "./land/sites.js";

const DRAWN = { home: () => import("../world/places/home.js"), house: () => import("../world/places/house.js") };
let open = null; // what is running for the place on screen
export const here = () => open;

export default async function ({ place }) {
  open?.end(); open = null;
  if (!visiting()) for (const p in shown) if (p !== place && shown[p]) { shown[p] = null; DRAWN[p]().then((m) => m.show(null)); } // back to her own, before it is opened again
  await app.needEco();
  if (world.place !== place || !app.S?.eco) return;
  open = new Land(place); await open.start();
}
/* A friend's island: go("home", { place: "home", visit: id }). home.js shows theirs; nothing of it can be touched. */
let guest = null, theirs = null;
const shown = {}; // place -> whose it is drawn as (their island, their cottage)
export const friendly = () => (guest ? { id: guest, eco: theirs } : null);
const visiting = () => { const c = app.current(); return c?.name === "home" ? c.params?.visit || null : c?.name === "decorate" ? null : guest; }; // a page opened on a visit doesn't end it
const fetchIsle = async (id) => { try { const eco = (await (await app.cloud.api()).isl.visit(id))?.eco; return eco ? tidy(eco, (x) => !!item(x)) : null; } catch (e) { return null; } }; // null: their island stays empty
/* Before a place opens for a visit (world/index.js, spec.before): theirs from the first picture on, not hers for a moment. */
export async function prepare(place, id) {
  if (id !== guest || !theirs) { const eco = await fetchIsle(id); if (!eco) return; guest = id; theirs = eco; }
  const m = await DRAWN[place](); shown[place] = id; await m.show(theirs);
}

class Land {
  constructor(place) { this.place = place; this.offs = []; this.sets = new Map(); this.jobs = new T3.Jobs(); this.jobs.look(); this.ctx = world.flat ? null : world.engine?.ctx || null; this.moving = new Set(); }
  end() { this.over = true; clearTimeout(this.timer); this.offs.forEach((f) => f()); this.sets.forEach((l) => l.forEach((f) => f())); this.sets.clear(); }
  /* A named set of things to do, replaced as a whole. */
  get visiting() { return !!guest; }
  offer(name, list) {
    this.sets.get(name)?.forEach((f) => f());
    this.sets.set(name, list.map((o) => {
      const when = o.when || (() => true);
      return world.add(Object.defineProperties(o, { place: { value: this.place, enumerable: true }, when: { value: () => !!app.S?.eco && T3.outside() && when(), enumerable: true } }));
    }));
  }
  async start() {
    const { ctx, place } = this, on = (e, f) => this.offs.push(app.on(e, f));
    on("island", (e) => this.changed(e || {}));
    for (const e of ["day", "state", "eco:ready"]) on(e, () => this.soon());
    on("screen", () => this.guest());
    if (ctx) { const [{ Models }, m] = await Promise.all([import("./land/models.js"), DRAWN[place]?.()]); if (this.over) return; this.host = m; this.models = new Models(ctx, world.engine); if (place === "home") this.crew = new Crew(this); }
    await this.guest(); if (this.over) return;
    this.berth().catch((e) => console.info("no boat", e)); this.doors(); this.all(); if (ctx) { setTimeout(() => !this.over && this.finds().catch((e) => console.error("finds", e)), 400); this.extras().catch((e) => console.error("extras", e)); } // after the first look around
  }
  /* The air mail at the Geography quay, and a cake in the cottage on a companion's birthday. */
  async extras() {
    const day = this.place === "house" ? (await import("../story/events.js")).active("house").find((x) => x.id === "birthday") : null; if (this.over || guest || (this.place !== "geo" && !day)) return;
    const { airmail, cake } = await import("./land/extras.js"); if (this.over) return;
    const x = day ? await cake(this, { id: day.pet, name: nameOf(day.pet) }) : await airmail(this); if (x && !this.over) this.offer("extras", [x.thing]);
  }
  async guest() {
    const place = this.place, v = DRAWN[place] ? visiting() : null, was = guest; if (v === was && (shown[place] || null) === v) return;
    guest = v; if (v !== was) theirs = null;
    if (v && !theirs) { const eco = await fetchIsle(v); if (guest !== v) return; theirs = eco; }
    if (this.over || !DRAWN[place] || (shown[place] || null) === v) return; shown[place] = v;
    if (this.host?.show) await this.host.show(v ? theirs || {} : null); // opens the place again, and so this
  }
  /* La Reina lies at the end of your own dock, across from the Ecocat, once the deep sea is open. */
  async berth() {
    const c = this.ctx, at = this.place === "home" && !guest && app.unlocked("deepsea") && c?.spot("reina")?.at; if (!at) return;
    const boat = await c.load("models/reina.glb"); if (this.over) return; const { Box3 } = await import("three");
    boat.position.set(at[0], 0.02, at[1]); boat.rotation.y = 0; c.root.add(boat); boat.updateMatrixWorld(true); world.engine.boxes.set("bld_reina", new Box3().setFromObject(boat)); c.dirty();
  }
  /* Look again at what there is to do, once the place has drawn the change. */
  soon() { this.jobs.look(); clearTimeout(this.timer); this.timer = setTimeout(() => !this.over && this.all(), 250); }
  all() { if (this.over || !app.S?.eco) return; this.jobs.look(); this.doors(); this.tend(); this.placed(); if (this.crew && !world.flat) { this.crew.look(); this.offer("crew", this.crew.things()); } }
  doors() { this.offer("place", T3.placeThings(this.place, (n) => (this.ctx ? !!this.ctx.spot(n) : ["dock", "pier", "kitchen"].includes(n)), () => !!guest)); }

  /* ---------- the fields and the pens ---------- */
  stand(x, z, r = 0.9) { // in front of it, or beside it when something is in the way
    const c = this.ctx; if (!c) return [x, z + r];
    for (const a of [0, 0.7, -0.7, 1.5, -1.5, 2.4, -2.4, 3.1]) { const p = [x + Math.sin(a) * r, z + Math.cos(a) * r]; if (c.free(p[0], p[1], 0.32)) return p; }
    return c.nav.nearest(x, z + r) || [x, z + r];
  }
  pos(p, up = 0) { const c = this.ctx, x = +p.x, z = +p.z; return [x, (c ? c.height(x, z) || 0 : 0) + up, z]; }
  tend() {
    if (this.place !== "home") return;
    const plots = this.plots = new Map(), pens = new Map();
    if (this.host && !guest) {
      const beds = this.host.fieldsFor();
      for (const f of crops.farms()) if (f.unlocked && beds[f.key]) f.plots.forEach((p, i) => { const at = beds[f.key].plots[i]; if (at) plots.set("plot:" + (p?.id || `${f.key}:${i}`), { at, stand: beds[f.key].stand, farm: f.key, plot: { ...p } }); });
      for (const p of ECO().placed || []) if (ECO().farm?.pens?.[p.id]) pens.set("pen:" + p.id, { at: this.pos(p, 0.9), stand: this.stand(p.x, p.z, (item(p.id).r || 1) + 0.5) });
    }
    this.offer("jobs", T3.homeThings(this.jobs, { plots, pens, mail: this.ctx?.spot("mailbox") ? "mailbox" : null }, () => !!guest));
  }

  /* ---------- what was put out ---------- */
  out() { return (this.place === "home" ? (guest ? theirs : ECO())?.placed : this.place === "house" ? (guest ? theirs : ECO())?.indoor : null) || []; }
  placed() { this.offer("placed", this.host ? T3.placedThings(this.out().filter((p) => p.uid !== this.held), (p) => ({ at: this.pos(p, 0.9), stand: this.stand(p.x, p.z, (item(p.id)?.r || 0.6) + 0.45) }), () => !!guest, (p) => app.go("decorate", { id: p.id, uid: p.uid }), this.ctx) : []); }
  redraw() { return this.host?.redraw({ hide: [...this.moving, this.held].filter(Boolean) }); }

  /* ---------- what the tide brought ---------- */
  async finds() {
    if (!this.models || !["en", "es", "geo", "home"].includes(this.place) || !app.unlocked("shop") || guest) return;
    const day = today(), log = () => taken(app.S, this.place, day), h = (at, up) => [at[0], this.ctx.height(...at) + up, at[1]];
    this.shore ||= this.points();
    const list = sites(this.place, day, collect.spawnTable(this.place, this.ctx.light()), this.shore), { FIND } = await import("./land/models.js"); if (this.over) return;
    this.offer("finds", list.map((s) => T3.findThing(this.place, s, log, this.stand(s.at[0], s.at[1], 0.6), () => this.finds())));
    await this.models.finds(list.flatMap((s) => {
      const used = log()[s.key], m = FIND[s.id];
      if (s.kind === "beach") return used || !m ? [] : [{ name: m[0], color: m[1], at: h(s.at, 0.04), turn: s.turn, scale: 1.3 }];
      return used ? [{ name: "pit", at: h(s.at, 0.015), turn: s.turn }] : this.models.mound(h(s.at, 0), s.turn);
    }));
  }
  /* Places to choose from: the edge of the sand, and open grass away from doors and paths; spots called find_* and dig_* first. */
  points() {
    const c = this.ctx, g = c.nav.grid, from = T3.me()?.at || [0, 0], beach = [], fossil = [], spots = Object.entries(world.engine.spots), sure = { beach: [], fossil: [] };
    for (const [n, s] of spots) if (/^find_/.test(n)) sure.beach.push(s.at); else if (/^dig_/.test(n)) sure.fossil.push(s.at);
    const doors = spots.filter(([n]) => !/^(find|dig)_/.test(n)).map(([, s]) => s.at), things = this.out().map((p) => [+p.x, +p.z]);
    for (let x = g.x0 + 0.5; x < g.x0 + g.nx * g.step; x += 0.6) for (let z = g.z0 + 0.5; z < g.z0 + g.nz * g.step; z += 0.6) {
      const y = c.height(x, z); if (!(y > 0.05)) continue;
      const wet = y < 0.4; if (!c.free(x, z, wet ? 0.2 : 0.75)) continue;
      const n = c.nav.nearest(x, z, from); if (!n || Math.hypot(n[0] - x, n[1] - z) > 0.4) continue;
      if (doors.some((d) => Math.hypot(d[0] - x, d[1] - z) < 1.9) || things.some((d) => Math.hypot(d[0] - x, d[1] - z) < 2)) continue;
      (wet ? beach : fossil).push([+x.toFixed(2), +z.toFixed(2)]);
    }
    return { beach, fossil: onGrass(fossil, (x, z) => c.height(x, z), world.engine.scene, world.engine.thingTris), sure };
  }

  /* ---------- after an action: the place draws it, this lets it happen in between ---------- */
  async changed(e) {
    if (this.over || guest) return;
    const was = e.plot && this.plots?.get("plot:" + e.plot); this.soon();
    if (!this.models || this.place !== "home" || app.calm()) return;
    const m = this.models;
    if (e.type === "feed" && e.pen) return this.dinner(e.pen);
    if (e.type === "water") { for (const [id, s] of this.plots || []) if (e.plot ? id === "plot:" + e.plot : s.farm === e.farm) m.drops(s.at, "#8fdcf5", e.plot ? 9 : 6); return; }
    if (!was || !["pick", "clear", "plant"].includes(e.type)) return;
    const { plantOf, FIELD } = await import("../world/places/plan.js"), size = FIELD[was.farm]?.size || 1, file = this.host.CROPS;
    const show = plantOf(was.farm, e.type === "plant" ? { crop: e.crop, stage: "seed" } : was.plot); if (!show) return;
    this.moving.add(e.plot); await this.redraw();
    if (e.type === "plant") { await m.drops(was.at, "#e8c37a", 5); await m.move(file, show, was.at, 0, 0.45, (u, g) => g.scale.setScalar(size * Math.max(0.01, spring(u)))); }
    else await m.move(file, show, was.at, 0, 0.5, (u, g) => { g.position.y = was.at[1] + Math.sin(u * Math.PI * 0.6) * 0.9; g.scale.setScalar(size * (1 + 0.25 * Math.sin(u * Math.PI)) * (u < 0.7 ? 1 : (1 - u) / 0.3 + 0.001)); });
    this.moving.delete(e.plot); if (!this.over) await this.redraw();
  }
  /* Everybody jumps when dinner comes. */
  async dinner(pen) {
    const p = ECO().placed?.find((x) => x.id === pen), key = "pen:" + pen; if (!p || this.moving.has(key)) return;
    const { herd } = await import("../world/places/plan.js"), list = herd(p, farm.species[pen].animal, ECO().farm.pens[pen].animals.length); if (!list.length) return;
    this.moving.add(key); await this.redraw();
    this.models.drops(this.pos({ x: list[0].at[0], z: list[0].at[1] }), "#f2c66d");
    await Promise.all(list.map((a, i) => { const at = this.pos({ x: a.at[0], z: a.at[1] }, a.up); return this.models.move(this.host.THINGS, a.model, at, a.turn, 0.95, (u, g) => { g.scale.setScalar(a.scale || 1); g.position.y = at[1] + Math.abs(Math.sin(Math.max(0, u * 1.2 - i * 0.07) * Math.PI * 2)) * 0.28 * (1 - u); }); }));
    this.moving.delete(key); if (!this.over) await this.redraw();
  }

  /* ---------- decorating: a thing walks in front of the player until it is put down (screens/decorate.js) ---------- */
  async carry(id, uid) {
    const it = item(id), c = this.ctx, m = this.models; if (!m || !this.host) return null;
    const old = uid && this.out().find((p) => p.uid === uid), o = await m.one(this.host.FURNITURE || this.host.THINGS, "item_" + id); if (!o) return null;
    this.held = uid || null; this.placed(); await this.redraw();
    const { Group } = await import("three"), g = new Group(); o.position.set(0, 0, 0); g.add(o); c.root.add(g);
    const wall = it.hang && this.place === "house", reach = Math.max(0.9, it.r + 0.55), step = (v) => Math.round(v * 4) / 4; let rot = +old?.rot || 0, spot = null, was = null;
    const look = () => {
      const p = T3.me(); if (!p) return; let x = step(p.at[0] + Math.sin(p.heading) * reach), z = step(p.at[1] + Math.cos(p.heading) * reach), ok;
      if (wall) { // pictures go on the nearest of the two walls you can see
        if (z + 4.5 < x + 5) { x = Math.max(-4.2, Math.min(4.2, x)); z = -4.5; rot = 0; } else { x = -5; z = Math.max(-3.8, Math.min(3.2, z)); rot = Math.PI / 2; }
        ok = wallFree(id, { x, z }, uid);
      } else ok = c.free(x, z, Math.min(0.75, it.r * 0.7)) && this.room(id, x, z, uid);
      spot = { x, z, rot: +rot.toFixed(3), ok }; g.position.set(x, wall ? this.host.room?.hang ?? 2.55 : c.height(x, z) + 0.03, z); g.rotation.y = rot;
      if (was !== ok) { was = ok; this.onSpot?.(ok); }
    };
    look(); const off = c.frame(look);
    const stop = () => { off(); g.removeFromParent(); this.held = null; this.onSpot = null; c.dirty(); };
    return { get spot() { return spot; }, canTurn: !wall, turn: () => { rot = (rot + Math.PI / 4) % (Math.PI * 2); look(); world.engine.wake(); }, onSpot: (f) => { this.onSpot = f; f(was); }, stop, back: () => { stop(); if (!this.over) { this.redraw(); this.placed(); } } };
  }
  /* It is down: the camera comes close and stays on it, so buying ends with seeing it stand there. */
  async admire(uid) {
    const p = this.out().find((x) => x.uid === uid), c = this.ctx, me = T3.me(); if (!p || !c) return; const it = item(p.id), hung = it.hang && this.place === "house", y = c.height(+p.x, +p.z) || 0;
    const a = me ? Math.atan2(me.at[0] - p.x, me.at[1] - p.z) : 0, side = [0.95, -0.95].map((d) => a + d).sort((x, z) => Math.abs(x - 0.2) - Math.abs(z - 0.2))[0]; // from beside her, never over her shoulder
    // Behind it she would be seen through it (the engine keeps her visible): she walks round and stands beside it, a little in front.
    const w = me?.walker, away = (it.r || 0.6) + 0.55, beside = this.place !== "house" && w && Math.cos(a) < 0.3 && [[1, 0.35], [-1, 0.35], [0.8, 0.8], [-0.8, 0.8], [1.3, 0.5], [-1.3, 0.5]].map(([x, z]) => [+p.x + x * away, +p.z + z * away]).filter(([x, z]) => c.free(x, z, 0.25) && c.height(x, z) > 0.05).sort((m, n) => Math.hypot(m[0] - me.at[0], m[1] - me.at[1]) - Math.hypot(n[0] - me.at[0], n[1] - me.at[1]))[0];
    if (beside) { w.go(beside, { face: [+p.x, +p.z], done: () => !this.over && !app.calm() && me.play?.("cheer") }); }
    const yaw = beside ? (this.place === "home" && p.z > 2 ? -22 : beside[0] > p.x ? -14 : 14) : this.place === "house" ? (hung && p.x <= -4.9 ? 52 : 24) : Math.max(-60, Math.min(60, (side * 180) / Math.PI));
    world.look({ at: [+p.x, y + (hung ? 2.1 : 0.35 + (it.r || 0.6) * 0.3), +p.z], dist: 5.2 + (it.r || 0.6) * 3.2, pitch: this.place === "house" ? 24 : 17, yaw, ms: app.calm() ? 100 : 1500 });
    if (!beside) me?.face([+p.x, +p.z]); if (!app.calm()) { this.models?.drops([+p.x, y + 0.7, +p.z], "#ffe08a", 12); if (!beside) setTimeout(() => !this.over && me?.play?.("cheer"), 500); }
  }
  /* Nowhere to put it where she stands: she takes a few steps to where there is room. */
  async roomier(id, held) {
    const c = this.ctx, me = T3.me(), it = item(id), reach = Math.max(0.9, it.r + 0.55); if (!me || !c) return;
    const [mx, mz] = me.at; if (this.place !== "house" && c.free(mx, mz + reach, Math.min(0.75, it.r * 0.7)) && this.room(id, mx, mz + reach)) return me.face([mx, mz + 2]); // toward us, so it isn't hidden behind her
    if (held.spot?.ok) return;
    for (let r = 0.8; r < 9; r += 0.8) for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2, x = me.at[0] + Math.sin(a) * r, z = me.at[1] + Math.cos(a) * r; if (!c.free(x, z, 0.4)) continue;
      const near = c.nav.nearest(x, z, me.at); if (!near || Math.hypot(near[0] - x, near[1] - z) > 0.3) continue;
      const tx = x + Math.sin(a) * reach, tz = z + Math.cos(a) * reach;
      if (c.free(tx, tz, Math.min(0.75, it.r * 0.7)) && this.room(id, tx, tz)) return me.walkTo([x, z], { face: [tx, tz] });
    }
  }
  /* Room for it: nothing else there, and not in front of a door. */
  room(id, x, z, uid) {
    const it = item(id), r = it.r || 0.6, near = (px, pz, d) => Math.hypot(px - x, pz - z) < d;
    return !this.out().some((p) => p.uid !== uid && !item(p.id)?.rug && !it.rug && !item(p.id)?.hang && near(+p.x, +p.z, (r + (item(p.id)?.r || 0.5)) * 0.8)) && !["cottage", "door", "tavern", "bunkhouse", "mailbox"].some((n) => { const s = c0(this.ctx, n); return s && near(s[0], s[1], r + 0.5); });
  }
}
const c0 = (ctx, n) => ctx.spot(n)?.at;
const spring = (u) => 1 - Math.pow(2, -8 * u) * Math.cos(u * 11);
