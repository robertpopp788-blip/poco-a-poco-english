// node gender_test.js
// Spanish that speaks to the player follows the island character (pocoapoco.me, util.js gx): a girl hears
// "¡Bienvenida!", "amiga", "Querida", "Curadora"; a boy hears "¡Bienvenido!", "amigo", "Querido", "Curador".
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");
let passed = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); passed++; console.log("  ok   " + msg); };
// The character this phone plays, as app.js keeps it.
const as = (who) => { globalThis.window = { localStorage: { getItem: (k) => (k === "pocoapoco.me" ? who : null) } }; };

const U = require("./util.js");
as("girl");
ok(U.gx("¡Bienvenid{o|a}!") === "¡Bienvenida!" && U.gx("tan {buen amigo|buena amiga}") === "tan buena amiga" && U.gx("catador{|a}") === "catadora", "gx: a girl gets the feminine form");
as("boy");
ok(U.gx("¡Bienvenid{o|a}!") === "¡Bienvenido!" && U.gx("tan {buen amigo|buena amiga}") === "tan buen amigo" && U.gx("catador{|a}") === "catador", "gx: a boy gets the masculine form");
as(null);
ok(U.gx("Querid{o|a}") === "Querida", "gx: no character saved yet means the girl, as app.js me()");
ok(U.gx("Hola, {player}.") === "Hola, {player}." && U.gx(7) === 7, "gx leaves other braces and non-text alone");

// Villagers (life/npc.js): the first meeting, their own lines, the name fallback and the letter.
require("./world/catalog.js");
const { create } = require("./life/npc.js");
function villagers(who, name = "Ana") {
  as(who);
  const S = { settings: { name }, eco: { carrots: 50, inv: {}, kitchen: { seen: {}, known: [], cooked: {} } }, days: {}, items: {} };
  const N = create({ S: () => S, eco: () => S.eco, today: () => "2026-12-19", hour: () => 10, save() {}, side: () => "en", bi: (en, es) => `${en} · ${es}`, random: () => 0 });
  N.register({ id: "tito", name: "Tito", lines: { greeting: [{ en: "Hello, friend!", es: "¡Hola, amig{o|a}!" }] } });
  return { N, S };
}
for (const [who, welcome, friend] of [["girl", "¡Bienvenida!", "¡Hola, amiga!"], ["boy", "¡Bienvenido!", "¡Hola, amigo!"]]) {
  const { N } = villagers(who);
  const intro = N.talk("tito").text;
  ok(intro.includes(welcome) && !intro.includes("{"), `${who}: the first meeting says ${welcome}`);
  let said = "";
  for (let i = 0; i < 6 && !said.includes("Hola, amig"); i++) said = N.talk("tito").text;
  ok(said.includes(friend), `${who}: a villager's own line says ${friend}`);
  const nameless = villagers(who, "").N;
  nameless.register({ id: "pip", name: "Pip" });
  const t = nameless.talk("pip").text;
  ok(t.includes(who === "girl" ? "Tú debes ser amiga" : "Tú debes ser amigo"), `${who}: without a name the player is "${who === "girl" ? "amiga" : "amigo"}"`);
}
const shared = JSON.stringify(villagers("girl").N.LINES);
ok(/Bienvenid\{o\|a\}/.test(shared) && /\{un amigo\|una amiga\}/.test(shared) && /amig\{os\|as\}/.test(shared) && /desvelad\{o\|a\}/.test(shared), "the shared villager lines carry the {o|a} forms");
// The letter a villager writes at six hearts.
for (const [who, dear] of [["girl", "Querida Ana: gracias por ser tan buena amiga."], ["boy", "Querido Ana: gracias por ser tan buen amigo."]]) {
  const { N, S } = villagers(who);
  N.talk("tito");
  for (let d = 0; d < 80 && !(S.life && S.life.npc && S.life.npc.mail.length); d++) N.thank("tito", 20);
  const mail = (S.life && S.life.npc && S.life.npc.mail) || [];
  ok(mail.length && mail[0].es.startsWith(dear), `${who}: the six-heart letter starts "${dear.split(":")[0]}"`);
}

// The museum (life/collect.js): Alba's welcome and the titles.
function museum(who) {
  as(who);
  const S = { eco: { carrots: 7, total: 7, fish: {}, inv: {} } };
  const win = { localStorage: globalThis.window.localStorage, dispatchEvent() {}, POCO_APP: { S, save() {}, ECO: () => S.eco, side: () => "en", today: () => "2026-12-19" } };
  const ctx = vm.createContext({ window: win, CustomEvent: class {}, console, globalThis: {} });
  ctx.globalThis = ctx;
  vm.runInContext(fs.readFileSync(path.join(__dirname, "world", "catalog.js"), "utf8"), ctx);
  win.ISLAND_CATALOG = ctx.ISLAND_CATALOG;
  vm.runInContext(fs.readFileSync(path.join(__dirname, "util.js"), "utf8"), ctx);
  win.POCO_UTIL = ctx.POCO_UTIL;
  for (const f of ["util.js", "collect.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "life", f), "utf8"), ctx);
  return win.POCO_LIFE_COLLECT;
}
for (const [who, hello, title] of [["girl", "Bienvenida al museo", "Curadora junior"], ["boy", "Bienvenido al museo", "Curador junior"]]) {
  const C = museum(who);
  ok(C.curatorSays(null, null, "hello").text.includes(hello), `${who}: the curator says "${hello}"`);
  const t = C.TITLES.captain.es;
  ok(t === "Capit{án|ana} de alta mar", "the titles carry the {o|a} forms");
  ok(C.TITLES && (who === "girl" ? /Capitana/ : /Capitán de/).test(U.gx(t)), `${who}: the deep-sea title reads ${U.gx(t)}`);
  ok(new RegExp(title).test(Object.values(C.TITLES).map((x) => U.gx(x.es)).join(", ")), `${who}: the first title reads ${title}`);
}

console.log(`${passed} passed, 0 failed`);
