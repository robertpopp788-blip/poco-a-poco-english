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

test("legacy flock gets a free filled 7-day feeder, keeps colors and dates, eggs hatch once on a later lesson", () => {
  const bird = { color: "gold", born: "2024-01-01" };
  const e = { inv: { coop: 1, egg: 1 }, coop: { chickens: [bird], eggs: [{ laid: "2026-12-31" }] } };
  farm.sync(e, "2026-12-31");
  const p = e.farm.pens.coop;
  assert.equal(e.farm.gift7, true);
  assert.equal(p.limit, 7);
  assert.equal(p.stock, 7);
  assert.equal(farm.hatch(e), false);
  farm.sync(e, "2027-01-01");
  assert.equal(farm.hatch(e), true);
  farm.sync(e, "2027-01-01");
  assert.equal(farm.hatch(e), false);
  assert.deepEqual(e.coop.chickens[0], bird);
  assert.equal(e.inv.egg, 0);
  assert.deepEqual(p.animals.map(a => a.hunger), [0, 0]);
  assert.equal(p.stock, 6);
  farm.sync(e, "2027-01-03");
  assert.equal(e.coop.chickens.length, 2);
  assert.equal(e.coop.chickens[1].born, "2027-01-01");
  assert.equal(p.stock, 2);
  // the gift is once only: an empty feeder stays empty
  farm.sync(e, "2027-01-04");
  assert.equal(p.stock, 0);
  farm.sync(e, "2027-01-05");
  assert.deepEqual(p.animals.map(a => a.hunger), [1, 1]);
  assert.equal(p.stock, 0);
  assert.equal(e.carrots, undefined);
});

test("a flock moved over by an earlier build gets the feeder once, even when very hungry", () => {
  const e = { inv: { coop: 1 }, coop: { chickens: [{ color: "white", born: "2025-01-01" }, { color: "brown", born: "2025-02-01" }], eggs: [] } };
  farm.sync(e, "2026-12-15");
  delete e.farm.gift7; // as saved by the build without the gift
  for (const a of e.farm.pens.coop.animals) a.hunger = 2;
  e.farm.pens.coop.stock = 0;
  e.farm.pens.coop.limit = 1;
  farm.sync(e, "2026-12-20"); // five days away: the feeder arrives before the missed days count
  const p = e.farm.pens.coop;
  assert.equal(p.animals.length, 2);
  assert.equal(p.limit, 7);
  assert.equal(p.stock, 14 - 10);
  assert.deepEqual(p.animals.map(a => a.hunger), [0, 0]);
  assert.equal(e.farm.losses.length, 0);
  farm.sync(e, "2026-12-21");
  assert.equal(p.stock, 2);
});

test("new farms never get the gift, not even after buying a coop and hatching eggs", () => {
  const e = { carrots: 1000 };
  farm.sync(e, "2026-12-18");
  assert.equal(e.farm.gift7, true);
  buy(e, "coop");
  buy(e, "egg");
  farm.sync(e, "2026-12-19");
  farm.hatch(e);
  farm.sync(e, "2026-12-19");
  const p = e.farm.pens.coop;
  assert.equal(p.animals.length, 1);
  assert.equal(p.limit, 1);
  assert.equal(p.stock, 0);
});

test("a farm date left ahead by a wrong clock comes back to today; one day back stays put", () => {
  const e = start(), p = e.farm.pens.hutch;
  buy(e, "feed");
  farm.sync(e, "2027-03-07"); // clock set a year ahead
  assert.equal(p.animals.length, 0);
  buy(e, "rabbit");
  farm.fill(e, "hutch");
  assert.equal(farm.sync(e, "2026-03-08"), true); // clock fixed
  assert.equal(e.farm.date, "2026-03-08");
  farm.sync(e, "2026-03-09");
  assert.equal(p.stock, 0);
  assert.equal(p.ready, 1);
  farm.sync(e, "2026-03-08"); // a time zone to the west
  assert.equal(e.farm.date, "2026-03-09");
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

test("retired pens do not affect active animals or produce on old saves", () => {
  const e = start();
  e.farm.pens.hive = { animals: [{ hunger: 2 }], limit: 1, stock: 0, ready: 1 };
  e.inv.honey = 3;
  assert.equal(farm.sync(e, "2026-03-08"), true);
  assert.equal(e.inv.honey, 3);
  assert.equal(e.farm.pens.hive, undefined);
  assert.equal(e.farm.pens.hutch.animals.length, 1);
  assert.equal(e.farm.losses.length, 0);
});
