// node --test life/shops_test.js
const test = require("node:test");
const assert = require("node:assert/strict");
require("../world/catalog.js");
require("../world/src/hunger.js");
require("../world/pets.js");
const S = require("./shops.js");
const k = S.core;
const D = (n) => new Date(Date.UTC(2026, 11, 14 + n)).toISOString().slice(0, 10); // D(0) = Monday 2026-12-14, D(6) = Sunday
const eco = (o = {}) => ({ carrots: o.carrots ?? 1000, total: 500, inv: { ...(o.inv || {}) }, diary: [],
  pets: { active: "bunny", owned: [{ id: "bunny", through: o.through ?? D(0) }] } });
const shopAt = (id) => k.SHOPS.find((s) => s.id === id);
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

test("ten shops on three islands, every good exists in the catalog once, bilingual, no emojis", () => {
  assert.deepEqual(k.SHOPS.map((s) => s.id), ["cafe", "hardware", "furniture", "petshop", "panaderia", "floreria", "boutique", "mercado", "souvenirs", "maps"]);
  assert.deepEqual([...new Set(k.SHOPS.map((s) => s.island))], ["en", "es", "geo"]);
  const ids = ISLAND_CATALOG.items.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length, "no duplicate catalog ids");
  for (const s of k.SHOPS) {
    for (const [id, price] of [...s.stock, ...s.pool]) {
      assert.ok(ids.includes(id), `${s.id} sells ${id}`);
      assert.ok(Number.isInteger(price) && price > 0, `${id} has a price`);
    }
    for (const t of [s.en, s.es, s.keeper.name, s.keeper.en, s.keeper.es, ...s.hello.flat()]) assert.ok(t && !EMOJI.test(t), `${s.id}: ${t}`);
    assert.ok(s.hello.length >= 3, "a few greetings");
  }
  for (const g of k.GOODS) assert.ok(g.en && g.es && !EMOJI.test(g.en + g.es), g.id);
  // tools and maps unlock mechanics other areas build; wear and finishes reuse the wardrobe and house flows
  assert.deepEqual(k.GOODS.filter((g) => g.cat === "tool").map((g) => g.unlocks), ["water_all", "golden_fishing", "dig", "fix", "paint"]);
  assert.ok(k.GOODS.filter((g) => g.slot || g.finish).every((g) => !g.noPlace && (g.color || "").startsWith("#")));
  assert.ok(k.GOODS.filter((g) => !g.slot && !g.finish).every((g) => g.noPlace), "new things with no 3D model yet stay in the bag");
  assert.ok(!k.GOODS.some((g) => g.cat === "dish"), "dishes are never sold");
  assert.ok(k.GOODS.every((g) => Number.isInteger(g.price) && g.price > 0), "every new good has a price (the main shop lists wear, pet and home by category)");
});

test("opening hours by local time, Sunday and day-off closings, closed while taxes are late", () => {
  const e = eco();
  assert.equal(k.closedWhy(e, "cafe", D(0), 6, false), "closed");
  assert.equal(k.closedWhy(e, "cafe", D(0), 7, false), "");
  assert.equal(k.closedWhy(e, "cafe", D(0), 20, false), "");
  assert.equal(k.closedWhy(e, "cafe", D(0), 21, false), "closed", "closes at 9 pm");
  assert.equal(k.closedWhy(e, "cafe", D(6), 12, false), "", "the café opens on Sundays");
  assert.equal(k.weekday(D(6)), 0);
  for (const id of ["hardware", "furniture", "boutique", "maps"]) assert.equal(k.closedWhy(e, id, D(6), 12, false), "sunday", id);
  assert.equal(k.closedWhy(e, "floreria", D(0), 12, false), "dayoff", "the florist rests on Mondays");
  assert.equal(k.closedWhy(e, "floreria", D(6), 12, false), "");
  assert.equal(k.closedWhy(e, "panaderia", D(0), 6, false), "", "the bakery opens at 6");
  assert.equal(k.closedWhy(e, "panaderia", D(0), 15, false), "closed", "and sells out its day by 3 pm");
  assert.equal(k.closedWhy(e, "cafe", D(0), 12, true), "taxes", "late taxes close every shop");
  assert.equal(k.closedWhy(e, "nope", D(0), 12, false), "unknown");
});

test("buying spends carrots only, adds to the bag, and checks carrots, owned tools and the rod", () => {
  const life = {}, e = eco({ carrots: 200 });
  const r = k.buy(life, e, "hardware", "shovel", D(0), 10, false);
  assert.deepEqual(r, { ok: true, why: "", price: 150 });
  assert.equal(e.carrots, 50);
  assert.equal(e.inv.shovel, 1);
  assert.equal(e.total, 500, "earned carrots never change: shops only spend");
  assert.equal(k.buy(life, e, "hardware", "shovel", D(0), 10, false).why, "owned", "one shovel is enough");
  assert.equal(k.buy(life, e, "hardware", "watering_can_big", D(0), 10, false).why, "carrots");
  assert.equal(e.carrots, 50, "a refused buy costs nothing");
  assert.ok(k.buy(life, e, "cafe", "honey", D(0), 10, false).ok);
  assert.equal(e.inv.honey, 1, "honey remains available for the kitchen");
  e.carrots = 1000;
  assert.equal(k.line(life, e, "hardware", "golden_rod", D(0), 10, false).why, "needs", "the golden rod needs the fishing rod");
  assert.ok(k.buy(life, e, "hardware", "rod", D(0), 10, false).ok);
  assert.ok(k.buy(life, e, "hardware", "golden_rod", D(0), 10, false).ok);
  assert.equal(k.buy(life, e, "hardware", "shovel", D(0), 7, false).why, "closed", "before 8 am");
  assert.equal(k.buy(life, e, "hardware", "toolbox", D(0), 10, true).why, "taxes");
  assert.equal(k.buy(life, e, "hardware", "cafe_cookie", D(0), 10, false).why, "unknown", "the hardware store has no cookies");
  // wear and finishes go to the inventory like the main shop, so the wardrobe and the house can use them
  assert.ok(k.buy(life, e, "boutique", "dye_rose", D(0), 12, false).ok);
  assert.equal(k.buy(life, e, "boutique", "dye_rose", D(0), 12, false).why, "owned");
  assert.ok(k.buy(life, e, "furniture", "wall_peach", D(0), 12, false).ok);
});

test("limited stock sells out and restocks at local midnight", () => {
  const life = {}, e = eco();
  const per = shopAt("cafe").stock.find(([id]) => id === "cafe_cookie")[2];
  for (let i = 0; i < per; i++) assert.ok(k.buy(life, e, "cafe", "cafe_cookie", D(0), 9, false).ok, "cookie " + (i + 1));
  const l = k.line(life, e, "cafe", "cafe_cookie", D(0), 9, false);
  assert.equal(l.left, 0);
  assert.equal(l.soldOut, true);
  assert.equal(k.buy(life, e, "cafe", "cafe_cookie", D(0), 9, false).why, "soldout");
  assert.equal(e.inv.cafe_cookie, per);
  assert.equal(k.line(life, e, "cafe", "cafe_cookie", D(1), 9, false).left, per, "fresh cookies tomorrow");
  assert.equal(k.line(life, e, "cafe", "cafe_lemonade", D(0), 9, false).left, null, "lemonade never runs out");
});

test("daily specials: two per shop, seeded by the date, 25% off, three of each", () => {
  const a = k.specials("furniture", D(0)), b = k.specials("furniture", D(0));
  assert.deepEqual(a, b, "the same all day");
  assert.equal(a.length, 2);
  assert.notEqual(a[0].id, a[1].id);
  const week = new Set([0, 1, 2, 3, 4, 5, 6].map((n) => k.specials("furniture", D(n)).map((x) => x.id).join()));
  assert.ok(week.size > 2, "they rotate through the week");
  for (const s of k.SHOPS) for (let n = 0; n < 14; n++) assert.equal(k.specials(s.id, D(n)).length, 2, `${s.id} has two specials on ${D(n)}`);
  const life = {}, e = eco();
  for (const sp of a) {
    assert.ok(!shopAt("furniture").stock.some(([id]) => id === sp.id), "a special is something not on the shelves");
    const l = k.line(life, e, "furniture", sp.id, D(0), 12, false);
    assert.equal(l.special, true);
    assert.equal(l.price, Math.round(sp.base * 0.75));
    assert.equal(l.left, 3);
  }
  for (let i = 0; i < 3; i++) assert.ok(k.buy(life, e, "furniture", a[0].id, D(0), 12, false).ok || k.line(life, e, "furniture", a[0].id, D(0), 12, false).why === "owned");
  const v = k.view(life, e, "furniture", D(0), 12, false);
  assert.equal(v.stock.filter((g) => g.special).length, 2, "specials come first in the view");
  assert.ok(v.stock[0].special && v.stock[1].special);
});

test("friend discount: one visit a day while open; 10% after 5 days, 15% after 12; at most 40% off", () => {
  const life = {}, e = eco();
  assert.equal(k.visit(life, e, "cafe", D(0), 5, false), false, "closed: no visit");
  assert.equal(k.visit(life, e, "cafe", D(0), 9, false), true);
  assert.equal(k.visit(life, e, "cafe", D(0), 10, false), false, "once a day");
  for (let n = 1; n < 5; n++) k.visit(life, e, "cafe", D(n), 9, false);
  assert.equal(k.visits(life, "cafe"), 5);
  assert.equal(k.friendOff(life, "cafe"), 10);
  assert.equal(k.line(life, e, "cafe", "cafe_lemonade", D(5), 9, false).price, 7, "8 - 10% rounds to 7");
  for (let n = 5; n < 12; n++) k.visit(life, e, "cafe", D(n), 9, false);
  assert.equal(k.friendOff(life, "cafe"), 15);
  assert.equal(k.friendOff(life, "hardware"), 0, "friendship is per shop");
  // buying counts as the day's visit too
  k.buy(life, e, "petshop", "toy_ball", D(0), 12, false);
  assert.equal(k.visits(life, "petshop"), 1);
  // villager friendship (Opus N1) can unlock more; the better one applies, special + friend capped at 40%
  globalThis.POCO_LIFE_NPC = { discount: (id) => (id === "cafe" ? 0.5 : 0) };
  try {
    assert.equal(k.friendOff(life, "cafe"), 50);
    const sp = k.specials("cafe", D(20))[0], l = k.line(life, e, "cafe", sp.id, D(20), 9, false);
    assert.equal(l.off, 40);
    assert.equal(l.price, Math.max(1, Math.round(sp.base * 0.6)));
    globalThis.POCO_LIFE_NPC = { discount: () => { throw Error("boom"); } };
    assert.equal(k.friendOff(life, "cafe"), 15, "a broken villager module changes nothing");
  } finally { delete globalThis.POCO_LIFE_NPC; }
});

test("snacks feed the active companion like a dish; a full bowl refuses; a hungry companion eats now", () => {
  const e = eco({ inv: { cafe_sandwich: 1, pan_concha: 2, toy_ball: 1 }, through: D(0) });
  assert.equal(k.plate(e, "toy_ball", D(0)), 0, "toys are not food");
  assert.equal(k.feed(e, "cafe_sandwich", D(0)), 2);
  assert.equal(e.pets.owned[0].through, D(2));
  assert.equal(e.inv.cafe_sandwich, undefined, "eaten");
  assert.equal(e.diary.length, 1);
  e.pets.owned[0].through = D(7);
  assert.equal(k.feed(e, "pan_concha", D(0)), 0, "a full 7-day bowl");
  assert.equal(e.inv.pan_concha, 2);
  e.pets.owned[0].through = D(-2); // missed two days
  assert.equal(k.feed(e, "pan_concha", D(0)), 1);
  assert.equal(e.pets.owned[0].through, D(0), "fed for today");
  e.pets.owned.push({ id: "fox", through: D(0) });
  e.pets.active = "fox";
  assert.equal(k.feed(e, "pan_concha", D(3)), 0, "a snack cannot revive a bought companion");
  e.pets.active = "bunny";
  assert.equal(k.feed(e, "pan_concha", D(30)), 1, "the starter can still eat a snack");
  assert.equal(e.pets.owned[0].through, D(30));
  assert.equal(e.carrots, 1000, "sharing never costs carrots");
});

test("old saves load: the shop state is made lazily and restocks by date", () => {
  const life = {}, e = eco();
  const v = k.view(life, e, "mercado", D(0), 8, false);
  assert.equal(v.open, true);
  assert.equal(v.visits, 0);
  assert.equal(v.keeper.name, "Don Memo");
  assert.ok(v.greeting.en && v.greeting.es);
  assert.ok(life.shops && life.shops.day === D(0));
  life.shops.sold = { mercado: { chile: 12 } };
  assert.equal(k.line(life, e, "mercado", "chile", D(0), 8, false).why, "soldout");
  assert.equal(k.line(life, e, "mercado", "chile", D(1), 8, false).why, "", "a new day, a new stall");
});

test("app layer: open, buy, feed and events through POCO_APP (no DOM)", () => {
  const RealDate = Date;
  global.Date = class extends RealDate { getHours() { return 10; } };
  const S0 = { life: undefined }, e = eco({ carrots: 100 });
  let saves = 0;
  const events = [];
  globalThis.POCO_APP = { S: S0, ECO: () => e, today: () => D(0), save: () => saves++, toast: () => {}, bi: (en, es) => en + " · " + es };
  const off = S.onChange((ev) => events.push(ev.type + ":" + ev.shop + ":" + ev.item));
  try {
    assert.equal(S.isOpen("cafe"), true);
    assert.equal(S.list("es").length, 4);
    assert.equal(S.list().length, 10);
    assert.equal(S.why("cafe", "cafe_lemonade"), "");
    const r = S.buy("cafe", "cafe_lemonade");
    assert.equal(r.ok, true);
    assert.equal(e.carrots, 92);
    assert.equal(saves, 1);
    assert.ok(S.has("cafe_lemonade"));
    assert.equal(S.visits("cafe"), 1);
    assert.ok(S0.life.shops, "S.life.shops made lazily");
    assert.equal(S.feed("cafe_lemonade"), 1);
    assert.deepEqual(events, ["buy:cafe:cafe_lemonade", "feed:null:cafe_lemonade"]);
    assert.equal(S.open("cafe"), null, "no document: no sheet");
    assert.equal(S.tools().length, 5);
    POCO_APP.S.life.shops.visits.hardware = 0;
    globalThis.POCO_JOBS = { locked: () => true };
    assert.equal(S.isOpen("cafe"), false);
    assert.equal(S.buy("cafe", "cafe_cookie").why, "taxes");
  } finally { off(); delete globalThis.POCO_APP; delete globalThis.POCO_JOBS; global.Date = RealDate; }
});
