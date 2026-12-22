/* Small moving things around people: a ball or a disc in the air, and fireworks. One Fx per open place; nothing is drawn while nothing flies. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, CylinderGeometry, Mesh, Points, PointsMaterial, SphereGeometry } from "three";
import { material, paint } from "../engine/paint.js";
import { rng } from "../../story/dice.js";

const COLORS = ["#ff7aa8", "#ffd166", "#7be0c3", "#8fb7ff", "#ff9f5a", "#d9a3ff", "#fff3c4"];
export class Fx {
  constructor(engine, calm) {
    this.e = engine; this.calm = calm; this.live = new Set(); this.held = new Map();
    this.tick = (dt) => { for (const f of [...this.live]) if (f(dt) === false) this.live.delete(f); if (this.live.size) engine.wake(); };
    engine.frameSubs.add(this.tick);
  }
  end() { this.e.frameSubs.delete(this.tick); this.live.clear(); for (const m of this.held.values()) m.removeFromParent(); this.held.clear(); }
  toy(kind) {
    const m = kind === "disc" ? new Mesh(new CylinderGeometry(.2, .17, .045, 20), material({ color: "#ffc23d", actor: true })) : new Mesh(new SphereGeometry(.15, 18, 14), material({ color: "#ff6b8b", actor: true }));
    m.name = "toy"; paint(m); return m;
  }
  /* In somebody's hand. */
  hold(a, kind) { this.drop(a); if (!a?.group) return; const m = this.toy(kind); m.position.set(-.3, .62, .22); a.group.add(m); this.held.set(a.id, m); this.e.wake(); }
  drop(a) { const m = a && this.held.get(a.id); if (m) { m.removeFromParent(); m.geometry.dispose(); this.held.delete(a.id); } }
  toss(from, to, kind, done) {
    this.drop(from); const m = this.toy(kind), s = [from.position.x, from.position.y + .75, from.position.z]; this.e.people.add(m); let t = 0; const T = .55 + Math.hypot(to.position.x - s[0], to.position.z - s[2]) * .09;
    this.live.add((dt) => {
      t += dt; const u = Math.min(1, t / T), h = kind === "disc" ? .35 : 1.1;
      m.position.set(s[0] + (to.position.x - s[0]) * u, s[1] + (to.position.y + .7 - s[1]) * u + Math.sin(u * Math.PI) * h, s[2] + (to.position.z - s[2]) * u); m.rotation.y += dt * (kind === "disc" ? 14 : 4); if (kind !== "disc") m.rotation.x += dt * 7;
      if (u < 1) return; m.removeFromParent(); m.geometry.dispose(); done?.(); return false;
    });
  }
  /* seed: the same one looks the same on two screens */
  firework(x, z, seed = 0, { big = false, y = 0, up = 0 } = {}) {
    const r = rng(seed + 1), n = big ? 150 : 96, high = 7.5 + r() * 3 + (big ? 2 : 0), top = up || high, color = [new Color(COLORS[Math.floor(r() * COLORS.length)]), new Color(COLORS[Math.floor(r() * COLORS.length)])];
    const g = new BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), dir = Array.from({ length: n }, () => { const a = r() * Math.PI * 2, c = r() * 2 - 1, s = Math.sqrt(1 - c * c), v = (big ? 4.6 : 3.4) * (.82 + r() * .3); return [Math.cos(a) * s * v, c * v, Math.sin(a) * s * v]; });
    g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("color", new BufferAttribute(col, 3));
    const mat = new PointsMaterial({ size: big ? .3 : .24, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }), p = new Points(g, mat); p.frustumCulled = false; p.name = "firework"; this.e.people.add(p);
    let t = this.calm ? 1 : 0; const UP = .95;
    this.live.add((dt) => {
      t += dt; const b = (t - UP) / 1.7;
      if (b >= 1) { p.removeFromParent(); g.dispose(); mat.dispose(); return false; }
      for (let i = 0; i < n; i++) {
        if (b < 0) { const k = Math.min(1, t / UP), q = i / n * .5; pos.set([x, y + .4 + (top - .4) * Math.max(0, k * (2 - k) - q * (1 - k)), z], i * 3); const l = i < 14 ? 1 - i / 14 : 0; col.set([l, l * .85, l * .55], i * 3); continue; }
        const w = this.calm ? .75 : 1 - (1 - b) ** 2.4, d = dir[i], c = color[i % 2]; pos.set([x + d[0] * w, y + top + d[1] * w - (this.calm ? 0 : 1.5 * b * b), z + d[2] * w], i * 3); const l = (1 - b) ** 1.3 * (b > .5 && !this.calm ? .6 + .4 * Math.sin(i * 7 + t * 24) : 1); col.set([c.r * l, c.g * l, c.b * l], i * 3);
      }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
    });
  }
}
