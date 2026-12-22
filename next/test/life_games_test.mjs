/* The two small games. node --test next/test/life_games_test.mjs */
import test from "node:test";
import assert from "node:assert/strict";
import { createLine, hands, roll, deepRoll, WINDOW } from "../src/life/games/line.js";
import { createStove, cookThrough, STEPS } from "../src/life/games/stove.js";
import { FISH, offshore, kitchen } from "../src/life/rules/index.js";

const seeded = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

test("a steady hand lands every fish at the pier, in a small-game amount of time", () => {
  for (const rarity of ["common", "uncommon", "rare", "legendary"]) for (let s = 1; s < 40; s++) {
    const g = createLine({ rarity, rnd: seeded(s * 7919) }), t = hands(g);
    assert.equal(g.phase, "land", `${rarity} ${s}`); assert.ok(t < 32, `${rarity} took ${t}`);
  }
});
test("the pull window is v90's 1.8 s; missing it loses only that bite", () => {
  const g = createLine({ rnd: seeded(5) }); g.press(); g.step(0.5); g.release();
  while (g.phase !== "bite") g.step(1 / 30);
  let t = 0; while (g.phase === "bite") { g.step(1 / 60); t += 1 / 60; }
  assert.equal(g.phase, "away"); assert.ok(Math.abs(t - WINDOW) < 0.05);
  g.again(); assert.equal(g.phase, "ready");
});
test("pulling early only starts the wait again; holding on at the pier never loses the fish", () => {
  const g = createLine({ rarity: "legendary", rnd: seeded(9) }); g.press(); g.step(0.5); g.release();
  while (g.phase !== "wait") g.step(1 / 30); for (let i = 0; i < 15; i++) g.step(1 / 30);
  g.press(); g.release(); assert.equal(g.phase, "wait"); assert.equal(g.early, 1);
  while (g.phase !== "bite") g.step(1 / 30); g.press();
  let t = 0; while (g.phase === "play" && t < 120) { g.step(1 / 30); t += 1 / 30; }
  assert.equal(g.phase, "land"); assert.ok(g.slips > 0);
});
test("a nibble never comes right before the bite", () => {
  for (let s = 1; s < 200; s++) { const g = createLine({ rnd: seeded(s * 31) }); g.press(); g.step(0.1 * (s % 11)); g.release(); g.step(0.1); for (let i = 0; i < 8; i++) g.step(0.1); g.dips.forEach((d) => assert.ok(g.wait - d > 0.6, `${g.wait} ${d}`)); }
});
test("deep sea: v90's fight, winnable with care and lost by holding on", () => {
  for (let s = 1; s < 30; s++) { const g = createLine({ deep: true, rnd: seeded(s * 101) }), t = hands(g); assert.equal(g.phase, "land"); assert.ok(t < 48); }
  const g = createLine({ deep: true, rnd: seeded(3) }); while (g.phase !== "bite") g.step(1 / 30); g.press(); while (g.phase === "play") g.step(1 / 30);
  assert.equal(g.phase, "away");
});
test("the odds are the old ones", () => {
  const rnd = seeded(77), n = {}; for (let i = 0; i < 40000; i++) { const f = roll(FISH, rnd); n[f.rarity] = (n[f.rarity] || 0) + 1; }
  const all = 60 + 30 + 9 + 1; for (const [r, w] of [["common", 60], ["uncommon", 30], ["rare", 9], ["legendary", 1]]) assert.ok(Math.abs(n[r] / 40000 - w / all) < 0.012, r);
  for (let i = 0; i < 2000; i++) { const c = deepRoll(offshore, i % 2, rnd); assert.ok(c.kg >= c.fish.min && c.kg <= c.fish.max); assert.equal(c.meals, c.kg >= 100 ? 3 : c.kg >= 40 ? 2 : 1); if (!(i % 2)) assert.notEqual(c.fish.id, "swordfish"); }
});
test("every dish has its own three steps, takes about ten seconds and never fails", () => {
  const ids = kitchen.core.recipes?.map((r) => r.id) || Object.keys(STEPS);
  for (const id of ids) {
    assert.equal(STEPS[id]?.length, 3, id);
    const g = createStove(id, { rnd: seeded(12) }), t = cookThrough(g); assert.ok(g.done && t > 4 && t < 16, `${id} ${t}`); assert.equal(g.stars, 3, id);
  }
  // clumsy hands: tap and let go at once, over and over
  const g = createStove("dish_salsa", { rnd: seeded(4) }); let t = 0;
  while (!g.done && t < 60) { g.press(); g.step(1 / 30); if (Math.floor(t * 2) % 2) g.release(); g.step(1 / 30); t += 1 / 15; }
  assert.ok(g.done); assert.ok(g.stars >= 1);
});
