// node --test life/npc_test.js
const test = require("node:test");
const assert = require("node:assert/strict");
require("../world/catalog.js");
const { create } = require("./npc.js");

function world(o = {}) {
  const w = { day: "2026-12-19", hour: 10, saves: 0, S: { settings: { name: "Ana" }, eco: { carrots: 50, inv: {}, kitchen: { seen: {}, known: [], cooked: {} } }, days: {}, items: {}, ...o.S } };
  let r = 0;
  w.N = create({
    S: () => w.S, eco: () => w.S.eco, today: () => w.day, hour: () => w.hour, save: () => w.saves++, side: () => o.side || "en",
    bi: o.en ? null : (en, es) => `${en} · ${es}`, random: o.random || (() => (r = (r * 9301 + 49297) % 233280) / 233280)
  });
  w.events = [];
  w.N.onChange((e) => w.events.push(e));
  w.next = (n = 1) => { const t = Date.parse(w.day + "T00:00:00Z") + n * 86400000; w.day = new Date(t).toISOString().slice(0, 10); };
  return w;
}

test("a villager needs only an id and a name; an unknown one still answers", () => {
  const w = world();
  w.N.register({ id: "tito", name: "Tito" });
  const r = w.N.talk("tito");
  assert.equal(r.topic, "intro");
  assert.match(r.text, /I'm Tito\. You must be Ana\. .* · .*Soy Tito\. Tú debes ser Ana/);
  assert.match(r.card, /data-npc="tito"/);
  assert.match(w.N.talk("nobody_here").text, /Nobody here/, "an unregistered id answers with its own name");
  assert.deepEqual(w.events.slice(0, 2).map((e) => e.type), ["meet", "talk"]);
});

test("English only off the English side, and no emojis anywhere", () => {
  const w = world({ en: true });
  const t = w.N.talk("rosa").text;
  assert.ok(!t.includes(" · ") && /Rosa/.test(t), t);
  const all = JSON.stringify(w.N.LINES) + JSON.stringify(w.N.villagers());
  assert.equal(/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(all), false);
});

test("talking raises friendship once a day; ten hearts at most", () => {
  const w = world();
  w.N.talk("hazel"); w.N.talk("hazel"); w.N.talk("hazel");
  assert.equal(w.N.points("hazel"), 3, "only the first talk of the day counts");
  for (let i = 0; i < 60; i++) { w.next(); w.N.talk("hazel"); }
  assert.equal(w.N.points("hazel"), 100);
  assert.equal(w.N.hearts("hazel"), 10);
  assert.equal(w.S.eco.carrots, 50, "friendship never makes carrots");
});

test("the line picker never says the same thing twice in a row", () => {
  const w = world();
  w.N.register({ id: "lia", name: "Lia", lines: { greeting: ["One", "Two", "Three"] } });
  const said = [];
  for (let i = 0; i < 40; i++) said.push(w.N.talk("lia").text);
  for (let i = 1; i < said.length; i++) assert.notEqual(said[i], said[i - 1], `talk ${i}: ${said[i]}`);
  assert.ok(said.includes("One") && said.includes("Two") && said.includes("Three"), "its own lines are used");
});

test("personality and own lines: own lines add to each other when registered twice", () => {
  const w = world();
  w.N.talk("gus");
  const v = w.N.villager("gus");
  assert.equal(v.lines.greeting.length, 2);
  w.N.register({ id: "gus", lines: { greeting: ["Sawdust everywhere."] } });
  assert.equal(w.N.villager("gus").lines.greeting.length, 3, "a folk module adds lines, it doesn't wipe the roster's");
  assert.equal(w.N.villager("gus").shop, "hardware");
});

test("time of day, weather and your progress show up in what they say", () => {
  const w = world({ S: { days: { "2026-12-17": {}, "2026-12-18": {}, "2026-12-19": {} }, items: Object.fromEntries(Array.from({ length: 12 }, (_, i) => ["w" + i, { box: 3 }])) } });
  w.N.register({ id: "kai", name: "Kai" });
  w.N.talk("kai");
  const topics = new Set();
  for (let i = 0; i < 80; i++) topics.add(w.N.talk("kai", { weather: "rain" }).topic);
  for (const t of ["greeting", "morning", "rain", "streak", "words"]) assert.ok(topics.has(t), t + " in " + [...topics]);
  w.hour = 23;
  const night = new Set();
  for (let i = 0; i < 40; i++) night.add(w.N.talk("kai").topic);
  assert.ok(night.has("night") && !night.has("morning"));
  const streak = (() => { for (let i = 0; i < 80; i++) { const r = w.N.talk("kai"); if (r.topic === "streak") return r.text; } })();
  assert.match(streak, /^3 days in a row/);
});

test("gifts: loved, liked, neutral, disliked; one a day; double on a birthday", () => {
  const w = world();
  w.S.eco.inv = { marigold: 3, tomato: 2, koi: 1, dish_bouquet: 1, carrots: 1 };
  w.N.talk("rosa");
  assert.equal(w.N.gift("rosa", "marigold").reaction, "love");
  assert.equal(w.N.points("rosa"), 13);
  assert.equal(w.N.gift("rosa", "marigold").reaction, "again", "one gift a day");
  assert.equal(w.S.eco.inv.marigold, 2);
  w.next(); assert.equal(w.N.gift("rosa", "tomato").reaction, "like", "produce is a liked category");
  w.next(); assert.equal(w.N.gift("rosa", "koi").reaction, "like");
  assert.equal(w.N.gift("rosa", "carrots").ok, false, "only dishes, produce, farm goods and gift goods");
  w.N.register({ id: "dee", name: "Dee", dislikes: ["dish"], birthday: "12-24" });
  w.day = "2026-12-24";
  const before = w.N.points("dee");
  assert.equal(w.N.gift("dee", "dish_bouquet").reaction, "dislike");
  assert.equal(w.N.points("dee"), before, "a dislike costs nothing");
  w.N.register({ id: "bo", name: "Bo", birthday: "12-24", loves: ["tomato"] });
  assert.equal(w.N.talk("bo").topic, "intro");
  w.N.gift("bo", "tomato");
  assert.equal(w.N.points("bo"), 3 + 20, "a birthday gift counts double");
  w.next(); w.day = "2027-12-24";
  assert.equal(w.N.talk("bo").topic, "birthday", "the first talk on the birthday");
  assert.deepEqual(w.S.life.npc.people.rosa.likes, ["marigold", "tomato", "koi"], "liked gifts are remembered for the Villagers page");
});

test("hearts unlock line sets, a photo, a letter, a discount and a recipe", () => {
  const w = world();
  w.N.register({ id: "lupita", recipe: "dish_flan" });
  for (let i = 0; i < 25; i++) { w.N.talk("lupita"); w.N.thank("lupita", 20); w.next(); }
  assert.equal(w.N.hearts("lupita"), 10);
  const kinds = w.events.filter((e) => e.type === "unlock" && e.id === "lupita").map((e) => e.kind);
  for (const k of ["lines", "photo", "letter", "discount", "recipe"]) assert.ok(kinds.includes(k), k);
  assert.equal(w.N.discount("panaderia"), 0.1);
  assert.equal(w.N.discount("cafe"), 0);
  assert.ok(w.S.eco.kitchen.known.includes("dish_flan"));
  assert.equal(w.N.mail().length, 1);
  assert.match(w.N.mail()[0].en, /Dear Ana.*Doña Lupita/);
  assert.equal(w.events.filter((e) => e.type === "unlock" && e.kind === "letter").length, 1, "each unlock once");
});

test("requests: bring what they ask for", () => {
  const w = world();
  w.N.talk("chuy");
  const r = w.N.request("chuy");
  assert.ok(r && r.n >= 1 && r.en, JSON.stringify(r));
  assert.equal(w.N.help("chuy").ok, false, "not without the items");
  w.S.eco.inv[r.item] = r.n + 1;
  const pts = w.N.points("chuy");
  assert.equal(w.N.help("chuy").ok, true);
  assert.equal(w.S.eco.inv[r.item], 1);
  assert.equal(w.N.points("chuy"), pts + 8);
  assert.equal(w.N.request("chuy"), null, "a rest day before the next request");
  w.next(2);
  assert.ok(w.N.request("chuy"));
  assert.equal(w.S.eco.carrots, 50);
});

test("old saves load, other life areas are left alone, shopping counts once a day", () => {
  const w = world({ S: { life: { shops: { visits: 3 } } } });
  w.N.talk("pip");
  assert.deepEqual(w.S.life.shops, { visits: 3 });
  assert.ok(w.S.life.npc.people.pip.met);
  w.N.shopped("cafe"); w.N.shopped("cafe");
  assert.equal(w.N.points("hazel"), 2);
  assert.ok(w.N.met().includes("hazel"));
  const blank = create({ S: () => null, eco: () => null, today: () => "2026-12-19" });
  assert.ok(blank.talk("rosa").text, "no app yet: still a line");
});
