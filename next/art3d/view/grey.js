// Grey-box a plan.json, to judge composition before anything is modelled.
import * as T from "three";
const mat = (c) => new T.MeshLambertMaterial({ color: c });
const inside = (x, z, poly) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) r = !r; } return r; };
export function grey(p) {
  const g = new T.Group();
  const add = (geo, c, x = 0, y = 0, z = 0, yaw = 0) => { const m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z); m.rotation.y = yaw; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const slab = (poly, y, h, c) => { const s = new T.Shape(poly.map(([x, z]) => new T.Vector2(x, -z))); const e = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2); return add(e, c, 0, y - h, 0); };
  slab(p.coast, 0, 1.3, "#a9d67c");
  const strip = (pts, w, y, c) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [d, e] = pts[i], l = Math.hypot(d - a, e - b); add(new T.BoxGeometry(w, 0.06, l), c, (a + d) / 2, y, (b + e) / 2, Math.atan2(d - a, e - b)); add(new T.CylinderGeometry(w / 2, w / 2, 0.06, 20), c, a, y, b); } };
  if (p.canal) strip(p.canal.pts, p.canal.w, 0.03, "#45b9c9");
  for (const q of p.paths) strip(q.pts, q.w, 0.05, q.c === "stone" ? "#efe0c4" : "#f5d9a0");
  for (const q of p.circles) add(new T.CylinderGeometry(q.r, q.r, 0.08, 40), "#f3e6cd", q.at[0], 0.06, q.at[1]);
  for (const b of p.bridges || []) add(new T.BoxGeometry(b.w, 0.4, b.len), "#e0a878", b.at[0], b.rise - 0.4, b.at[1]);
  for (const l of p.levels) { slab(l.poly, l.y, l.y, "#efe3cc"); const s = l.stairs, n = Math.round(l.y / 0.2); for (let i = 0; i < n; i++) add(new T.BoxGeometry(s.w, 0.2, s.run * (1 - i / n)), "#fff4df", s.at[0], 0.1 + i * 0.2, s.at[1] + (s.run * (1 - i / n)) / 2); }
  for (const b of p.blocks) {
    const y = b.y || 0, [x, z] = b.at;
    if (b.r) add(new T.CylinderGeometry(b.r, b.r, b.h, 24), b.c, x, y + b.h / 2, z); else add(new T.BoxGeometry(b.w, b.h, b.d), b.c, x, y + b.h / 2, z, b.yaw || 0);
    if (b.peak) { const s = new T.Shape([new T.Vector2(-b.w / 2 - 0.3, 0), new T.Vector2(b.w / 2 + 0.3, 0), new T.Vector2(0, b.peak)]); const e = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-b.d / 2 - 0.4, 0), new T.Vector2(b.d / 2 + 0.4, 0), new T.Vector2(0, b.peak)]), { depth: b.w + 0.4, bevelEnabled: false }); e.translate(0, 0, -b.w / 2 - 0.2); e.rotateY(Math.PI / 2); add(e, "#c85f3f", x, y + b.h, z, b.yaw || 0); }
    if (b.dome) { add(new T.CylinderGeometry(b.dome[0], b.dome[0], b.dome[1] - b.h, 24), "#fff", x, y + (b.h + b.dome[1]) / 2, z); add(new T.SphereGeometry(b.dome[0] * 1.05, 24, 12), "#4fae9d", x, y + b.dome[1], z); }
    if (b.ball) add(new T.SphereGeometry(b.ball[0], 24, 16), b.ball[2], x, y + b.ball[1], z);
    if (b.mast) { add(new T.CylinderGeometry(0.1, 0.1, b.mast - b.h, 8), "#fff", x, (b.mast + b.h) / 2, z); for (let i = 0; i < 4; i++) add(new T.BoxGeometry(1.8, 1, 0.1), ["#e4007c", "#ffc300", "#2b59ff", "#00a091"][i], x + (i % 2 ? 1.4 : -1.4), b.h + 1.6 + (i >> 1) * 1.8, z); }
  }
  for (const [x, z, k] of p.trees) {
    const y = p.levels.some((l) => inside(x, z, l.poly)) ? p.levels[0].y : 0, h = { palm: 5, big: 3, pine: 1, round: 2, willow: 1.6 }[k];
    add(new T.CylinderGeometry(0.2, 0.28, h, 8), "#94603f", x, y + h / 2, z);
    if (k === "palm") add(new T.ConeGeometry(2, 0.9, 7), "#3f9d62", x, y + h + 0.2, z);
    else if (k === "pine") add(new T.ConeGeometry(1.3, 5, 9), "#2f7a55", x, y + h + 2, z);
    else if (k === "willow") { const m = add(new T.SphereGeometry(1, 10, 8), "#7fb75a", x, y + 3.4, z); m.scale.set(0.9, 2.6, 0.9); }
    else { const m = add(new T.SphereGeometry(k === "big" ? 2.7 : 1.5, 14, 10), k === "big" ? "#b583d9" : "#4f9f5c", x, y + h + (k === "big" ? 1.6 : 1), z); m.scale.y = 0.75; }
  }
  const [[dx, d0], [, d1]] = p.dock; add(new T.BoxGeometry(2.6, 0.2, d1 - d0), "#b8794c", dx, 0, (d0 + d1) / 2);
  add(new T.BoxGeometry(4, 1.2, 9), "#ffffff", p.boat[0], -0.4, p.boat[1]); add(new T.CylinderGeometry(0.08, 0.08, 9, 6), "#fff", p.boat[0], 4.4, p.boat[1]);
  return g;
}
