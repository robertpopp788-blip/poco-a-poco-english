// People and animals: the engine moves them, a model (area 9) makes them look alive.
import { CapsuleGeometry, Group, Mesh, SphereGeometry } from "three";
import { Walker, wrap } from "./walker.js";
import { material, paint } from "./paint.js";
import { dispose } from "./load.js";

/** A simple peg person, until there is a real model. */
export function peg({ color = "#e8417a", skin = "#ffd9bd", height = 1.25 } = {}) {
  const object = new Group(), body = new Group(), r = height * 0.21;
  const trunk = new Mesh(new CapsuleGeometry(r, height * 0.32, 4, 14), material({ color, actor: true })); trunk.position.y = height * 0.37;
  const head = new Mesh(new SphereGeometry(height * 0.21, 18, 14), material({ color: skin, actor: true })); head.position.y = height * 0.8;
  const nose = new Mesh(new SphereGeometry(height * 0.045, 8, 6), material({ color, actor: true })); nose.position.set(0, height * 0.79, height * 0.21);
  body.add(trunk, head, nose); object.add(body); paint(object);
  let t = 0;
  return { object, height, radius: 0.3, update(dt, m) {
    t += dt * (4 + m.speed * 1.7);
    const k = Math.min(1, m.speed / 2);
    body.position.y = m.reduce ? 0 : Math.abs(Math.sin(t)) * 0.07 * k; body.rotation.z = m.reduce ? 0 : Math.sin(t) * 0.06 * k; body.rotation.x = 0.1 * k * (0.5 + m.run);
  } };
}

export class Actor {
  constructor(world, id, o = {}) {
    this.world = world; this.id = id; this.name = o.name || ""; this.kind = o.model;
    this.group = new Group(); this.group.name = "actor " + id;
    this.solid = o.solid !== false; this.hidden = !!o.hidden; this.talking = 0;
    const at = world.where(o.at) || [0, 0];
    this.walker = new Walker(world.nav, [0, 0], 0, { id, radius: o.radius, walk: o.walk, run: o.run });
    this.walker.place(at[0], at[1], o.turn ?? 0);
    if (o.exact) { this.walker.x = at[0]; this.walker.z = at[1]; this.walker.y = o.y ?? world.nav.height(...at); }
    if (o.face) this.face(o.face, true);
    this.m = { speed: 0, run: 0, turn: 0, talking: false, t: 0, reduce: false };
    this.wear(o.make ? o.make(o) : world.models.make(o.model || id, o), o);
    this.sync();
  }
  // The model may still be downloading: nobody is shown until it is here, and the walking doesn't wait.
  wear(model, o) {
    const put = async m => {
      if (this.gone) { m?.dispose?.(); return; }
      paint(m.object); if (this.world.live) await this.world.ready?.(m.object); if (this.gone) { m.dispose?.(); return; }
      this.unwear(); this.model = m; this.height = m.height ?? 1.25; if (m.radius && !o.radius) this.walker.radius = m.radius;
      this.group.add(m.object); this.world.dirty?.();
      return this;
    };
    this.ready = model?.then ? model.then(put).catch(e => { console.error("actor " + this.id, e); return put(peg(o)); }) : Promise.resolve(put(model || peg(o)));
  }
  unwear() { if (!this.model) return; this.group.remove(this.model.object); this.model.dispose ? this.model.dispose() : dispose(this.model.object); this.model = null; }
  get object() { return this.group; }
  get at() { return [this.walker.x, this.walker.z]; }
  get position() { return this.group.position; }
  get heading() { return this.walker.heading; }
  get moving() { return this.walker.moving; }
  place(at, turn) { const p = this.world.where(at); this.walker.place(p[0], p[1], turn); this.sync(); return this; }
  /** Resolves true on arrival, false when something else came up. */
  walkTo(to, { run = false, face } = {}) {
    this.leader = null;
    const spot = this.world.target(to, this);
    this.world.wake?.(); return new Promise(done => this.walker.go(spot.at, { run, face: face ? this.world.where(face) : spot.look, done }));
  }
  follow(id, { gap = 1.35, side = 0.5 } = {}) { this.leader = id || null; this.gap = gap; this.side = side; this.wait = 0; if (!id) this.walker.halt(); return this; }
  face(to, now) { const p = this.world.where(to); if (!p) return this; this.world.wake?.(); this.walker.face(p); if (now) { this.walker.heading = this.walker.aim ?? this.walker.heading; this.walker.aim = null; } return this; }
  /** Where the head is turned, from where the body faces (radians): to `watch` (an id), as far as a neck goes. Only for those who sit. */
  gaze() { const p = this.watch && this.held && this.world.where(this.watch); return p ? Math.max(-1.25, Math.min(1.25, wrap(Math.atan2(p[0] - this.walker.x, p[1] - this.walker.z) - this.walker.heading))) : 0; }
  stop() { this.leader = null; this.walker.halt(); return this; }
  say(text, o) { return this.world.say(this.id, text, o); }
  play(name, o) {
    const r = this.model?.play?.(name, o); this.world.wake?.();
    if (r?.then) { this.acting = r; const end = () => { if (this.acting === r) this.acting = null; }; r.then(end, end); }
    return r;
  }
  /** Something about them moves (more than breathing). */
  get lively() { return this.walker.moving || !!this.walker.path || this.talking > 0 || !!this.acting; }
  set(o) { Object.assign(this, o); this.world.wake?.(); return this; }
  remove() { if (this.gone) return; this.gone = true; this.walker.halt(); this.unwear(); this.group.removeFromParent(); this.world.actors.delete(this.id); this.world.nav.movers.delete(this.id); this.world.hud.hush(this.id); }

  #keepUp(dt) {
    const lead = this.world.actors.get(this.leader), w = this.walker;
    if (!lead) return;
    const l = lead.walker, d = Math.hypot(l.x - w.x, l.z - w.z);
    this.wait -= dt;
    if (d > 16) { // lost: come back just out of sight behind
      const p = w.nav.nearest(l.x - Math.sin(l.heading) * 5, l.z - Math.cos(l.heading) * 5, [l.x, l.z]); w.place(p[0], p[1], l.heading); return;
    }
    if (this.wait > 0) return;
    if (d > this.gap * (w.path ? 1 : 1.5) || (l.moving && d > this.gap * 1.15)) {
      this.wait = 0.22;
      const s = Math.sin(l.heading), c = Math.cos(l.heading);
      const to = l.moving ? [l.x - s * this.gap + c * this.side, l.z - c * this.gap - s * this.side] : [l.x + (w.x - l.x) / d * this.gap, l.z + (w.z - l.z) / d * this.gap];
      w.go(w.nav.free(...to) ? to : [l.x + (w.x - l.x) / d * this.gap, l.z + (w.z - l.z) / d * this.gap], { run: d > 3.2 || l.speed > l.walk * 1.15 });
    } else if (!l.moving && !w.path) { this.wait = 0.4; if (Math.abs(wrap(Math.atan2(l.x - w.x, l.z - w.z) - w.heading)) > 0.5) w.face([l.x, l.z]); }
  }
  update(dt, steer, fast) {
    if (this.leader && !steer) this.#keepUp(dt);
    this.walker.update(dt, steer, fast);
    this.sync();
  }
  sync() {
    const w = this.walker;
    this.group.position.set(w.x, w.y, w.z); this.group.rotation.y = w.heading; this.group.visible = !this.hidden && !this.away; // away: out of a borrowed picture for a while (veil.js)
    const { movers } = w.nav;
    if (this.solid && !this.hidden) movers.set(this.id, { x: w.x, z: w.z, r: w.radius * 0.9, v: w.speed }); else movers.delete(this.id);
  }
  animate(dt, t, reduce) {
    if (!this.model || this.hidden || this.away) return;
    const w = this.walker, m = this.m;
    m.speed += (w.speed - m.speed) * Math.min(1, dt * 14); if (m.speed < 0.02) m.speed = 0;
    m.run = Math.max(0, Math.min(1, (m.speed - w.walk) / (w.run - w.walk))); m.turn = w.turn; m.t = t; m.reduce = reduce; m.talking = this.talking > 0; m.gaze = this.gaze();
    this.model.update?.(dt, m);
  }
}
