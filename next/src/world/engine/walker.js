// How a body moves: easing in and out, smooth corners, turning. Plain numbers, no three.js.
import { BODY } from "./nav.js";

export const WALK = 3.9, RUN = 7.2;
const TAU = Math.PI * 2;
export const wrap = a => a - TAU * Math.round(a / TAU);
const ease = (k, dt) => 1 - Math.exp(-k * dt);

export class Walker {
  constructor(nav, at = [0, 0], heading = 0, { id, radius = BODY, walk = WALK, run = RUN } = {}) {
    Object.assign(this, { nav, id, radius, walk, run, x: at[0], z: at[1], heading, vx: 0, vz: 0, turn: 0, speed: 0, path: null, moving: false, stale: 0, thin: 0, tries: 0 });
    this.y = nav.height(this.x, this.z);
  }
  get at() { return [this.x, this.z]; }
  place(x, z, heading) {
    [this.x, this.z] = this.nav.nearest(x, z);
    if (heading !== undefined) this.heading = heading;
    this.y = this.nav.height(this.x, this.z);
    this.vx = this.vz = this.speed = 0; this.halt();
  }
  /** Walk to a point. Returns false when we are already as close as we can get. */
  go(to, { run = false, face = null, done = null } = {}) {
    this.halt();
    const path = this.nav.path(this.at, to, this.id);
    this.fast = run; this.look = face; this.goal = to; this.tries = 0; this.stale = 0;
    this.version = this.nav.version;
    this.done = done;
    if (!path.length || Math.hypot(path.at(-1)[0] - this.x, path.at(-1)[1] - this.z) < 0.06) { this.#arrive(true); return false; }
    this.path = path;
    return true;
  }
  /** Stop here. An unfinished walk reports false. */
  halt() { const f = this.done; this.path = this.done = this.look = null; f?.(false); }
  #arrive(ok) {
    const f = this.done; this.path = this.done = null;
    if (this.look) this.aim = Math.atan2(this.look[0] - this.x, this.look[1] - this.z);
    this.look = null; f?.(ok);
  }
  face(to) { this.aim = to && Math.atan2(to[0] - this.x, to[1] - this.z); }
  /** Length still to walk. */
  left() {
    if (!this.path) return 0;
    let n = 0, x = this.x, z = this.z;
    for (const p of this.path) { n += Math.hypot(p[0] - x, p[1] - z); [x, z] = p; }
    return n;
  }
  /** steer: [x, z] direction with length 0..1 (keys, or a finger held down). Overrides the path. */
  update(dt, steer, fast = this.fast) {
    if (dt <= 0) return;
    const { nav } = this, top = fast ? this.run : this.walk;
    let wx = 0, wz = 0;
    if (steer) {
      if (this.path) this.halt();
      wx = steer[0] * top; wz = steer[1] * top; this.aim = null;
    } else if (this.path) {
      if (this.version !== nav.version) { const { goal, look, done, fast: f } = this; this.done = null; this.go(goal, { run: f, face: look, done }); if (!this.path) return this.#settle(dt); }
      const path = this.path;
      while (path.length > 1 && Math.hypot(path[0][0] - this.x, path[0][1] - this.z) < 0.7 && nav.clear(this.x, this.z, path[1][0], path[1][1], this.radius)) path.shift();
      while (path.length > 1 && Math.hypot(path[0][0] - this.x, path[0][1] - this.z) < 0.12) path.shift();
      // Cut into the next stretch as we near a corner, so the line is a curve.
      let [tx, tz] = path[0];
      const d0 = Math.hypot(tx - this.x, tz - this.z), left = this.left();
      if (path.length > 1 && d0 < 0.9) {
        const [nx, nz] = path[1], l = Math.hypot(nx - tx, nz - tz) || 1, s = Math.min(l, 0.9 - d0), ax = tx + (nx - tx) / l * s, az = tz + (nz - tz) / l * s;
        if (nav.clear(this.x, this.z, ax, az, this.radius)) { tx = ax; tz = az; }
      }
      const d = Math.hypot(tx - this.x, tz - this.z) || 1;
      if (left < 0.05) { this.#arrive(true); return this.#settle(dt); }
      const v = Math.min(top, Math.sqrt(2 * 9 * left), left / dt); // brakes like a person
      wx = (tx - this.x) / d * v; wz = (tz - this.z) / d * v;
    }
    const want = Math.hypot(wx, wz);
    if (!want) return this.#settle(dt);
    // On a path the velocity must follow the line closely; with keys it may drift a little, that feels soft.
    const k = ease(this.path ? 16 : 13, dt);
    this.vx += (wx - this.vx) * k; this.vz += (wz - this.vz) * k;
    if (this.path) { const v = Math.hypot(this.vx, this.vz); if (v > want) { this.vx *= want / v; this.vz *= want / v; } }
    this.#step(dt);
    if (this.path) {
      this.stale = this.speed < 0.2 * want ? this.stale + dt : Math.max(0, this.stale - dt);
      if (this.stale > 0.35) {
        this.stale = 0; this.thin = 1; // held up by somebody: squeeze past
        if (this.left() < 0.8 || ++this.tries > 2) this.#arrive(this.left() < 0.8);
        else this.path = nav.path(this.at, this.goal, this.id);
        if (this.path && !this.path.length) this.#arrive(false);
      }
    }
    // Face where the feet are asked to go, not where a wall pushes them.
    this.#rotate(Math.atan2(wx, wz), dt, 14);
  }
  #settle(dt) {
    const k = ease(14, dt);
    this.vx -= this.vx * k; this.vz -= this.vz * k;
    if (Math.hypot(this.vx, this.vz) < 0.05) this.vx = this.vz = 0;
    this.#step(dt);
    if (this.aim != null) { this.#rotate(this.aim, dt, 9); if (Math.abs(wrap(this.aim - this.heading)) < 0.01) this.aim = null; }
    else this.turn *= 1 - k;
  }
  #step(dt) {
    const { x, z } = this;
    if (this.vx || this.vz) {
      [this.x, this.z] = this.nav.move(x, z, this.vx * dt, this.vz * dt, this.radius, this.thin > 0 ? undefined : this.id); this.thin -= dt;
      const mx = this.x - x, mz = this.z - z;
      this.speed = Math.hypot(mx, mz) / dt;
      // Along a wall, keep the speed we really have, so letting go doesn't spring sideways.
      if (this.speed < Math.hypot(this.vx, this.vz) * 0.9) { this.vx = this.vx * 0.5 + mx / dt * 0.5; this.vz = this.vz * 0.5 + mz / dt * 0.5; }
    } else this.speed = 0;
    this.moving = this.speed > 0.15;
    this.y += (this.nav.height(this.x, this.z) - this.y) * ease(20, dt);
  }
  #rotate(to, dt, k) {
    const d = wrap(to - this.heading), s = Math.max(-13 * dt, Math.min(13 * dt, d * ease(k, dt)));
    this.heading = wrap(this.heading + s);
    this.turn += (s / dt - this.turn) * ease(12, dt);
  }
}
