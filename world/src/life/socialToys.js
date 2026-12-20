// Things you use with friends: a bench that pops up for sitting together, a ball and a flying disc to throw,
// the guestbook stand on home islands, a firework launcher and the fireworks. The models come from
// world/life/social.glb (build_social.py), loaded on first use; simple shapes stand in until then.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, Group, Mesh, MeshLambertMaterial, Points, PointsMaterial, SphereGeometry, Vector3 } from "three";

const FALLBACK = {
  social_bench: () => { const g = new Group(); const m = new MeshLambertMaterial({ color: 0xedb47b }); const seat = new Mesh(new CylinderGeometry(0.1, 0.1, 1.5, 8), m); seat.rotation.z = Math.PI / 2; seat.position.y = 0.42; g.add(seat); return g; },
  social_ball: () => new Mesh(new SphereGeometry(0.17, 14, 10), new MeshLambertMaterial({ color: 0xff8fb6 })),
  social_disc: () => new Mesh(new CylinderGeometry(0.2, 0.18, 0.04, 18), new MeshLambertMaterial({ color: 0x5bc8f5 })),
  social_book: () => { const g = new Group(); const post = new Mesh(new CylinderGeometry(0.06, 0.08, 0.9, 8), new MeshLambertMaterial({ color: 0xa8714c })); post.position.y = 0.45; const top = new Mesh(new CylinderGeometry(0.3, 0.3, 0.06, 4), new MeshLambertMaterial({ color: 0xf59bc3 })); top.position.y = 0.95; g.add(post, top); return g; },
  social_rocket: () => { const g = new Group(); const t = new Mesh(new CylinderGeometry(0.08, 0.1, 0.4, 8), new MeshLambertMaterial({ color: 0xb48cff })); t.position.y = 0.2; g.add(t); return g; },
  social_letter: () => new Mesh(new CylinderGeometry(0.12, 0.12, 0.02, 4), new MeshLambertMaterial({ color: 0xfffaf3 }))
};
const COLORS = [[0xff5c93, 0xffc94d], [0x5bc8f5, 0xb48cff], [0x7bd88f, 0xfff3a0], [0xff8a3d, 0xff5c93], [0xb48cff, 0x5bc8f5], [0xffd34d, 0xffffff]];

let glow = null;
function dot() {
  if (glow) return glow;
  const cv = document.createElement("canvas"); cv.width = cv.height = 32;
  const c = cv.getContext("2d"), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.85)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 32, 32);
  return (glow = new CanvasTexture(cv));
}

export class Toys {
  constructor(ctx, fx) {
    this.ctx = ctx; this.fx = fx; this.models = null; this.own = new Set(); this.flights = []; this.held = new Map(); this.shows = []; this.benches = new Map(); this.paints = new Map();
  }
  get loading() {
    const { ctx } = this;
    return this.pending ??= ctx.load ? ctx.load("life/social.glb").then((g) => { if (!ctx.signal?.aborted) this.models = g.scene; }).catch(() => {}) : Promise.resolve();
  }
  // A fresh copy of a model, in the island's look.
  make(name) {
    if (!this.models) void this.loading;
    const src = this.models?.getObjectByName(name);
    const o = src ? src.clone() : FALLBACK[name]();
    o.traverse((m) => {
      if (!m.isMesh) return;
      m.castShadow = true; m.receiveShadow = true;
      if (!src || !m.material || m.material.isMeshLambertMaterial) return;
      const old = m.material;
      if (!this.paints.has(old)) { const p = new MeshLambertMaterial({ name: old.name, color: old.color, vertexColors: old.vertexColors, emissive: old.emissive || 0 }); this.paints.set(old, p); this.own.add(p); }
      m.material = this.paints.get(old);
    });
    o.name = name;
    return o;
  }
  place(name, x, z, rot = 0, parent = this.ctx.root) {
    const o = this.make(name);
    o.position.set(x, 0, z); o.rotation.y = rot;
    parent.add(o);
    return o;
  }

  // ---------- a bench that pops up where two friends want to sit ----------
  bench(id, x, z, rot) {
    this.removeBench(id);
    const b = this.place("social_bench", x, z, rot);
    b.scale.setScalar(0.01);
    b.userData.grow = 0;
    this.benches.set(id, b);
    this.fx.burst("spark", new Vector3(x, 0.5, z), 6, 1, { life: 0.6, size: 0.22 });
    return b;
  }
  removeBench(id) {
    const b = this.benches.get(id);
    if (!b) return;
    this.benches.delete(id);
    b.removeFromParent();
  }

  // ---------- ball and flying disc ----------
  // Held: rides at the holder's hand until thrown.
  hold(holder, kind) {
    this.drop(holder);
    const o = this.make(kind === "disc" ? "social_disc" : "social_ball");
    o.position.set(-0.32, 0.82, 0.22);
    holder.add(o);
    this.held.set(holder, o);
    return o;
  }
  drop(holder) {
    const o = this.held.get(holder);
    if (o) { o.removeFromParent(); this.held.delete(holder); }
  }
  holding(holder) { return this.held.has(holder); }
  // Thrown from one character to another; `onLand` when it arrives.
  toss(from, to, kind, onLand) {
    this.drop(from);
    const o = this.make(kind === "disc" ? "social_disc" : "social_ball");
    this.ctx.scene.add(o);
    const a = from.getWorldPosition(new Vector3()).setY(0.95), dur = kind === "disc" ? 1.35 : 1.05;
    o.position.copy(a);
    this.flights.push({ o, a, to, kind, t: 0, dur, onLand, curve: (Math.random() - 0.5) * 1.2 });
  }

  // ---------- fireworks ----------
  launcher(x, z) {
    const l = this.place("social_rocket", x, z, Math.random() * 6);
    setTimeout(() => l.removeFromParent(), 5000);
    return l;
  }
  // A rocket from (x, z): it rises, then bursts. `seed` picks the colours and the shape.
  firework(x, z, seed = 0, big = false) {
    const pal = COLORS[Math.abs(seed | 0) % COLORS.length];
    const from = new Vector3(x, 0.4, z);
    // Burst high, but where the island's camera (which looks down from above) can see it: in the top part of the view.
    const cam = this.ctx.camera, p = new Vector3(), want = 0.42 + (Math.abs(seed * 7) % 5) * 0.06 + (big ? 0.1 : 0);
    let top = 3;
    if (cam) { cam.updateMatrixWorld(); for (; top < 11; top += 0.25) { p.set(x, top, z).project(cam); if (p.y > want) break; } }
    else top = 8;
    this.shows.push({ kind: "rise", from, top, t: 0, dur: 1.1, pal, big, shape: big ? "heart" : ["ball", "ring", "ball", "star"][Math.abs(seed) % 4] });
  }
  burst(at, pal, shape, big) {
    const n = this.ctx.reduce ? 40 : big ? 180 : 110;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = [];
    const ca = new Color(pal[0]), cb = new Color(pal[1]);
    const cam = this.ctx.camera, right = new Vector3(1, 0, 0).applyQuaternion(cam.quaternion), up = new Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    for (let i = 0; i < n; i++) {
      let v;
      if (shape === "heart") {
        const t = (i / n) * Math.PI * 2, hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        v = right.clone().multiplyScalar(hx * 0.22).addScaledVector(up, hy * 0.22);
      } else if (shape === "ring") {
        const t = (i / n) * Math.PI * 2; v = new Vector3(Math.cos(t), (Math.random() - 0.5) * 0.15, Math.sin(t)).multiplyScalar(4.2);
      } else {
        v = new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(3.4 + Math.random() * 1.8);
        if (shape === "star" && i % 2) v.multiplyScalar(0.55);
      }
      vel.push(v);
      pos.set([at.x, at.y, at.z], i * 3);
      (i % 2 ? cb : ca).toArray(col, i * 3);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("color", new BufferAttribute(col, 3));
    const m = new PointsMaterial({ size: big ? 0.95 : 0.8, map: dot(), vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending });
    const p = new Points(g, m);
    p.frustumCulled = false;
    this.ctx.scene.add(p);
    this.shows.push({ kind: "burst", p, vel, t: 0, dur: big ? 2.6 : 2.1 });

  }

  tick(dt) {
    for (const b of this.benches.values()) if (b.userData.grow < 1) {
      const k = (b.userData.grow = Math.min(1, b.userData.grow + dt * 3.5)), c = 1.7; // ease out with a little overshoot
      b.scale.setScalar(Math.max(0.01, 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2));
    }
    const tmp = this.tmp ??= new Vector3();
    for (let i = this.flights.length - 1; i >= 0; i--) {
      const f = this.flights[i];
      f.t += dt;
      const k = Math.min(1, f.t / f.dur), b = f.to.getWorldPosition(tmp).setY(0.95);
      f.o.position.lerpVectors(f.a, b, k);
      f.o.position.y += Math.sin(k * Math.PI) * (f.kind === "disc" ? 0.7 : 2.1);
      if (f.kind === "disc") { f.o.rotation.y += dt * 18; f.o.position.x += Math.sin(k * Math.PI) * f.curve; f.o.rotation.z = Math.sin(k * Math.PI) * 0.25; }
      else f.o.rotation.x += dt * 9;
      if (k >= 1) { f.o.removeFromParent(); this.flights.splice(i, 1); f.onLand?.(); }
    }
    for (let i = this.shows.length - 1; i >= 0; i--) {
      const s = this.shows[i];
      s.t += dt;
      if (s.kind === "rise") {
        const k = Math.min(1, s.t / s.dur), y = s.from.y + (s.top - s.from.y) * (1 - (1 - k) ** 2);
        if (!s.dot) s.dot = s.from.clone();
        s.dot.set(s.from.x + Math.sin(s.t * 9) * 0.05, y, s.from.z);
        if (Math.random() < 0.7) this.fx.emit("spark", s.dot, { vel: new Vector3(0, -1.2, 0), life: 0.4, size: 0.16, grow: -0.5 });
        if (k >= 1) { this.shows.splice(i, 1); this.burst(s.dot.clone(), s.pal, s.shape, s.big); }
      } else {
        const pos = s.p.geometry.attributes.position, drag = Math.exp(-1.6 * dt);
        for (let j = 0; j < s.vel.length; j++) {
          const v = s.vel[j];
          v.multiplyScalar(drag); v.y -= 1.4 * dt;
          pos.setXYZ(j, pos.getX(j) + v.x * dt, pos.getY(j) + v.y * dt, pos.getZ(j) + v.z * dt);
        }
        pos.needsUpdate = true;
        const k = s.t / s.dur;
        s.p.material.opacity = k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4);
        if (k >= 1) { s.p.removeFromParent(); s.p.geometry.dispose(); s.p.material.dispose(); this.shows.splice(i, 1); }
      }
    }
  }
  get busy() { return this.shows.length + this.flights.length; }
  dispose() {
    for (const f of this.flights) f.o.removeFromParent();
    for (const s of this.shows) if (s.p) { s.p.removeFromParent(); s.p.geometry.dispose(); s.p.material.dispose(); }
    for (const o of this.held.values()) o.removeFromParent();
    for (const b of this.benches.values()) b.removeFromParent();
    this.flights.length = this.shows.length = 0; this.held.clear(); this.benches.clear();
    this.own.forEach((m) => m.dispose()); this.own.clear(); this.paints.clear();
  }
}
