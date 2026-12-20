// node --test kitchen_test.js
const test = require("node:test");
const assert = require("node:assert/strict");
require("./world/catalog.js");
require("./world/src/hunger.js");
require("./world/pets.js");
globalThis.POCO_FARM = require("./farm-state.js");
const K = require("./kitchen.js"), C = K.core;
const M = require("./missions.js");
const D = "2026-12-19";
const DISHES = ISLAND_CATALOG.items.filter((it) => it.cat === "dish");
const item = (id) => ISLAND_CATALOG.items.find((it) => it.id === id);
const eco = (inv = {}) => ({ carrots: 100, inv: { ...inv }, diary: [], pets: { starter: "bunny", active: "bunny", owned: [{ id: "bunny", through: D }] } });

test("twenty dishes with the ids the art uses, from real ingredients", () => {
  const ids = "salsa guacamole tamales pozole hot_chocolate cafe_de_olla fruit_cup pumpkin_pie mushroom_soup berry_jam bouquet elote nopal_salad chiles_rellenos flan honey_bread mango_smoothie corn_tortillas berry_pie herb_tea".split(" ");
  assert.deepEqual(DISHES.map((d) => d.id), ids.map((id) => "dish_" + id));
  for (const d of DISHES) {
    assert.ok(d.en && d.es && d.noPlace && !d.price, d.id + " is named, never placed, never sold");
    assert.ok(Object.keys(d.recipe).length >= 1 && Object.values(d.recipe).every((n) => Number.isInteger(n) && n > 0), d.id);
    for (const id of Object.keys(d.recipe)) assert.ok(["produce", "basket"].includes(item(id)?.cat), `${d.id}: ${id} grows on a farm or comes from the animals`);
    assert.ok(Number.isInteger(d.feeds) && d.feeds >= 0 && d.feeds <= 3, d.id);
    assert.equal(/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(d.en + d.es), false, "no emojis");
  }
  // Every dish can be gifted: the server's list knows it.
  const sql = require("node:fs").readFileSync(__dirname + "/setup_friends.sql", "utf8");
  for (const d of DISHES) assert.ok(sql.includes(`'${d.id}'`), d.id + " in send_gift");
});

test("a recipe is learned once every ingredient has been in the basket, and stays learned", () => {
  const e = eco({ tomato: 2, chile: 1 });
  assert.deepEqual(C.learn(e), []);
  assert.equal(C.why(e, "salsa"), "unknown");
  e.inv.cilantro = 1;
  assert.deepEqual(C.learn(e), ["dish_salsa"]);
  assert.deepEqual(C.learn(e), [], "learned once");
  e.inv = {};
  C.learn(e);
  assert.deepEqual(e.kitchen.known, ["dish_salsa"], "using the ingredients up forgets nothing");
  assert.equal(C.why(e, "dish_salsa"), "missing");
});

test("cooking takes the ingredients and puts one dish in the bag", () => {
  const e = eco({ tomato: 3, chile: 1, cilantro: 1 });
  assert.equal(C.cook(e, "dish_salsa", D), true);
  assert.deepEqual(e.inv, { tomato: 1, dish_salsa: 1 });
  assert.equal(e.kitchen.cooked.dish_salsa, 1);
  assert.equal(e.diary.length, 1, "the first time goes in the diary");
  assert.equal(C.cook(e, "dish_salsa", D), false, "not without ingredients");
  assert.equal(C.cook(e, "dish_flan", D), false, "not an unknown recipe");
  e.inv = { tomato: 2, chile: 1, cilantro: 1, dish_salsa: 20 };
  assert.equal(C.why(e, "salsa"), "full");
  assert.equal(C.cook(e, "salsa", D), false, "a full shelf");
  assert.equal(e.diary.length, 1);
  assert.equal(e.carrots, 100, "cooking never costs or makes carrots");
});

test("a dish feeds the companion for days without carrots, up to a week ahead", () => {
  const e = eco({ dish_tamales: 3, dish_bouquet: 1 });
  assert.equal(C.share(e, "dish_tamales", D), 2);
  assert.equal(e.pets.owned[0].through, "2026-12-21");
  assert.equal(e.carrots, 100);
  assert.equal(e.inv.dish_tamales, 2);
  assert.equal(C.share(e, "dish_bouquet", D), 0, "flowers are a gift, not a meal");
  e.pets.owned[0].through = "2026-12-25";
  assert.equal(C.plate(e, "dish_tamales", D), 1, "six days ahead: room for one");
  assert.equal(C.share(e, "dish_tamales", D), 1);
  assert.equal(e.pets.owned[0].through, "2026-12-26");
  assert.equal(C.share(e, "dish_tamales", D), 0, "a full week: no more");
  // A companion that missed meals eats today first.
  e.pets.owned[0].through = "2026-12-17";
  assert.equal(C.share(e, "dish_tamales", D), 2);
  assert.equal(e.pets.owned[0].through, "2026-12-20");
  e.pets.owned[0].through = "2026-12-10";
  e.inv.dish_tamales = 1;
  e.pets.owned.push({ id: "fox", through: "2026-12-10" });
  e.pets.active = "fox";
  assert.equal(C.share(e, "dish_tamales", D), 0, "too late for a bought companion that is gone");
  e.pets.active = "bunny";
  assert.equal(C.share(e, "dish_tamales", D), 2, "a starter can always eat again");
  assert.equal(e.pets.owned[0].through, "2026-12-20");
  assert.equal(e.carrots, 100);
});

test("farm dishes fill the animals' troughs", () => {
  const e = eco({ dish_corn_tortillas: 2, dish_salsa: 1 });
  e.carrots = 1000;
  POCO_FARM.sync(e, D);
  assert.equal(C.feedFarm(e, "dish_corn_tortillas"), 0, "no animals yet");
  POCO_FARM.buy(e, item("hutch"));
  POCO_FARM.buy(e, item("rabbit"));
  const carrots = e.carrots, pen = e.farm.pens.hutch;
  assert.equal(pen.stock, 0);
  assert.equal(C.feedFarm(e, "dish_salsa"), 0, "salsa is not animal feed");
  assert.equal(C.feedFarm(e, "dish_corn_tortillas"), 5);
  assert.equal(pen.stock, 1, "the pen holds what it can");
  assert.equal(e.farm.feed, 4, "the rest waits in the feed bag");
  assert.equal(e.inv.dish_corn_tortillas, 1);
  assert.equal(e.carrots, carrots);
});

test("the companion cook makes a known recipe, the one cooked least", () => {
  const e = eco({ corn: 6, chile: 1 });
  assert.equal(K.jobCook(e, D)?.id, "dish_elote", "corn and chile: elote first");
  assert.deepEqual(K.jobCook(e, D), { id: "dish_corn_tortillas", en: "Corn tortillas", es: "Tortillas de maíz" });
  assert.equal(K.jobCook(e, D), null, "one corn left: nothing to cook");
  assert.equal(e.inv.corn, 1);
  assert.equal(e.carrots, 100);
});

test("canCook only reads", () => {
  const e = eco({ strawberry: 3, blueberry: 2 });
  assert.equal(K.canCook(e), false, "not learned yet");
  assert.equal(e.kitchen, undefined);
  C.learn(e);
  assert.equal(K.canCook(e), true);
});

test("missions: cook today, cook three this week", () => {
  const ctx = (o) => Object.assign({ side: "en", day: "2026-12-14", due: 0, kept: false, heavy: false, light: true, hold: false, canLearn: true, learned: 1, canMedal: false,
    rod: false, spare: false, usable: false, friends: null, account: false, learnedToday: 0, learnedSince: () => 0, keptSince: () => 0,
    activeSince: () => 0, medals: () => ({}), medalsUp: () => 0 }, o);
  assert.ok(!M.pickDaily(ctx({}), () => 0).includes("cook"));
  assert.ok(M.pickDaily(ctx({ cook: true }), () => 0).includes("cook"));
  assert.ok(M.pickWeekly(ctx({ recipes: true }), () => 0.1).includes("cook3"));
  assert.ok(!M.pickWeekly(ctx({ recipes: true, crops: true }), () => 0.1).includes("cook3"), "never a harvest week and a cooking week together");
  const st = {};
  M.ensure(st, ctx({ cook: true }), () => 0);
  const m = st.en.d.list.find((x) => x.id === "cook");
  assert.ok(m && M.note(st, "en", "cook", "2026-12-14").includes(m));
});
