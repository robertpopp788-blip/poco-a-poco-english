// node --test jobs_test.js
const test = require("node:test");
const assert = require("node:assert/strict");
require("./world/catalog.js");
require("./world/src/hunger.js");
globalThis.POCO_FARM = require("./farm-state.js");
globalThis.POCO_CROPS = require("./crops-state.js");
const J = require("./jobs.js");
const k = J.core, C = POCO_CROPS.core, F = POCO_FARM;
const D = (n) => new Date(Date.UTC(2026, 11, 14 + n)).toISOString().slice(0, 10); // D(0) = Monday 2026-12-14
const pet = (id, through) => ({ id, through });
// A player with a main companion (bunny) and three more, all fed through day `fedTo`, and a bunkhouse (6 beds) unless house: 0.
function eco(o = {}) {
  const fedTo = D(o.fedTo ?? 60);
  const e = { carrots: o.carrots ?? 500, total: 0, inv: { rod: 1 }, diary: [], fish: {}, land: { size: 1 },
    pets: { active: "bunny", owned: [pet("bunny", fedTo), pet("kitten", fedTo), pet("fox", fedTo), pet("panda", fedTo)] } };
  k.sync(e, D(0)); F.sync(e, D(0)); C.sync(e, D(0));
  e.jobs.house = o.house ?? 3;
  return e;
}
// Each day: the app's order (jobs first, then the farm and fields catch up to today).
const go = (e, n) => { k.sync(e, D(n)); F.sync(e, D(n)); C.sync(e, D(n)); };
const lines = (e, n) => (e.jobs.reports.find((r) => r.date === D(n)) || { lines: [] }).lines;

test("six jobs with the spec's wages; the main companion is the Manager and can't be hired", () => {
  assert.deepEqual(k.JOBS.map((j) => [j.id, j.wage]), [["farmhand", 4], ["gardener", 5], ["harvester", 6], ["fisher", 5], ["cook", 7], ["accountant", 8]]);
  const e = eco();
  assert.equal(k.manager(e), "bunny");
  assert.equal(k.hire(e, "bunny", "fisher", D(0)), false);
  assert.equal(k.hire(e, "dragon", "fisher", D(0)), false, "not owned");
  assert.equal(k.hire(e, "kitten", "fisher", D(0)), true);
  assert.equal(k.hire(e, "kitten", "accountant", D(0)), false, "one job each");
  assert.equal(k.hire(e, "fox", "fisher", D(0)), false, "one worker per job");
  assert.equal(k.why(e, "fisher"), "taken");
  assert.equal(k.why(e, "farmhand"), "animals");
  assert.equal(k.why(e, "gardener"), "fields");
  assert.equal(k.why(e, "cook"), "kitchen", "off until kitchen.js lands");
  delete e.inv.rod;
  assert.equal(k.why({ inv: {} }, "fisher"), "rod");
  assert.deepEqual(k.team(e, D(0)).free, ["fox", "panda"]);
});

test("a new worker starts at once: today's wage is paid and the work done, never twice the same day", () => {
  const e = eco();
  k.hire(e, "kitten", "fisher", D(0));
  assert.equal(e.carrots, 495);
  const caught = Object.values(e.fish).reduce((a, b) => a + b, 0);
  assert.ok(caught >= 1 && caught <= 3);
  go(e, 0); go(e, 0);
  assert.equal(e.carrots, 495, "no double wage on a reload");
  k.fire(e, "kitten", D(0));
  k.hire(e, "kitten", "fisher", D(0));
  assert.equal(e.carrots, 490, "fire and re-hire the same day: a new start pays again");
  go(e, 1);
  assert.equal(e.carrots, 490 - 2 - 5, "board for two beds, then the wage");
  assert.equal(lines(e, 1).length, 1);
  assert.match(lines(e, 1)[0].en, /^Kitten caught [123] fish\.$|^kitten caught/);
});

test("wages each day, with catch-up for missed days (never more than 60), and a skipped day when the wallet can't pay", () => {
  const e = eco({ carrots: 100 });
  k.hire(e, "kitten", "fisher", D(0)); // 5
  k.hire(e, "fox", "accountant", D(0)); // 8
  assert.equal(e.carrots, 87);
  go(e, 3);
  assert.equal(e.carrots, 87 - 3 * (3 + 13), "three missed days caught up: board for three and two wages");
  e.carrots = 8;
  go(e, 4);
  assert.equal(e.carrots, 0, "board (3), then the accountant (8) skipped and the fisher (5) was paid");
  const l = lines(e, 4);
  assert.equal(l.find((x) => x.job === "accountant").status, "broke");
  assert.match(l.find((x) => x.job === "accountant").en, /not enough carrots/);
  go(e, 5);
  assert.equal(e.carrots, 0, "nobody paid, no debt");
  assert.equal(lines(e, 5)[0].status, "outside", "no carrot for a bed: the manager slept outside");
  assert.ok(e.carrots >= 0);
  const f = eco({ carrots: 10000, fedTo: 300 });
  k.hire(f, "kitten", "fisher", D(0));
  go(f, 200);
  const w = f.jobs.workers[0];
  assert.ok(w.paid > 5 && w.paid <= 5 + 60 * 5, "a long absence pays at most 60 days of wages");
  assert.ok(10000 - f.carrots - w.paid <= 60 * 2, "and at most 60 nights of board");
});

test("a hire who is hungry right now starts tomorrow instead of losing the day as too hungry", () => {
  const e = eco();
  e.pets.owned.find((p) => p.id === "kitten").through = D(-2);
  assert.equal(k.hire(e, "kitten", "fisher", D(0)), true);
  assert.equal(e.carrots, 500, "no wage on the waiting day");
  assert.equal(k.team(e, D(0)).workers[0].today, "waiting");
  assert.equal(lines(e, 0).length, 0);
  e.pets.owned.find((p) => p.id === "kitten").through = D(1);
  go(e, 1);
  assert.equal(lines(e, 1)[0].status, "worked");
});

test("an unfed worker doesn't work and isn't paid", () => {
  const e = eco({ fedTo: 1 });
  k.hire(e, "kitten", "fisher", D(0));
  go(e, 1);
  assert.equal(e.carrots, 495 - 2 - 5);
  go(e, 2);
  assert.equal(e.carrots, 488 - 2, "day 2: hungry, no wage (board still paid)");
  assert.equal(lines(e, 2)[0].status, "unfed");
  assert.match(lines(e, 2)[0].en, /too hungry/);
  e.pets.owned.find((p) => p.id === "kitten").through = D(3);
  go(e, 3);
  assert.equal(e.carrots, 486 - 2 - 5, "fed again: back to work");
  e.pets.owned = e.pets.owned.filter((p) => p.id !== "kitten");
  go(e, 4);
  assert.equal(e.jobs.workers.length, 0, "a companion who is gone leaves the team");
});

test("no main companion: nobody works; choosing a worker as main pauses its job", () => {
  const e = eco();
  k.hire(e, "kitten", "fisher", D(0));
  e.pets.active = "kitten";
  go(e, 1);
  assert.equal(lines(e, 1)[0].status, "manager");
  assert.equal(e.carrots, 494, "the kitten, now the Manager, pays only its bed");
  e.pets.active = null;
  go(e, 2);
  assert.equal(lines(e, 2).length, 0);
  assert.equal(e.carrots, 494, "no Manager: no board, no work");
});

test("gardener waters every planted plot and clears dead ones; harvester picks and replants", () => {
  const e = eco({ carrots: 1000 });
  C.unlock(e, "garden", D(0));
  C.plant(e, "garden:0", "lettuce", D(0));
  C.plant(e, "garden:1", "tomato", D(0));
  C.plant(e, "garden:2", "pumpkin", D(0));
  e.crops.farms.garden.plots[2].dead = true;
  k.hire(e, "kitten", "gardener", D(0));
  assert.ok(C.view(e, D(0))[0].plots[0].watered && C.view(e, D(0))[0].plots[1].watered);
  assert.equal(C.view(e, D(0))[0].plots[2].stage, "empty", "dead plant cleared");
  assert.match(lines(e, 0)[0].en, /watered 2 plots and cleared 1/);
  k.hire(e, "fox", "harvester", D(0));
  const c = e.carrots;
  go(e, 1); // lettuce (1 day) is ready on day 1: the harvester picks and replants, the gardener waters
  assert.equal(e.inv.lettuce, 1);
  assert.equal(e.carrots, c - 3 - 5 - 6 - 2, "three beds, two wages and a lettuce seed");
  const p0 = C.view(e, D(1))[0].plots[0];
  assert.equal(p0.crop, "lettuce");
  assert.equal(p0.stage, "seed");
  go(e, 2);
  assert.equal(e.inv.lettuce, 2);
  assert.equal(e.inv.tomato, 3, "the tomato grew on the gardener's water");
});

test("farmhand feeds the animals from the bag and collects products, through missed days", () => {
  const e = eco({ carrots: 1000 });
  const item = (id) => ISLAND_CATALOG.items.find((i) => i.id === id);
  F.buy(e, item("hutch"), "hutch"); F.buy(e, item("rabbit"), "hutch"); F.buy(e, item("feed"));
  k.hire(e, "kitten", "farmhand", D(0));
  const p = e.farm.pens.hutch;
  assert.equal(p.stock, 1, "fed for tomorrow");
  go(e, 5);
  assert.equal(p.animals.length, 1, "alive after five days away");
  assert.equal(p.animals[0].hunger, 0);
  assert.equal(e.inv.fluff, 5, "fluff collected every day it was made");
  assert.equal(e.farm.feed, 12 - 6);
});

test("taxes: Monday bill = 5% of last week's carrots + 2 per property; late after 3 days: +10% a week and the shop locks", () => {
  const e = eco({ carrots: 1000 });
  C.unlock(e, "garden", D(0)); // one property, the bunkhouse is another
  e.land.size = 2; // one island tier above the first
  e.jobs.workers = []; // nobody to pay: the carrot sums are the bill alone
  e.total += 300;
  go(e, 6);
  assert.equal(e.tax.bills.length, 0, "no bill before Monday");
  go(e, 7);
  const t = k.taxView(e, D(7));
  assert.equal(t.bills.length, 1);
  assert.deepEqual([t.bills[0].earned, t.bills[0].property, t.bills[0].base], [300, 3, 15 + 6]);
  assert.equal(t.bills[0].due, D(10));
  assert.equal(k.locked(e, D(9)), false);
  go(e, 10);
  assert.equal(k.locked(e, D(10)), true, "three days unpaid: the shop closes");
  assert.equal(k.taxView(e, D(10)).total, 21 + 3, "+10% (rounded up)");
  assert.equal(k.taxView(e, D(17)).total, 21 + 6, "a second late week");
  go(e, 11);
  const c = e.carrots;
  assert.equal(k.pay(e, D(11), "you"), true);
  assert.equal(e.carrots, c - 24);
  assert.equal(k.pay(e, D(11), "you"), false, "nothing left to pay: no double charge");
  assert.equal(k.locked(e, D(11)), false);
  go(e, 14);
  const next = k.taxView(e, D(14)).bills[0];
  assert.deepEqual([next.earned, next.base], [0, 6], "a quiet week: property only");
  assert.equal(e.tax.bills.length, 2, "one bill per Monday, never twice");
  go(e, 14);
  assert.equal(e.tax.bills.length, 2);
});

test("with an accountant: 2% + 1 per property, paid on time automatically; saved shows the difference", () => {
  const e = eco({ carrots: 1000 });
  C.unlock(e, "garden", D(0));
  k.hire(e, "fox", "accountant", D(0));
  e.total += 300;
  go(e, 7);
  const b = e.tax.bills[0];
  assert.deepEqual([b.base, b.saved, b.paid, b.by], [6 + 2, 15 + 4 - 8, D(7), "accountant"]);
  assert.equal(k.taxView(e, D(7)).bills.length, 0);
  assert.equal(k.locked(e, D(20)), false);
});

test("away for weeks: one bill per Monday, late fees count from the day you come back", () => {
  const e = eco({ carrots: 1000 });
  C.unlock(e, "garden", D(0));
  e.total += 100;
  go(e, 22); // three Mondays: D(7), D(14), D(21)
  const t = k.taxView(e, D(22));
  assert.equal(t.bills.length, 3);
  assert.deepEqual(t.bills.map((b) => b.base), [5 + 4, 4, 4]);
  assert.ok(t.bills.every((b) => b.due === D(25)), "due three days after the visit");
  assert.equal(t.locked, false);
  assert.equal(t.total, 17);
});

test("first run never bills earlier earnings; a clock set ahead comes back", () => {
  const e = { carrots: 50, total: 5000, inv: {}, pets: { active: "bunny", owned: [pet("bunny", D(30))] } };
  k.sync(e, D(3));
  k.sync(e, D(7));
  assert.equal(e.tax.bills.length, 0, "the 5000 earned before jobs existed aren't taxed");
  e.jobs.date = D(40);
  assert.equal(k.sync(e, D(8)), true);
  assert.equal(e.jobs.date, D(8));
});

test("app layer: acts on the account, saves, notes the tax mission, badges", () => {
  const e = eco({ carrots: 300 });
  let saved = 0; const notes = []; const events = [];
  globalThis.POCO_APP = { S: { eco: e }, ECO: () => e, today: () => D(0), save: () => saved++ };
  globalThis.MISSIONS = { note: (x) => notes.push(x) };
  const off = J.onChange((ev) => events.push(ev.type));
  assert.equal(J.hire("kitten", "fisher"), true);
  assert.equal(J.badge(), 1);
  J.seen();
  assert.equal(J.badge(), 0);
  assert.deepEqual(J.working(), [{ pet: "kitten", job: "fisher", spot: "dock" }]);
  assert.equal(J.collector(), true, "Monday");
  e.total += 200;
  POCO_APP.today = () => D(7);
  k.sync(e, D(7));
  assert.equal(J.taxBadge(), 1);
  assert.equal(J.payTax(), true);
  assert.deepEqual(notes, ["tax"]);
  assert.equal(J.taxBadge(), 0);
  POCO_APP.today = () => D(8);
  assert.equal(J.collector(), false, "Tuesday with nothing owed");
  assert.deepEqual(events, ["hire", "seen", "pay"]);
  off();
  delete globalThis.POCO_APP; delete globalThis.MISSIONS;
  assert.deepEqual(J.team(), { manager: null, workers: [], free: [] });
});

test("room and board: the bunkhouse has 2, 4, 6 beds; the manager gets one first; 1 carrot a bed a night", () => {
  const e = eco({ carrots: 1000, house: 0 });
  assert.equal(k.housing(e, D(0)).beds, 0);
  assert.equal(k.buyHousing(e, D(0)), true);
  assert.deepEqual([e.carrots, e.jobs.house, e.inv.bunkhouse, k.housing(e, D(0)).node], [880, 1, 1, "bunkhouse_1"]);
  C.unlock(e, "garden", D(0));
  ["tomato", "tomato", "tomato", "pumpkin"].forEach((c, i) => C.plant(e, "garden:" + i, c, D(0)));
  assert.equal(k.hire(e, "kitten", "gardener", D(0)), true);
  assert.equal(k.hire(e, "fox", "fisher", D(0)), true);
  const c = e.carrots;
  go(e, 1);
  assert.equal(e.carrots, c - 2 - 5 - 5, "two beds paid, two wages");
  assert.deepEqual(k.beds(e, D(1)).map((b) => [b.pet, b.role, b.bed, b.outside, b.slept]),
    [["bunny", "manager", 0, false, true], ["kitten", "gardener", 1, false, true], ["fox", "fisher", null, true, false]]);
  const fox = lines(e, 1).find((l) => l.pet === "fox");
  assert.match(fox.en, /Slept outside, so only at half pace\./);
  assert.equal(k.morale(e, "fox", D(1)).value, 70 - 4 - 4 - 5, "two work days (hired on day 0) and a night outside");
  assert.equal(k.morale(e, "kitten", D(1)).value, 70 - 4 - 4, "two work days in a bed (hired on day 0)");
  // upgrades: 4 then 6 beds, no more after that
  assert.equal(k.buyHousing(e, D(1)), true);
  assert.equal(k.housing(e, D(1)).beds, 4);
  assert.equal(k.buyHousing(e, D(1)), true);
  assert.equal(k.buyHousing(e, D(1)), false, "level 3 is the biggest");
  assert.ok(k.beds(e, D(1)).every((b) => !b.outside), "tonight everyone has a bed");
  assert.equal(k.beds(e, D(1))[2].slept, false, "but the fox slept outside last night");
  go(e, 2);
  assert.ok(k.beds(e, D(2)).every((b) => !b.outside && b.slept));
});

test("no bed: sleeps outside, half pace, the manager grumbles; nobody dies from it", () => {
  const e = eco({ carrots: 1000, house: 0 });
  C.unlock(e, "garden", D(0));
  ["tomato", "tomato", "tomato", "tomato"].forEach((c, i) => C.plant(e, "garden:" + i, c, D(0)));
  k.hire(e, "kitten", "gardener", D(0));
  assert.equal(C.view(e, D(0))[0].plots.filter((p) => p.watered).length, 4, "the first day is fresh: full pace");
  const c = e.carrots;
  go(e, 1);
  assert.equal(e.carrots, c - 5, "no bunkhouse: no board");
  assert.equal(C.view(e, D(1))[0].plots.filter((p) => p.watered).length, 2, "half pace: 2 of 4 plots");
  assert.equal(lines(e, 1)[0].status, "outside");
  assert.match(lines(e, 1)[0].en, /^bunny slept outside/i);
  go(e, 30);
  assert.ok(e.pets.owned.some((p) => p.id === "kitten") && e.jobs.workers.length === 1);
});

test("morale: work wears it down, hunger and missed wages hurt, days off and dishes help; low is slow, very low skips, high gives a bonus", () => {
  const e = eco({ carrots: 1000, fedTo: 1 });
  k.hire(e, "kitten", "fisher", D(0));
  assert.equal(k.morale(e, "kitten", D(0)).value, 66);
  go(e, 2); // day 1 worked, day 2 hungry
  assert.equal(k.morale(e, "kitten", D(2)).value, 66 - 4 - 10);
  e.pets.owned.forEach((p) => { p.through = D(90); });
  e.carrots = 2; // the board takes both: no wage
  go(e, 3);
  assert.equal(k.morale(e, "kitten", D(3)).value, 52 - 12);
  e.carrots = 1000;
  assert.equal(k.dayOff(e, "kitten", D(3)), true);
  assert.equal(k.team(e, D(3)).workers[0].off, D(4));
  const c = e.carrots;
  go(e, 4);
  assert.equal(lines(e, 4).find((l) => l.pet === "kitten").status, "off");
  assert.equal(e.carrots, c - 2, "a day off: board, but no wage");
  assert.equal(k.morale(e, "kitten", D(4)).value, 40 + 15);
  e.inv.dish_tamales = 2;
  assert.equal(k.giveDish(e, "kitten", "tomato", D(4)), false, "only dishes");
  assert.equal(k.giveDish(e, "kitten", "dish_tamales", D(4)), true);
  assert.equal(k.giveDish(e, "kitten", "dish_tamales", D(4)), false, "once a day");
  assert.deepEqual([k.morale(e, "kitten", D(4)).value, e.inv.dish_tamales], [67, 1]);
  // low morale: half pace; miserable: some days they don't show up (no wage)
  const w = e.jobs.workers[0];
  w.morale = 35;
  assert.equal(k.morale(e, "kitten", D(4)).pace, 0.5);
  assert.equal(k.morale(e, "kitten", D(4)).mood, "low");
  w.morale = 5;
  let skipped = 0;
  for (let n = 5; n < 25; n++) { w.morale = 5; go(e, n); if (lines(e, n).find((l) => l.pet === "kitten").status === "unhappy") skipped++; }
  assert.ok(skipped >= 4 && skipped <= 16, `miserable: about half the days skipped (${skipped} of 20)`);
  // great morale: one extra fish
  const f = eco({ carrots: 1000 });
  k.hire(f, "fox", "fisher", D(0));
  const fish = (x) => Object.values(x.fish).reduce((a, b) => a + b, 0);
  const g = eco({ carrots: 1000 });
  k.hire(g, "fox", "fisher", D(0));
  f.jobs.workers[0].morale = 60; g.jobs.workers[0].morale = 95;
  const [f0, g0] = [fish(f), fish(g)];
  go(f, 1); go(g, 1);
  assert.equal(fish(g) - g0, fish(f) - f0 + 1, "the same day's catch, plus one");
  assert.equal(k.morale(g, "fox", D(1)).mood, "great");
});

test("the tavern: bought once, outings after 17:00 once a day, a round per head, +25 morale, a card with the manager's toast", () => {
  const e = eco({ carrots: 1000 });
  assert.equal(k.outingWhy(e, D(0), 18), "tavern");
  assert.equal(k.buyTavern(e, D(0)), true);
  assert.equal(k.buyTavern(e, D(0)), false, "only once");
  assert.equal(e.carrots, 800);
  assert.equal(k.outingWhy(e, D(0), 18), "crew", "no workers yet");
  k.hire(e, "kitten", "fisher", D(0));
  k.hire(e, "fox", "accountant", D(0));
  assert.equal(k.outingWhy(e, D(0), 16), "early");
  assert.equal(k.outing(e, D(0), 16, "beer"), null);
  const c = e.carrots;
  const card = k.outing(e, D(0), 17, "beer");
  assert.ok(card);
  assert.deepEqual([card.heads, card.cost, card.drink], [3, 9, "beer"]);
  assert.equal(e.carrots, c - 9);
  assert.equal(card.toast.pet, "bunny");
  assert.match(card.toast.en, /^bunny raised a glass: "/i);
  assert.deepEqual(card.lines.map((l) => l.pet).sort(), ["fox", "kitten"]);
  assert.equal(k.morale(e, "kitten", D(0)).value, 66 + 25);
  assert.equal(k.outingWhy(e, D(0), 21), "done", "once a day");
  assert.equal(k.outing(e, D(0), 21, "juice"), null);
  go(e, 1);
  e.carrots = 5;
  assert.equal(k.outingWhy(e, D(1), 19, "juice"), "carrots", "3 heads x 2");
  e.carrots = 100;
  const juice = k.outing(e, D(1), 19, "agua");
  assert.deepEqual([juice.drink, juice.cost], ["agua", 6]);
  assert.equal(k.morale(e, "kitten", D(1)).value, 100, "never above 100");
});

test("taxes count the bunkhouse and the tavern as property; late taxes stop building and buying them", () => {
  const e = eco({ carrots: 1000, house: 0 });
  assert.equal(k.property(e), 0);
  k.buyHousing(e, D(0));
  k.buyHousing(e, D(0));
  assert.equal(k.property(e), 1, "one bunkhouse, whatever its size");
  k.buyTavern(e, D(0));
  assert.equal(k.property(e), 2);
  go(e, 7);
  assert.equal(e.tax.bills[0].base, 4);
  const f = eco({ carrots: 1000, house: 0 });
  C.unlock(f, "garden", D(0));
  go(f, 7); go(f, 11); // Monday's bill is late from Thursday
  assert.equal(k.locked(f, D(11)), true);
  assert.equal(k.buyHousing(f, D(11)), false);
  assert.equal(k.buyTavern(f, D(11)), false);
});

test("app layer: crew API with the local clock", () => {
  const e = eco({ carrots: 500 });
  globalThis.POCO_APP = { S: { eco: e }, ECO: () => e, today: () => D(0), save: () => {} };
  const notes = [];
  globalThis.MISSIONS = { note: (x) => notes.push(x) };
  J.hire("kitten", "fisher");
  J.buyTavern();
  assert.deepEqual(J.beds().map((b) => b.bed), [0, 1]);
  assert.equal(J.housing().beds, 6);
  assert.equal(J.morale("kitten").mood, "ok");
  const RealDate = Date;
  globalThis.Date = class extends RealDate { getHours() { return 18; } };
  try {
    assert.equal(J.canOuting(), true);
    const card = J.outing("juice");
    assert.equal(card.drink, "juice");
    assert.deepEqual(notes, ["outing"]);
    assert.equal(J.lastOuting().date, D(0));
    assert.equal(J.canOuting(), false);
  } finally { globalThis.Date = RealDate; }
  delete globalThis.POCO_APP; delete globalThis.MISSIONS;
});
