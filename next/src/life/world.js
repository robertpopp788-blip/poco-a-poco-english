/* Island life in the 3D world: called each time a place is on screen (register.js). It puts the plants on the fields, the things the player
   owns where they stand, and today's finds on the beach, and gives the one action button something to do at each of them.
   Where the place draws its own farms and things (home.js and house.js: `draws`), this only adds what a hand does and what it moves.
   Everything also works without 3D (world.flat): then only the next job and the doors are offered, as buttons on the drawn picture. */
import { app } from "./kit.js";
import world from "../world/index.js";
import { ECO, collect, crops, item, today } from "./eco.js";
import * as T3 from "./land/things.js";
import { sites, taken } from "./land/sites.js";

let open = null; // what is running for the place on screen
export const here = () => open;

export default async function ({ place }) {
  open?.end(); open = null;
  await app.needEco();
  if (world.place !== place || !app.S?.eco) return;
  open = new Land(place); await open.start();
}
/* A friend's island: go("home", { place: "home", visit: id }). Their things are shown, nothing of it can be touched. */
let guest = null;
const visiting = () => { const c = app.current(); return c?.name === "home" ? c.params?.visit || null : null; };

class Land {
  constructor(place) { this.place = place; this.offs = []; this.sets = new Map(); this.jobs = new T3.Jobs(); this.jobs.look(); this.ctx = world.flat ? null : world.engine?.ctx || null; this.eco = ECO(); }
  end() { this.over = true; this.offs.forEach((f) => f()); this.sets.forEach((l) => l.forEach((f) => f())); this.sets.clear(); }
  /* A named set of things to do, replaced as a whole. Getters stay alive: the next job and the companions move about. */
  offer(name, list) {
    this.sets.get(name)?.forEach((f) => f());
    this.sets.set(name, list.map((o) => {
      const when = o.when || (() => true), off = world.add({ ...o, place: this.place, when: () => T3.outside() && when() }), t = world.thing(o.id);
      for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(o))) if (d.get && k !== "when") Object.defineProperty(t, k, d);
      return off;
    }));
  }
  async start() {
    const { ctx, place } = this, on = (e, f) => this.offs.push(app.on(e, f));
    on("island", (e) => this.changed(e || {}));
    for (const e of ["day", "state", "eco:ready"]) on(e, () => this.all());
    on("screen", () => this.guest());
    this.offer("place", T3.placeThings(place, (n) => (ctx ? !!ctx.spot(n) : ["dock", "pier", "kitchen"].includes(n))));
    if (ctx) {
      const own = { home: () => import("../world/places/home.js"), house: () => import("../world/places/house.js") }[place];
      const [{ Models }, { layout }, m] = await Promise.all([import("./land/models.js"), import("./land/layout.js"), own?.()]); if (this.over) return;
      this.host = m?.draws ? m : null; this.models = new Models(ctx, world.engine, this.host);
      this.layout = place === "home" ? await layout(ECO().land?.size || 1, ctx.height, crops.farms()) : {};
      if (this.over) return;
    }
    await this.guest(true); await this.all();
  }
  async guest(quiet) {
    const v = this.place === "home" ? visiting() : null; if (v === guest && !quiet) return;
    guest = v; this.eco = ECO();
    if (v) { try { const api = await app.cloud.api(), isle = await api.isl.visit(v); if (guest === v && isle?.eco) this.eco = isle.eco; } catch (e) { /* their island stays empty */ } }
    if (this.host?.show && (v || !quiet)) return this.host.show(v ? this.eco : null); // it opens the place again, and so this
    if (!quiet) await this.all();
  }
  async all() { if (this.over || !app.S?.eco) return; if (!guest) this.eco = ECO(); this.jobs.look(); this.home(); await Promise.all([this.fields(), this.placed()]).catch((e) => console.error("island life", e)); await this.finds().catch((e) => console.error("finds", e)); }

  /* ---------- what to do at home ---------- */
  stand(x, z, r = 0.9) { // in front of it, or beside it when something is in the way
    const c = this.ctx; if (!c) return [x, z + r];
    for (const a of [0, 0.7, -0.7, 1.5, -1.5, 2.4, -2.4, 3.1]) { const p = [x + Math.sin(a) * r, z + Math.cos(a) * r]; if (c.free(p[0], p[1], 0.32)) return p; }
    return c.nav.nearest(x, z + r) || [x, z + r];
  }
  home() {
    if (this.place !== "home") return;
    const plots = new Map(), pens = new Map();
    if (this.ctx) {
      for (const f of crops.farms()) if (f.unlocked !== false) f.plots.forEach((p, i) => { const at = this.layout[f.key]?.plots[i]; if (at) plots.set("plot:" + (p?.id || `${f.key}:${i}`), { at, stand: this.stand(at[0], at[2], 0.75) }); });
      for (const p of this.eco.placed || []) if (this.eco.farm?.pens?.[p.id]) pens.set("pen:" + p.id, { at: this.pos(p, 0.9), stand: this.stand(p.x, p.z, (item(p.id).r || 1) + 0.5) });
    }
    this.offer("jobs", T3.homeThings(this.jobs, { plots, pens }, () => !!guest));
  }

  /* ---------- the fields ---------- */
  async fields() {
    if (!this.models || this.place !== "home") return;
    const list = [], busy = this.busy ||= new Set(), mine = !this.host, farms = guest ? crops.core.view(this.eco, today()) : crops.farms();
    this.stages = new Map();
    for (const f of farms) {
      const L = this.layout[f.key]; if (!L || !f.unlocked) continue;
      f.plots.forEach((p, i) => {
        const at = L.plots[i]; if (!at) return; const id = p.id || `${f.key}:${i}`, y = L.soil ? 0.2 : 0;
        const base = [at[0], at[1] + y, at[2]]; this.stages.set(id, { at: base, crop: p.crop, stage: p.stage, farm: f.key, plot: p }); if (!mine) return;
        if (L.soil && f.kind !== "fish") list.push({ kind: "crop", name: f.key === "mushrooms" ? "bed_log" : "bed_soil", at });
        if (p.watered && f.kind !== "fish") list.push(this.models.wet(base));
        if (p.crop && !busy.has(id)) list.push({ kind: "crop", name: this.cropName(p.crop, p.stage), at: base, scale: 0.95 });
      });
      if (mine && f.sprinkler > 1) { const a = L.plots[0]; list.push({ kind: "crop", name: "sprinkler" + f.sprinkler, at: L.sprinkler || [a[0] - 0.62, a[1], a[2] - 0.62] }); }
    }
    if (mine) return this.models.still("fields", list);
    await this.host.redraw({ hide: [...busy, this.held].filter(Boolean) });
  }
  cropName(crop, stage) { stage = stage === "dead" ? "wilted" : stage; return this.host && ["seed", "sprout", "wilted"].includes(stage) ? "crop_" + stage : `crop_${crop}_${stage}`; }

  /* ---------- what was put out ---------- */
  pos(p, up = 0) { const c = this.ctx, [x, z] = [+p.x, +p.z]; return c ? [x, c.height(x, z) + up, z] : [x, up, z]; }
  out() { return (this.place === "home" ? this.eco.placed : this.place === "house" ? this.eco.indoor : null) || []; }
  async placed() {
    if (this.place !== "home" && this.place !== "house") return;
    const all = this.out().filter((p) => p.uid !== this.held && item(p.id)?.r);
    this.offer("placed", this.ctx ? T3.placedThings(all, (p) => ({ at: this.pos(p, 0.9), stand: this.stand(p.x, p.z, (item(p.id).r || 0.6) + 0.45) }), () => !!guest, (p) => app.go("decorate", { id: p.id, uid: p.uid })) : []);
    if (!this.models) return;
    if (this.host) return this.host.redraw({ hide: [...(this.busy || []), this.held].filter(Boolean) });
    const { FLAT } = await import("./land/models.js"); if (this.over) return;
    this.ctx.block("life", all.filter((p) => !FLAT.includes(p.id)).map((p) => [+p.x, +p.z, Math.max(0.2, item(p.id).r * 0.78)]));
    const list = all.map((p) => ({ kind: "item", name: "item_" + p.id, at: this.pos(p), turn: +p.rot || 0 }));
    for (const p of all) {
      const pen = this.eco.farm?.pens?.[p.id]; if (!pen || this.hopping === p.id) continue;
      list.push(...this.herd(p, pen));
    }
    await this.models.still("placed", list);
  }
  /* The animals stand before their house, each a little their own way. */
  herd(p, pen) {
    const r = (item(p.id).r || 1) + 0.35, rot = +p.rot || 0;
    return pen.animals.map((a, i) => { const k = rot + (i - (pen.animals.length - 1) / 2) * 0.62, x = +p.x + Math.sin(k) * r, z = +p.z + Math.cos(k) * r; return { kind: "item", name: "item_" + this.species(p.id), at: this.pos({ x, z }), turn: k + (i % 2 ? 0.7 : -0.5), scale: 0.9 }; });
  }
  species(pen) { return { coop: "chicken", duckhouse: "duck", hutch: "rabbit", sheeppen: "sheep", goatpen: "goat", pigsty: "pig", barn: "cow" }[pen] || pen; }

  /* ---------- what the tide brought ---------- */
  async finds() {
    if (!this.models || !["en", "es", "geo", "home"].includes(this.place) || !app.unlocked("shop") || guest) return;
    const day = today(), log = () => taken(app.S, this.place, day), light = this.ctx.light();
    this.shore ||= this.points();
    const list = sites(this.place, day, collect.spawnTable(this.place, light), this.shore), { FIND } = await import("./land/models.js"); if (this.over) return;
    this.offer("finds", list.map((s) => T3.findThing(this.place, s, log, this.stand(s.at[0], s.at[1], 0.6), () => this.finds())));
    await this.models.still("finds", list.flatMap((s) => {
      const y = this.ctx.height(...s.at), at = (dy) => [s.at[0], y + dy, s.at[1]], used = log()[s.key];
      if (s.kind === "beach") { const m = FIND[s.id]; return used || !m ? [] : [{ kind: "find", name: m[0], color: m[1], at: at(0.04), turn: s.turn, scale: 1.3 }]; }
      return used ? [{ kind: "find", name: "pit", at: at(0.015), turn: s.turn }] : this.models.mound(at(0), s.turn);
    }));
  }
  /* Places to choose from: the edge of the sand, and open grass away from doors and paths; spots called find_* and dig_* first. */
  points() {
    const c = this.ctx, g = c.nav.grid, from = me0(), beach = [], fossil = [], spots = Object.entries(world.engine.spots), sure = { beach: [], fossil: [] };
    for (const [n, s] of spots) if (/^find_/.test(n)) sure.beach.push(s.at); else if (/^dig_/.test(n)) sure.fossil.push(s.at);
    const doors = spots.filter(([n]) => !/^(find|dig)_/.test(n)).map(([, s]) => s.at), fields = Object.values(this.layout).flatMap((f) => f.plots);
    for (let x = g.x0 + 0.5; x < g.x0 + g.nx * g.step; x += 0.6) for (let z = g.z0 + 0.5; z < g.z0 + g.nz * g.step; z += 0.6) {
      const y = c.height(x, z); if (!(y > 0.05)) continue;
      const wet = y < 0.4; if (!c.free(x, z, wet ? 0.2 : 0.75)) continue;
      const n = c.nav.nearest(x, z, from); if (!n || Math.hypot(n[0] - x, n[1] - z) > 0.4) continue;
      if (doors.some((d) => Math.hypot(d[0] - x, d[1] - z) < 1.9) || fields.some((d) => Math.hypot(d[0] - x, d[2] - z) < 1.6)) continue;
      (wet ? beach : fossil).push([+x.toFixed(2), +z.toFixed(2)]);
    }
    return { beach, fossil, sure };
  }

  /* ---------- after an action ---------- */
  async changed(e) {
    if (this.over || guest) return;
    if (e.type === "buy" && this.place === "home" && !world.flat && !this.host && (e.farm && e.big || item(e.id)?.size)) return world.refresh(); // more land
    const was = e.plot && this.stages?.get(e.plot); this.jobs.look();
    if (["buy", "place", "away", "hire", "fire", "follow"].includes(e.type)) this.home();
    if (e.type === "place" || e.type === "away" || (e.type === "buy" && this.eco.farm?.pens?.[e.pen])) this.placed();
    if (!this.models || this.place !== "home") return;
    const m = this.models;
    if (e.type === "feed" && e.pen) { const p = this.eco.placed?.find((x) => x.id === e.pen); if (p) { m.drops(this.pos({ x: +p.x + Math.sin(+p.rot || 0) * 1.6, z: +p.z + Math.cos(+p.rot || 0) * 1.6 }), "#f2c66d"); this.hop(p); } return; }
    if (!["pick", "water", "plant", "clear"].includes(e.type)) return;
    if (e.type === "water" && !e.plot) { for (const [id, s] of this.stages) if (id.startsWith(e.farm + ":")) m.drops(s.at, "#8fdcf5", 6); return this.fields(); }
    const plot = e.plot; if (!was) return this.fields();
    if (e.type === "water") { m.drops(was.at, "#8fdcf5"); return this.fields(); }
    this.busy.add(plot); await this.fields();
    if (e.type === "plant") { await m.drops(was.at, "#e8c37a", 5); await m.move("crop", this.cropName(e.crop, "seed"), was.at, 0, 0.45, (u, g) => g.scale.setScalar(0.95 * spring(u))); }
    else if (was.crop) await m.move("crop", this.cropName(was.crop, was.stage), was.at, 0, 0.5, (u, g) => { g.position.y = was.at[1] + Math.sin(u * Math.PI * 0.6) * 0.9; g.scale.setScalar(0.95 * (1 + 0.25 * Math.sin(u * Math.PI)) * (u < 0.7 ? 1 : (1 - u) / 0.3 + 0.001)); });
    this.busy.delete(plot); await this.fields();
  }
  /* Everybody jumps when dinner comes. */
  async hop(p) {
    if (app.calm() || this.hopping || this.host) return; this.hopping = p.id; const list = this.herd(p, this.eco.farm.pens[p.id]); await this.placed();
    await Promise.all(list.map((a, i) => this.models.move("item", a.name, a.at, a.turn, 0.9, (u, g) => { g.scale.setScalar(0.9); g.position.y = a.at[1] + Math.abs(Math.sin(Math.max(0, u * 1.2 - i * 0.07) * Math.PI * 2)) * 0.28 * (1 - u); })));
    this.hopping = null; await this.placed();
  }

  /* ---------- decorating: a thing walks in front of the player until it is put down (screens/decorate.js) ---------- */
  async carry(id, uid) {
    const it = item(id), c = this.ctx, m = this.models; if (!m) return null;
    this.held = uid || null; await this.placed();
    const old = uid && this.out().find((p) => p.uid === uid), o = await m.one("item", "item_" + id); if (!o) return null;
    const { Group } = await import("three"), g = new Group(); g.add(c.paint(o)); c.root.add(g);
    let hang = it.hang && this.place === "house", rot = +old?.rot || 0, spot = null, was = null; const reach = Math.max(0.9, it.r + 0.55), step = (v) => Math.round(v * 4) / 4;
    const look = () => {
      const p = T3.me(); if (!p) return; const x = step(p.at[0] + Math.sin(p.heading) * reach), z = step(p.at[1] + Math.cos(p.heading) * reach);
      let ok = true, at = [x, z];
      if (hang) { const north = Math.abs(z + 4.5) < Math.abs(x + 5); at = north ? [Math.max(-4.2, Math.min(4.2, x)), -4.5] : [-5, Math.max(-3.8, Math.min(3.2, z))]; rot = north ? 0 : Math.PI / 2; ok = !this.out().some((o) => o.uid !== uid && item(o.id)?.hang && Math.hypot(o.x - at[0], o.z - at[1]) < 1.1); } // pictures go on a wall
      else ok = c.free(x, z, Math.min(0.75, it.r * 0.7)) && this.clear(id, x, z, uid);
      spot = { x: at[0], z: at[1], rot: +rot.toFixed(3), ok }; g.position.set(at[0], hang ? 0 : c.height(x, z) + 0.03, at[1]); g.rotation.y = rot;
      if (was !== ok) { was = ok; this.onSpot?.(ok); }
    };
    look(); const off = c.frame(look);
    const stop = () => { off(); g.removeFromParent(); this.held = null; this.onSpot = null; c.dirty(); };
    return { get spot() { return spot; }, turn: () => { rot = (rot + Math.PI / 4) % (Math.PI * 2); look(); world.engine.wake(); }, onSpot: (f) => { this.onSpot = f; f(was); }, stop, back: () => { stop(); this.placed(); } };
  }
  /* Room for it: nothing else there, not on a bed of the fields, not in front of a door. */
  clear(id, x, z, uid) {
    const r = item(id).r || 0.6, near = (px, pz, d) => Math.hypot(px - x, pz - z) < d;
    return !this.out().some((p) => p.uid !== uid && near(+p.x, +p.z, (r + (item(p.id)?.r || 0.5)) * 0.8)) && !Object.values(this.layout).some((f) => f.plots.some((q) => near(q[0], q[2], r + 0.5))) && !Object.values(world.engine.spots).some((s) => near(s.at[0], s.at[1], r + 0.5));
  }
}
const me0 = () => T3.me()?.at || [0, 0];
const spring = (u) => 1 - Math.pow(2, -8 * u) * Math.cos(u * 11) * 0.999;
