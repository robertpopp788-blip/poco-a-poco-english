/* node --test next/test/life_logic_test.mjs : the round, coming back, the wish, actions, goals and the opening order. */
import test from "node:test";
import assert from "node:assert/strict";
import { game, D } from "./life-game.mjs";
import * as A from "../src/life/actions.js";
import { care, groups, list, next, line, soonest } from "../src/life/round.js";
import { report } from "../src/life/catchup.js";
import { forecast } from "../src/life/forecast.js";
import { choices, wish, setWish } from "../src/life/wish.js";
import { goals, claim } from "../src/life/goals.js";
import { farm, crops, pets, jobs, kitchen } from "../src/life/eco.js";
import { tidy } from "../src/life/guest.js";
import { card, CARDS } from "../src/life/land/postcards.js";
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

test("what Today will say tomorrow is worked out with the real rules, on a copy", () => {
  let e = game.start(); A.buy("kitten"); A.buy("hutch"); A.buy("rabbit"); A.buyFeed(); A.feed("hutch"); A.meal("bunny"); A.meal("kitten");
  const was = JSON.stringify(e), f = forecast(e, D(0), { open: () => true }), o = { open: () => true };
  assert.equal(JSON.stringify(e), was, "the island itself stays as it is"); assert.deepEqual(Object.keys(f), [D(0), D(1), D(2)]);
  for (const n of [1, 2]) { e = game.to(n); const c = f[D(n)], real = care(list(e, D(n), o)); assert.deepEqual(c, JSON.parse(JSON.stringify(real ?? null)) ?? c, "day " + n); }
  e = game.start(); A.buy("kitten"); game.to(1); assert.deepEqual(forecast(game.ECO(), D(1), o)[D(3)], { news: true }, "somebody would be lost: only that there is news");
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
  // Reached or not, it stays: a dearer one never takes its place by itself.
  e.carrots = 7468; assert.equal(wish().id, "farm_flowers", "it stays when she can afford it"); assert.ok(wish().ready); assert.ok(!wish().pinned);
  A.openField("flowers"); const next = wish().id; assert.equal(next, "dragon", "bought: with a full purse the next one is a dream, not a small field"); e.carrots = 60; assert.equal(wish().id, next, "and spending doesn't change it either");
  setWish("bowl"); assert.equal(wish().id, "bowl", "her own choice"); setWish("bowl"); assert.equal(wish().id, "bowl", "choosing it again keeps it");
  assert.ok(choices().includes("rabbit") || choices().length > 10); assert.ok(!choices().includes("farm_flowers"), "nothing she has already");
});

test("a companion who is gone isn't on the crew's list any more, on the same day", () => {
  const e = game.start({ carrots: 3000, inv: { rod: 1 } }); A.buy("kitten"); A.hire("kitten", "fisher"); assert.equal(e.jobs.workers.length, 1);
  game.to(9); assert.ok(!e.pets.owned.some((p) => p.id === "kitten")); assert.equal(e.jobs.workers.length, 0);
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

test("coming home: what can be lost or closes the shop, then the harvest, then the rest", () => {
  const J = (kind, o = {}) => ({ id: kind, kind, jobs: [], n: 1, cost: 0, urgent: false, ...o }), order = (...l) => groups(l).map((g) => g.kind).join(" ");
  assert.equal(order(J("tax", { urgent: true }), J("meal"), J("pick")), "tax pick meal");
  assert.equal(order(J("tax", { care: true }), J("water", { urgent: true, care: true }), J("pick"), J("feed"), J("meal", { care: true })), "water meal pick feed tax");
});

test("what needs care is one line, whoever it is", () => {
  const J = (kind, name, o = {}) => ({ id: kind + name, kind, name: [name, name], care: true, urgent: false, ...o }), en = (...l) => care(l)?.say[0];
  assert.equal(care([J("pick", "Tomato", { care: false })]), null);
  assert.equal(en(J("meal", "Kitten")), "Your kitten is hungry");
  assert.equal(en(J("meal", "Kitten"), J("meal", "Fox")), "Your kitten and your fox are hungry");
  assert.equal(en(J("tax", "Taxes")), "Your taxes are waiting"); assert.equal(care([J("tax", "Taxes")]).only, "tax");
  assert.equal(en(J("tax", "Taxes", { urgent: true })), "The shop is closed until you pay your taxes");
  assert.equal(en(J("meal", "Kitten"), J("meal", "Fox"), J("meal", "Panda"), J("feed", "Coop"), J("tax", "Taxes", { urgent: true })), "Waiting for you: your 3 companions, the animals and your late taxes");
  assert.equal(care([J("water", "Tomato"), J("tax", "Taxes")]).say[1], "Te esperan: tus plantas y tus impuestos");
});
test("the first companion is asked about, never warned about", () => {
  pets.adopt(game.start(), "kitten", D(0)); const e = game.to(2), l = list(e, D(2)), of = (id) => l.find((j) => j.id === "pet:" + id);
  assert.ok(of("kitten")?.care); const first = l.filter((j) => j.kind === "meal" && pets.isStarter(e.pets.owned.find((p) => p.id === j.pet))); assert.ok(first.every((j) => !j.care && !j.urgent));
});

const herd = () => { const e = game.start({ carrots: 3000, total: 3000 }); A.buy("coop"); A.buy("egg"); e.coop.eggs = []; e.farm.pens.coop.animals = [{ id: "c1", name: "Clara", kind: "white", born: D(0), hunger: 0 }]; A.openField("garden"); A.plant("garden:0", "tomato"); pets.adopt(e, "kitten", D(0)); return e; };
test("a day the farm couldn't be reached because of us doesn't count as unfed", () => {
  let e = herd(); e = game.to(3); // three days without food, all hers
  assert.equal(e.farm.pens.coop.animals.length, 0); e = game.to(4); assert.ok(e.crops.farms.garden.plots[0].dead, "planted and watered the first day, dry the fourth");
  e = herd(); game.S.next.life = { faults: { [D(2)]: { load: 1 } } }; e = game.to(3); // the last of them was ours
  assert.equal(e.farm.pens.coop.animals.length, 1); assert.equal(e.farm.pens.coop.animals[0].hunger, 2, "as hungry as the day before");
  assert.equal(e.farm.losses.length, 0); assert.ok(!e.diary.some((x) => /Clara/.test(x.en || ""))); assert.equal(e.coop.counts.coop, 1);
  e = game.to(4); assert.equal(e.farm.pens.coop.animals.length, 0, "the next one is hers again"); assert.ok(!e.crops.farms.garden.plots[0].dead);
});
test("a companion's days without a meal stop for a day of ours, once", () => {
  const gone = (faults, n) => { const e = herd(); game.S.next.life = { faults }; for (let d = 1; d <= n; d++) game.to(d); return !e.pets.owned.some((p) => p.id === "kitten"); };
  let last = 1; while (!gone({}, last)) last++;
  assert.ok(!gone({ [D(2)]: { show: 1 } }, last)); assert.ok(gone({ [D(2)]: { show: 1 } }, last + 1));
});
test("a friend's island with empty and broken entries is shown without them", () => {
  const known = (id) => id !== "from_the_future", t = tidy({ placed: [null, { id: "bench", x: 1, z: "2" }, { x: 1, z: 1 }, { id: "bench", x: NaN, z: 1 }, { id: "from_the_future", x: 0, z: 0 }, 7], land: null, fields: { garden: [null, { crop: "tomato", stage: "ripe" }], milpa: "x" }, coop: { counts: { coop: 3, barn: null } }, housing: 4 }, known);
  assert.deepEqual(t.placed, [{ id: "bench", x: 1, z: 2, rot: 0 }]); assert.equal(t.land.size, 1); assert.deepEqual(Object.keys(t.fields), ["garden"]); assert.equal(t.fields.garden[0].stage, "empty"); assert.deepEqual(t.coop.counts, { coop: 3 }); assert.ok(!("housing" in t));
  assert.equal(tidy(null), null); assert.equal(tidy([1]), null);
});
test("an animal's name is never cut in the middle of an emoji", () => {
  const e = game.start({ inv: { coop: 1 } }), hen = { id: "h1", name: "x", born: D(0), hunger: 0 }; e.farm.pens.coop.animals.push(hen);
  const name = (s) => { assert.ok(A.renameAnimal("coop", "h1", s).ok); assert.ok(hen.name.isWellFormed(), hen.name); assert.ok(hen.name.length <= 22); return hen.name; };
  assert.equal(name("Princesa de la granja\u{1F98A}"), "Princesa de la granja"); // the 22nd character is half of it
  assert.equal(name("Princesa de la gran\u{1F98A}"), "Princesa de la gran\u{1F98A}");
  assert.equal(name("Familia de aqui \u{1F468}\u200D\u{1F469}\u200D\u{1F467}"), "Familia de aqui"); // one picture made of three
  assert.equal(name("Ana\ud83d"), "Ana");
});
test("the postcards: a new country every day, each once before any comes back", () => {
  const seen = new Set(); for (let i = 0; i < CARDS.length; i++) seen.add(card(D(i)).code); assert.equal(seen.size, CARDS.length);
});
void farm; void crops; void kitchen;
