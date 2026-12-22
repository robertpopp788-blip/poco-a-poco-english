// A small flag beside a door: this building has something for you today. It just stands there; after dark its lantern is lit.
import { BoxGeometry, BufferAttribute, Color, ConeGeometry, CylinderGeometry, InstancedMesh, Object3D, PlaneGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Paint } from "./paint.js";

const MAX = 8;
function shape(accent) {
  const parts = [], put = (g, color, x, y, z, fx = [0, 0, 0]) => {
    g = g.index ? g.toNonIndexed() : g; g.translate(x, y, z); g.deleteAttribute("uv"); const n = g.attributes.position.count, c = new Color(color), col = new Float32Array(n * 3), f = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { c.toArray(col, i * 3); f.set([...fx, 255], i * 4); }
    g.setAttribute("color", new BufferAttribute(col, 3)); g.setAttribute("fx", new BufferAttribute(f, 4, true)); parts.push(g);
  };
  put(new CylinderGeometry(0.13, 0.16, 0.1, 10), "#fff4e4", 0, 0.05, 0); put(new CylinderGeometry(0.026, 0.032, 1.72, 6, 1, true), "#fff4e4", 0, 0.94, 0);
  put(new SphereGeometry(0.07, 8, 5), "#ffcf5a", 0, 1.84, 0, [0, 0, 160]);
  // The pennant: a soft wave, two sides, with a light stripe at the pole.
  for (const back of [0, 1]) {
    const g = new PlaneGeometry(0.62, 0.36, 6, 1).translate(0.31, 0, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.62; p.setY(i, p.getY(i) * (1 - 0.78 * u) - 0.03 * u); p.setZ(i, 0.045 * Math.sin(u * 5.2) * u + (back ? -0.004 : 0.004)); }
    if (back) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; }
    g.computeVertexNormals(); put(g, accent, 0.025, 1.56, 0);
  }
  put(new BoxGeometry(0.05, 0.37, 0.02), "#fff4e4", 0.045, 1.56, 0);
  // The lantern on its other side
  put(new CylinderGeometry(0.012, 0.012, 0.2, 4, 1, true).rotateZ(Math.PI / 2), "#6a5a7a", -0.1, 1.5, 0); put(new SphereGeometry(0.085, 8, 5), "#ffe2a0", -0.19, 1.37, 0, [255, 0, 0]); put(new ConeGeometry(0.075, 0.07, 7), "#6a5a7a", -0.19, 1.47, 0);
  return mergeGeometries(parts);
}
export class Signs {
  constructor(engine, accent) {
    this.e = engine; this.at = new Map(); this.key = "";
    this.mesh = new InstancedMesh(shape(accent), new Paint({ vertexColors: true }), MAX); this.mesh.count = 0; this.mesh.name = "signs"; this.mesh.frustumCulled = false; this.mesh.layers.enable(1); this.mesh.raycast = () => {};
    engine.root.add(this.mesh);
  }
  /** Look which doors have something. Things say so themselves: today() -> true. */
  look() {
    const e = this.e, list = [...e.shell.things.values()].filter(t => { try { return t.today && (!t.place || t.place === e.place) && (!t.when || t.when()) && t.today(); } catch (x) { return false; } }).slice(0, MAX), key = list.map(t => t.id).join();
    if (key === this.key) return; this.key = key; this.ids = list.map(t => t.id);
    e.nav.block("signs", null); const spots = list.map(t => this.#spot(t)).filter(Boolean), o = new Object3D();
    spots.forEach(([x, z], i) => { o.position.set(x, e.nav.height(x, z), z); o.rotation.y = -0.18; o.updateMatrix(); this.mesh.setMatrixAt(i, o.matrix); });
    this.mesh.count = spots.length; this.mesh.instanceMatrix.needsUpdate = true;
    if (spots.length) e.nav.block("signs", spots.map(([x, z]) => [x, z, 0.06]));
    for (const l of this.lamps || []) l.remove(); this.lamps = spots.map(([x, z]) => e.lampAt([x, e.nav.height(x, z) + 1.4, z], { r: 2.6 })); e.dirty();
  }
  // Beside the door, as near to the wall as it stands freely. The same place every day.
  #spot(t) {
    if (this.at.has(t.id)) return this.at.get(t.id);
    const e = this.e, at = e.where(t.at), box = e.boxes.get(t.hit), look = e.target(t.id, e.player).look || (box && [(box.min.x + box.max.x) / 2, (box.min.z + box.max.z) / 2]); if (!at || !look) return null;
    const l = Math.hypot(look[0] - at[0], look[1] - at[1]) || 1, dx = (look[0] - at[0]) / l, dz = (look[1] - at[1]) / l; let best = null, top = -Infinity;
    for (const side of [1, -1]) for (let s = 0.9; s < 1.75; s += 0.2) for (let f = 1.6; f > -0.7; f -= 0.15) {
      const x = at[0] + dx * f + dz * side * s, z = at[1] + dz * f - dx * side * s, d = e.nav.dist(x, z); if (d < 0.17 || Math.abs(e.nav.height(x, z) - e.nav.height(at[0], at[1])) > 0.35) continue;
      const score = f * 1.2 - Math.abs(s - 1.1) * 0.8 - Math.max(0, d - 0.4) * 0.8 + (dz * side > 0 ? 0.15 : 0); if (score > top) { top = score; best = [x, z]; }
    }
    this.at.set(t.id, best); return best;
  }
}
