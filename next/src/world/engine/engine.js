// The running world: renderer, loop, one open place. index.js is the door to it.
import { Box3, BufferAttribute, DirectionalLight, Group, HemisphereLight, Mesh, PlaneGeometry, Ray, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { Actor } from "./actors.js";
import { breathe, merge, survey, triangles } from "./batch.js";
import { Rig } from "./camera.js";
import { clock } from "./clock.js";
import { coarsen } from "./coarse.js";
import { blank, noise, U } from "./glsl.js";
import { helper, sums } from "./field.js";
import { life, patient } from "./fetch.js";
import { Guide } from "./guide.js";
import { Hud } from "./hud.js";
import { input } from "./input.js";
import { dispose, early, model } from "./load.js";
export { early };
import { Plan, Shadow } from "./maps.js";
import { air, mood, parse } from "./moods.js";
import { Nav } from "./nav.js";
import { material, Paint, paint } from "./paint.js";
import { cols, extent, instances, marks, standIn } from "./place.js";
import { Quality } from "./quality.js";
import { Signs } from "./signs.js";
import { sea, sky } from "./sky.js";
import { ghostly, shape, trim, Veil } from "./veil.js";
import { Weather } from "./weather.js";

const v = new Vector3(), v2 = new Vector3(), ray = new Ray();
const note = what => { life.beat(); performance.mark("world " + what); }; // how long each step of opening took (test/world/start.mjs -p)
const isRoof = p => /^roof/i.test(p.owner.name); // it fades when she is under it, so the camera needn't climb over it
const FAR = 17; // metres from the camera
const CALM = 2.5, REST = 8, BEAT = 1000; // seconds without anything happening: half the frames, then the sea comes to rest and only a look a second is left
const coarse = matchMedia("(pointer: coarse)").matches;
const COLOURS = { top: "uTop", horizon: "uHorizon", sun: "uSun", shade: "uShade", bounce: "uBounce", shallow: "uShallow", deep: "uDeep", sand: "uSand", cloud: "uCloud" };
export const MOOD = { en: "cozy", home: "cozy", house: "indoor", geo: "fiesta", es: "talavera", sea: "sea" };

export class Engine {
  constructor(host, shell) {
    note("engine"); helper(); this.host = host; this.shell = shell; this.models = shell.models; this.app = shell.app;
    this.scene = new Scene(); this.rig = new Rig(); this.clock = clock(); this.t = 0; this.frames = 0;
    this.actors = new Map(); this.holds = new Set(); this.stats = { draws: 0, tris: 0, ms: 0 };
    this.fixed = []; this.live = false; this.lost = false; this.awake = 0; this.pace = 1; this.frozen = false;
    this.sky = sky(); this.sea = sea(); this.scene.add(this.sky, this.sea);
    // For anything a builder left unpainted, so it isn't black.
    this.hemi = new HemisphereLight(); this.lamp = new DirectionalLight(); this.scene.add(this.hemi, this.lamp, this.lamp.target);
    this.weather = new Weather(this.scene); this.veil = new Veil();
    this.guide = new Guide(this.scene); this.nav = new Nav({ region: [-2, -2, 2, 2] });
    U.uNoise.value = noise(); U.uGround.value ||= blank(0, 0, 255, 255); U.uLamps.value ||= blank();
    this.shadow = new Shadow(coarse ? 1536 : 2048, 1); this.cast = new Shadow(coarse ? 512 : 1024, 2);
    U.uShadow.value = this.shadow.texture; U.uCast.value = this.cast.texture;
    this.hud = new Hud(host, { wake: () => this.wake(), act: () => this.act(), far: () => this.goal && this.walkTo(this.goal, { run: true }) });
    this.quality = new Quality(() => this.#size());
    const query = matchMedia("(prefers-reduced-motion: reduce)"), motion = () => { this.reduce = this.rig.reduce = query.matches; };
    motion(); query.addEventListener("change", motion);
    this.#renderer();
    new ResizeObserver(() => { this.#size(); this.#kick(); }).observe(host);
    document.addEventListener("visibilitychange", () => { this.keys.release(); this.#kick(); }); note("graphics");
  }

  // ---------- renderer ----------
  #renderer() {
    const canvas = document.createElement("canvas"); canvas.className = "w-cv"; canvas.setAttribute("aria-hidden", "true");
    const r = new WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, powerPreference: "high-performance" }); // throws without WebGL
    r.outputColorSpace = SRGBColorSpace; r.info.autoReset = false; r.setClearColor(0x9fd4ee, 1);
    this.renderer = r; this.canvas = canvas; this.lost = false; Shadow.made = null;
    this.host.prepend(canvas);
    canvas.addEventListener("webglcontextlost", e => {
      e.preventDefault(); if (this.renderer !== r) return;
      this.lost = true; this.shell.cover(true); clearTimeout(this.rescue);
      this.rescue = setTimeout(() => this.#remake(), 3500); // some phones never give it back by themselves
    });
    canvas.addEventListener("webglcontextrestored", () => {
      if (this.renderer !== r) return;
      clearTimeout(this.rescue); this.lost = false;
      setTimeout(() => this.#revived()); // after three.js has set itself up again
    });
    this.keys?.dispose();
    this.keys = input(canvas, {
      wake: () => this.wake(), off: () => !this.live || this.frozen || this.holds.size > 0,
      tap: (x, y) => this.#tap(x, y), hold: on => { if (on) this.#interrupt(); },
      zoom: f => { this.rig.zoomBy(f); this.wake(); }, twist: a => { this.rig.turnBy(a); this.wake(); }, act: key => (key && !this.hud.shown ? false : this.act()),
    });
    this.#size();
  }
  #remake() {
    this.renderer.dispose(); this.canvas.remove();
    try { this.#renderer(); this.#revived(); } catch (e) { this.shell.fail(e); }
  }
  #revived() {
    this.dirty(); this.whole = true; if (!this.live) return;
    try { this.last = 0; this.tick(performance.now()); } catch (e) { return this.shell.fail(e); }
    this.shell.cover(false); this.#kick();
  }
  #size() {
    const w = this.host.clientWidth || innerWidth, h = this.host.clientHeight || innerHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(this.quality.ratio); this.renderer.setSize(w, h, false);
    this.w = w; this.h = h; this.rig.size(w, h); this.hud.size(w, h); this.wake();
    if (this.live && !this.lost) { this.rig.update(0, this.player.walker, [0, 0], false); this.draw(); }
  }

  // ---------- places ----------
  /** spec: the place's module. Resolves true when it is on screen, false when another place was opened meanwhile. */
  async open(name, spec, { at, turn: heading, progress = () => {} } = {}) {
    const turn = this.turn = (this.turn || 0) + 1, stale = () => turn !== this.turn;
    this.live = false; this.close(true);
    const file = typeof spec.glb === "function" ? spec.glb(this.app) : spec.glb;
    let root;
    try { root = spec.model ? await spec.model(this.app) : file ? await model(file, progress) : new Group(); } catch (e) {
      if (!e.missing) throw e;
      console.info(`${file} isn't there yet: showing the grey-box place instead`);
      ({ root, spec } = await standIn(spec));
    }
    if (stale()) return dispose(root), false;
    if (spec.keep) for (const o of [...root.children]) if (spec.keep(o.name, this.app) === false) { root.remove(o); dispose(o); }
    note("model"); await breathe();
    const s = survey(root), found = marks(s.marks), indoor = (spec.mood?.base || spec.mood || MOOD[name]) === "indoor";
    const ground = triangles(s.parts.filter(p => p.ground).map(p => p.mesh)), solid = s.parts.filter(p => !p.ground && !p.far), things = triangles(solid.map(p => p.mesh));
    const region = extent(ground, spec.bounds);
    this.spec = spec; this.mood = mood(spec.mood || MOOD[name] || "cozy");
    this.spots = { ...found.spots, ...spec.spots }; this.boxes = s.boxes; this.dynamic = s.dynamic; this.region = region;
    const shore = triangles(s.parts.filter(p => p.ground && !p.deck).map(p => p.mesh)), low = solid.some(isRoof) ? triangles(solid.filter(p => !isRoof(p)).map(p => p.mesh)) : things;
    // The maps of the place are worked out next door, while the scenery is put together here.
    const maps = sums("place", { walk: Nav.ask(region, ground.length ? ground : null), plan: Plan.ask(region, ground, low, { indoor, shore }) }); note("asked"); await breathe();
    const meshes = await merge(s.parts); note("merged"); const { walk, plan: seen } = await maps;
    if (stale()) { meshes.forEach(m => m.geometry.dispose()); return false; }
    this.nav = new Nav({ region, bounds: spec.bounds, colliders: [...(spec.colliders || []), ...cols(s.cols)], sums: walk }); const plan = new Plan(seen); note("maps");
    this.plan = plan; plan.use(); this.lamps = new Set(); this.groundTris = ground; this.thingTris = things; this.shoreTris = shore;
    for (const l of found.lamps) this.lampAt(l.at, l);
    this.place = name; this.root = new Group(); this.root.name = "place " + name; this.fixed = meshes;
    if (meshes.length) this.root.add(...meshes); // a place can be all code, without a model
    this.#movable(s.dynamic);
    this.people = new Group(); this.scene.add(this.root, this.people);
    this.box = new Box3(); for (const m of meshes) if (!m.userData.far && m.userData.box) this.box.union(m.userData.box);
    if (this.box.isEmpty()) this.box.set(new Vector3(region[0], 0, region[1]), new Vector3(region[2], 3, region[3]));
    this.box.min.y = Math.max(this.box.min.y, -0.6);
    this.sea.visible = !indoor; U.uIndoor.value = indoor ? 1 : 0;
    this.sea.position.set((region[0] + region[2]) / 2, 0, (region[1] + region[3]) / 2);
    this.rig.setup({ view: spec.view, shots: [...found.shots, ...(spec.shots || [])], indoor, roof: (x, z) => this.plan.roof(x, z) });
    this.frameSubs = new Set(); this.closers = new Set(); this.frozen = this.shell.frozen;
    this.setTime(true);

    const spawn = Array.isArray(spec.spawn) ? { at: spec.spawn } : spec.spawn || {};
    const spot = this.spots[at] || this.spots[spawn.at], face = heading == null && (spot?.look || this.where(spawn.face));
    this.player = this.addActor("player", { model: "player", at: this.where(at) || this.where(spawn.at) || [0, 0], turn: heading ?? 0, me: this.app?.me, solid: false, face });
    try { await patient(Promise.resolve(spec.build?.(this.ctx = this.#ctx(name))), 15, "a part of " + name); } catch (e) { console.error("place " + name, e); }
    if (stale()) return false;
    note("built"); await Promise.race([this.player.ready, new Promise(r => setTimeout(r, 2500))]); note("player");
    if (stale()) return false;
    this.dirty(); this.whole = true; this.rig.small = this.#small(); this.jump();
    await this.#shaders(true); if (stale()) return false;
    note("shaders"); this.live = true;
    if (!this.reduce && heading == null) { this.rig.dist.set(this.rig.dist.x * 1.22); this.rig.pitch.set(this.rig.pitch.x + 0.05); } // drift in
    this.last = 0; this.tick(performance.now()); this.#kick(); note("live");
    this.#extras(turn); if (spec.later) this.#later(spec, turn);
    return true;
  }
  // What the first picture can do without: the flags, the weather, the paint for fading. Their shaders are made while she already walks.
  async #extras(turn) {
    await new Promise(r => setTimeout(r, 250)); if (turn !== this.turn || !this.root) return;
    this.scene.add(this.weather.drops, this.weather.bow); this.signs = new Signs(this, this.shell.accent()); this.signs.mesh.visible = false; this.signs.look();
    const pre = this.primed ? [] : [ghostly(false), ghostly(true), new Paint({ vertexColors: true, packed: true, actor: true })].map(look => { const m = new Mesh(new PlaneGeometry(0.01, 0.01), look); m.geometry.setAttribute("color", new BufferAttribute(new Uint16Array(16), 4, true)); m.visible = false; this.scene.add(m); return m; });
    if (!this.primed) { // and people who step out of a borrowed picture (veil.js)
      const kinds = new Map(); for (const a of this.actors.values()) a.model?.object.traverse(c => { const m = c.material; if (c.isMesh && m instanceof Paint) kinds.set([c.isSkinnedMesh, m.customProgramCacheKey(), m.side, m.transparent, !!c.geometry.attributes.color, m.vertexColors, !!m.map].join(), c); });
      for (const c of [...kinds.values()].slice(0, 5)) { const g = c.clone(false); g.material = c.material.clone(); g.material.cut = true; g.visible = false; g.userData = {}; this.scene.add(g); pre.push(g); g.shared = true; }
    }
    await this.#shaders().catch(e => console.warn(e));
    this.primed = true; for (const m of pre) { m.removeFromParent(); m.shared || m.geometry.dispose(); }
    if (turn === this.turn && this.signs) { this.signs.mesh.visible = true; this.wake(); }
  }
  // Wait until the graphics card has every program. Drawing earlier would freeze the page for as long as that takes, and nothing could say so.
  async #shaders(shadows) {
    const { renderer: r } = this, tick = setInterval(life.beat, 1000);
    try { await patient(Promise.all([r.compileAsync(this.scene, this.rig.cam), shadows && this.shadow.ready(r)]), 45, "the picture"); } finally { clearInterval(tick); }
  }
  /** Something new for a picture that is already up: resolves when the graphics card can draw it without a stop. */
  async ready(o) { if (this.live) try { await patient(this.renderer.compileAsync(o, this.rig.cam, this.scene), 20, o.name || "a thing"); } catch (e) { console.warn(e); } }
  // null: no sky here at all. Otherwise: is the weather switched on?
  #outside() { return this.mood.indoor || this.place === "sea" ? null : this.app?.S?.settings?.weather !== false; }
  // While the camera is borrowed (a talk, a ride) it is about what the camera looks at.
  #veil(dt, now) { const { rig } = this, lent = !!rig.held, clear = lent && rig.held.clear; this.veil.update(dt, { cam: rig.cam, player: lent ? v2.set(rig.fx.x, rig.fy.x, rig.fz.x) : this.player.position, height: this.player.height ?? 1.25, fixed: this.fixed, loose: lent && !clear ? [] : this.root.children, faces: clear ? ["player", ...(rig.held.with || [])].map(id => this.actors.get(id)).filter(a => a?.model && !a.hidden) : [], people: lent ? [...this.actors.values()] : [], who: rig.held?.with, her: rig.held?.her, keep: this.about, ground: (x, z) => this.nav.height(x, z) || 0, now, w: this.w, h: this.h }); }
  /** The camera goes there at once, and what is in the way is gone at once. */
  jump() { this.rig.snap(this.player.walker); this.player.sync(); this.#veil(0, true); }
  // Far away the scenery is drawn with fewer triangles, once those are worked out.
  #near() {
    const c = this.rig.cam.position;
    for (const m of this.fixed) {
      const u = m.userData; if (!u.things) continue;
      const d = Math.hypot(Math.max(u.box.min.x - c.x, 0, c.x - u.box.max.x), c.y - Math.min(c.y, u.box.max.y), Math.max(u.box.min.z - c.z, 0, c.z - u.box.max.z)), away = d > (u.away ? FAR - 1.5 : FAR);
      if (away !== !!u.away) { u.away = away; if (u.coarse) trim(m); }
      if (!u.asked && this.awake) { u.asked = true; coarsen(m, 0.01).then(({ index, spans }) => { if (!m.parent) return; u.coarse = { index: new BufferAttribute(index, 1), spans }; if (u.away) { trim(m); this.nudge(); } }); }
    }
  }
  #small() { return (this.player.height ?? 1.25) < 0.9 ? 0.82 : 1; } // a puppy or a chick gets a closer look
  #movable(list) {
    for (const o of list.values()) { o.updateWorldMatrix(true, false); const m = o.matrixWorld.clone(); this.root.add(o); m.decompose(o.position, o.quaternion, o.scale); paint(o); }
  }
  // The rest of the scenery, once the first picture is up.
  async #later(spec, turn) {
    await new Promise(r => setTimeout(r, 300));
    for (const f of [].concat(typeof spec.later === "function" ? spec.later(this.app) : spec.later)) {
      try {
        const root = await model(f); if (turn !== this.turn) return dispose(root);
        if (spec.keep) for (const o of [...root.children]) if (spec.keep(o.name, this.app) === false) root.remove(o);
        const s = survey(root), meshes = await merge(s.parts, { cell: spec.laterCell }); if (turn !== this.turn) return; // small things may go in larger pieces
        for (const [k, b] of s.boxes) this.boxes.set(k, b);
        for (const [k, o] of s.dynamic) this.dynamic.set(k, o);
        const heap = new Group(); if (meshes.length) heap.add(...meshes); await this.ready(heap); for (const o of s.dynamic.values()) await this.ready(paint(o)); if (turn !== this.turn) return meshes.forEach(m => m.geometry.dispose());
        if (meshes.length) this.root.add(...meshes); this.fixed.push(...meshes); this.#movable(s.dynamic);
        const list = cols(s.cols); if (list.length) this.nav.block("later " + f, list);
        const m = marks(s.marks); Object.assign(this.spots, m.spots); for (const l of m.lamps) this.lampAt(l.at, l);
        const solid = s.parts.filter(p => !p.ground && !p.far); await breathe(); if (turn !== this.turn) return; const more = triangles(solid.map(p => p.mesh)), all = new Float32Array(this.thingTris.length + more.length);
        all.set(this.thingTris); all.set(more, this.thingTris.length); this.thingTris = all;
        await breathe(); if (turn !== this.turn) return;
        await this.plan.more(solid.some(isRoof) ? triangles(solid.filter(p => !isRoof(p)).map(p => p.mesh)) : more); if (turn !== this.turn) return;
        this.dirtyLamps = true; this.dirty();
      } catch (e) { console.error(`place ${this.place}: ${f}`, e); }
    }
    this.shell.emit("later", { place: this.place });
  }
  close(keep) {
    if (!keep) this.turn = (this.turn || 0) + 1;
    this.live = false; this.goal = this.chosen = this.near = this.following = null;
    this.hud.action(null); this.hud.hush(); this.guide.setGoal(null); this.rig.hold(null);
    this.veil.clear(); this.signs = null; this.lesson?.done(false);
    if (!this.root) return;
    for (const f of this.closers) { try { f(); } catch (e) { console.error(e); } }
    for (const a of [...this.actors.values()]) a.remove();
    this.scene.remove(this.root, this.people); dispose(this.root); this.plan.dispose();
    U.uGround.value = blank(0, 0, 255, 255); U.uLamps.value = blank();
    this.root = this.people = this.player = this.ctx = this.plan = this.place = null;
    this.fixed = []; this.boxes = new Map(); this.dynamic = new Map(); this.spots = {}; this.thingTris = this.groundTris = this.shoreTris = null;
    this.renderer.renderLists.dispose();
  }
  #ctx(place) {
    const e = this;
    return {
      place, app: this.app, world: this.shell.world, root: this.root, nav: this.nav, paint, material,
      node: n => e.dynamic.get(n) || null, box: n => e.boxes.get(n)?.clone() || null,
      load: async f => paint(await model(f)),
      scenery: async list => {
        for (const m of list) m.updateWorldMatrix(true, false);
        const meshes = list.length ? await merge(list.map(mesh => ({ mesh, ground: false, far: false }))) : [], heap = new Group(); if (meshes.length) heap.add(...meshes); for (const m of meshes) m.userData.added = true; // not in the map from above
        return {
          show() { if (heap.parent) return; e.root.add(heap); e.fixed.push(...meshes); e.dirty(); },
          remove() { heap.removeFromParent(); e.fixed = e.fixed.filter(m => !meshes.includes(m)); dispose(heap); e.dirty(); },
        };
      },
      instances: (o, list) => { const g = instances(o, list); e.root.add(g); e.dirty(); return g; },
      lamp: (at, o) => e.lampAt(at, o), cast: (id, o) => e.addActor(id, o),
      add: o => { const off = e.shell.world.add(o.place ? o : Object.defineProperties({ place }, Object.getOwnPropertyDescriptors(o))); e.closers.add(off); return off; },
      block: (id, shapes) => e.nav.block(id, shapes), height: (x, z) => e.nav.height(x, z), free: (x, z, r = 0.35) => e.nav.free(x, z, r),
      spot: n => e.spots[n] || null, frame: f => { e.frameSubs.add(f); return () => e.frameSubs.delete(f); },
      light: () => e.time, on: (n, f) => { const off = e.shell.world.on(n, f); e.closers.add(off); return off; },
      shot: s => e.rig.shots.push(s), onClose: f => e.closers.add(f), dirty: () => e.dirty(),
    };
  }
  /** Something that casts a shadow changed. */
  dirty() { this.shadowed = false; this.wake(); }
  lampAt(at, { r = 5, color = "#ffb060", on = true } = {}) {
    const l = { at, r, rgb: parse(color), on }, change = () => { this.dirtyLamps = true; this.wake(); };
    this.lamps.add(l); change();
    return { set: x => { l.on = !!x; change(); }, remove: () => { this.lamps.delete(l); change(); } };
  }
  addActor(id, o = {}) { this.actors.get(id)?.remove(); const a = new Actor(this, id, o); this.actors.set(id, a); this.people.add(a.group); this.wake(); return a; }
  say(id, text, o) { return this.shell.world.say(id, text, o); }

  // ---------- where things are ----------
  /** Anything that names a place -> [x, z] */
  where(ref) {
    if (ref == null) return null;
    if (Array.isArray(ref)) return ref.length > 2 ? [ref[0], ref[2]] : ref;
    if (this.actors.has(ref)) return this.actors.get(ref).at;
    if (this.spots?.[ref]) return this.spots[ref].at;
    const thing = this.shell.things.get(ref); if (thing) return this.where(thing.at);
    const b = this.boxes?.get(ref); return b ? [(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2] : null;
  }
  /** Where to stand for it, and what to look at. */
  target(ref, who) {
    const thing = typeof ref === "string" ? this.shell.things.get(ref) : null, r = thing ? thing.at : ref;
    if (typeof r === "string" && this.actors.has(r)) { // beside a person, on the side we come from
      const a = this.actors.get(r).at, d = Math.hypot(who.at[0] - a[0], who.at[1] - a[1]) || 1, gap = Math.min(d, 1.15);
      return { at: [a[0] + (who.at[0] - a[0]) / d * gap, a[1] + (who.at[1] - a[1]) / d * gap], look: a };
    }
    const spot = typeof r === "string" ? this.spots[r] : null, at = this.where(r) || who.at;
    return { at: this.where(thing?.stand) || at, look: this.where(thing?.look) || spot?.look || (thing?.hit && this.where(thing.hit)) || (thing?.stand ? at : null) };
  }
  // Where the pin goes: above a person's head, above the thing, or at the door.
  mark(thing) {
    const who = typeof thing.at === "string" && this.actors.get(thing.at);
    if (who) return [who.position.x, who.position.y + (who.height || 1.25) + 0.3, who.position.z];
    if (thing.mark) return thing.mark;
    if (Array.isArray(thing.at) && thing.at.length > 2) return [thing.at[0], thing.at[1] + 0.35, thing.at[2]];
    const b = thing.hit && this.boxes.get(thing.hit);
    if (b && b.max.y - b.min.y < 2.6) return [(b.min.x + b.max.x) / 2, b.max.y + 0.3, (b.min.z + b.max.z) / 2];
    const w = this.where(thing.at), look = this.target(thing.id, this.player).look, near = look && Math.hypot(look[0] - w[0], look[1] - w[1]) < 6;
    return [near ? w[0] + (look[0] - w[0]) * 0.25 : w[0], this.nav.height(w[0], w[1]) + (thing.height ?? 1.95), near ? w[1] + (look[1] - w[1]) * 0.25 : w[1]];
  }

  // ---------- what the player does ----------
  #interrupt() { this.chosen = null; this.follow(null); this.player?.walker.halt(); }
  follow(id) {
    if (!this.player) return;
    if (id && this.actors.has(id)) { this.chosen = null; this.player.follow(id, { gap: 1.5, side: 0 }); this.following = id; }
    else if (this.following) { this.player.leader = this.following = null; this.player.walker.halt(); }
  }
  async walkTo(ref, { run } = {}) {
    if (!this.live) return false;
    this.follow(null);
    const id = typeof ref === "string" && this.shell.things.has(ref) ? ref : null, t = this.target(ref, this.player), w = this.player.walker;
    this.chosen = id; this.wake();
    const going = new Promise(done => w.go(t.at, { face: t.look, done }));
    w.fast = run ?? w.left() > 7; // nobody wants to stroll across the whole island
    const ok = await going;
    if (ok) this.shell.emit("arrive", { id: id || (typeof ref === "string" ? ref : null) });
    return ok;
  }
  act() {
    const t = this.near; if (!t || !this.live || this.frozen || this.hud.act.dataset.on !== "1") return false;
    const look = this.target(t.id, this.player).look || this.where(t.at);
    this.player.walker.halt(); this.keys.release();
    if (look && Math.hypot(look[0] - this.player.at[0], look[1] - this.player.at[1]) > 0.3) this.player.face(look);
    this.shell.emit("action", { id: t.id });
    try { Promise.resolve(t.run?.(t)).catch(e => console.error("action " + t.id, e)); } catch (e) { console.error("action " + t.id, e); }
    return true;
  }
  #here(t) { return (!t.place || t.place === this.place) && (!t.when || t.when()) ? this.where(t.at) : null; }
  #ray(x, y) {
    const { cam } = this.rig; v.set(x / this.w * 2 - 1, 1 - y / this.h * 2, 0.5).unproject(cam);
    ray.origin.copy(cam.position); ray.direction.copy(v).sub(cam.position).normalize(); return ray;
  }
  /** Where a finger points on the land: marched over the height map. */
  ground(x, y) {
    const r = this.#ray(x, y), { x: ox, y: oy, z: oz } = r.origin, d = r.direction; if (d.y > -0.02) return null;
    const h = (p, q) => { const { x0, z0, nx, nz, step } = this.nav.grid; if (p < x0 || q < z0 || p > x0 + nx * step || q > z0 + nz * step) return 0; const k = this.nav.h[this.nav.index(p, q)]; return k === k ? Math.max(0, k) : 0; };
    let a = Math.max(0, (oy - Math.max(3, this.box.max.y)) / -d.y), b = a; const end = oy / -d.y + 0.01;
    for (; b < end; b += 0.25) { if (oy + d.y * b <= h(ox + d.x * b, oz + d.z * b)) break; a = b; }
    for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (oy + d.y * m <= h(ox + d.x * m, oz + d.z * m)) b = m; else a = m; }
    return [ox + d.x * b, oz + d.z * b];
  }
  project(x, y, z) {
    const { cam } = this.rig; v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); const front = v.z < -0.1; v.applyMatrix4(cam.projectionMatrix);
    return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h, front];
  }
  #tap(x, y) {
    if (!this.live || this.frozen) return;
    if (this.shell.touch?.(x, y)) return; // somebody else plays with taps right now (Name it)
    const list = [...this.shell.things.values()].filter(t => this.#here(t)); let best = null, score = 1;
    // People and small things: near enough on the screen is a hit.
    const near = (at, h, hit) => {
      const [ax, ay, front] = this.project(at[0], at[1] + h / 2, at[2]), tall = Math.abs(ay - this.project(at[0], at[1] + h, at[2])[1]); if (!front) return;
      const s = Math.hypot((x - ax) / Math.max(26, tall * 0.75), (y - ay) / Math.max(30, tall * 1.25)); if (s < score) { score = s; best = hit; }
    };
    for (const a of this.actors.values()) if (a !== this.player && !a.hidden) near([a.position.x, a.position.y, a.position.z], a.height || 1.2, { actor: a.id, thing: list.filter(t => t.at === a.id).sort((p, q) => (q.priority || 0) - (p.priority || 0))[0] });
    for (const t of list) if (!t.hit && !this.actors.has(t.at)) { const p = this.where(t.at); near([p[0], this.nav.height(...p), p[1]], 0.9, { thing: t }); }
    if (!best) { // buildings
      const r = this.#ray(x, y); let far = Infinity;
      for (const t of list) { const b = t.hit && this.boxes.get(t.hit); if (b && r.intersectBox(b, v2)) { const d = r.origin.distanceTo(v2); if (d < far) { far = d; best = { thing: t }; } } }
    }
    const id = best && (best.thing?.id || best.actor), g = !best && this.ground(x, y), to = g && this.nav.nearest(g[0], g[1], this.player.at);
    this.shell.emit("tap", { x, y, id: best?.thing?.id || null, actor: best?.actor || null, at: to || null });
    if (best) {
      if (this.near && this.near === best.thing) { this.hud.nudge(); this.player.face(this.where(id)); } else this.walkTo(id);
    } else if (to) { this.guide.tapped(to[0], this.nav.height(...to), to[1]); this.walkTo(to); }
  }
  // Best thing to do here. The one she walked to wins, then the nearest and the one she faces; a priority of 0 to 3 only tips the scales (a third of a metre
  // each), or decides between two at the very same spot. Below 0: only when there is nothing else. From 9: always. The current one is a little sticky.
  #choose() {
    let best = null, top = -Infinity; const [x, z] = this.player.at, h = this.player.heading, w = this.player.walker;
    if (!this.frozen && !this.shell.touch) for (const t of this.shell.things.values()) {
      const at = this.#here(t); if (!at) continue;
      const stand = this.where(t.stand) || at, d = Math.min(Math.hypot(at[0] - x, at[1] - z), Math.hypot(stand[0] - x, stand[1] - z));
      if (d > t.radius + (this.near === t ? 0.3 : 0)) continue;
      const to = this.where(t.look) || this.spots[t.at]?.look || at, ax = to[0] - x, az = to[1] - z, far = Math.hypot(ax, az), face = far < 0.4 ? 1 : (Math.sin(h) * ax + Math.cos(h) * az) / far;
      const p = t.priority || 0, s = (p < 0 || p >= 9 ? p * 4 : p * 0.33) - d + face * 0.9 + (this.near === t ? 0.2 : 0) + (this.chosen === t.id ? 50 : 0);
      if (s > top) { top = s; best = t; }
    }
    if (best && w.path && w.left() > 2.5 && this.chosen !== best.id) best = null; // only passing by
    if (!this.frozen) this.about = best?.hit || null; // what the button is about never fades out, nor while she is busy with it
    if (best !== this.near) { this.near = best; this.shell.emit("near", { id: best?.id || null }); }
    this.hud.action(best);
  }
  /** How many people stand between a camera at [x, z] and these spots? For choosing where a borrowed camera stands. */
  crowd(cam, spots, who = []) {
    let n = 0;
    for (const a of this.actors.values()) if (!who.includes(a.id) && !a.hidden) { const [x, z] = a.at; if (Math.hypot(x - cam[0], z - cam[1]) < 1.6) { n++; continue; } for (const [sx, sz] of spots) { const dx = cam[0] - sx, dz = cam[1] - sz, l = dx * dx + dz * dz || 1, k = ((x - sx) * dx + (z - sz) * dz) / l; if (k > 0.08 && k < 1 && Math.hypot(sx + dx * k - x, sz + dz * k - z) < 0.6) { n++; break; } } }
    return n;
  }
  /** What stands here and is not in the map from above: the day's tree and stalls, what somebody put up, boats. Answers how high it is at a point (-9: nothing there).
      but: spots whose own seat or ride doesn't count. */
  above(but = []) {
    const list = [], add = b => { if (!b.isEmpty() && b.max.y - b.min.y > 0.7 && !but.some(([x, z]) => x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z)) list.push([(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, (b.max.x - b.min.x) / 2 + 0.1, (b.max.z - b.min.z) / 2 + 0.1, b.max.y]); };
    for (const m of this.fixed) if (m.userData.added) for (const t of m.userData.things || []) add(t.box);
    for (const o of this.root.children) if (!this.fixed.includes(o) && o.visible && !o.isInstancedMesh && !o.userData.stays) add(new Box3().setFromObject(o));
    return (x, z) => { let y = -9; for (const [cx, cz, rx, rz, top] of list) if (top > y && ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 < 1) y = top; return y; };
  }
  setGoal(ref, name) { this.goal = ref || null; this.goalName = name; this.guide.setGoal(null); this.goalAt = null; this.wake(); }
  #goal() {
    const ref = this.goal, thing = typeof ref === "string" ? this.shell.things.get(ref) : null;
    if (thing ? !this.#here(thing) : !this.where(ref)) { if (this.goalAt) { this.goalAt = null; this.guide.setGoal(null); } return null; }
    const t = this.target(ref, this.player).at;
    if (!this.goalAt || Math.hypot(t[0] - this.goalAt[0], t[1] - this.goalAt[1]) > 1.2) { this.goalAt = t; this.guide.setGoal(t); }
    return { key: String(ref), label: this.goalName ?? thing?.label ?? this.actors.get(ref)?.name, at: thing ? this.mark(thing) : [t[0], this.nav.height(...t) + 1.6, t[1]] };
  }
  /** Show once, on the ground, that a tap walks there. Resolves true when she has walked, false when she knew already or the place closed. */
  teach({ at } = {}) {
    if (this.knows || !this.live) return Promise.resolve(false);
    this.lesson?.done(false); this.wake(); const app = this.app, say = (a, b) => (app?.t ? app.t(a, b) : { main: a, help: b });
    this.hud.teach(coarse ? say("Tap the ground to walk", "Toca el suelo para caminar") : say("Click the ground to walk, or use the arrow keys", "Haz clic en el suelo para caminar, o usa las flechas"));
    return new Promise(r => { this.lesson = { at: at && this.where(at), way: 0, done: ok => { this.lesson = null; this.hud.teach(null); r(ok); } }; });
  }
  get knows() { return !!this.app?.S?.next?.walked; }
  #lesson(dt, w, own) {
    if (own && w.moving && !this.knows) { this.way = (this.way || 0) + w.speed * dt; if (this.way > 1.5) { const S = this.app?.S; if (S) { (S.next ||= {}).walked = 1; this.app.save?.(); } this.lesson?.done(true); this.way = 0; } }
    const l = this.lesson; if (!l) return; if (l.at && !this.frozen) { l.spot = l.at; return; }
    if (this.frames % 15 && l.spot) return;
    // On the trail to the goal if there is one, else where the ground is free: in sight, not under a sheet or the button.
    const p = this.player.at, i = this.hud.inset, clear = ([x, z]) => { const [sx, sy, front] = this.project(x, this.nav.height(x, z), z); return front && sx > i.left + 40 && sx < this.w - i.right - 40 && sy > i.top + 70 && sy < this.h - i.bottom - 190 && this.nav.free(x, z, 0.4); };
    if (l.spot && clear(l.spot) && Math.hypot(l.spot[0] - p[0], l.spot[1] - p[1]) > 1.4) return;
    const list = [], h = this.rig.heading; if (this.goalAt) { let left = 3.4, a = p; for (const b of this.nav.path(p, this.goalAt)) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d >= left) { list.push([a[0] + (b[0] - a[0]) * left / d, a[1] + (b[1] - a[1]) * left / d]); break; } left -= d; a = b; } }
    for (const r of [3, 2.2, 4]) for (const a of [0.5, -0.5, 0, 1.1, -1.1, 1.7, -1.7]) list.push([p[0] - Math.sin(h + a) * r, p[1] - Math.cos(h + a) * r]);
    l.spot = list.find(q => clear(q) && this.nav.path(p, q).length) || null;
  }

  // ---------- light ----------
  setTime(force) {
    const time = this.clock.now(), old = this.time;
    if (!force && old && Math.abs(time.hour - old.hour) < 0.008) return;
    this.time = time; this.weather.look(this.#outside(), time); const a = this.weather.tint(air(this.mood, time));
    for (const k in COLOURS) U[COLOURS[k]].value.set(...a[k]);
    U.uDir.value.set(...a.dir); U.uOrb.value.set(...a.orb); U.uNight.value = a.night; U.uMoon.value = a.moon; U.uPlayer.value.w = this.mood.indoor ? 0 : 1;
    if (!this.sunDir || Math.hypot(...a.dir.map((q, i) => q - this.sunDir[i])) > 0.006) { this.sunDir = a.dir; this.shadowed = false; }
    this.hemi.color.setRGB(...a.shade); this.hemi.groundColor.setRGB(...a.bounce); this.hemi.intensity = 3;
    this.lamp.color.setRGB(...a.sun); this.lamp.intensity = 3; this.lamp.position.set(...a.dir);
    if (!old || old.phase !== time.phase) this.shell.emit("time", time);
  }

  // ---------- loop ----------
  hold(why, on) { const was = this.holds.size; on ? this.holds.add(why) : this.holds.delete(why); if (on) this.keys.release(); else this.news(); if (!was !== !this.holds.size) this.#kick(); }
  get running() { return this.live && !this.lost && !this.holds.size && !document.hidden; }
  /** Somebody finished something: which doors still have a flag? */
  news() { if (this.live) { this.signs?.look(); this.nudge(); } }
  /** Something happens: every frame counts again. */
  wake() { this.awake = performance.now(); this.pace = 1; this.nudge(); }
  /** One look now, for a small change. The rest goes on after it. */
  nudge() { if (!this.beat) return; clearTimeout(this.beat); this.beat = 0; this.last = 0; if (this.running) this.raf = requestAnimationFrame(this.loop); }
  get resting() { return !!this.beat; }
  #kick() { cancelAnimationFrame(this.raf); clearTimeout(this.beat); this.beat = 0; this.last = 0; if (this.running) { this.wake(); this.raf = requestAnimationFrame(this.loop); } }
  // After a while the sea and the breathing slow down and stop; then nothing on the picture moves, and it is only looked after once a second.
  #calm(now) {
    const quiet = (now - this.awake) / 1000; if (quiet < (this.reduce ? CALM : this.weather.now.rain ? REST * 4 : REST)) return false;
    if (!this.reduce && this.pace > 0) { this.pace = Math.max(0, this.pace - 0.022); return false; }
    this.pace = 0; return this.shadowed && !this.shadow.left && this.primed;
  }
  loop = now => {
    if (!this.running) return;
    const idle = now - this.awake > CALM * 1000, early = idle && this.last && now - this.last < 30;
    if (!early && this.#calm(now)) { this.last = 0; this.beat = setTimeout(() => { this.beat = 0; this.last = 0; if (this.running) this.raf = requestAnimationFrame(this.loop); }, BEAT); }
    else this.raf = requestAnimationFrame(this.loop);
    if (early) return;
    if (this.last && !idle && !this.idle) this.quality.frame(now - this.last);
    this.idle = idle;
    try { this.tick(now); this.trouble = 0; } catch (e) { console.error("world", e); if (++this.trouble > 4) { this.live = false; this.shell.fail(e); } }
  };
  trouble = 0;
  tick(now) {
    const dt = this.last ? Math.max(0, Math.min(0.1, (now - this.last) / 1000)) : 0, t0 = performance.now();
    this.last = now; this.frames++; if (!dt) this.since = 9; this.advance(dt); this.draw(); this.stats.ms = performance.now() - t0;
  }
  advance(dt) {
    const p = this.player, w = p.walker, { rig } = this, slow = dt * this.pace; this.t += slow;
    const look = (this.since = (this.since || 0) + dt) > 0.4; if (look) this.since = 0;
    if (look && this.weather.look(this.#outside(), this.clock.now())) this.setTime(true);
    if (this.weather.turned) { this.weather.turned = false; this.shell.emit("weather", { ...this.weather.now }); this.app?.emit("weather", { ...this.weather.now }); }
    if (look) { this.setTime(); rig.small = this.#small(); }
    // Keys and a held finger point relative to the camera. If the camera comes round by itself while a key is down, she still walks straight on.
    let steer = null, fast; const f = this.keys.finger, s = Math.sin(rig.heading), c = Math.cos(rig.heading), k = this.frozen ? null : this.keys.keys();
    if (!k) this.course = null;
    if (k) {
      if (this.course?.key !== k.join()) this.course = { key: k.join(), yaw: rig.yaw.x };
      const a = this.course.yaw + rig.tw.x, s = Math.sin(a), c = Math.cos(a); steer = [k[0] * c + k[1] * s, -k[0] * s + k[1] * c]; fast = this.keys.fast; if (this.following || this.chosen) this.#interrupt(); }
    else if (f && !this.frozen) {
      const [px, py] = this.project(w.x, w.y + 0.4, w.z), dx = f.x - px, dy = f.y - py, d = Math.hypot(dx, dy);
      if (d > 26) {
        const g = this.ground(f.x, f.y), gx = g ? g[0] - w.x : dx * c + dy * s, gz = g ? g[1] - w.z : -dx * s + dy * c, l = Math.hypot(gx, gz) || 1, q = Math.min(1, d / 60);
        steer = [gx / l * q, gz / l * q]; fast = d > 74;
      }
    }
    p.update(dt, steer, fast);
    let busy = w.moving || !!steer || !!w.path;
    for (const a of this.actors.values()) {
      if (a !== p) a.update(dt);
      const near = Math.abs(a.position.x - p.position.x) < 26 && Math.abs(a.position.z - p.position.z) < 34;
      a.talking = this.hud.talking(a.id) ? 1 : 0;
      if (near) { a.animate(slow, this.t, this.reduce); busy ||= a.lively; }
    }
    for (const fn of this.frameSubs) fn(dt, this.t);
    rig.tall = p.height ?? 1.25; rig.update(dt, w, [w.vx, w.vz], w.moving); this.weather.update(slow, rig, this.h, this.reduce, this.pace);
    if (busy || this.#stirred()) this.wake();
    this.#veil(dt);
    this.#choose();
    this.#lesson(dt, w, !!steer || !!w.path);
    const goal = this.goal && !this.shell.touch ? this.#goal() : null;
    const pin = this.near ? { key: this.near.id, at: this.mark(this.near) } : goal ? { key: "goal " + goal.key, at: goal.at } : null;
    this.guide.update(dt, { nav: this.nav, player: p, pin, cam: rig.cam, reduce: this.reduce, hide: this.frozen || !!this.shell.touch });
    if (goal) goal.top = goal.at[1] + 0.98 * this.guide.pin.scale.x;
    this.goalView = goal && this.near?.id !== this.goal && !this.frozen ? goal : null;
    if (!this.reduce) U.uTime.value = this.t % 4000;
  }
  // Did anything get another place since the last look: a boat, a ride, somebody carried, the camera?
  #stirred() {
    let s = 0; const add = (o, k) => { const { position: p, rotation: r, scale: c } = o; s += k * (p.x * 3 + p.y * 5 + p.z * 7 + r.x * 11 + r.y * 13 + r.z * 17 + c.x + (o.visible ? 1 : 0)); }; let k = 1;
    for (const o of this.root.children) if (o.matrixAutoUpdate) add(o, k += 0.37); for (const a of this.actors.values()) add(a.group, k += 0.37); add(this.rig.cam, 1.9);
    const was = this.sum; this.sum = s; return Math.abs(s - was) > 2e-4;
  }
  /** Shadows of what stands still. All at once behind the cover; later a few things in every frame, so no frame has to carry them all. */
  #still(r, scene) {
    const how = [U.uShadowM, U.uShadowT, 0.055], { shadow } = this;
    if (this.whole) {
      this.whole = false; this.shadowed = true; for (const m of this.fixed) shape(m, true); shadow.render(r, scene, this.sunDir, this.box, ...how); for (const m of this.fixed) shape(m, false); U.uShadow.value = shadow.texture;
    } else if (shadow.left) { if (shadow.step(r, scene, 12000, shape, ...how)) U.uShadow.value = shadow.texture; }
    else if (!this.shadowed) { this.shadowed = true; const list = []; scene.traverseVisible(o => { if (o.isMesh && o.layers.mask & 2) list.push(o); }); shadow.begin(this.sunDir, this.box, list); }
  }
  // People: a small map that follows the view, drawn again only when somebody or the view moves.
  #cast(r, scene) {
    const { rig } = this, p = this.player.position; let s = rig.fx.x * 3 + rig.fz.x * 5 + p.y * 7 + this.sunDir[0] * 40 + this.sunDir[2] * 90, busy = false, k = 1;
    for (const a of this.actors.values()) { s += (k += 0.37) * (a.position.x * 3 + a.position.z * 5 + a.group.rotation.y * 2 + (a.hidden || !a.model ? 0 : 1)); busy ||= a.lively; }
    const now = performance.now(); if (!busy && Math.abs(s - this.castSum) < 1e-3 && now - this.castAt < 700) return; this.castSum = s; this.castAt = now;
    this.cast.render(r, scene, this.sunDir, { at: v.set(rig.fx.x, p.y, rig.fz.x), r: coarse ? 9 : 12 }, U.uCastM, U.uCastT, 0.05);
  }
  /** stats: everything the last frame drew, shadows included (draws, tris), and of that the shadows (shade: [draws, triangles]). */
  draw() {
    const { renderer: r, scene, rig } = this, p = this.player.position, n = r.info.render;
    if (this.dirtyLamps && U.uNight.value > 0) { this.dirtyLamps = false; this.plan.setLamps([...this.lamps]); }
    r.info.reset();
    this.#still(r, scene); this.#cast(r, scene); this.stats.shade = [n.calls, n.triangles];
    U.uPlayer.value.set(p.x, p.y, p.z, U.uPlayer.value.w); U.uFog.value.set(rig.distance + 16, 0.0125);
    this.#near();
    r.render(scene, rig.cam);
    this.stats.draws = n.calls; this.stats.tris = n.triangles;
    this.hud.draw((x, y, z) => this.project(x, y, z), id => { const a = this.actors.get(id); return a && !a.hidden && !a.away ? [a.position.x, a.position.y + (a.height || 1.25) + 0.12, a.position.z] : null; }, this.goalView, this.lesson?.spot && !this.frozen ? [this.lesson.spot[0], this.nav.height(...this.lesson.spot), this.lesson.spot[1]] : null);
  }
  /** The most a frame can take right here: every shadow due at once. For the tests. */
  most() {
    const out = { draws: 0, tris: 0 }; this.shadowed = false;
    for (let k = 0; k < 60 && (k < 2 || this.shadow.left); k++) { this.castSum = NaN; this.draw(); for (const n in out) out[n] = Math.max(out[n], this.stats[n]); }
    return out;
  }
  photo() {
    const { pin, dots, ring } = this.guide, was = [pin.visible, dots.visible, ring.visible];
    pin.visible = dots.visible = ring.visible = false; this.draw();
    const url = this.canvas.toDataURL("image/jpeg", 0.92); // same task as the drawing, so the picture is still there
    [pin.visible, dots.visible, ring.visible] = was; return url;
  }
  /** Jump ahead (tests). */
  skip(seconds) { for (let i = 0; i < seconds * 30 && this.live; i++) this.advance(1 / 30); if (this.live) this.draw(); }
}
