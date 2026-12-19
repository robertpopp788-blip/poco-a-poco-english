// node --test crops_test.js
const test = require("node:test");
const assert = require("node:assert/strict");
require("./world/catalog.js");
const C = require("./crops-state.js");
const k = C.core;
const D = (n) => new Date(Date.UTC(2026, 2, 1 + n)).toISOString().slice(0, 10); // D(0) = 2026-03-01
const stage = (e, id, day) => k.view(e, day).flatMap((f) => f.plots).find((p) => p.id === id).stage;
const start = (key = "garden", carrots = 2000) => { const e = { carrots, inv: {} }; k.sync(e, D(0)); assert.ok(k.unlock(e, key, D(0))); return e; };
// water every given plot on day n, then move to day n + 1
const day = (e, n, ids = []) => { k.sync(e, D(n)); ids.forEach((id) => k.water(e, id, D(n))); k.sync(e, D(n + 1)); };

test("catalog: ten farms in the spec order, prices balanced, every produce id unique and in the items", () => {
  const F = ISLAND_CATALOG.farms;
  assert.deepEqual(F.map((f) => f.key), ["garden", "orchard", "berries", "flowers", "mushrooms", "pond", "agave", "milpa", "greenhouse", "cacao"]);
  const ids = new Set(ISLAND_CATALOG.items.map((i) => i.id));
  const seen = new Set();
  for (const f of F) {
    assert.ok(f.price >= 100 && f.price <= 400, f.key);
    assert.ok(f.plots >= 3 && f.plots <= f.maxPlots, f.key);
    assert.ok(ids.has("farm_" + f.key));
    for (const c of f.crops) {
      assert.match(c.id, /^[a-z_]+$/);
      assert.ok(!seen.has(c.id), c.id); seen.add(c.id);
      assert.equal(ISLAND_CATALOG.items.find((i) => i.id === c.id).cat, "produce");
      const kind = c.kind || f.kind;
      assert.ok(kind === "tree" ? c.seed >= 20 && c.seed <= 35 : c.seed >= 2 && c.seed <= 12, c.id);
      assert.ok(c.days >= 1 && c.days <= 6, c.id);
    }
  }
  assert.equal(seen.size, 29);
  assert.equal(C.produce.length, 29);
});

test("unlock pays once and marks ownership; plots and sprinklers cost carrots up to the limit", () => {
  const e = { carrots: 160, inv: {} };
  assert.equal(k.unlock(e, "garden", D(0)), true);
  assert.equal(e.carrots, 10);
  assert.equal(e.inv.farm_garden, 1);
  assert.equal(k.unlock(e, "garden", D(0)), false);
  assert.equal(k.unlock(e, "cacao", D(0)), false, "not enough carrots");
  assert.equal(k.addPlot(e, "garden", D(0)), false, "not enough carrots");
  e.carrots = 1000;
  while (k.addPlot(e, "garden", D(0)));
  assert.equal(e.crops.farms.garden.plots.length, 9);
  assert.equal(e.carrots, 1000 - 5 * 25);
  assert.equal(k.sprinkler(e, "garden", 7, D(0)), true);
  assert.equal(k.sprinkler(e, "garden", 3, D(0)), false, "no downgrade");
  assert.equal(k.addPlot(e, "orchard", D(0)), false, "farm not unlocked");
});

test("plant pays the seed, only crops of that farm, only on an empty plot", () => {
  const e = start();
  const c = e.carrots;
  assert.equal(k.plant(e, "garden:0", "apple", D(0)), false);
  assert.equal(k.plant(e, "garden:9", "tomato", D(0)), false);
  assert.equal(k.plant(e, "garden:0", "tomato", D(0)), true);
  assert.equal(k.plant(e, "garden:0", "lettuce", D(0)), false);
  assert.equal(e.carrots, c - 3);
  assert.equal(stage(e, "garden:0", D(0)), "seed");
});

test("watered daily a crop grows by local date to ready, harvest goes into the inventory", () => {
  const e = start();
  k.plant(e, "garden:0", "pumpkin", D(0)); // 3 days
  assert.equal(k.water(e, "garden:0", D(0)), true);
  assert.equal(k.water(e, "garden:0", D(0)), false, "once a day");
  k.sync(e, D(1));
  assert.equal(stage(e, "garden:0", D(1)), "sprout");
  assert.equal(k.harvest(e, "garden:0", D(1)), 0);
  day(e, 1, ["garden:0"]);
  assert.equal(stage(e, "garden:0", D(2)), "growing");
  day(e, 2, ["garden:0"]);
  assert.equal(stage(e, "garden:0", D(3)), "ready");
  assert.equal(k.water(e, "garden:0", D(3)), false, "ready needs no water");
  // ready waits for the player, many days, never wilts
  k.sync(e, D(20));
  assert.equal(stage(e, "garden:0", D(20)), "ready");
  assert.equal(k.harvest(e, "garden:0", D(20)), 2);
  assert.equal(e.inv.pumpkin, 2);
  assert.equal(e.crops.harvested.pumpkin, 2);
  assert.equal(stage(e, "garden:0", D(20)), "empty");
});

test("two dry days wilt, water saves it, the third dry day kills it; dead plots are cleared", () => {
  const e = start();
  k.plant(e, "garden:0", "pumpkin", D(0));
  k.plant(e, "garden:1", "pumpkin", D(0));
  k.sync(e, D(1));
  assert.equal(stage(e, "garden:0", D(1)), "seed");
  k.sync(e, D(2));
  assert.equal(stage(e, "garden:0", D(2)), "wilted");
  assert.deepEqual(k.status(e, D(2)), { thirsty: 2, wilting: 2, ready: 0, dead: 0 });
  assert.equal(k.water(e, "garden:1", D(2)), true);
  assert.equal(stage(e, "garden:1", D(2)), "seed", "watered: fresh again");
  k.sync(e, D(3));
  assert.equal(stage(e, "garden:0", D(3)), "dead");
  assert.equal(stage(e, "garden:1", D(3)), "sprout");
  assert.equal(k.water(e, "garden:0", D(3)), false);
  assert.equal(k.harvest(e, "garden:0", D(3)), 0);
  assert.equal(k.clear(e, "garden:0", D(3)), true);
  assert.equal(stage(e, "garden:0", D(3)), "empty");
  assert.equal(k.clear(e, "garden:0", D(3)), false);
});

test("missed days catch up once: away for a week kills an unwatered crop, the days are never counted twice", () => {
  const e = start();
  k.plant(e, "garden:0", "tomato", D(0));
  k.water(e, "garden:0", D(0));
  k.sync(e, D(8));
  assert.equal(stage(e, "garden:0", D(8)), "dead");
  const before = JSON.stringify(e.crops);
  assert.equal(k.sync(e, D(8)), false);
  assert.equal(JSON.stringify(e.crops), before);
});

test("a sprinkler makes one watering cover 3 or 7 days for the whole farm", () => {
  const e = start();
  k.sprinkler(e, "garden", 3, D(0));
  k.plant(e, "garden:0", "pumpkin", D(0));
  k.plant(e, "garden:1", "lettuce", D(0));
  assert.equal(k.water(e, "garden:0", D(0)), true);
  k.sync(e, D(2));
  assert.equal(k.water(e, "garden:0", D(2)), false, "still covered on the third day");
  k.sync(e, D(3));
  assert.equal(stage(e, "garden:0", D(3)), "ready");
  assert.equal(stage(e, "garden:1", D(3)), "dead");
  k.clear(e, "garden:1", D(3));
  k.sprinkler(e, "garden", 7, D(3));
  k.plant(e, "garden:1", "pumpkin", D(3));
  k.water(e, "garden:1", D(3));
  k.sync(e, D(9));
  assert.equal(stage(e, "garden:1", D(9)), "ready");
});

test("trees: saplings never die, stop fruiting when dry, fruit again after a harvest", () => {
  const e = start("orchard");
  const c = e.carrots;
  k.plant(e, "orchard:0", "apple", D(0)); // 3 days, regrow 2
  assert.equal(e.carrots, c - 20);
  for (let n = 0; n < 3; n++) day(e, n, ["orchard:0"]);
  assert.equal(stage(e, "orchard:0", D(3)), "ready");
  assert.equal(k.harvest(e, "orchard:0", D(3)), 3);
  assert.equal(stage(e, "orchard:0", D(3)), "growing", "the tree stays");
  k.sync(e, D(30));
  assert.equal(stage(e, "orchard:0", D(30)), "wilted", "a month dry: wilted, not dead");
  assert.equal(k.harvest(e, "orchard:0", D(30)), 0);
  day(e, 30, ["orchard:0"]);
  day(e, 31, ["orchard:0"]);
  assert.equal(stage(e, "orchard:0", D(32)), "ready");
  assert.equal(k.harvest(e, "orchard:0", D(32)), 3);
  assert.equal(e.inv.apple, 6);
});

test("pond fish are fed from the animal feed bag, one portion a day (or the sprinkler span)", () => {
  const e = start("pond");
  k.plant(e, "pond:0", "tilapia", D(0));
  assert.equal(k.water(e, "pond:0", D(0)), false, "no feed bag");
  e.farm = { feed: 2 };
  assert.equal(k.water(e, "pond:0", D(0)), true);
  assert.equal(e.farm.feed, 1);
  k.sprinkler(e, "pond", 3, D(0));
  k.sync(e, D(1));
  assert.equal(k.water(e, "pond:0", D(1)), false, "a 3-day feeder needs 3 portions");
  e.farm.feed = 5;
  assert.equal(k.water(e, "pond:0", D(1)), true);
  assert.equal(e.farm.feed, 2);
  k.sync(e, D(3));
  assert.equal(stage(e, "pond:0", D(3)), "ready");
  assert.equal(k.harvest(e, "pond:0", D(3)), 2);
  assert.equal(e.inv.tilapia, 2);
});

test("milpa: corn, beans and squash together each give one extra", () => {
  const e = start("milpa");
  const ids = ["milpa:0", "milpa:1", "milpa:2"];
  ["corn", "beans", "squash"].forEach((c, i) => k.plant(e, ids[i], c, D(0)));
  for (let n = 0; n < 3; n++) day(e, n, ids);
  assert.ok(k.view(e, D(3))[7].plots.every((p) => p.trio && p.ready));
  assert.equal(k.harvest(e, "milpa:0", D(3)), 4);
  assert.equal(k.harvest(e, "milpa:1", D(3)), 4);
  assert.equal(k.harvest(e, "milpa:2", D(3)), 3);
  const solo = start("milpa");
  k.plant(solo, "milpa:0", "corn", D(0));
  for (let n = 0; n < 3; n++) day(solo, n, ["milpa:0"]);
  assert.equal(k.harvest(solo, "milpa:0", D(3)), 3);
});

test("a farm date ahead of today comes back; one day ahead (time zones) stays put", () => {
  const e = start();
  k.plant(e, "garden:0", "pumpkin", D(0));
  e.crops.date = D(40);
  assert.equal(k.sync(e, D(1)), true);
  assert.equal(e.crops.date, D(1));
  assert.equal(stage(e, "garden:0", D(1)), "seed", "no days were counted");
  e.crops.date = D(2);
  k.sync(e, D(1));
  assert.equal(e.crops.date, D(2));
});

test("visitors see crops and stages only; neglect stays private", () => {
  const e = start();
  k.plant(e, "garden:0", "tomato", D(0));
  k.plant(e, "garden:1", "tomato", D(1));
  k.sync(e, D(3));
  assert.equal(stage(e, "garden:0", D(3)), "dead");
  assert.equal(stage(e, "garden:1", D(3)), "wilted");
  const v = C.publicView(e);
  assert.deepEqual(Object.keys(v), ["garden"]);
  assert.deepEqual(v.garden[0], { crop: null, stage: "empty" });
  assert.deepEqual(v.garden[1], { crop: "tomato", stage: "seed" });
  assert.deepEqual(v.garden[2], { crop: null, stage: "empty" });
  assert.equal(JSON.stringify(v).includes("dry"), false);
  assert.deepEqual(C.publicView({}), {});
  assert.deepEqual(C.publicView(null), {});
});

test("app layer: acts on the signed-in account, saves, notes the mission, fires onChange", () => {
  const e = { carrots: 500, inv: {} };
  let saved = 0; const notes = []; const events = [];
  globalThis.POCO_APP = { S: { eco: e }, ECO: () => e, today: () => D(0), save: () => saved++ };
  globalThis.MISSIONS = { note: (kind) => notes.push(kind) };
  const off = C.onChange((ev) => events.push(ev.type));
  assert.equal(C.unlock("garden"), true);
  assert.equal(C.plant("garden:0", "lettuce"), true);
  assert.equal(C.water("garden:0"), true);
  assert.equal(C.waterAll("garden"), 0);
  POCO_APP.today = () => D(1);
  C.sync(e, D(1));
  assert.equal(C.plot("garden:0").stage, "ready");
  assert.deepEqual(C.status(), { thirsty: 0, wilting: 0, ready: 1, dead: 0 });
  assert.equal(C.harvest("garden:0"), 1);
  assert.equal(C.harvest("garden:0"), 0);
  assert.deepEqual(notes, ["harvest"]);
  assert.deepEqual(events, ["unlock", "plant", "water", "day", "harvest"]);
  assert.equal(saved, 4);
  off();
  C.clear("garden:0");
  assert.equal(events.length, 5);
  delete globalThis.POCO_APP; delete globalThis.MISSIONS;
  assert.deepEqual(C.farms(), []);
  assert.equal(C.harvest("garden:0"), 0);
});
