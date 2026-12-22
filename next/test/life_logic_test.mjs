/* node --test next/test/life_logic_test.mjs : the round, coming back, the wish, actions, goals and the opening order. */
import test from "node:test";
import assert from "node:assert/strict";
import { game, D } from "./life-game.mjs";
import * as A from "../src/life/actions.js";
import { list, next, line, soonest } from "../src/life/round.js";
import { report } from "../src/life/catchup.js";
import { wish, setWish } from "../src/life/wish.js";
import { goals, claim } from "../src/life/goals.js";
import { OPENING } from "../src/life/opening.js";
import { farm, crops, pets, jobs, kitchen } from "../src/life/eco.js";
import { dayName, and } from "../src/life/words.js";

const kinds = (e, n) => list(e, D(n)).map((j) => j.kind + ":" + j.id);

test("the round: ready first, then animals, companion and fields; empty when all is done", () => {
  let e = game.start({ inv: {} });
  assert.ok(A.openField("garden").ok);
  assert.deepEqual(kinds(e, 0), [], "an empty field with no idea what to plant asks for nothing");
  const r = A.plant("garden:0", "tomato");
  assert.ok(r.ok && r.cost === 3 && r.wet, "planting waters too");
  assert.deepEqual(r.text, ["Tomato, ready Wednesday", "Jitomate, el miércoles"]);
  assert.deepEqual(kinds(e, 0), []);
  assert.deepEqual(soonest(e, D(0)), { crop: "tomato", days: 2 });
  e = game.to(1);
  assert.deepEqual(kinds(e, 1), ["meal:pet:bunny", "water:plot:garden:0"]);
  assert.ok(A.doJob(next(e, D(1))).ok);
  assert.ok(A.doJob(next(e, D(1))).ok);
  assert.equal(next(e, D(1)), null);
  e = game.to(2);
  assert.deepEqual(kinds(e, 2), ["meal:pet:bunny", "pick:plot:garden:0"]);
  const p = A.pick("garden:0");
  assert.deepEqual(p.got, [{ id: "tomato", n: 3 }]);
  const again = list(e, D(2), { seed: A.seedFor }).filter((j) => j.kind === "plant");
  assert.equal(again[0].crop, "tomato", "the same crop is offered again");
});

test("animals: feed from the bag, buy a bag when it's empty, collect the next day; urgent comes first", () => {
  let e = game.start();
  assert.ok(A.buy("hutch").ok && A.buy("rabbit").ok);
  assert.deepEqual(list(e, D(0)).map((j) => j.kind), ["buyfeed"]);
  const r = A.doJob(next(e, D(0)));
  assert.ok(r.ok && r.cost === 6);
  assert.equal(e.farm.feed, 11);
  e = game.to(1);
  assert.deepEqual(list(e, D(1)).map((j) => j.kind).slice(0, 2), ["collect", "feed"]);
  assert.deepEqual(A.collect("hutch").got, [{ id: "fluff", n: 1 }]);
  e = game.to(3); // unfed twice
  assert.equal(next(e, D(3)).kind, "feed");
  assert.equal(next(e, D(3)).urgent, true);
  assert.match(line(next(e, D(3)))[0], /Feed the rabbit hutch/);
});

test("coming back: what grew, who was lost and one tip, from the real rules", () => {
  let e = game.start();
  A.openField("garden"); A.plant("garden:0", "tomato"); A.plant("garden:1", "pumpkin");
  A.buy("hutch"); A.buy("rabbit"); A.buyFeed(); A.feed("hutch");
  pets.adopt(e, "kitten", D(0));
  report(e);
  e = game.to(1); assert.equal(report(e), null, "the next day is just a normal day");
  e = game.to(6);
  const r = report(e);
  assert.equal(r.days, 5);
  assert.equal(r.animals.length, 1);
  assert.equal(r.animals[0].kind, "rabbit");
  assert.deepEqual(r.companions, ["kitten"]);
  assert.deepEqual(r.plants.map((p) => p.id).sort(), ["pumpkin", "tomato"]);
  assert.deepEqual(r.goods, [], "what the rabbit made on the first day was there before");
  assert.equal(r.tip.id, "bowl");
  assert.equal(report(e), null, "told once");
  assert.equal(pets.find(e, "bunny").id, "bunny", "the starter is still here");
});

test("coming back to good news: a feeder and a sprinkler did their work", () => {
  let e = game.start();
  A.openField("garden"); A.sprinkler("garden", 7); A.plant("garden:0", "tomato");
  A.buy("hutch"); A.buy("rabbit"); A.buy("silo", "hutch"); A.buyFeed(); A.feed("hutch");
  game.to(5);
  const r = report(e);
  assert.deepEqual(r.ready, [{ id: "tomato", n: 1 }]);
  assert.deepEqual(r.goods, [{ id: "fluff", n: 5 }]);
  assert.equal(r.animals.length + r.plants.length, 0);
  assert.equal(r.tip, null);
});

test("the wish: one goal at a time, pinned or picked, never something already owned", () => {
  const e = game.start({ carrots: 64, total: 64 });
  assert.deepEqual([wish().id, wish().have, wish().price, wish().left], ["farm_flowers", 64, 100, 36]);
  setWish("rod");
  assert.equal(wish().id, "rod"); assert.ok(wish().pinned);
  e.carrots = 500; assert.ok(wish().ready);
  A.buy("rod");
  assert.equal(wish().id, "farm_flowers", "bought: back to the path");
});

test("blocked reasons are words, and nothing is charged", () => {
  const e = game.start({ carrots: 20 });
  assert.equal(A.buy("rod").why[0], "Need 130 more");
  assert.equal(A.buy("rabbit").why[0], "Needs a rabbit hutch");
  assert.equal(A.buy("land3").why[0], "After size 2");
  assert.equal(A.openField("flowers").why[0], "Need 80 more");
  assert.equal(e.carrots, 20);
});

test("companions: meals, sharing a dish, dressing, who walks along", () => {
  let e = game.start({ inv: { dish_salsa: 1, bow: 1 } });
  assert.equal(A.meal("bunny").ok, false, "arrives fed, no bowl to fill");
  assert.ok(A.wear("bow").on); assert.equal(e.wear.player.head, "bow"); assert.equal(A.wear("bow").on, false);
  e = game.to(1);
  assert.ok(A.share("dish_salsa").ok);
  assert.equal(e.inv.dish_salsa, undefined);
  A.buy("kitten");
  assert.ok(A.follow("kitten").ok);
  assert.equal(e.pets.active, "kitten");
});

test("the kitchen learns a recipe on the harvest and cooks it", () => {
  const e = game.start({ inv: { chile: 1, cilantro: 1 } });
  A.openField("garden"); A.plant("garden:0", "tomato");
  game.to(1); A.water("garden:0"); game.to(2);
  const r = A.pick("garden:0");
  assert.deepEqual(r.recipes, ["dish_salsa"]);
  assert.ok(A.cook("dish_salsa").ok);
  assert.equal(e.inv.dish_salsa, 1);
  assert.equal(A.cook("dish_salsa").ok, false);
});

test("goals are v90's, pay once, and count what is done here", () => {
  game.start();
  const g = goals();
  assert.equal(g.day.length, 3); assert.equal(g.week.length, 3);
  assert.ok(g.day.every((x) => x.name[0] && !/[#~@]/.test(x.name[0] + x.name[1])));
  const x = game.S.mission.en.d.list[0]; x.n = x.goal; x.done = D(0);
  const before = game.ECO().carrots;
  assert.equal(claim("d", x.id), x.pay);
  assert.equal(claim("d", x.id), 0);
  assert.equal(game.ECO().carrots, before + x.pay);
});

test("opening order: a new player starts small, an old save has what it used", () => {
  const open = (S) => OPENING.filter((s) => s.used(S) || s.earned(S)).map((s) => s.id);
  assert.deepEqual(open({ eco: { carrots: 0, total: 0 }, days: {} }), []);
  assert.deepEqual(open({ eco: { carrots: 40, total: 40 }, days: { a: 1 } }), ["shop"]);
  assert.deepEqual(open({ eco: { carrots: 10, total: 100 }, days: { a: 1, b: 1 } }), ["shop", "farm", "missions"]);
  const old = { days: { a: 1 }, eco: { total: 900, crops: { farms: { garden: {} }, harvested: { tomato: 30 } }, farm: { pens: { coop: {} } }, inv: { rod: 1 }, pets: { owned: [{}, {}] }, jobs: { workers: [{ job: "fisher" }] }, kitchen: { cooked: { dish_salsa: 1 } } } };
  assert.deepEqual(open(old).filter((x) => ["missions", "museum", "taxes"].includes(x)), []);
  assert.equal(open(old).length, OPENING.length - 3);
});

test("crew and taxes go through the same rules, with the reason when they can't", () => {
  const e = game.start();
  pets.adopt(e, "kitten", D(0));
  assert.equal(A.outing("juice").why[0], "Build the tavern first");
  A.openField("garden");
  assert.ok(A.hire("kitten", "gardener").ok);
  assert.ok(A.buildBunks().ok);
  assert.equal(jobs.housing().beds, 2);
  game.to(7); // the first Monday bill
  assert.ok(list(e, D(7)).some((j) => j.kind === "tax"));
  assert.ok(A.payTax().ok);
  assert.equal(jobs.tax().total, 0);
});

test("words: days by name, lists with and", () => {
  assert.deepEqual(dayName(D(1), D(0)), ["tomorrow", "mañana"]);
  assert.deepEqual(dayName(D(3), D(0)), ["Thursday", "el jueves"]);
  assert.deepEqual(dayName(D(20), D(0)), ["Jan 3", "3 de ene"]);
  assert.deepEqual(and([["a", "x"], ["b", "y"], ["c", "z"]]), ["a, b and c", "x, y y z"]);
});
void farm; void crops; void kitchen;
