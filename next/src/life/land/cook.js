/* Cooking in the cottage: she stands behind a kitchen table, her companion watches from a stool, and the board, the pot and the blender are
   real things on it. screens/stove.js plays the game (games/stove.js) and calls draw(g) for every picture; nothing is decided here.
   warm()  the cottage may open already (the recipe is on screen)      open(signal) -> null without 3D, else { step(g, foods), draw(g, dt), centre(), served(url), end() } */
import { CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, Mesh, PlaneGeometry, Shape, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, Vector2, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { app, src } from "../kit.js";
import { ECO } from "../eco.js";
import { CUTS, PRESSES, TURNS } from "../games/stove.js";
import world from "../../world/index.js";
import { material } from "../../world/engine/paint.js";
import * as house from "../../world/places/house.js";

const AT = [-0.4, -0.7], TOP = 0.56, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (u) => u * u * (3 - 2 * u), v = new Vector3();
const C = { wood: "#d08a55", light: "#f0c48c", dark: "#9a5a38", sage: "#9db891", cream: "#fff3df", pink: "#e76a86", steel: "#dfe7ee", iron: "#4a4458", gold: "#ffc93c", clay: "#c9704a" };
const F = (color) => material({ color }); // furniture, lit like the room
const M = (color, kind = "matte", o = {}) => material({ color, kind, actor: true, ...o });

/* She may have come from anywhere: when the cooking is over and she goes on to something else, the place she was in comes back. */
let from = null, warming = null;
app.on("screen", ({ name }) => { if (!from || ["stove", "kitchen", "shop"].includes(name)) return; const f = from; from = null; if (world.place === "house" && !(name === "home" && app.current()?.params?.place)) world.open(f.place, f.back).catch(() => {}); });
export function warm() {
  if (world.flat || !world.place && !world.engine) { if (world.flat) return Promise.resolve(); }
  if (world.place === "house") return warming || Promise.resolve();
  if (world.place) { const w = world.engine?.player?.walker; from ||= { place: world.place, back: { at: w && [w.x, w.z], turn: w?.heading } }; }
  return (warming = world.open("house").catch(() => {}).then(() => { warming = null; }));
}

export async function open(signal) {
  for (let i = 0; i < 3 && !(world.place === "house" && world.engine?.live); i++) { await (world.place === "house" ? warming || world.open("house").catch(() => {}) : warm()); if (signal.aborted || world.flat) return null; }
  if (signal.aborted || world.flat || world.place !== "house" || !world.engine?.live) return null;
  const E = world.engine, c = E.ctx, me = world.actor("player"); if (!me) return null;
  await me.ready; if (signal.aborted) return null;
  const calm = app.calm(), wide = innerWidth > innerHeight, [tx, tz] = AT;
  // what stands just there steps aside while she cooks
  const near = (house.things() || []).filter((t) => t.at && Math.abs(t.at[0] - tx) < 2.6 && t.at[1] - tz > -1.9 && t.at[1] - tz < 6).map((t) => t.uid).filter(Boolean); if (near.length) await house.redraw({ hide: near });
  if (signal.aborted) return void house.redraw({ hide: [] });
  world.resume("screen"); world.inset({}); world.freeze(true); world.hush();
  const put = (a, x, z, h) => { const w = a.walker; w.halt(); w.x = x; w.z = z; w.vx = w.vz = w.speed = 0; w.aim = null; w.heading = h; if (a.m) a.m.speed = 0; a.sync(); }, stand = [me.walker.x, me.walker.z, me.walker.heading];
  put(me, tx, tz - 0.88, 0); me.model?.hold?.(null);
  const pal = ECO().pets?.active && world.actor("pet"), lead = pal?.leader; if (pal) { pal.follow(null); put(pal, tx + 1.02, tz - 0.86, -0.35); pal.model?.hold?.("sit", { h: 0.5 }); }
  world.look({ at: [tx, wide ? 0.72 : 0.86, tz + 0.05], dist: wide ? 5.4 : 4.05, pitch: wide ? 25 : 28, yaw: 0, ms: 10 });

  const root = new Group(), top = new Group(), made = []; root.position.set(tx, 0, tz); top.position.y = TOP; root.add(top); c.root.add(root);
  const G = (g) => { made.push(g); return g; }, add = (to, g, m, x = 0, y = 0, z = 0) => { const o = new Mesh(G(g), m); o.position.set(x, y, z); to.add(o); return o; };
  const box = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

  /* ---------- the table and the stool: the cottage counter's wood and green ---------- */
  add(root, box(2.1, 0.09, 1.04, 0.045), F(C.wood), 0, TOP - 0.045, 0); add(root, box(1.92, TOP - 0.13, 0.86, 0.03), F(C.cream), 0, (TOP - 0.13) / 2 + 0.03, 0);
  for (const x of [-0.7, -0.235, 0.235, 0.7]) { add(root, box(0.41, 0.4, 0.05, 0.025), F(C.sage), x, 0.3, 0.42); add(root, new SphereGeometry(0.028, 12, 8), M(C.gold, "gloss"), x + (x < 0 ? 0.13 : -0.13), 0.36, 0.46); }
  if (pal) { add(root, new CylinderGeometry(0.27, 0.27, 0.07, 28), F(C.pink), 1.02, 0.465, -0.86); for (const [x, z] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) add(root, new CylinderGeometry(0.028, 0.034, 0.44, 8), F(C.dark), 1.02 + x, 0.22, -0.86 + z); }
  // salt, a plant pot of spoons: what stands on every kitchen table
  add(top, new CylinderGeometry(0.085, 0.07, 0.17, 18), M(C.clay), -0.86, 0.085, -0.34); for (const [x, r] of [[-0.03, 0.2], [0.035, -0.16]]) { const s = add(top, new CylinderGeometry(0.012, 0.012, 0.26, 8), M(C.light), -0.86 + x, 0.27, -0.34); s.rotation.z = r; const h = add(top, new SphereGeometry(0.038, 12, 8), M(C.light), -0.86 + x - Math.sin(r) * 0.14, 0.41, -0.34); h.scale.z = 0.5; }

  /* ---------- pictures of the food, as in the bag ---------- */
  const textures = new Map(), loader = new TextureLoader(), cards = [];
  const load = (url) => { if (!textures.has(url)) textures.set(url, new Promise((r) => loader.load(url, (t) => { t.colorSpace = SRGBColorSpace; t.mean = mean(t.image); r(t); }, null, () => r(null)))); return textures.get(url); };
  const mats = [], printed = (url) => { const m = material({ color: "#ffffff", kind: "flat", side: DoubleSide, alphaTest: 0.4 }).clone(); m.shared = false; m.color.setRGB(1.75, 1.6, 1.5); mats.push(m); // the picture has its own light: lifted back to how it looks in the bag
    m.visible = false; load(url).then((t) => { if (!t || over) return; m.map = t; m.needsUpdate = true; m.visible = true; E.wake(); }); return m; };
  const card = (to, id, w, x, y, z, lean = -0.55) => { const m = add(to, new PlaneGeometry(w, w), printed(src(id)), x, y, z); m.rotation.x = lean; cards.push(m); return m; };
  let juices = [], stage = null, act = null, over = false, clock = 0, mix = new Color(C.pink), t0 = 0;
  const juice0 = () => { const m = material({ color: mix, kind: "gloss", actor: true }).clone(); mats.push(m); juices.push(m); return m; };
  const pot = (to, r, h, color) => { const o = new Group(); add(o, new LatheGeometry([[0, 0], [r * 0.86, 0], [r * 0.97, h * 0.12], [r, h * 0.3], [r, h], [r * 1.07, h * 1.03], [r * 1.05, h * 1.09], [r * 0.93, h * 1.05], [r * 0.93, h * 0.2], [0, h * 0.14]].map(([a, b]) => new Vector2(a, b)), 40), M(color, "gloss", { side: DoubleSide })); to.add(o); return o; };
  const liquid = (to, r, y) => add(to, new CircleGeometry(r, 40).rotateX(-Math.PI / 2), juice0(), 0, y, 0);
  const board = (to, x = 0, z = 0.1) => { add(to, box(1.16, 0.055, 0.68, 0.05), M(C.light), x, 0.03, z); const h = add(to, new TorusGeometry(0.035, 0.012, 8, 20).rotateX(Math.PI / 2), M(C.dark), x + 0.5, 0.058, z - 0.25); h.scale.y = 0.4; };

  const SCENES = {
    chop(g, foods) {
      board(stage); const w = 0.58, id = foods[g.i % foods.length], m = printed(src(id)), parts = [], n = CUTS + 1;
      for (let i = 0; i < n; i++) { const p = new PlaneGeometry(w / n, w), uv = p.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / n); const s = add(stage, p, m, (i + 0.5 - n / 2) * (w / n), 0.27, 0.12); s.rotation.x = -0.5; s.userData.x = s.position.x; parts.push(s); }
      const gold = add(stage, box(0.035, 0.012, 0.66, 0.006), M(C.gold, "glow"), 0, 0.064, 0.1); gold.material = material({ color: C.gold, kind: "flat" });
      const knife = new Group(), sh = new Shape(); sh.moveTo(0, 0); sh.lineTo(0.5, 0); sh.quadraticCurveTo(0.6, 0.02, 0.56, 0.15); sh.lineTo(0, 0.15); sh.closePath();
      const blade = add(knife, new ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }).rotateY(Math.PI / 2), M(C.steel, "gloss"), 0, 0, 0), grip = add(knife, box(0.055, 0.075, 0.26, 0.03), M(C.pink, "gloss"), 0, 0.12, 0.14); blade.material = blade.material.clone(); mats.push(blade.material); grip.rotation.x = 0; stage.add(knife);
      let down = 0; return (g, dt) => {
        const hit = g.held || g.settled ? 1 : 0; down += (hit - down) * (calm ? 1 : 1 - Math.exp(-28 * dt)); const on = Math.abs(g.swing) < 0.45;
        knife.position.set(g.swing * 0.42, 0.5 - down * 0.41, 0.42); knife.rotation.x = 0.16 - down * 0.16; blade.material.color.set(on ? C.gold : C.steel);
        parts.forEach((s, i) => { const cut = clamp(g.n - (i < n / 2 ? i : 0)), open = Math.min(g.n, CUTS) / CUTS, to = s.userData.x * (1 + open * 0.75); s.position.x += (to - s.position.x) * Math.min(1, dt * 12); const fall = g.n >= CUTS || g.n > Math.abs(i - (n - 1) / 2) * 1.6 ? 1 : 0; s.rotation.z += ((fall && cut >= 0 ? (i - (n - 1) / 2) * -0.07 : 0) - s.rotation.z) * Math.min(1, dt * 9); });
      };
    },
    stir(g, foods) {
      pot(stage, 0.44, 0.26, C.cream).position.z = 0.1; const soup = liquid(stage, 0.4, 0.17); soup.position.z = 0.1; const w = new Group(); w.position.set(0, 0.19, 0.1); stage.add(w);
      const list = foods.slice(0, 5).map((id, i) => card(stage, id, 0.22, 0, 0.23, 0, -0.75)), spoon = new Group(), h = add(spoon, new CylinderGeometry(0.02, 0.026, 0.72, 12), M(C.light), 0, 0.36, 0), b = add(spoon, new SphereGeometry(0.085, 18, 12), M(C.light), 0, 0, 0); b.scale.set(1, 0.45, 1.2); h.rotation.x = 0; stage.add(spoon);
      return (g) => { const a = -g.angle * Math.PI * 2 + 1; spoon.position.set(Math.cos(a) * 0.24, 0.2, 0.1 + Math.sin(a) * 0.24); spoon.rotation.set(-0.3, 0, -Math.cos(a) * 0.35 - 0.12); list.forEach((m, i) => { const q = a * 0.62 + (i / list.length) * Math.PI * 2, r = 0.2 + 0.07 * (i % 2); m.position.set(Math.cos(q) * r, 0.225 + (calm ? 0 : 0.012 * Math.sin(clock * 3 + i)), 0.1 + Math.sin(q) * r * 0.9); m.scale.setScalar(1 - 0.35 * clamp(g.turned / TURNS)); }); };
    },
    heat(g, foods) {
      add(stage, box(0.86, 0.13, 0.7, 0.05), M(C.iron), 0, 0.065, 0.1); for (const x of [-0.24, 0.24]) add(stage, new CylinderGeometry(0.045, 0.045, 0.03, 18).rotateX(Math.PI / 2), M(C.cream), x, 0.065, 0.46); add(stage, new CylinderGeometry(0.2, 0.24, 0.03, 28), M("#2f2a3a"), 0, 0.14, 0.1);
      const flames = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, m = add(stage, new ConeGeometry(0.05, 0.2, 10).translate(0, 0.1, 0), material({ color: i % 2 ? C.gold : "#ff7a3c", kind: "flat" }), Math.cos(a) * 0.2, 0.14, 0.1 + Math.sin(a) * 0.2); m.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); return m; });
      const p = pot(stage, 0.34, 0.27, C.pink); p.position.set(0, 0.24, 0.1); const s = liquid(stage, 0.31, 0.44); s.position.z = 0.1; for (const x of [-1, 1]) { const e = add(p, new TorusGeometry(0.055, 0.02, 8, 18), M(C.pink, "gloss"), x * 0.38, 0.19, 0); e.rotation.x = Math.PI / 2; }
      const list = foods.slice(0, 4).map((id, i) => card(stage, id, 0.22, Math.cos(i * 1.7 + 0.6) * 0.16, 0.5, 0.1 + Math.sin(i * 1.7 + 0.6) * 0.13, -0.6)), steam = [0, 1, 2].map((i) => { const m = add(stage, new SphereGeometry(0.09, 14, 10), material({ color: "#ffffff", kind: "flat", opacity: 0.4 }).clone(), 0, 0, 0.05); m.material.kind = "flat"; mats.push(m.material); m.renderOrder = 30; return m; });
      return (g) => { const l = g.level; flames.forEach((m, i) => m.scale.set(0.7 + l * 0.7, 0.28 + l * 1.05 + (calm ? 0 : 0.09 * Math.sin(clock * 17 + i * 2.1)), 0.7 + l * 0.7)); list.forEach((m, i) => { m.position.y = 0.5 + (calm ? 0 : l * 0.022 * Math.sin(clock * 9 + i * 2)); }); steam.forEach((m, i) => { const u = (clock * 0.45 + i / 3) % 1; m.visible = l > 0.25 && !calm; m.position.set(Math.sin(i * 2 + u * 3) * 0.09, 0.55 + u * 0.5, 0.05); m.scale.setScalar(0.5 + u); m.material.opacity = 0.34 * l * Math.sin(u * Math.PI); }); };
    },
    blend(g, foods) {
      add(stage, new CylinderGeometry(0.2, 0.25, 0.17, 28), M(C.pink, "gloss"), 0, 0.085, 0.1); add(stage, new CylinderGeometry(0.03, 0.03, 0.03, 16).rotateX(Math.PI / 2), M(C.cream), 0, 0.08, 0.335);
      const juice = add(stage, new CylinderGeometry(0.262, 0.2, 1, 32).translate(0, 0.5, 0), juice0(), 0, 0.19, 0.1); const list = foods.slice(0, 4).map((id, i) => card(stage, id, 0.21, 0, 0, 0, -0.35));
      const glass = add(stage, new CylinderGeometry(0.29, 0.21, 0.6, 36, 1, true), material({ color: "#dff4fb", kind: "gloss", actor: true, opacity: 0.3, side: DoubleSide }), 0, 0.48, 0.1); glass.renderOrder = 25; const lid = add(stage, new CylinderGeometry(0.27, 0.3, 0.07, 32), M(C.pink, "gloss"), 0, 0.81, 0.1); add(stage, new CylinderGeometry(0.07, 0.08, 0.06, 20), M(C.cream), 0, 0.87, 0.1);
      const ear = add(stage, new TorusGeometry(0.12, 0.024, 10, 24, Math.PI), M(C.pink, "gloss"), 0.28, 0.5, 0.1); ear.rotation.z = -Math.PI / 2;
      let spin = 0; return (g, dt) => { spin += dt * (g.held ? 13 : 0); const l = g.level, h = 0.03 + l * 0.5, shake = g.held && !calm ? Math.sin(clock * 60) * 0.006 : 0; juice.scale.set(1, h, 1); lid.position.x = shake; list.forEach((m, i) => { const a = spin + i * 1.7; m.position.set(Math.cos(a) * 0.11, 0.32 + i * 0.12 - l * 0.06, 0.1 + Math.sin(a) * 0.11); m.scale.setScalar(Math.max(0.001, 1 - l * 1.15)); }); };
    },
    pour(g) {
      const r = 0.2, H = 0.5, [a, b] = g.zone; const cup = add(stage, new CylinderGeometry(r * 1.12, r * 0.88, H, 36, 1, true), material({ color: "#e4f6fb", kind: "gloss", actor: true, opacity: 0.32, side: DoubleSide }), -0.05, H / 2 + 0.02, 0.12); cup.renderOrder = 25; add(stage, new CylinderGeometry(r * 0.9, r * 0.9, 0.03, 32), M(C.cream, "gloss"), -0.05, 0.015, 0.12);
      const juice = add(stage, new CylinderGeometry(r * 1.05, r * 0.86, 1, 32).translate(0, 0.5, 0), juice0(), -0.05, 0.03, 0.12);
      const mark = add(stage, new CylinderGeometry(r * 1.13, r * 1.11, (b - a) * H, 40, 1, true), material({ color: C.gold, kind: "flat", opacity: 0.55, side: DoubleSide }), -0.05, 0.02 + ((a + b) / 2) * H, 0.12); mark.renderOrder = 26;
      const jug = new Group(); add(jug, new LatheGeometry([[0, 0], [0.13, 0], [0.18, 0.08], [0.18, 0.2], [0.12, 0.32], [0.14, 0.4], [0.12, 0.38], [0.1, 0.32], [0, 0.3]].map(([x, y]) => new Vector2(x, y)), 32), M(C.clay, "gloss", { side: DoubleSide })); const ear = add(jug, new TorusGeometry(0.09, 0.022, 10, 22), M(C.clay, "gloss"), 0.19, 0.22, 0); ear.scale.y = 1.2; add(jug, new TorusGeometry(0.182, 0.012, 8, 32).rotateX(Math.PI / 2), M(C.cream), 0, 0.14, 0); stage.add(jug);
      const stream = add(stage, new CylinderGeometry(0.022, 0.03, 1, 12).translate(0, -0.5, 0), juice.material, 0, 0, 0.12); let tip = 0;
      return (g, dt) => { tip += ((g.held ? 1 : 0) - tip) * (calm ? 1 : 1 - Math.exp(-13 * dt)); jug.position.set(0.42 - tip * 0.05, 0.55 + tip * 0.05, 0.12); jug.rotation.z = 0.25 + tip * 0.95; juice.scale.set(1, Math.max(0.01, g.level * H), 1); stream.visible = tip > 0.6 && g.held; const y = 0.86; stream.position.set(0.0, y, 0.12); stream.scale.y = y - g.level * H - 0.03; };
    },
    press(g) {
      board(stage); const dough = add(stage, new SphereGeometry(0.2, 32, 18), M("#f6dfae"), 0, 0.1, 0.1), plate = new Group(); add(plate, new CylinderGeometry(0.36, 0.36, 0.055, 40), M(C.dark), 0, 0, 0); add(plate, new CylinderGeometry(0.045, 0.055, 0.2, 16), M(C.dark), 0, 0.12, 0); add(plate, new SphereGeometry(0.07, 18, 12), M(C.gold, "gloss"), 0, 0.24, 0); stage.add(plate); let l = 0;
      return (g, dt) => { const want = g.held || g.settled ? Math.max(g.level, g.settled ? 1 : 0) : g.level; l += (want - l) * (calm ? 1 : 1 - Math.exp(-20 * dt)); const f = clamp((g.n + l * 0.8) / PRESSES), h = 0.13 - f * 0.105, w = 1 + f * 0.85; dough.scale.set(w, h / 0.2, w); dough.position.y = 0.055 + h * 0.6; plate.position.set(0, 0.55 - l * (0.46 - h * 1.3), 0.1); };
    }
  };
  function clear() { if (!stage) return; top.remove(stage); stage = null; act = null; }
  const enter = () => { stage = new Group(); top.add(stage); t0 = clock; };
  return {
    awake() { if (!over) { world.resume("screen"); E.wake(); } },
    /* The next step of the dish: what lies on the table now. */
    async step(g, foods) {
      if (over) return; clear(); enter(); juices = []; const was = foods.map((id) => src(id)); act = SCENES[g.kind](g, foods); act(g, 1);
      const list = (await Promise.all([...new Set(was)].map(load))).filter(Boolean); if (over || !list.length) return; { let w = 0; mix.setRGB(0, 0, 0); for (const t of list) { const k = 0.08 + t.mean.life ** 2, m = t.mean; mix.r += m.r * k; mix.g += m.g * k; mix.b += m.b * k; w += k; } mix.multiplyScalar(1 / w); } // the soup has the colour of what is in it
      juices.forEach((m) => m.color.copy(mix)); E.wake();
    },
    draw(g, dt) { if (over) return; clock += dt; const u = calm ? 1 : soft(clamp((clock - t0) / 0.28)); if (stage) { stage.scale.setScalar(0.82 + 0.18 * u); act?.(g, dt); } E.wake(); },
    /* Where the bowl is on the screen, for stirring with a finger. */
    centre() { v.set(tx, TOP + 0.2, tz + 0.1); return E.project(v.x, v.y, v.z); },
    /* The dish on its plate. */
    served(url, bottom = 0) {
      world.inset({ bottom }); if (wide) world.look({ at: [tx, 0.95, tz], dist: 6.6, pitch: 22, yaw: 0, ms: calm ? 10 : 500 });
      clear(); enter(); add(stage, new LatheGeometry([[0, 0], [0.3, 0], [0.46, 0.05], [0.47, 0.065], [0.3, 0.03], [0, 0.025]].map(([x, y]) => new Vector2(x, y)), 48), M(C.cream, "gloss", { side: DoubleSide }), 0, 0, 0.12); const m = add(stage, new PlaneGeometry(0.72, 0.72), printed(url), 0, 0.36, 0.14); m.rotation.x = -0.5;
      act = () => { const u = clamp((clock - t0) / 0.5); m.position.y = 0.36 + (calm ? 0 : Math.sin(u * Math.PI) * 0.12); }; if (!calm) { me.play("cheer"); pal?.play?.("nod"); } E.wake();
    },
    end() {
      if (over) return; over = true; root.removeFromParent(); made.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); textures.forEach((p) => p.then((t) => t?.dispose()));
      if (near.length && world.place === "house") house.redraw({ hide: [] }); me.model?.hold?.(null); if (!me.gone) put(me, ...stand); pal?.model?.hold?.(null); if (pal && lead) { pal.follow(lead); if (!pal.gone) put(pal, stand[0] + 0.7, stand[1] + 0.3, 0); } world.freeze(false); world.look(null); E.wake();
    }
  };
}
/* The colour of a picture, a little livelier: what a soup made of it looks like. */
function mean(img) {
  try {
    const n = 24, cv = document.createElement("canvas"); cv.width = cv.height = n; const x = cv.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; let r = 0, g = 0, b = 0, w = 0;
    for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255, hi = Math.max(d[i], d[i + 1], d[i + 2]), sat = (hi - Math.min(d[i], d[i + 1], d[i + 2])) / 255, k = a * (0.03 + sat * sat); r += d[i] * k; g += d[i + 1] * k; b += d[i + 2] * k; w += k; }
    const c = new Color().setRGB(r / w / 255, g / w / 255, b / w / 255, SRGBColorSpace), h = {}; c.getHSL(h); c.life = h.s; return c.setHSL(h.h, Math.min(0.85, h.s * 1.25), clamp(h.l * 1.1, 0.4, 0.62));
  } catch (e) { return Object.assign(new Color(C.pink), { life: 0.1 }); }
}
