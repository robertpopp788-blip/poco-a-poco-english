/* The open sea. With voyage.to set (trip.js): the Ecocat under sail, past an arch of pale granite and one whale, until the next island
   fills the picture. Without it: La Reina, slowly trolling far out, by day or by night, as the picture behind the deep-sea fishing.
   The island ahead is the real one: its model is downloaded here, so it opens at once when she lands. */
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshLambertMaterial } from "three";
import { model as load } from "../engine/load.js";
import { ecocat, riders, sit, smooth, watch } from "./trip.js";
import { voyage } from "./voyage.js";

export const mood = "sea", spawn = { at: [0, 0] }, colliders = [], bounds = [[-3, -3], [3, -3], [3, 3], [-3, 3]];
export const spots = { deck: { at: [0, 0], look: [0, -9] } };
const PLACE = { en: () => import("./en.js"), geo: () => import("./geo.js"), es: () => import("./es.js"), home: () => import("./home.js") };
const SECONDS = 10.5, WAY = 52, ISLE = -112, ARCH = [-30, -40], WHALE = [-11, -61];

/* The destination as one distant piece. If it isn't here in time, she sails into the haze. */
async function ahead(app) {
  const spec = await PLACE[voyage.to](), root = new Group(); root.name = "far_isle";
  const file = typeof spec.glb === "function" ? spec.glb(app) : spec.glb, isle = await load(file), drop = [];
  isle.traverse((o) => { if (/^(col|spot|lamp|shot)_/i.test(o.name)) drop.push(o); });
  for (const o of [...isle.children]) if (spec.keep && spec.keep(o.name, app) === false) drop.push(o);
  drop.forEach((o) => o.removeFromParent()); isle.traverse((o) => { o.name = "isle"; });
  isle.position.z = ISLE; root.add(isle); return root;
}
export async function model(app) {
  const root = new Group();
  if (!voyage.to) { // far out: only the granite arch, small on the horizon
    const arch = (await load("models/sea.glb")).getObjectByName("dyn_arch"); arch.name = "far_arch"; arch.position.set(-34, 0, -88); arch.rotation.set(0, 0.42, 0); root.add(arch); return root;
  }
  const isle = await Promise.race([ahead(app).catch(() => null), new Promise((r) => setTimeout(r, 7000))]);
  if (isle) root.add(isle);
  return root;
}

/* What a hull leaves behind: soft foam that stays where it was made and fades. x: the hull's middle. */
function wake(ctx, hulls, { bow, stern, spread = 0.055, life = 26, strength = 1.15 }) {
  const N = 72, per = hulls.length * N * 4, pos = new Float32Array(per * 3), col = new Float32Array(per * 4), idx = [], g = new BufferGeometry();
  hulls.forEach((_, h) => { for (let i = 0; i < N - 1; i++) for (let q = 0; q < 3; q++) { const a = (h * N + i) * 4 + q; idx.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } });
  const nor = new Float32Array(per * 3); for (let i = 1; i < nor.length; i += 3) nor[i] = 1;
  g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("color", new BufferAttribute(col, 4)); g.setAttribute("normal", new BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new Mesh(g, new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.99, depthWrite: false })); m.name = "wake"; m.frustumCulled = false; ctx.paint(m, { cast: false }); m.layers.set(0); m.renderOrder = 12;
  ctx.root.add(m);
  const n1 = (x) => { const i = Math.floor(x), f = x - i, r = (k) => { const s = Math.sin(k * 127.1) * 43758.5; return s - Math.floor(s); }; return r(i) + (r(i + 1) - r(i)) * f * f * (3 - 2 * f); };
  return (z, speed, slide = 0) => { // sailing toward -z; slide: the hull stays put and the foam drifts off
    m.position.z = slide;
    const step = (life + bow - stern) / (N - 1), first = Math.ceil((z - bow) / step) * step;
    hulls.forEach((x, h) => { for (let i = 0; i < N; i++) {
      const w = i ? first + (i - 1) * step : z - bow, back = w - (z - bow), age = Math.max(0, back - (bow - stern)), wide = 0.14 + Math.min(1, back / 2.4) * 0.42 + age * spread + 0.16 * n1(w * 1.3 + h * 9), mid = x + Math.sign(x) * age * 0.03 + 0.1 * (n1(w * 0.7 + h * 5) - 0.5) * Math.min(1, age / 3);
      const a = speed * strength * Math.min(1, back / 0.8) * (1 - smooth(age / life)) * (0.2 + 0.8 * smooth(n1(w * 1.9 + h * 31) * 1.5 - 0.2));
      for (let q = 0; q < 4; q++) { const k = (h * N + i) * 4 + q, s = [-1, -0.45, 0.45, 1][q]; pos.set([mid + s * wide, 0.05, w], k * 3); col.set([1, 1, 1, q === 1 || q === 2 ? a * (0.75 + 0.25 * n1(w * 2.7 + q * 17)) : 0], k * 4); }
    } });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
  };
}
const portrait = () => innerHeight > innerWidth;

export async function build(ctx) {
  const { world } = ctx, me = world.actor("player"); world.freeze(true); ctx.onClose(() => world.freeze(false));
  if (me) me.solid = false;
  return voyage.to ? crossing(ctx) : fishing(ctx);
}
async function crossing(ctx) {
  const { world } = ctx, end = voyage.end, boat = await ecocat(ctx, true), sights = await ctx.load("models/sea.glb");
  const arch = sights.getObjectByName("dyn_arch"), whale = sights.getObjectByName("dyn_tail"), sea = new Group(); ctx.root.add(boat, sea); sea.add(arch, whale);
  arch.position.set(ARCH[0], 0, ARCH[1]); arch.rotation.y = 0.42; whale.position.set(WHALE[0], -4, WHALE[1]); whale.rotation.y = -0.25; boat.rotation.y = Math.PI;
  const foam = wake(ctx, [-1.62, 1.62], { bow: 4.7, stern: -4.6 }), seats = [[0.72, 1.14, 2.45], [-0.62, 1.14, 2.75]], splash = wake(ctx, [WHALE[0] - 0.5, WHALE[0] + 0.5], { bow: 1, stern: -1, life: 3, strength: 0.6 });
  let t = 0, there = false;
  const step = (dt) => {
    t += dt; const k = Math.min(1, t / SECONDS), z = -WAY * (k - 0.09 * smooth((k - 0.8) / 0.2) * (k - 0.8)); // a little slower at the end
    boat.position.set(0, 0.05 + 0.055 * Math.sin(t * 1.25), z); boat.rotation.set(0.013 * Math.sin(t * 1.05 + 0.6), Math.PI, 0.035 + 0.014 * Math.sin(t * 0.8)); boat.updateMatrixWorld(true);
    sit(riders(world), seats, boat); foam(z, 1);
    // One slow wave of a tail, between the bow and the island
    const w = (t - 5.6) / 3.8, up = Math.sin(Math.PI * Math.max(0, Math.min(1, w))); whale.visible = w > 0 && w < 1; whale.position.y = -3.6 + 3.7 * smooth(up * 1.25); whale.rotation.x = 0.75 - 1.15 * smooth(w); splash(WHALE[1], up);
    // From behind the right quarter, slowly round to the left, closer and lower: first the way ahead, then the arch, then the island
    const e = smooth(k), tall = portrait();
    watch(world, [(tall ? -1.5 : -6) + (tall ? 0 : 1.5) * e, 0, z - 4 - 4 * e], { dist: (tall ? 27 : 36) - 6 * e, yaw: 36 - 52 * e, pitch: 9.5 - 3 * e, lift: tall ? 3.4 : 1.6 });
    if (k >= 1 && !there) { there = true; end?.(); }
  };
  step(0); ctx.frame(step);
}
/* Far out with La Reina. The camera sits low behind the stern, where the lines go in. */
async function fishing(ctx) {
  const { world } = ctx, boat = await ctx.load("models/reina.glb"); ctx.root.add(boat);
  const foam = wake(ctx, [-0.75, 0.75], { bow: 3.6, stern: -3.8, life: 16, strength: 0.4 }), seats = [[0.55, 0.43, -3.2], [-0.6, 0.43, -3.1]];
  if (voyage.captain) ctx.cast("captain", { model: voyage.captain, solid: false });
  let t = 0;
  const step = (dt) => {
    t += dt; const still = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
    boat.position.set(0, 0.03 + 0.05 * still * Math.sin(t * 1.1), 0); boat.rotation.set(0.014 * still * Math.sin(t * 0.9), Math.PI, 0.02 * still * Math.sin(t * 0.7)); boat.updateMatrixWorld(true);
    sit(riders(world), seats.map((s) => [...s, Math.PI]), boat); const c = world.actor("captain"); if (c) sit([c], [[0, 2.08, -0.62]], boat); foam(-0.7 * t, 1, 0.7 * t);
    watch(world, [0, 0, 1.6], { dist: portrait() ? 13 : 15, yaw: 38, pitch: 12, lift: 1.5 });
  };
  step(0); ctx.frame(step);
}
