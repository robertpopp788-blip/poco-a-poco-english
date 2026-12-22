/* The grey-box place: every engine feature on one small island, made in code. Also stands in for a place whose model isn't built yet.
   Not part of the game: nothing links to it. */
import { BoxGeometry, BufferGeometry, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, Mesh, MeshLambertMaterial, Object3D, SphereGeometry } from "three";

export const mood = "cozy";
export const spawn = { at: "dock", face: [0, 0] };
export const spots = { dock: { at: [2, 15.5], look: [0, 0] } };
export const shots = [{ at: [0, -8], r: 5, dist: 15, pitch: 25, lift: 1 }];
export const colliders = [[0, 0, 1.4], { line: [[-4, 4.6], [-8.4, 4.6]], r: 0.1 }, { line: [[1.05, 14.6], [1.05, 21]], r: 0.02 }, { line: [[2.95, 14.6], [2.95, 21]], r: 0.02 }];

const mats = new Map();
const M = (c, kind = "") => { const k = kind + c; if (!mats.has(k)) mats.set(k, new MeshLambertMaterial({ color: c, name: kind })); return mats.get(k).clone(); };
const s01 = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// A lawn, a knoll in the north, a beach all around
function hill(x, z) {
  const a = Math.atan2(z, x), r = Math.hypot(x, z), edge = 15.5 + 1.3 * Math.sin(3 * a + 1) + 0.7 * Math.sin(5 * a);
  return -0.9 + 1.5 * s01((edge - r + 0.9) / 3.2) + 1.3 * s01((6.8 - Math.hypot(x, z + 10)) / 2.6) + 0.06 * Math.sin(x * 0.9) * Math.cos(z * 0.7);
}

export function model() {
  const root = new Group(), wood = "#c98d62";
  const add = (geo, mat, [x, y, z], name) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.name = name; root.add(m); return m; };
  const mark = (name, x, y, z, turn = 0, data = {}) => { const o = new Object3D(); o.name = name; o.position.set(x, y, z); o.rotation.y = turn; o.userData = data; root.add(o); return o; };
  // ground: rings of points, coloured by height and by where the paths go
  const pos = [], col = [], idx = [], c = new Color(), R = 56, S = 112;
  const sand = new Color("#ffe6bd"), g1 = new Color("#a9dc8c"), g2 = new Color("#8bcf86"), path = new Color("#ffe9cf");
  for (let i = 0; i <= R; i++) for (let j = 0; j < S; j++) {
    const r = 20 * i / R, a = j / S * Math.PI * 2, x = r * Math.cos(a), z = r * Math.sin(a), y = hill(x, z);
    pos.push(x, y, z);
    const on = Math.min(Math.abs(x - 0.5 * Math.sin(z * 0.4)) - 1.1, Math.abs(Math.hypot(x, z) - 6) - 1, Math.hypot(x, z) - 2.6);
    c.copy(g1).lerp(g2, 0.5 + 0.5 * Math.sin(x * 0.7 + 1) * Math.sin(z * 0.6));
    if (y < 0.42) c.lerp(sand, Math.min(1, (0.42 - y) * 5)); else c.lerp(path, Math.max(0, Math.min(1, 0.5 - on * 2.5)));
    col.push(c.r, c.g, c.b);
    if (i < R) { const p = i * S + j, q = i * S + (j + 1) % S; idx.push(p, q, p + S, q, q + S, p + S); }
  }
  const land = new BufferGeometry();
  land.setAttribute("position", new Float32BufferAttribute(pos, 3)); land.setAttribute("color", new Float32BufferAttribute(col, 3)); land.setIndex(idx); land.computeVertexNormals();
  root.add(Object.assign(new Mesh(land, new MeshLambertMaterial({ vertexColors: true })), { name: "ground_land" }));
  for (let i = 0; i < 9; i++) add(new BoxGeometry(2, 0.12, 0.86), M(i % 2 ? "#d69c70" : wood), [2, 0.62, 12.9 + i * 0.9], "ground_dock");
  for (const x of [1.1, 2.9]) for (const z of [15, 18, 20.2]) add(new CylinderGeometry(0.11, 0.11, 1.7, 10), M(wood), [x, 0.45, z], "post");
  // houses: a box, a roof, a door, windows that light up
  const house = (name, x, z, w, d, h, wall, roof, turn) => {
    const g = new Group(), y = hill(x, z) - 0.1, fx = Math.sin(turn), fz = Math.cos(turn); g.name = "bld_" + name; g.position.set(x, y, z); g.rotation.y = turn; root.add(g);
    const put = (geo, mat, p) => { const m = new Mesh(geo, mat); m.position.set(...p); g.add(m); };
    put(new BoxGeometry(w, h, d), M(wall), [0, h / 2, 0]);
    const top = new CylinderGeometry(0.01, w * 0.72, h * 0.62, 4, 1).rotateY(Math.PI / 4).scale(1, 1, d / w).toNonIndexed(); top.computeVertexNormals();
    put(top, M(roof), [0, h * 1.31, 0]);
    put(new BoxGeometry(1, 1.55, 0.12), M("#9c5a4a"), [0, 0.78, d / 2 + 0.03]);
    for (const s of [-1, 1]) { put(new BoxGeometry(0.72, 0.72, 0.1), M("#fff6e6"), [s * w * 0.31, h * 0.56, d / 2 + 0.02]); put(new BoxGeometry(0.54, 0.54, 0.12), M("#ffd98c", "glow"), [s * w * 0.31, h * 0.56, d / 2 + 0.03]); }
    const solid = new Mesh(new BoxGeometry(w, h, d), M(wood)); solid.position.y = h / 2; mark("col_" + name, x, y, z, turn).add(solid);
    mark("spot_" + name, x + fx * (d / 2 + 0.9), 0.6, z + fz * (d / 2 + 0.9), turn + Math.PI);
    mark("lamp_" + name, x + fx * (d / 2 + 0.6), y + 2, z + fz * (d / 2 + 0.6), 0, { r: 4.5 });
  };
  house("hall", 0, -11, 5.6, 4, 3.6, "#fff3e2", "#f2799f", 0);
  house("cafe", -9, -1.5, 3.8, 3.4, 2.8, "#ffe3ea", "#7fc7b4", 0.7);
  house("shop", 9.3, -2, 3.6, 3.2, 2.7, "#e9e4ff", "#f3a65e", -0.6);
  const tree = (x, z, s = 1, tint = "#6fc48a") => {
    const y = hill(x, z) - 0.05, g = new Group(); g.name = "tree"; g.position.set(x, y, z); g.scale.setScalar(s); root.add(g);
    const put = (geo, mat, p) => { const m = new Mesh(geo, mat); m.position.set(...p); g.add(m); };
    put(new CylinderGeometry(0.15, 0.24, 1.7, 9), M("#a8735a"), [0, 0.8, 0]);
    for (const [a, b, d, r] of [[0, 2.35, 0, 1.12], [0.62, 1.95, 0.3, 0.78], [-0.6, 2, 0.2, 0.74], [0.05, 1.9, -0.6, 0.72], [0.1, 3.05, 0.05, 0.72]]) {
      const ball = new SphereGeometry(r, 16, 12); put(ball, M(tint, "leaf"), [a, b, d]);
    }
    mark("col_cyl_tree", x, y, z).add(new Mesh(new CylinderGeometry(0.34 * s, 0.34 * s, 1, 8), M(wood)));
  };
  const L = "#8ad08c";
  for (const t of [[-5, 7.8, 1.1], [6, 8, 1], [-11.5, 5, 1.15, L], [11.5, 4, 1.1, L], [-5.8, -9.4, 1.1], [5.9, -10, 1.2, L], [-12, -6.5, 0.95], [12.4, -6, 1], [-9, 10.4, 0.85, L], [3.6, -4.2, 0.8], [8.3, 11.2, 0.8]]) tree(...t);
  for (const [x, z] of [[-3, 9.5], [4.6, 5], [-7, 3.6], [9, 2], [2.4, -6.6], [-2.6, -6.4]]) add(new IcosahedronGeometry(0.5, 3), M("#79c98a", "leaf"), [x, hill(x, z) + 0.25, z], "bush").scale.set(1.25, 0.85, 1);
  for (const [x, z] of [[-2.1, 3.3], [2.1, 3.3], [3.2, 13.2], [-1.9, -4.6], [1.9, -4.6], [-5.6, 1.6]]) {
    const y = hill(x, z), iron = "#6a5a7a";
    add(new CylinderGeometry(0.05, 0.08, 2, 10), M(iron), [x, y + 1, z], "post"); add(new SphereGeometry(0.19, 14, 10), M("#ffe2a0", "glow"), [x, y + 2.08, z], "lantern"); add(new ConeGeometry(0.26, 0.2, 12), M(iron), [x, y + 2.3, z], "cap");
    mark("lamp_post", x, y + 2, z);
  }
  for (let i = 0; i < 9; i++) add(new BoxGeometry(0.12, 0.7, 0.12), M("#fff8ee"), [-4 - i * 0.55, hill(-4 - i * 0.55, 4.6) + 0.3, 4.6], "fence");
  add(new BoxGeometry(4.5, 0.1, 0.07), M("#fff8ee"), [-6.2, hill(-6, 4.6) + 0.5, 4.6], "fence");
  const y = hill(0, 0);
  add(new CylinderGeometry(1.25, 1.35, 0.55, 28), M("#f3e7dc"), [0, y + 0.2, 0], "well"); add(new CylinderGeometry(1.05, 1.05, 0.06, 28), M("#8fe0e0", "gloss"), [0, y + 0.46, 0], "well"); add(new CapsuleGeometry(0.3, 0.9, 4, 12), M("#4f8fd8", "gloss"), [0, y + 1.1, 0], "well");
  return root;
}

export function build(ctx) {
  ctx.cast("bun", { at: [-3, 1.5], face: [0, 3], name: "Bun", color: "#8f7be0" });
  ctx.cast("pet", { at: [3, 14], solid: false, height: 0.6, color: "#fff4ea", skin: "#fff4ea", radius: 0.2 }).follow("player");
  const say = (id, text) => () => ctx.world.say(id, text);
  ctx.add({ id: "t:hall", at: "hall", hit: "bld_hall", radius: 1.8, label: "Town Hall", action: "Go in", run: say("player", "This is the hall.") });
  ctx.add({ id: "t:cafe", at: "cafe", hit: "bld_cafe", radius: 1.8, label: { main: "Chat Café", help: "Café de charla" }, action: { main: "Speak", help: "Hablar" }, run: say("player", { main: "Let's talk!", help: "¡Vamos a hablar!" }) });
  ctx.add({ id: "t:shop", at: "shop", hit: "bld_shop", radius: 1.8, label: "Shop", action: "Look inside", run: say("player", "Closed for lunch.") });
  ctx.add({ id: "t:bun", at: "bun", label: "Bun", action: "Talk", run: say("bun", { main: "Hello there! The trail goes up to the hall.", help: "¡Hola! El camino sube al salón." }) });
}
