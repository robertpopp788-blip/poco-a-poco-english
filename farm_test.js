// node --test farm_test.js
const test = require("node:test");
const assert = require("node:assert/strict");
require("./world/catalog.js");
const farm = require("./farm-state.js");
const item = id => ISLAND_CATALOG.items.find(it => it.id === id);
const buy = (e, id, pen) => farm.buy(e, item(id), pen);
const start = (n = 1) => {
  const e = { carrots: 1000 };
  farm.sync(e, "2026-03-07");
  buy(e, "hutch");
  while (n--) buy(e, "rabbit");
  return e;
};

test("legacy flock arrives fed, keeps colors and dates, eggs hatch once on a later lesson", () => {
  const bird = { color: "gold", born: "2024-01-01" };
  const e = { inv: { coop: 1, egg: 1 }, coop: { chickens: [bird], eggs: [{ laid: "2026-12-31" }] } };
  farm.sync(e, "2026-12-31");
  assert.equal(farm.hatch(e), false);
  farm.sync(e, "2027-01-01");
  assert.equal(farm.hatch(e), true);
  farm.sync(e, "2027-01-01");
  assert.equal(farm.hatch(e), false);
  assert.deepEqual(e.coop.chickens[0], bird);
  assert.equal(e.inv.egg, 0);
  assert.deepEqual(e.farm.pens.coop.animals.map(a => a.hunger), [1, 0]);
  farm.sync(e, "2027-01-03");
  assert.equal(e.coop.chickens.length, 1);
  assert.equal(e.coop.chickens[0].born, "2027-01-01");
});

test("local date boundaries, offline catch-up, no duplicate deaths or production", () => {
  const e = start(), p = e.farm.pens.hutch;
  assert.equal(farm.status(e.farm).hungryTomorrow, true);
  farm.sync(e, "2026-03-08");
  assert.equal(p.animals[0].hunger, 1);
  farm.sync(e, "2026-03-09");
  assert.equal(farm.status(e.farm).urgent, true);
  farm.sync(e, "2026-03-08");
  assert.equal(p.animals[0].hunger, 2);
  farm.sync(e, "2026-03-10");
  assert.equal(p.animals.length, 0);
  farm.sync(e, "2035-03-10");
  assert.equal(e.diary.length, 1);
  assert.equal(e.diary[0].date, "2026-03-10");
  assert.equal(p.ready, 0);
  assert.equal(e.farm.losses.length, 1);
  const offline = start();
  farm.sync(offline, "2035-03-10");
  assert.deepEqual(offline.farm, e.farm);
});

test("3/7 days per animal, paid portions and products, collecting never pays carrots", () => {
  const e = start(2), p = e.farm.pens.hutch;
  buy(e, "feeder", "hutch");
  buy(e, "feed");
  assert.equal(farm.fill(e, "hutch"), 6);
  assert.equal(farm.days(p), 3);
  assert.equal(farm.fill(e, "hutch"), 0);
  assert.equal(farm.status(e.farm).hungryTomorrow, false);
  buy(e, "silo", "hutch");
  buy(e, "feed");
  farm.fill(e, "hutch");
  assert.equal(farm.days(p), 7);
  assert.equal(e.farm.feed, 10);
  assert.equal(e.diary.length, 1);
  const wallet = e.carrots;
  farm.sync(e, "2026-03-14");
  farm.sync(e, "2026-03-14");
  assert.equal(p.stock, 0);
  assert.equal(p.animals[0].hunger, 0);
  assert.equal(farm.collect(e, "hutch"), 14);
  assert.equal(farm.collect(e, "hutch"), 0);
  assert.equal(e.inv.fluff, 14);
  assert.equal(farm.status(e.farm).today, 14);
  e.inv.fluff--; // sent to a friend
  farm.sync(e, "2026-03-15");
  assert.equal(farm.status(e.farm).today, 0);
  assert.equal(farm.status(e.farm).total, 14);
  assert.equal(e.carrots, wallet);
});

test("partial meals save only the animal that ate, hand feeding rescues survivors", () => {
  const e = start(2), p = e.farm.pens.hutch;
  e.farm.feed = 1;
  farm.fill(e, "hutch");
  farm.sync(e, "2026-03-10");
  assert.equal(p.animals.length, 1);
  assert.equal(p.animals[0].hunger, 2);
  buy(e, "feed");
  assert.equal(farm.fill(e, "hutch"), 2);
  assert.equal(p.animals[0].hunger, 0);
  assert.equal(p.ready, 2);
  assert.equal(p.stock, 1);
});

test("pen requirements, max counts, price and non-purchasable produce", () => {
  const e = start();
  assert.equal(buy(e, "cow"), false);
  assert.equal(buy(e, "milk"), false);
  assert.ok(buy(e, "barn"));
  assert.ok(buy(e, "cow"));
  assert.equal(buy(e, "cow"), false);
  e.carrots = 5;
  assert.equal(buy(e, "feed"), false);
  assert.equal(e.carrots, 5);
});
