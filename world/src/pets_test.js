// node --test world/src/pets_test.js
const { test } = require("node:test");
const assert = require("node:assert/strict");
global.window = global;
require("../catalog.js");
require("./hunger.js");
require("../pets.js");
const care = POCO_PETS;
const { add, status } = POCO_HUNGER;
const day = n => add("2026-03-07", n);

function start(side = "en") {
  const e = { carrots: 3000, inv: {}, diary: [] };
  care.sync(e, day(0), side);
  return e;
}

test("local calendar boundaries and leap days", () => {
  assert.equal(day(2), "2026-03-09");
  assert.equal(add("2028-02-28", 1), "2028-02-29");
  assert.equal(add("2026-12-31", 1), "2027-01-01");
  assert.equal(status("2026-11-01","2026-11-02").missed, 1);
  assert.deepEqual(status(day(0),day(2)), {missed:2, reserve:0, warning:true, dead:false});
  assert.equal(status(day(0),day(3)).dead, true);
});

test("a single starter persists across sides, each species can only be bought once", () => {
  for (const [side, starter] of [["en","bunny"],["geo","parrot"],["es","ajo"]]) {
    const e = start(side);
    assert.equal(care.sync(e, day(0), "en"), false);
    assert.equal(e.pets.active, starter);
    assert.ok(care.adopt(e, "kitten", day(0)));
    assert.ok(!care.adopt(e, "kitten", day(0)));
    assert.equal(e.carrots, 2850);
    assert.ok(!care.select(e, "dragon"));
    e.carrots = 1;
    assert.ok(!care.adopt(e, "dragon", day(0)));
    assert.equal(e.pets.owned.length, 2);
  }
});

test("a meal costs carrots once, rescues on day 2 and resets the clock", () => {
  const e = start();
  assert.ok(!care.feed(e, "bunny", day(0)));
  assert.equal(care.mood(e.pets.owned[0],day(1)).missed, 1);
  assert.equal(care.warning(e,day(1),String), "");
  assert.match(care.warning(e,day(2),String), /hungry/);
  assert.ok(care.feed(e, "bunny", day(2)));
  assert.ok(!care.feed(e, "bunny", day(2)));
  assert.equal(e.carrots, 2997);
  assert.equal(e.diary.length, 1);
  assert.equal(care.sync(e, day(3), "en"), false);
  assert.equal(care.mood(e.pets.owned[0],day(3)).missed, 1);
  e.carrots = 2;
  assert.ok(!care.feed(e, "bunny", day(3)));
  assert.equal(e.carrots, 2);
});

test("bowls store 3 or 7 future days per companion, top up without wasting meals", () => {
  const e = start();
  care.adopt(e,"dragon",day(0));
  e.inv.bowl = 1;
  assert.ok(!care.feed(e, "dragon", day(0), 4));
  assert.ok(care.feed(e, "dragon", day(0), 3));
  assert.equal(e.carrots, 1500-21);
  assert.ok(!care.feed(e, "dragon", day(0)));
  assert.equal(care.find(e, "bunny").through, day(0));
  assert.equal(care.mood(care.find(e,"dragon"),day(2)).reserve, 1);
  e.inv.bigbowl = 1;
  assert.ok(care.feed(e, "dragon", day(2), 6));
  assert.equal(care.find(e,"dragon").through, day(9));
  assert.ok(!care.feed(e, "bunny", day(2), -1));
  assert.ok(care.feed(e, "bunny", day(2), 8)); // today + seven
  assert.equal(care.find(e,"bunny").through, day(9));
  assert.equal(e.carrots, 1500-21-42-24);
  assert.ok(!care.sync(e, day(11), "en"));
  assert.ok(care.sync(e, day(12), "en"));
  assert.equal(e.inv.memorial, 2);
});

test("day 3 death switches active, writes the true date, permits repurchase and never repeats", () => {
  const e = start();
  care.adopt(e,"kitten",day(0));
  care.adopt(e,"fox",day(0));
  care.select(e,"kitten");
  assert.equal(e.pets.active, "kitten");
  care.feed(e,"fox",day(2));
  assert.ok(!care.feed(e,"kitten",day(3)));
  care.sync(e,day(3),"en");
  assert.equal(e.pets.active,"fox");
  assert.equal(e.inv.memorial,2);
  assert.equal(care.sync(e,day(3),"en"),false);
  assert.ok(care.adopt(e,"kitten",day(3)));
  care.sync(e,day(30),"es");
  assert.equal(e.diary.at(-1).date,day(6));
  assert.equal(e.inv.memorial,4);
  assert.equal(e.pets.active,"bunny");
  assert.equal(e.pets.owned.length,1);
  assert.equal(e.pets.owned[0].through,day(30));
  assert.equal(e.carrots,3000-150-320-4-150);
});
