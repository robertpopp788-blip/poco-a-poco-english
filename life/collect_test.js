/* Tests for life/collect.js (collections and the museum).
   Part 1 runs the script alone with a small fake app. Part 2 (when jsdom is found) loads the real app from index.html
   and checks the module there: fish from S.eco.fish, saving, titles, and that no carrots ever change.
   Run: node life/collect_test.js   (exits 1 on any failure; jsdom from NODE_PATH or dev/node_modules) */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; if (!cond || process.env.VERBOSE) console.log((cond ? "  ok   " : "  FAIL ") + msg); };
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;

/* ---------- part 1: the module alone ---------- */
function fresh(side, S) {
  const events = [];
  class CustomEvent { constructor(type, o) { this.type = type; this.detail = o && o.detail; } }
  S = S || { eco: { carrots: 7, total: 7, fish: {}, inv: {} } };
  let saves = 0;
  const window = { dispatchEvent: (e) => events.push(e), POCO_APP: { S, save: () => saves++, ECO: () => S.eco, side: () => side, today: () => "2026-12-19" } };
  const ctx = vm.createContext({ window, CustomEvent, console, globalThis: {} });
  ctx.globalThis = ctx; // world/catalog.js sets globalThis.ISLAND_CATALOG
  vm.runInContext(fs.readFileSync(path.join(ROOT, "world", "catalog.js"), "utf8"), ctx);
  window.ISLAND_CATALOG = ctx.ISLAND_CATALOG;
  vm.runInContext(fs.readFileSync(path.join(ROOT, "util.js"), "utf8"), ctx); // as index.html: util.js (gx, the player's gender) first
  window.POCO_UTIL = ctx.POCO_UTIL;
  for (const f of ["util.js", "collect.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, "life", f), "utf8"), ctx);
  return { C: window.POCO_LIFE_COLLECT, S, events, saves: () => saves, window };
}

console.log("Catalogs");
{
  const { C } = fresh("en");
  const n = (k) => C.catalog(k).length;
  ok(n("beach") === 20 && n("fossil") === 15, `20 beach finds, 15 fossils (${n("beach")}/${n("fossil")})`);
  ok(n("fish") === 10 && n("deep") === 10, `the existing 10 pier fish and 10 deep-sea catches (${n("fish")}/${n("deep")})`);
  for (const kind of C.KINDS) {
    const list = C.catalog(kind), ids = list.map((x) => x.id);
    ok(new Set(ids).size === ids.length, `${kind}: ids are unique`);
    for (const x of list) {
      const where = `${kind}:${x.id}`;
      if (!(x.en && x.es && C.RARITY[x.rarity])) ok(false, `${where}: needs en, es and a rarity`);
      const f = x.fact || {};
      if (!(f.en && f.es && /[.!?]$/.test(f.en) && /[.!?]$/.test(f.es))) ok(false, `${where}: needs a fact in English and Spanish`);
      if (/Every fish in the sea has its own story/.test(f.en)) ok(false, `${where}: has only the generic fish fact`);
      const all = [x.en, x.es, f.en, f.es].join(" ");
      if (EMOJI.test(all)) ok(false, `${where}: emoji`);
      if (/\b(vosotros|vuestr|sois)\b/i.test(f.es)) ok(false, `${where}: vosotros in the Spanish fact`);
    }
    ok(true, `${kind}: names, rarity and facts checked`);
  }
  for (const it of C.catalog("fossil")) if (!(it.pieces.length >= 1 && it.pieces.length <= 4)) ok(false, `fossil ${it.id}: 1-4 pieces`);
  ok(C.catalog("fossil").some((f) => f.pieces.length === 4) && C.catalog("fossil").filter((f) => f.pieces.length > 1).length >= 6, "several fossils are put together from pieces (T. rex from 4)");
  for (const kind of ["beach", "fossil"]) {
    const r = C.catalog(kind).map((x) => x.rarity);
    ok(["common", "uncommon", "rare", "legendary"].every((k) => r.includes(k)), `${kind}: every rarity is used`);
  }
}

console.log("Spawn tables");
{
  const { C } = fresh("en");
  const gaps = [];
  for (const isl of C.ISLANDS) for (const season of C.SEASONS) for (const phase of C.PHASES) {
    const t = C.spawnTable(isl, phase, { season });
    if (t.beach.length < 3) gaps.push(`${isl} ${season} ${phase}: ${t.beach.length} beach finds`);
    if (t.fossil.length < 3) gaps.push(`${isl} ${season} ${phase}: ${t.fossil.length} fossils`);
  }
  ok(!gaps.length, "every island, season and time of day has at least 3 beach finds and 3 fossils" + (gaps.length ? ": " + gaps.slice(0, 6).join("; ") : ""));
  const reach = {};
  for (const isl of C.ISLANDS) for (const season of C.SEASONS) for (const phase of C.PHASES) {
    const t = C.spawnTable(isl, phase, { season });
    for (const k of ["beach", "fossil"]) t[k].forEach((x) => (reach[k + ":" + x.id] = 1));
  }
  ok(["beach", "fossil"].every((k) => C.catalog(k).every((x) => reach[k + ":" + x.id])), "every beach find and fossil can show up somewhere");
  ok(C.spawnTable("en", { phase: "dusk", isNight: true }, { season: "summer" }).phase === "dusk" && C.spawnTable("en", 23, { season: "summer" }).phase === "night", "time can be a phase, the island clock snapshot or an hour");
  ok(C.spawnTable("en", "day", { date: "2026-07-04T12:00:00" }).season === "summer" && C.seasonOf(new Date(2026, 11, 19)) === "winter", "the season comes from the date");
  ok(C.spawnTable("house", "day").beach.length === 0, "nothing to catch indoors");
  let seq = 0; const rnd = () => ((seq = (seq * 9301 + 49297) % 233280) / 233280);
  const counts = {};
  for (let i = 0; i < 4000; i++) { const r = C.roll("beach", "es", "night", { season: "summer", random: rnd }); counts[r.rarity] = (counts[r.rarity] || 0) + 1; }
  ok(counts.common > counts.rare && counts.rare > (counts.legendary || 0) && counts.legendary > 0, `roll: common > rare > legendary (${JSON.stringify(counts)})`);
}

{
  const { C } = fresh("en", { eco: {fish:{}}, life: {collect: {
    bag: {"bug:ladybug":3, "beach:pearl":1}, found: {"bug:ladybug":"2025-01-01"},
    donated: {"bug:ladybug":"2025-01-02"}, title:"bug_expert", rewards: {"title:bug_expert":"2025-01-02"}
  }} });
  ok(!C.has("bug","ladybug") && !C.donated("bug","ladybug") && !C.found("bug","ladybug"), "retired finds are ignored");
  ok(C.bag().length === 1 && C.has("beach","pearl") && C.museum().length === 4, "old saves retain current items");
  ok(!C.title() && !C.title("bug_expert") && !C.checkRewards().length, "retired donations do not earn trophies");
}

console.log("Catching, the bag and the museum");
{
  const { C, S, events } = fresh("en");
  ok(!S.life, "an old save has no life state, and nothing is created until it's needed");
  ok(!C.has("beach", "scallop") && C.bag().length === 0, "the bag starts empty");
  const r1 = C.catch("beach", "scallop"), r2 = C.catch("beach", "scallop");
  ok(r1.ok && r1.isNew && !r2.isNew && C.count("beach", "scallop") === 2 && C.has("beach", "scallop"), "catching twice: new the first time, 2 in the bag");
  ok(/You found a Scallop shell! · ¡Encontraste: Concha de vieira!/.test(r1.text), "the catch line is bilingual on the English side: " + r1.text);
  ok(S.life.collect.found["beach:scallop"] === "2026-12-19", "the first catch is dated");
  ok(C.catch("fish", "goby").ok === false && C.catch("beach", "unicorn").ok === false, "fish come from fishing; unknown things can't be caught");
  const miss = C.donate("beach", "conch");
  ok(!miss.ok && miss.reason === "missing" && /in your bag/.test(miss.line.text), "donating something you don't have: Alba says so");
  const d = C.donate("beach", "scallop");
  ok(d.ok && C.count("beach", "scallop") === 1 && C.donated("beach", "scallop"), "a donation takes one out of the bag");
  ok(d.line.text.includes("eyes") && d.line.text.includes("ojitos") && d.fact.en.includes("eyes"), "Alba answers with a real fact, in both languages");
  const dup = C.donate("beach", "scallop");
  ok(!dup.ok && dup.reason === "dup" && C.count("beach", "scallop") === 1, "one of each: a second scallop stays in your bag");
  ok(d.rewards.length === 1 && d.rewards[0].id === "first" && d.rewards[0].title.id === "junior", "the first donation earns a trophy and the Junior curator title");
  ok(C.title().id === "junior" && /Junior curator · Curadora junior/.test(C.title().text), "the first title is worn right away (the girl by default)");
  ok(events.some((e) => e.type === "poco:life-collect" && e.detail.type === "catch") && events.some((e) => e.detail.type === "donate") && events.some((e) => e.detail.type === "reward"), "events for catch, donate and reward");
  ok(S.eco.carrots === 7 && S.eco.total === 7, "no carrots from catching or donating");
}

console.log("Fossils come in pieces");
{
  const { C } = fresh("en");
  const a = C.catch("fossil", "trex:skull"), b = C.catch("fossil", "trex:skull");
  ok(a.ok && !a.assembled && a.have === 1 && a.of === 4 && b.dup, "a T. rex skull, then the same piece again (a duplicate)");
  ok(!C.has("fossil", "trex") && C.bag().some((x) => x.kind === "fossil-piece" && x.id === "trex" && x.n === 1), "a lone piece is in the bag as a piece, not as the fossil");
  const no = C.donate("fossil", "trex");
  ok(!no.ok && /all the pieces/.test(no.line.text), "Alba asks for all the pieces first");
  C.catch("fossil", "trex"); C.catch("fossil", "trex"); const last = C.catch("fossil", "trex");
  ok(last.assembled && last.isNew && C.has("fossil", "trex") && C.pieces("trex").have.length === 0, "the last missing pieces come one by one, and the T. rex is put together");
  ok(C.catch("fossil", "ammonite").assembled, "a one-piece fossil is whole right away");
  ok(C.donate("fossil", "trex").ok && !C.has("fossil", "trex"), "the T. rex goes to the fossil hall");
}

console.log("Fish and deep-sea catches");
{
  const { C, S } = fresh("en");
  ok(!C.donate("fish", "goby").ok, "no goby caught: nothing to give");
  S.eco.fish.goby = 3; S.eco.fish.blue_marlin = 1;
  ok(C.has("fish", "goby") && C.found("deep", "blue_marlin"), "the fish album's catches count");
  const g = C.donate("fish", "goby"), m = C.donate("deep", "blue_marlin");
  ok(g.ok && m.ok && S.eco.fish.goby === 3 && S.eco.fish.blue_marlin === 1, "donating fish keeps the album's counts");
  ok(/shrimp/.test(g.line.text) && /stripes/.test(m.line.text), "fish have their own facts");
  const hall = C.museum().find((h) => h.kind === "deep");
  ok(hall.total === 10 && hall.donated === 1 && hall.items.find((x) => x.id === "blue_marlin").donated, "the deep-sea hall shows 1 of 10");
}

console.log("Finishing the museum");
{
  const { C, S } = fresh("en");
  for (const kind of ["beach"]) for (const it of C.catalog(kind)) C.catch(kind, it.id);
  for (const it of C.catalog("fossil")) for (const p of it.pieces) C.catch("fossil", it.id + ":" + p);
  for (const it of C.catalog("fish").concat(C.catalog("deep"))) S.eco.fish[it.id] = 1;
  const got = [];
  for (const kind of C.KINDS) for (const it of C.catalog(kind)) { const r = C.donate(kind, it.id); if (!r.ok) ok(false, `donate ${kind}:${it.id}: ${r.reason}`); got.push(...r.rewards.map((x) => x.id)); }
  ok(got.slice().sort().join() === "beach,deep,everything,first,fish,forty,fossils,ten" && got[0] === "first" && got[got.length - 1] === "everything", "every trophy, each once (first first, the whole museum last): " + got.join());
  ok(C.trophies().every((t) => t.got) && C.checkRewards().length === 0, "all trophies stamped; checking again gives nothing new");
  ok(C.titles().length === 7 && C.title("grand").id === "grand" && C.title("nope") === false, "7 titles to choose from; an unknown one can't be worn");
  ok(C.decorations().every((x) => x.got), "every decoration unlocked");
  ok(C.museum().every((h) => h.donated === h.total), "every hall is full");
  ok(S.eco.carrots === 7 && S.eco.total === 7, "still no carrots");
  ok(C.bag().length === 0, "the bag is empty again");
}

console.log("Languages");
{
  for (const side of ["geo", "es"]) {
    const { C } = fresh(side);
    const r = C.catch("beach", "pearl"), d = C.donate("beach", "pearl");
    ok(r.text === "You found a Pearl!" && !/ · |¿|¡/.test(d.line.text) && C.name("beach", "scallop") === "Scallop shell", `${side} side: English only (${d.line.text.slice(0, 40)}...)`);
  }
  const { C } = fresh("en");
  ok(C.name("beach", "scallop") === "Scallop shell · Concha de vieira" && C.rarityName("rare") === "Rare · Raro", "English side: both languages");
  const hello = C.curatorSays(null, null, "hello");
  ok(hello.en && hello.es && C.CURATOR.en === "Alba" && C.CURATOR.id === "owl_curator", "the curator, Alba the owl, greets you");
}

/* ---------- part 2: inside the real app (jsdom) ---------- */
(async () => {
  let JSDOM;
  try { ({ JSDOM } = require("jsdom")); } catch (e) { try { ({ JSDOM } = require(path.join(ROOT, "dev", "node_modules", "jsdom"))); } catch (e2) { JSDOM = null; } }
  if (!JSDOM) { console.log("(jsdom not found: skipping the real-app part)"); }
  else {
    console.log("In the real app");
    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime)\.js$/.test(f));
    ok(scripts.includes("life/collect.js"), "index.html loads life/collect.js");
    ok(html.includes('<script src="life/collect.js"></script>'), "index.html lists it (sw.js caches what index.html lists)");
    const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
    const w = dom.window, errs = [];
    w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
    w.localStorage.setItem("pocoapoco.side", "en");
    w.localStorage.setItem("pocoapoco.v1", JSON.stringify({ v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] },
      skills: {}, items: {}, days: {}, sorted: {}, para: {}, eco: { carrots: 12, total: 12, fish: { koi: 2 } } }));
    w.addEventListener("error", (e) => errs.push(e.message));
    scripts.forEach((f) => { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } });
    const C = w.POCO_LIFE_COLLECT, A = w.POCO_APP;
    ok(!errs.length, "the app loads" + (errs.length ? ": " + errs.slice(0, 3).join(" | ") : ""));
    ok(C && typeof C.catch === "function" && typeof C.spawnTable === "function", "window.POCO_LIFE_COLLECT is there");
    if (C) {
      ok(C.catalog("fish").length === (A.lib && w.POCO_SHOP ? w.POCO_SHOP.fish.length : 10), "the fish list comes from the shop");
      ok(!A.S.life || !A.S.life.collect, "an old save loads without life state");
      let seen = null; w.addEventListener("poco:life-collect", (e) => { seen = e.detail; });
      C.catch("beach", "scallop");
      const saved = JSON.parse(w.localStorage.getItem("pocoapoco.v1"));
      ok(saved.life && saved.life.collect && saved.life.collect.bag["beach:scallop"] === 1, "a catch is saved in S.life.collect");
      ok(seen && seen.type === "catch" && seen.id === "scallop", "the window event fires");
      const d = C.donate("fish", "koi");
      ok(d.ok && /two hundred years/.test(d.line.text) && A.ECO().fish.koi === 2, "a koi from the fish album goes to the aquarium");
      ok(A.ECO().carrots === 12, "carrots untouched");
      ok(C.title().id === "junior", "the first title is on");
    }
  }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
