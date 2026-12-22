/* The modelling words used by finds.js and goods.js: simple solids, lit like the rest of art/items. */
import * as T from "three";
const V = (a) => new T.Vector3(...a), mats = {};
export const mat = (c, o = {}) => (mats[c + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0, side: T.DoubleSide, ...o }));
const put = (g, geo, c, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], o) => {
  const m = new T.Mesh(geo, c.isMaterial ? c : mat(c, o));
  m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...(typeof scale === "number" ? [scale, scale, scale] : scale)); g.add(m); return m;
};
function shape(pts, curve) {
  const s = new T.Shape();
  if (curve) s.setFromPoints(new T.SplineCurve([...pts, pts[0]].map((p) => new T.Vector2(...p))).getPoints(48)); else s.setFromPoints(pts.map((p) => new T.Vector2(...p)));
  return s;
}
const flat = (pts, d, curve, bevel) => { const geo = new T.ExtrudeGeometry(shape(pts, curve), { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }); geo.translate(0, 0, -d / 2); return geo; };
const round = (w, h, d, b) => { const x = w / 2 - b, y = h / 2 - b; return flat([[-x, -y], [x, -y], [x, y], [-x, y]], Math.max(0.001, d - 2 * b), false, b); };

/* G((p) => { p.ball(colour, radius, pos, scale, turn) ... }) makes a model. Turns are in radians. */
export const G = (fn) => () => {
  const g = new T.Group();
  fn({
    g, ball: (c, r, pos, scale, rot, o) => put(g, new T.SphereGeometry(r, 28, 20), c, pos, rot, scale, o),
    half: (c, r, pos, scale, rot, o) => put(g, new T.SphereGeometry(r, 28, 14, 0, 7, 0, Math.PI / 2), c, pos, rot, scale, o),
    box: (c, [w, h, d], pos, rot, b = 0.04) => put(g, round(w, h, d, Math.min(b, d * 0.4, h * 0.4, w * 0.4)), c, pos, rot),
    cyl: (c, r1, r2, h, pos, rot, seg = 28, scale) => put(g, new T.CylinderGeometry(r1, r2, h, seg), c, pos, rot, scale),
    cone: (c, r, h, pos, rot, seg = 24, scale) => put(g, new T.ConeGeometry(r, h, seg), c, pos, rot, scale),
    tor: (c, R, r, pos, rot, arc = 7, scale) => put(g, new T.TorusGeometry(R, r, 14, 40, Math.min(arc, Math.PI * 2)), c, pos, rot, scale),
    lathe: (c, pts, pos, rot, scale, o) => put(g, new T.LatheGeometry(new T.SplineCurve(pts.map((p) => new T.Vector2(...p))).getPoints(40), 36), c, pos, rot, scale, o),
    tube: (c, pts, r, pos, rot, o) => put(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)), 50, r, 12), c, pos, rot, 1, o),
    ext: (c, pts, d, pos, rot, { curve = true, bevel = 0.03, scale } = {}) => put(g, flat(pts, d, curve, bevel), c, pos, rot, scale)
  });
  return g;
};
/* A shell that coils: spheres that grow along a spiral. */
export function coil(p, { c, c2, turns = 2.6, r = 0.62, thick = 0.36, rise = 0, n = 90, rib = 0, start = 0 }) {
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), a = start + u * turns * Math.PI * 2, R = r * u ** 0.9, s = 0.05 + thick * u ** 1.05;
    p.ball(c2 && Math.floor(i / 5) % 2 ? c2 : c, s * (rib && i % 6 < 2 ? 1 + rib : 1), [Math.cos(a) * R, Math.sin(a) * R, rise * (1 - u)], [1, 1, 0.92]);
  }
}
/* A ribbed fan: scallop and cockle. */
export function fan(p, c, c2, ribs, r, puff) {
  for (let i = 0; i < ribs; i++) {
    const a = (-0.5 + i / (ribs - 1)) * 2.35, q = 1 - Math.abs(a) * 0.12;
    p.ball(i % 2 ? c2 : c, 0.5, [Math.sin(a) * r * 0.52 * q, Math.cos(a) * r * 0.52 * q - 0.3, 0], [0.24 * (12 / ribs) ** 0.8, r * q, puff], [0, 0, -a]);
  }
  p.ball(c, 0.2, [0, -0.42, 0.03], [1.25, 0.6, 0.6]);
}
export const eye = (p, x, y, z, r = 0.1) => {
  p.ball("#ffffff", r * 1.45, [x, y, z], [1, 1, 0.55]); p.ball("#1b1420", r, [x + 0.02, y, z + r * 0.62], [1, 1, 0.6]); p.ball("#ffffff", r * 0.32, [x + 0.05, y + r * 0.4, z + r * 1.15]);
};
/* A fish swimming to the right: half length l, half height h, half width w; the belly is a second, lower body. */
export function fish(p, { back, belly, fin = back, l = 0.95, h = 0.5, w = 0.32, tail = 1, dorsal, bands, spots, eyeAt = [0.55, 0.12], eyeR = 0.105, bill, billFlat, fins = true, keel }) {
  p.ball(back, 1, [0, 0, 0], [l, h, w]);
  p.ball(belly, 1, [0.015, -h * 0.13, 0], [l * 0.965, h * 0.9, w * 1.03]);
  (bands || []).forEach(([x, bw, c]) => { const k = Math.sqrt(Math.max(0.05, 1 - (x / l) ** 2)); p.ball(c, 1, [x, 0, 0], [bw, h * k * 1.02, w * k * 1.07]); });
  (spots || []).forEach(([x, y, r, c]) => { const k = Math.sqrt(Math.max(0.05, 1 - (x / l) ** 2 - (y / h) ** 2)); p.ball(c, r, [x, y, w * k], [1, 1, 0.35]); });
  p.ext(fin, [[0, 0], [-0.34, 0.42], [-0.46, 0.4], [-0.3, 0], [-0.46, -0.4], [-0.34, -0.42]], 0.05, [-l * 0.9, 0, 0], [0, 0, 0], { scale: [tail, tail, 1], bevel: 0.02 });
  if (dorsal) p.ext(fin, dorsal, 0.05, [0, h * 0.72, 0], [0, 0, 0], { bevel: 0.02 });
  if (fins) {
    p.ext(fin, [[0, 0], [-0.3, -0.12], [-0.36, -0.28], [-0.12, -0.2]], 0.03, [l * 0.22, -h * 0.25, w * 0.92], [0.5, -0.35, 0], { bevel: 0.015 });
    p.ext(fin, [[0, 0], [-0.24, -0.2], [-0.32, -0.16], [-0.26, 0]], 0.03, [-l * 0.35, -h * 0.72, 0], [0, 0, 0], { bevel: 0.015 });
  }
  if (bill) { const m = p.cone(back, billFlat ? 0.075 : 0.05, bill, [l + bill / 2 - 0.1, 0.02, 0], [0, 0, -Math.PI / 2 - 0.03], 14); m.scale.z = billFlat ? 0.5 : 1; }
  if (keel) p.ball(keel, 1, [0, 0, 0], [l * 0.94, h * 0.12, w * 1.09]);
  eye(p, l * eyeAt[0], h * eyeAt[1] * 2, w * Math.sqrt(1 - eyeAt[0] ** 2) * 0.98, eyeR);
}
