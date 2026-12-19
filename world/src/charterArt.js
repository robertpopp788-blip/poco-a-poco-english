import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshLambertMaterial, Vector3 } from "three";

const TAU = Math.PI * 2,
  { sin, cos } = Math;
const white = "#fffaf0",
  silver = "#bed7e2",
  ink = "#123454",
  glass = "#1b5d78";
const teak = "#cc8950",
  gold = "#ffbd3d",
  trim = "#00ada6",
  red = "#f34443";

// Paint all fixed parts of one model in a single vertex-coloured mesh.
export class Batch {
  xyz = [];
  rgb = [];
  tint = new Color();
  face(c, a, b, d, ...rest) {
    this.tint.set(c);
    const add = (p) => {
      this.xyz.push(...p);
      this.rgb.push(this.tint.r, this.tint.g, this.tint.b);
    };
    add(a);
    add(b);
    add(d);
    for (const p of rest) {
      add(a);
      add(d);
      add(p);
      d = p;
    }
  }
  strip(c, a, b) {
    for (let i = 0; i < a.length; ++i) {
      const j = (i + 1) % a.length;
      this.face(c, a[i], a[j], b[j], b[i]);
    }
  }
  box(c, x, y, z, w, h, d, bevel = 0.04, taper = 1) {
    function ring(scale, height) {
      const a = (w * scale) / 2,
        b = (d * scale) / 2,
        r = Math.min(bevel, a * 0.75, b * 0.75);
      return [
        [-a + r, -b],
        [a - r, -b],
        [a, -b + r],
        [a, b - r],
        [a - r, b],
        [-a + r, b],
        [-a, b - r],
        [-a, -b + r],
      ].map(([u, v]) => [x + u, height, z + v]);
    }
    const lo = ring(1, y - h / 2),
      hi = ring(taper, y + h / 2);
    this.strip(c, lo, hi);
    this.face(c, ...hi);
    this.face(c, ...lo.reverse());
  }
  bar(c, a, b, r, end = r, n = 6) {
    const axis = new Vector3().fromArray(b).sub(new Vector3().fromArray(a)).normalize();
    const u = new Vector3(0, 1, 0);
    if (Math.abs(axis.y) > 0.98) u.set(0, 0, 1);
    u.cross(axis).normalize();
    const v = new Vector3().crossVectors(axis, u);
    const ring = (p, w) =>
      Array.from({ length: n }, (_, i) =>
        new Vector3()
          .fromArray(p)
          .addScaledVector(u, w * cos((i * TAU) / n))
          .addScaledVector(v, w * sin((i * TAU) / n))
          .toArray()
      );
    const aa = ring(a, r),
      bb = ring(b, end);
    this.strip(c, aa, bb);
    this.face(c, ...aa.reverse());
    this.face(c, ...bb);
  }
  oval(c, x, y, z, rx, ry, rz, n = 9) {
    let prev;
    for (let j = 0; j <= 5; j++) {
      const a = (j / 5 - 0.5) * Math.PI;
      const row = Array.from({ length: n }, (_, i) => [
        x + rx * cos(a) * cos((i * TAU) / n),
        y + ry * sin(a),
        z + rz * cos(a) * sin((i * TAU) / n),
      ]);
      if (prev) this.strip(c, prev, row);
      prev = row;
    }
  }
  mesh(name) {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(this.xyz, 3));
    g.setAttribute("color", new Float32BufferAttribute(this.rgb, 3));
    g.computeVertexNormals();
    const m = new Mesh(g, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }));
    m.name = name;
    return m;
  }
}

export function cruiser(pennant) {
  const p = new Batch();
  // Flared topsides. The bow rises above the low, open fishing cockpit.
  const plan = [
    [0.08, -4.9],
    [0.72, -4.25],
    [1.22, -3.35],
    [1.54, -2.2],
    [1.73, -0.55],
    [1.7, 1.6],
    [1.56, 3.42],
    [1.38, 3.65],
  ];
  const section = (h, w, l) =>
    [
      ...plan,
      ...plan
        .slice()
        .reverse()
        .map(([x, z]) => [-x, z]),
    ].map(([x, z]) => [x * w, h + Math.max(0, -z) * 0.083 * h, z * l]);
  let prev;
  for (const [h, w, l, c] of [
    [-0.48, 0.65, 0.81, ink],
    [0.07, 0.91, 0.93, ink],
    [0.19, 0.945, 0.96, trim],
    [0.91, 1, 1, white],
    [0.98, 1.012, 1, ink],
    [1.04, 1.012, 1, trim],
    [1.14, 1, 1, white],
  ]) {
    const ring = section(h, w, l);
    if (prev) p.strip(c, prev, ring);
    prev = ring;
  }
  p.face(white, ...prev);
  p.box(teak, 0, 1.162, 2.23, 2.91, 0.045, 2.52, 0.15);
  for (let i = -6; i <= 6; i++) p.box("#f3bf81", i * 0.211, 1.19, 2.23, 0.023, 0.013, 2.38);
  // Saloon, wraparound glazing, flybridge and upper helm.
  p.box(white, 0, 1.65, -0.75, 2.96, 1.04, 3.62, 0.26, 0.94);
  p.box(glass, 0, 2.31, -0.8, 2.88, 0.95, 3.46, 0.24, 0.79);
  p.box(ink, 0, 1.92, -0.8, 2.93, 0.13, 3.49, 0.26);
  p.box(silver, 0, 2.81, -0.77, 3.15, 0.13, 3.96, 0.32);
  p.box(white, 0, 2.94, -0.77, 3.2, 0.18, 4, 0.35);
  p.box(teak, 0, 3.045, -0.58, 2.59, 0.05, 3.15, 0.23);
  p.box(white, 0, 3.31, -1.26, 2.7, 0.55, 1.81, 0.35, 0.95);
  p.box(glass, 0, 3.73, -1.78, 2.55, 0.46, 0.79, 0.19, 0.88);
  p.box(ink, 0, 3.56, -0.72, 1.84, 0.18, 0.89, 0.14);
  p.box(glass, -0.48, 3.78, -0.53, 0.57, 0.36, 0.08);
  p.box(white, 0, 4.88, -0.62, 3, 0.19, 3.28, 0.36);
  p.box(trim, 0, 4.99, -0.62, 2.92, 0.067, 3.21, 0.32);
  p.box(white, 0, 5.37, -0.68, 1.63, 0.67, 1.56, 0.21, 0.9);
  p.box(ink, 0, 5.68, -0.68, 1.66, 0.1, 1.58, 0.22);
  p.box(white, 0, 6.78, -0.68, 1.98, 0.16, 1.91, 0.3);
  p.bar(silver, [0, 6.85, -0.6], [0, 7.15, -0.6], 0.065);
  p.bar(white, [0, 7.12, -0.6], [0, 7.33, -0.6], 0.41, 0.37, 12);
  p.bar(ink, [0, 7.29, -0.6], [0, 7.93, -0.6], 0.035, 0.018);
  const flag = p.rgb.length / 3;
  p.face(pennant ? gold : red, [0, 7.51, -0.6], [0, 7.91, -0.6], [0, 7.65, 0.44]);
  p.box(glass, 0.29, 1.93, 1.071, 0.92, 1.42, 0.09);
  p.box(white, 0.29, 1.86, 1.13, 0.048, 1.24, 0.033);
  p.box(gold, 0.59, 1.77, 1.149, 0.048, 0.27, 0.048);
  // Fighting chair, padded footrest and rod socket.
  p.bar(silver, [0, 1.2, 2.38], [0, 1.7, 2.38], 0.19);
  p.box(white, 0, 1.66, 2.38, 1.02, 0.18, 0.85, 0.16);
  p.box("#f28d43", 0, 1.82, 2.38, 0.98, 0.18, 0.82, 0.15);
  p.box(white, 0, 2.1, 1.99, 1.01, 0.91, 0.16, 0.07);
  p.box(teak, 0, 1.35, 3.15, 0.77, 0.09, 0.41);
  for (const s of [-1, 1]) {
    p.bar(silver, [s * 0.31, 1.66, 2.43], [s * 0.31, 1.31, 3.17], 0.034);
    p.box(white, s * 0.51, 1.96, 2.39, 0.13, 0.26, 0.81);
    p.box(white, s * 1.545, 1.26, 2.28, 0.16, 0.33, 2.45);
    for (let i = 0; i < 3; i++) p.oval(ink, 1.66 * s, 0.72, -0.15 + i * 0.57, 0.06, 0.099, 0.175, 7);
    for (const z of [-1.95, 0.11, 0.68]) p.bar(white, [s * 1.45, 1.91, z], [s * 1.12, 2.8, z * 0.81], 0.05);
    for (const z of [-1.61, 0.66]) {
      p.bar(silver, [s * 1.34, 3, z], [s * 1.19, 4.85, z], 0.054);
      p.bar(white, [s * 0.81, 5, z * 0.68 - 0.33], [s * 0.77, 6.74, z * 0.68 - 0.33], 0.044);
    }
    // Outriggers, spreaders, halyards and red/green nav lights.
    p.bar(ink, [s * 1.52, 1.55, 0], [s * 4.55, 6.34, 3.82], 0.057, 0.021);
    p.bar(silver, [s * 1.24, 3.06, 0.56], [s * 2.88, 3.7, 1.73], 0.038);
    p.bar(white, [s * 1.48, 1.41, 2.82], [s * 4.55, 6.34, 3.82], 0.012);
    p.bar(gold, [s * 4.46, 6.2, 3.71], [s * 4.58, 6.39, 3.86], 0.048);
    p.oval(s === 1 ? "#00c95c" : red, s * 1.5, 4.93, -0.84, 0.079, 0.1, 0.19);
    for (let j = 0; j < 4; j++) {
      const [x, z] = plan[j],
        [xx, zz] = plan[j + 1];
      const y = 1.69 - z * 0.08;
      p.bar(silver, [x * s, y, z], [xx * s, 1.69 - zz * 0.08, zz], 0.031);
      p.bar(silver, [x * s, 1.11 - z * 0.09, z], [x * s, y, z], 0.026);
    }
    p.bar(white, [1.25 * s, 1.17, 3.16], [1.98 * s, 2.97, 4.11], 0.044, 0.015);
    p.oval(gold, 1.41 * s, 1.56, 3.34, 0.09, 0.14, 0.12);
    p.bar(silver, [0.99 * s, 1.18, 1.23], [0.99 * s, 3.21, 1.23], 0.045);
  }
  for (let i = 0; i < 6; i++) p.bar(white, [-1.36, 1.42 + i * 0.31, 1.23], [-0.97, 1.42 + i * 0.31, 1.23], 0.036);
  p.bar(silver, [-1.36, 1.16, 1.23], [-1.36, 3.22, 1.23], 0.044);
  for (let i = 0; i < 20; i++) {
    const at = (a) => [-0.54 + 0.32 * cos(a), 2.12 + 0.32 * sin(a), 1.24];
    p.bar(i % 5 < 2 ? white : red, at((i * TAU) / 20), at(((i + 1) * TAU) / 20), 0.085);
  }
  const boat = p.mesh("la_reina");
  boat.userData.flag = flag;
  return boat;
}

export function awardPennant(boat) {
  const c = new Color(gold),
    attr = boat.geometry.attributes.color;
  for (let i = 0; i < 3; i++) attr.setXYZ(boat.userData.flag + i, c.r, c.g, c.b);
  attr.needsUpdate = true;
}

// Nose points left. Offset rings shape the cheek, caudal peduncle and bill.
export function trophyFish(f) {
  const p = new Batch(),
    { back, flank, shape } = f;
  const tuna = shape === "tuna",
    mahi = shape === "mahi",
    sail = shape === "sail";
  const bill = sail || shape === "marlin" || shape === "sword",
    h = tuna ? 0.54 : mahi ? 0.42 : shape === "wahoo" ? 0.25 : 0.335;
  const body = [
    [-1.52, 0.1],
    [-1.39, mahi ? 0.85 : 0.47],
    [-1.07, 0.86],
    [-0.64, 1],
    [-0.19, 0.97],
    [0.37, 0.77],
    [0.91, 0.44],
    [1.34, 0.16],
    [1.5, 0.18],
  ];
  let prev;
  for (const [x, r] of body) {
    const row = Array.from({ length: 16 }, (_, j) => {
      const a = (j * TAU) / 16;
      return [x, h * r * cos(a), h * r * 0.69 * sin(a)];
    });
    if (prev)
      for (let j = 0; j < 16; j++) {
        const k = (j + 1) % 16,
          y = cos(((j + 0.5) * TAU) / 16);
        p.face(y > 0.42 ? back : y > -0.15 ? flank : y > -0.5 ? "#c2eef7" : white, prev[j], row[j], row[k], prev[k]);
      }
    prev = row;
  }
  if (bill) p.bar(back, [-1.45, 0.02, 0], [shape === "sword" ? -2.84 : -2.51, 0.15, 0], 0.072, 0.003, 9);
  for (const s of [-1, 1]) {
    p.face(back, [1.23, 0, 0], [1.52, 0.21 * s, 0], [1.97, 0.77 * s, 0], [1.82, 0.25 * s, 0], [1.52, 0, 0]);
    p.face(flank, [1.57, 0.25 * s, 0.002], [1.97, 0.77 * s, 0.002], [1.82, 0.25 * s, 0.002]);
    const z = s * h * 0.58;
    p.oval(white, -1.16, h * 0.19, z, 0.103, 0.105, 0.048, 12);
    p.oval(ink, -1.18, h * 0.2, z + s * 0.033, 0.077, 0.084, 0.034, 12);
    p.oval(white, -1.2, h * 0.27, z + s * 0.063, 0.025, 0.025, 0.009);
    p.face(back, [-0.85, 0, z], [-0.5, -0.07, z], [0.01, -h * 1.18, s * 0.44], [-0.61, -0.26, z]);
    for (let i = 0; i < 6; i++) {
      const x = -0.45 + i * 0.21,
        r = h * (1 - 0.34 * (x + 0.44));
      if (mahi) p.oval(back, x, 0.04 * (i % 3), s * r * 0.71, 0.034, 0.035, 0.016, 5);
      else if (!tuna) p.bar(flank, [x, r * 0.75, s * r * 0.45], [x + 0.056, -r * 0.14, s * r * 0.7], 0.034, 0.012);
    }
    if (tuna)
      for (let i = 0; i < 6; i++) {
        const x = 0.43 + i * 0.14,
          y = h * (0.72 - i * 0.102) * s;
        p.face(gold, [x, y, 0], [x + 0.16, y + 0.08 * s, 0], [x + 0.11, y - 0.061 * s, 0]);
      }
  }
  const height = sail ? 1.03 : mahi ? 0.59 : 0.76,
    length = sail || mahi ? 1.88 : 0.95;
  for (let i = 0; i < 12; i++) {
    const at = (j, high) => {
      const t = j / 12;
      return [-0.85 + t * length, high ? height * (sail ? 0.82 + 0.17 * sin(4 * t) : 1 - 0.64 * t) : 0.018, 0.001];
    };
    p.face(i % 2 ? back : "#254982", at(i, 0), at(i, 1), at(i + 1, 1), at(i + 1, 0));
    if (sail) p.oval(flank, -0.79 + i * 0.152, 0.61 + 0.11 * sin(i * 0.41), 0.015, 0.033, 0.045, 0.044, 6);
  }
  p.face(tuna ? gold : back, [0.14, h * 0.69, 0], [0.68, h * 1.4, 0], [0.52, h * 0.53, 0]);
  p.face(tuna ? gold : flank, [0.2, -h * 0.72, 0], [0.87, -h * 1.23, 0], [0.55, -h * 0.51, 0]);
  return p.mesh("catch_" + f.id);
}
