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

test("free starters survive missed meals across sides and recover with one meal", () => {
  for (const [side, id] of [["en","bunny"],["geo","parrot"],["es","ajo"]]) {
    const e = start(side), original = care.find(e, id);
    const text = side === "en" ? (en,es) => en + " · " + es : String;
    for (const n of [2, 3, 3650]) {
      assert.equal(care.sync(e, day(n), "es"), false);
      assert.equal(e.pets.active, id);
      assert.equal(care.find(e, id), original);
      assert.deepEqual(care.mood(original, day(n)), {missed:n, reserve:0, warning:true, dead:false});
      assert.equal(care.warning(e, day(n), text), side === "en"
        ? "I’m hungry. Carrots when you can? · Tengo hambre. ¿Me das zanahorias cuando puedas?"
        : "I’m hungry. Carrots when you can?");
    }
    assert.deepEqual(e.diary, []);
    assert.equal(e.pets.stones, undefined);
    assert.equal(e.inv.memorial, undefined);
    assert.ok(care.feed(e, id, day(3650)));
    assert.equal(original.through, day(3650));
    assert.equal(e.carrots, 2997);
    assert.equal(care.warning(e, day(3650), text), "");
  }
});

test("old memorials and a replacement starter survive repeated loads untouched", () => {
  const e = start("geo");
  // A pre-update save can have lost its starter while a bought companion lived on.
  e.diary.push({id:"memorial", pet:"parrot", date:day(-1)});
  e.inv.memorial = e.pets.stones = 1;
  e.pets.owned = [{id:"kitten", through:day(0)}];
  e.pets.active = "kitten";
  assert.equal(care.sync(e, day(2), "en"), false);
  assert.equal(e.pets.owned.length, 1);
  assert.ok(care.sync(e, day(3), "en"));
  assert.deepEqual(e.pets.owned, [{id:"parrot", through:day(3)}]);
  assert.deepEqual(e.diary.map(d => d.pet), ["parrot","kitten"]);
  assert.equal(e.inv.memorial, 2);
  const saved = structuredClone(e);
  for (const n of [6, 12, 30]) assert.equal(care.sync(e, day(n), "en"), false);
  assert.deepEqual(e, saved);
});

test("a starter reminder never hides a bought companion's last day to eat", () => {
  const e = start();
  care.adopt(e, "kitten", day(5));
  assert.equal(care.warning(e, day(7), String), "Your kitten is hungry!");
  assert.ok(care.feed(e, "kitten", day(7)));
  assert.equal(care.warning(e, day(7), String), "I’m hungry. Carrots when you can?");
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
  assert.equal(e.inv.memorial, 1);
  assert.equal(e.diary.at(-1).pet, "dragon");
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
  assert.equal(e.pets.active,"bunny");
  assert.equal(e.inv.memorial,1);
  assert.equal(e.pets.stones,1);
  assert.equal(e.diary.at(-1).pet,"kitten");
  assert.equal(care.sync(e,day(3),"en"),false);
  assert.ok(care.adopt(e,"kitten",day(3)));
  care.sync(e,day(30),"es");
  assert.equal(e.diary.at(-1).date,day(6));
  assert.equal(e.inv.memorial,3);
  assert.equal(e.pets.active,"bunny");
  assert.equal(e.pets.owned.length,1);
  assert.equal(e.pets.owned[0].through,day(0));
  assert.equal(e.carrots,3000-150-320-4-150);
});
