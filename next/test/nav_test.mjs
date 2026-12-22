// node next/test/nav_test.mjs : walking and path finding without a browser.
import assert from "node:assert/strict";
import { Nav, rasterGround, gridFor, shape, edt, BODY } from "../src/world/engine/nav.js";
import { Walker, wrap } from "../src/world/engine/walker.js";
let n = 0;
const test = (name, fn) => { fn(); n++; console.log("ok", name); };
const quad = (x0, z0, x1, z1, y0, y1 = y0) => [x0, y0, z0, x0, y1, z1, x1, y1, z1, x0, y0, z0, x1, y1, z1, x1, y0, z0]; // y0 at the back, y1 in front
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function walk(w, sec = 60, steer, each) { let t = 0; while (t < sec && (steer || w.path || w.moving)) { w.update(1 / 60, steer?.(t)); each?.(w, t); t += 1 / 60; } return t; }

test("distance transform", () => {
  const m = new Uint8Array(100); m[55] = 1;
  const d = edt(m, 10, 10);
  assert.equal(d[55], 0); assert.equal(d[59], 4); assert.ok(Math.abs(d[22] - Math.hypot(3, 3)) < 1e-5);
});
test("shapes", () => {
  const b = shape({ box: [0, 0, 4, 2], turn: Math.PI / 2 });
  assert.ok(Math.abs(b.d(0, 3) - 1) < 1e-6 && Math.abs(b.d(2, 0) - 1) < 1e-6 && b.d(0, 1.5) < 0);
  // turn is three.js rotation.y: +x swings toward -z
  const c = shape({ box: [0, 0, 6, 0.2], turn: Math.PI / 4 });
  assert.ok(c.d(2, -2) < 0 && c.d(2, 2) > 1);
  assert.ok(Math.abs(shape({ line: [[0, 0], [4, 0]], r: 0.5 }).d(2, 2) - 1.5) < 1e-6);
  assert.equal(shape([1, 2, 3]).d(1, 7), 2);
});
test("ground: slopes walk, cliffs don't, water doesn't", () => {
  // lawn 0.5 high, a ramp up to a terrace at 1.5, a sheer edge beside it, water around
  const g = [...quad(-8, -2, 8, 8, 0.5), ...quad(-2, -5, 2, -2, 1.5, 0.5), ...quad(-8, -9, 8, -5, 1.5), ...quad(-12, 8, 12, 10, -0.5)];
  const nav = new Nav({ region: [-12, -10, 12, 12], ground: g });
  assert.ok(Math.abs(nav.height(0, -3.5) - 1) < 0.05, "ramp height");
  assert.ok(nav.free(0, 3) && !nav.free(6, -5.1) && !nav.free(0, 9));
  const p = nav.path([6, 0], [6, -7]);
  assert.ok(p.length > 1 && p.some(q => Math.abs(q[0]) < 2.2 && q[1] < -1.5), "goes round by the ramp");
});
test("house with a door-side goal, fences, crowded trees: every walk arrives and never enters a wall", () => {
  const colliders = [{ box: [0, -4, 6, 4] }, { box: [7, 3, 4, 3], turn: 0.5 }, { line: [[-8, 2], [-2, 2], [-2, 7]], r: 0.12 }, { line: [[-8, 5], [-4, 5]], r: 0.12 }];
  const r = rng(5); for (let i = 0; i < 26; i++) colliders.push([r() * 26 - 13, r() * 26 - 13, 0.4 + r() * 0.8]);
  const oct = [...Array(24)].map((_, i) => [15 * Math.cos(i * Math.PI / 12) * (1 + 0.08 * (i % 2)), 15 * Math.sin(i * Math.PI / 12)]);
  const nav = new Nav({ region: [-17, -17, 17, 17], bounds: oct, colliders });
  const exact = colliders.map(shape), w = new Walker(nav, nav.nearest(0, 5));
  let worst = 1, slow = 0;
  for (let i = 0; i < 300; i++) {
    const to = [r() * 34 - 17, r() * 34 - 17], best = nav.nearest(to[0], to[1], w.at);
    let ok = null;
    w.go(to, { run: i % 2 === 0, done: v => ok = v });
    const from = w.at, t = walk(w, 60, null, q => { for (const s of exact) worst = Math.min(worst, s.d(q.x, q.z)); });
    assert.equal(ok, true, `walk ${i} from ${from} to ${to}`);
    assert.ok(Math.hypot(w.x - best[0], w.z - best[1]) < 0.35, `walk ${i} ended ${Math.hypot(w.x - best[0], w.z - best[1])} off`);
    slow = Math.max(slow, t);
  }
  assert.ok(worst > BODY - 0.1, "closest to a wall: " + worst);
  assert.ok(slow < 20, "longest walk " + slow);
  console.log("   closest to any wall", worst.toFixed(3), "m, longest walk", slow.toFixed(1), "s");
});
test("holding a key into anything never gets stuck in it or through it", () => {
  const nav = new Nav({ region: [-10, -10, 10, 10], colliders: [{ box: [0, 0, 6, 3], turn: 0.4 }, [4, 4, 1], [5.2, 4.4, 1], { line: [[-6, -6], [-6, 6]], r: 0.05 }] });
  const r = rng(9), w = new Walker(nav, [0, 6]);
  for (let i = 0; i < 400; i++) {
    const a = r() * 7, before = w.at;
    walk(w, 0.6, () => [Math.sin(a), Math.cos(a)], q => assert.ok(nav.dist(q.x, q.z) > BODY - 0.06, "in a wall at " + q.at));
    const crossed = (before[0] + 6) * (w.x + 6) < 0;
    if (crossed) assert.ok(Math.max(Math.abs(before[1]), Math.abs(w.z)) > 4, "through the fence");
  }
  // and always walks free again
  assert.ok([0, 1, 2, 3].some(k => { const b = w.at; walk(w, 0.5, () => [Math.sin(k * 1.57), Math.cos(k * 1.57)]); return Math.hypot(w.x - b[0], w.z - b[1]) > 0.8; }));
});
test("slides along a wall instead of stopping", () => {
  const nav = new Nav({ region: [-20, -5, 20, 10], colliders: [{ box: [0, -3, 40, 2] }] });
  const w = new Walker(nav, [-8, 0]);
  walk(w, 2, () => [0.707, -0.707]);
  assert.ok(w.x > -4.2, "slid only to " + w.x);
});
test("turning is smooth and arriving faces the thing", () => {
  const nav = new Nav({ region: [-9, -9, 9, 9], colliders: [[0, 0, 1.5]] });
  const w = new Walker(nav, [-5, 0]);
  let last = w.heading, jerk = 0, top = 0;
  w.go([5, 0], { face: [5, -4] });
  walk(w, 20, null, q => { jerk = Math.max(jerk, Math.abs(wrap(q.heading - last))); last = q.heading; top = Math.max(top, q.speed); });
  for (let i = 0; i < 60; i++) w.update(1 / 60);
  assert.ok(jerk < 0.23, "jerk " + jerk); assert.ok(top < 4); assert.ok(Math.abs(wrap(w.heading - Math.PI)) < 0.05);
});
test("frame rate does not change where you end up", () => {
  for (const fps of [15, 30, 144]) {
    const nav = new Nav({ region: [-9, -9, 9, 9], colliders: [[0, 0, 1.5], { box: [3, 2, 1, 4] }] });
    const w = new Walker(nav, [-5, 0]); let ok; w.go([6, 3], { run: true, done: v => ok = v });
    for (let t = 0; t < 12; t += 1 / fps) w.update(1 / fps);
    assert.ok(ok && Math.hypot(w.x - 6, w.z - 3) < 0.1, fps + " fps: " + w.at);
  }
});
test("furniture that appears on the way is walked around", () => {
  const nav = new Nav({ region: [-9, -9, 9, 9] }), w = new Walker(nav, [-6, 0]);
  let ok; w.go([6, 0], { done: v => ok = v }); walk(w, 0.8);
  nav.block("table", [{ box: [0, 0, 1, 6] }]);
  let hit = 9; walk(w, 20, null, q => hit = Math.min(hit, nav.dist(q.x, q.z)));
  assert.ok(ok && hit > BODY - 0.05); nav.block("table", null); assert.ok(nav.free(0, 0));
});
test("somebody standing in the way is walked round, even in a narrow gap", () => {
  const nav = new Nav({ region: [-9, -9, 9, 9], colliders: [{ box: [4, -5, 0.4, 9] }, { box: [4, 5, 0.4, 9] }] }), w = new Walker(nav, [-6, 0], 0, { id: "player" });
  for (const [x, z] of [[0, 0], [0.2, 0.05], [4, 0]]) { // the last one stands right in the one-metre gap
    nav.movers.set("bun", { x, z, r: 0.27, v: 0 }); w.place(-6, 0);
    let ok, near = 9; w.go([7, 0], { run: true, done: v => ok = v }); const t = walk(w, 20, null, q => near = Math.min(near, Math.hypot(q.x - x, q.z - z)));
    assert.ok(ok && t < 7, `${x}: ${ok} after ${t} s`); if (x < 1) assert.ok(near > 0.5, "touched: " + near);
  }
  assert.ok(nav.free(0, 0) && nav.free(4, 0), "and leaves the map as it was");
});
test("a companion stands beside her, never in the furniture or behind a wall", () => {
  const nav = new Nav({ region: [-6, -6, 6, 6], colliders: [{ line: [[-5, 1], [5, 1]], r: 0.1 }] });
  for (const extra of [[], [[0.9, 0, 0.5]], [{ box: [0, -1.4, 3, 1] }], [[-0.9, 0, 0.5], [0.9, 0, 0.5]]]) {
    nav.block("things", extra);
    for (const h of [0, 1.5, 3.1, 4.6]) { const q = nav.beside(0, 0.2, h); assert.ok(nav.free(q[0], q[1], 0.2) && q[1] < 1, `free, on her side: ${q}`); }
  }
});
test("a big island plans fast", () => {
  const r = rng(3), colliders = [...Array(220)].map(() => [r() * 60 - 30, r() * 60 - 30, 0.5 + r()]);
  let t = performance.now(); const nav = new Nav({ region: [-32, -32, 32, 32], colliders }); const build = performance.now() - t;
  t = performance.now(); let k = 0;
  for (let i = 0; i < 60; i++) k += nav.path(nav.nearest(r() * 60 - 30, r() * 60 - 30), [r() * 60 - 30, r() * 60 - 30]).length;
  const each = (performance.now() - t) / 60;
  console.log("   build", build.toFixed(0), "ms, path", each.toFixed(1), "ms"); assert.ok(each < 15 && k);
});
console.log(n + " passed");
