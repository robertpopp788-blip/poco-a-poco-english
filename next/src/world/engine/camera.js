// Frames the place and the player. Everything is a critically damped spring: no bounce, no jerks, no surprise turns.
import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { wrap } from "./walker.js";

const { clamp, lerp, degToRad: rad } = MathUtils, V = new Vector3();
/** Spring toward `to`; v holds the speed. omega: how eager (1/s). Exact, so any frame rate gives the same path. */
export function spring(x, to, v, omega, dt) {
  const e = Math.exp(-omega * dt), d = x - to, k = (v + omega * d) * dt;
  return [to + (d + k) * e, (v - omega * k) * e];
}
class Value {
  constructor(x) { this.x = x; this.v = 0; }
  to(t, omega, dt) { [this.x, this.v] = spring(this.x, t, this.v, omega, dt); return this.x; }
  set(x) { this.x = x; this.v = 0; }
}

export class Rig {
  constructor() {
    this.cam = new PerspectiveCamera(34, 1, 0.5, 600);
    this.zoom = 1; this.twist = 0;           // what the player asked for: pinch and turn
    for (const k of ["fx", "fy", "fz", "ax", "az", "dist", "pitch", "yaw", "lift", "z", "tw", "ox", "oy", "rise"]) this[k] = new Value(0);
    this.dist.set(18); this.pitch.set(rad(35)); this.z.set(1);
    this.inset = { top: 0, right: 0, bottom: 0, left: 0 };
    this.small = 1; this.tall = 1.25; this.held = null; this.reduce = false; this.w = this.h = 1;
    this.setup();
  }
  setup({ view = {}, shots = [], indoor = false, roof = null } = {}) {
    this.view = { dist: indoor ? 10.5 : 15.5, pitch: indoor ? 42 : 27, yaw: 0, lift: 0, ...view };
    this.shots = shots; this.indoor = indoor; this.roof = roof;
    this.zoom = 1; this.twist = 0; this.held = null;
    this.min = this.view.min ?? (indoor ? 0.55 : 0.48); this.max = this.view.max ?? (indoor ? 1.35 : 2.3);
  }
  size(w, h) {
    this.w = w; this.h = h;
    const a = w / h, c = this.cam;
    // A phone held upright sees a taller slice, from a little further away, so there is room to see where you're going.
    c.fov = lerp(48, 33, clamp((a - 0.45) / 1.0, 0, 1)); c.aspect = a;
    this.back = lerp(1.4, 1, clamp((a - 0.45) / 0.9, 0, 1));
  }
  zoomBy(f) { this.zoom = clamp(this.zoom * f, this.min, this.max); }
  turnBy(a) { this.twist = clamp(this.twist + a, -0.95, 0.95); }
  /** at: the player, dir: where she is heading (x, z, metres of look-ahead). */
  target(p, dir) {
    let { dist, pitch, yaw, lift } = this.view, ax = 0, az = 0;
    for (const s of this.shots) {
      const d = Math.hypot(p.x - s.at[0], p.z - s.at[1]), r = s.r ?? 6, w = MathUtils.smoothstep(-d, -r * 1.35, -r * 0.55);
      if (!w) continue;
      dist = lerp(dist, s.dist ?? dist, w); pitch = lerp(pitch, s.pitch ?? pitch, w); yaw = lerp(yaw, s.yaw ?? yaw, w); lift = lerp(lift, s.lift ?? lift, w);
      if (s.look) { ax += (s.look[0] - p.x) * 0.35 * w; az += (s.look[1] - p.z) * 0.35 * w; }
    }
    return { dist: dist * this.small, pitch: rad(pitch), yaw: rad(yaw), lift, x: p.x + ax + dir[0], y: p.y, z: p.z + az + dir[1] };
  }
  /** Jump there, no travelling. */
  snap(p) {
    const t = this.held || this.target(p, [0, 0]);
    this.fx.set(t.x); this.fy.set(t.y); this.fz.set(t.z); this.ax.set(0); this.az.set(0);
    this.dist.set(t.dist); this.pitch.set(t.pitch); this.yaw.set(t.yaw); this.lift.set(t.lift || 0); this.z.set(this.zoom); this.tw.set(this.twist); this.rise.set(0);
    this.update(0, p, [0, 0], false);
  }
  /** A panel is open and she is what one looks at (world.cover(name, { her: true })): how far away she fills the free part of the picture nicely. */
  #her() {
    const { top, bottom } = this.inset, free = Math.max(160, this.h - top - bottom);
    return MathUtils.clamp(this.tall * 1.15 * this.h / (2 * Math.tan(rad(this.cam.fov / 2)) * 0.5 * free), 5, 15) / (this.back || 1);
  }
  update(dt, p, vel, moving) {
    const calm = this.reduce;
    // Look ahead, gently. Coming toward the camera needs more, there is less to see below her.
    const k = calm ? 0 : this.indoor ? 0.12 : 0.36, lx = clamp(vel[0] * k, -2.5, 2.5), lz = clamp(vel[1] * k * (vel[1] > 0 ? 1.35 : 0.9), -2.2, 3.2);
    this.ax.to(lx, 2.1, dt); this.az.to(lz, 2.1, dt);
    if (moving && this.twist) this.twist *= Math.exp(-0.55 * dt); // comes back by itself when you walk on
    const h = this.held, her = !h && this.inset.her && !moving, t = h || this.target(p, [this.ax.x + vel[0] * 0.16, this.az.x + vel[1] * (vel[1] > 0 ? 0.36 : 0.12)]), o = h ? h.omega : 5.2, slow = h ? h.omega : her ? 3.4 : 1.9;
    if (her) { t.dist = Math.min(t.dist, this.#her()); t.pitch = Math.min(t.pitch, rad(20)); t.x = p.x; t.z = p.z; }
    const x = this.fx.to(t.x, o, dt), z = this.fz.to(t.z, o, dt), y = this.fy.to(t.y, h ? o : 5, dt);
    const zoom = this.z.to(h ? 1 : this.zoom, 9, dt), near = clamp((1 - zoom) / (1 - this.min || 1), 0, 1), farther = clamp((zoom - 1) / (this.max - 1 || 1), 0, 1);
    const dist = this.dist.to(t.dist, slow, dt) * zoom * (this.back || 1);
    // Closer comes lower and shows the sky, further away looks down like a map.
    let pitch = this.pitch.to(t.pitch, slow, dt);
    pitch = lerp(lerp(pitch, Math.min(pitch, rad(this.indoor ? 32 : 15)), near), Math.max(pitch, rad(54)), farther);
    const yaw = this.yaw.x + wrap(t.yaw - this.yaw.x); // never the long way round
    this.yaw.to(yaw, slow, dt);
    const turn = this.yaw.x + this.tw.to(h ? 0 : this.twist, 8, dt);
    // Rise over houses that would hide her, before they do.
    let need = 0;
    if (this.roof && !h) {
      const s = Math.sin(turn), c = Math.cos(turn); need = 9;
      for (const side of [-1.3, 0, 1.3]) {
        let m = 0;
        for (let d = 1.2; d < Math.min(dist, 14); d += 0.5) {
          const top = this.roof(p.x + s * d + c * side, p.z + c * d - s * side) - (p.y + 0.55);
          if (top > 0) m = Math.max(m, Math.atan2(top, d));
        }
        need = Math.min(need, m);
      }
      need = clamp(need + 0.05 - pitch, 0, rad(58) - Math.min(pitch, rad(58)));
    }
    pitch += this.rise.to(need, need > this.rise.x ? 2.6 : 1.3, dt);
    const lift = this.lift.to(t.lift || 0, slow, dt) + 0.75;
    const cx = x + Math.sin(turn) * Math.cos(pitch) * dist, cy = y + lift + Math.sin(pitch) * dist, cz = z + Math.cos(turn) * Math.cos(pitch) * dist;
    const { cam } = this;
    cam.position.set(cx, Math.max(0.6, cy), cz);
    cam.rotation.set(-pitch, turn, 0, "YXZ");
    cam.near = Math.max(0.4, dist * 0.05); cam.far = 480;
    cam.updateProjectionMatrix();
    // Slide the picture out from under sheets and buttons by shifting the lens, so nothing tilts.
    const i = this.inset, down = clamp(vel[1] / 3, 0, 1); // walking toward us: she moves up the picture, to show what is below
    const free = clamp((this.h - i.top - i.bottom) / this.h, 0.2, 1); const ox = this.ox.to((i.left - i.right) / this.w, 6, dt);
    // She never sinks toward the bottom edge, where the button is.
    cam.updateMatrixWorld(); const raw = V.set(p.x, p.y + 0.3, p.z).project(cam).y, rest = (i.bottom - i.top) / this.h + (this.indoor ? -0.18 : this.h > this.w ? lerp(-0.08, 0.1, down) : lerp(-0.24, 0.14, down)) * (h ? Math.max(0, 2 * free - 1) : free) - (h ? 0 : 0.1 * near), want = her ? (i.bottom - i.top) / this.h - V.set(p.x, p.y + this.tall * 0.55, p.z).project(cam).y : h ? rest : Math.max(rest, i.bottom / this.h - 0.5 - raw);
    const oy = this.oy.to(want, want > rest ? 7 : 3.2, dt);
    cam.projectionMatrix.elements[8] -= ox; cam.projectionMatrix.elements[9] -= oy;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.updateMatrixWorld();
    this.heading = turn; this.distance = dist;
  }
  /** Borrow the camera. */
  hold(o, p) {
    if (!o) { this.held = null; return; }
    const t = this.target(p, [0, 0]), at = o.at || [p.x, p.z];
    this.held = {
      x: at.length > 2 ? at[0] : at[0], y: at.length > 2 ? at[1] : o.y ?? p.y, z: at.length > 2 ? at[2] : at[1],
      dist: o.dist ?? t.dist, pitch: o.pitch != null ? rad(o.pitch) : t.pitch, yaw: o.yaw != null ? rad(o.yaw) : t.yaw, lift: o.lift ?? 0, with: o.with, her: o.her !== false, clear: !!o.clear,
      omega: this.reduce ? 60 : 5000 / Math.max(80, o.ms ?? 1400),
    };
  }
}
