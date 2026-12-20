/* Name it (life/name-it.js, life/name-it-words.js): words, what a tapped object is, answers, memory and carrots.
   Run from the repo root: node life/name-it_test.js   (the app part needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("  FAIL " + msg); } };
const section = (t) => console.log(t);

const N = require("./name-it.js"), D = require("./name-it-words.js");

section("Words");
{
  const keys = Object.keys(D.WORDS);
  ok(keys.length >= 150, `${keys.length} words`);
  for (const k of keys) {
    const [en, es] = D.WORDS[k];
    ok(en && /^(el|la|los|las) \S/.test(es), `${k}: Spanish has its article (${es})`);
    ok(!/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(en + es), `${k}: no emoji`);
  }
  const targets = [...Object.values(D.IDS), ...Object.values(D.PROPS), ...Object.values(D.PLACES).flatMap(Object.values), ...D.NODES.map((n) => n[1])];
  const missing = [...new Set(targets.filter((t) => !D.WORDS[t]))];
  ok(!missing.length, "every id, prop, place and node points at a word" + (missing.length ? ": " + missing : ""));
  const t = N.label("tree", "es"), e = N.label("bench", "en");
  ok(t.big === "el árbol" && t.small === "tree" && t.g === "m" && t.lang === "es-MX", "Spanish: el árbol, masculine, tree under it, es-MX voice");
  ok(e.big === "bench" && e.small === "la banca" && e.lang === "en-US", "English: bench, la banca under it, en-US voice");
  ok(N.label("flowers", "es").g === "f" && N.word("flowers").plural, "las flores: feminine plural");
  ok(N.learning("en") === "en" && N.learning("es") === "es" && N.learning("geo") === "es", "English side learns English; Spanish and Geography learn Spanish");
}

section("Every model in the GLBs has a word");
{
  const names = (f) => {
    const b = fs.readFileSync(path.join(ROOT, "world", f)), len = b.readUInt32LE(12);
    return JSON.parse(b.slice(20, 20 + len).toString()).nodes.map((n) => n.name || "");
  };
  // Parts (ears, arms, bodies, animation pivots) belong to their model.
  const part = /^(pet_(arm|body|earL|earR)|.*_anim$|.*_body$|sprinkler|crop_vanilla)/;
  for (const f of ["items.glb", "companions.glb", "characters.glb", "farms.glb", "kitchen.glb"]) {
    const unknown = names(f).filter((n) => !part.test(n) && /^(item|wear|pet|dish|crop|farm|player)_/.test(n) && !N.fromName(n));
    ok(!unknown.length, `${f}: every model resolves` + (unknown.length ? ": " + unknown.join(" ") : ""));
  }
  for (const f of ["island.glb", "geo.glb", "es.glb", "home.glb", "house.glb"]) {
    const unknown = names(f).filter((n) => n && !N.fromName(n) && !/^(bld_|door_|boat$|land_\d)/.test(n));
    ok(!unknown.length, `${f}: every node is a word, ground or a village chunk` + (unknown.length ? ": " + unknown.join(" ") : ""));
  }
  global.ISLAND_CATALOG || require(path.join(ROOT, "world", "catalog.js"));
  const skip = new Set(["land", "crew", "fields", "keepsakes"]);
  const loose = globalThis.ISLAND_CATALOG.items.filter((i) => !skip.has(i.cat) && !/^(wall|floor)_/.test(i.id) && !N.fromId(i.id));
  ok(!loose.length, "every catalog item has a word" + (loose.length ? ": " + loose.map((i) => i.id).join(" ") : ""));
  const spots = require(path.join(ROOT, "world", "src", "life", "name-it-spots.json"));
  ok(spots.kinds.every((k) => N.fromProp(k)), "every village prop kind has a word");
  ok(spots.en.length > 150 && spots.es.length > 100 && spots.geo.length > 150, `village props: en ${spots.en.length}, es ${spots.es.length}, geo ${spots.geo.length}`);
  ok(N.resolve([{ name: "Mesh" }, { name: "bld_reading", place: "translate" }], "es") === "library" && N.fromPlace("boat", "en") === "catamaran", "lesson buildings and the boat by their place");
  ok(N.fromName("island") === "ground" && N.fromName("paths") === "ground" && N.fromName("boards") === "ground", "ground still walks");
  ok(N.fromName("chunk_00") === "prop" && N.fromName("detail_meadow_0_1") === "prop", "village chunks are looked up by position");
  ok(N.fromName("crop_prickly_pear_ready") === "pricklypear" && N.fromName("dish_hot_chocolate") === "chocolate", "crops and dishes");
}

section("Answers");
{
  const c = (s, k, l) => N.check(s, k, l);
  ok(c("Tree", "tree", "en") === "ok" && c("the tree", "tree", "en") === "ok" && c("a bench", "bench", "en") === "ok", "English: case and a/the are fine");
  ok(c("lamppost", "streetlight", "en") === "ok", "English: other answers count");
  ok(c("houze", "house", "en") === "close" && c("dog", "house", "en") === "no" && c("  ", "house", "en") === "empty", "English: close, wrong, empty");
  ok(c("el árbol", "tree", "es") === "ok" && c("árbol", "tree", "es") === "ok", "Spanish: with or without the article");
  ok(c("arbol", "tree", "es") === "accent" && N.counts("accent"), "Spanish: a missing accent still counts, and is said");
  ok(c("la árbol", "tree", "es") === "article" && !N.counts("article"), "Spanish: the wrong article does not count");
  ok(c("las flores", "flowers", "es") === "ok" && c("los flores", "flowers", "es") === "article", "Spanish: plural articles");
  ok(c("una banca", "bench", "es") === "ok" && c("un banca", "bench", "es") === "article", "Spanish: un/una too");
  ok(c("refri", "fridge", "es") === "ok" && c("el pasto", "grass", "es") === "ok", "Spanish: Mexican words");
}

section("Memory and carrots in the real app");
{
  let JSDOM;
  try { ({ JSDOM } = require("jsdom")); } catch (e) { try { ({ JSDOM } = require(path.join(ROOT, "dev", "node_modules", "jsdom"))); } catch (e2) { JSDOM = null; } }
  if (!JSDOM) console.log("  (skipped: jsdom not found; set NODE_PATH to dev/node_modules)");
  else {
    const sk = { ptr: 0, load: 3, good: 0, hist: [] };
    const seed = () => ({ v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] },
      skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {}, eco: { carrots: 0, total: 0 } });
    const load = (side) => {
      const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
      const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends)\.js$/.test(f));
      ok(scripts.includes("life/name-it-words.js") && scripts.indexOf("life/name-it.js") > scripts.indexOf("life/name-it-words.js"), "index.html loads the words, then Name it");
      const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
      const w = dom.window;
      w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
      w.localStorage.setItem("pocoapoco.side", side);
      w.localStorage.setItem("pocoapoco.v1", JSON.stringify(seed()));
      const errs = [];
      scripts.forEach((f) => { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } });
      ok(!errs.length, side + ": the app loads" + (errs.length ? ": " + errs.join(" | ") : ""));
      return w;
    };
    const idx = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    ok(idx.includes('<script src="life/name-it-words.js"></script>') && idx.includes('<script src="life/name-it.js"></script>'), "index.html lists both files (sw.js caches what index.html lists)");

    const w = load("en"), L = w.POCO_LIFE_NAME_IT, S = () => w.POCO_APP.S, eco = () => w.POCO_APP.ECO();
    ok(L && L.link("tree", "en").board === false && L.link("window", "en").board && L.link("house", "en").lesson, "links: window is a board word, house a lesson word");
    ok(L.link("window", "es").board && L.link("tree", "es").lesson, "Spanish links: ventana on a board, el árbol in the lessons");
    L.tapped("tree"); L.tapped("tree");
    ok(S().life.nameIt.seen.tree === 2, "taps are counted in S.life.nameIt (made on first use)");
    ok(eco().carrots === 0, "tapping pays nothing");
    // A round of five: three new words right, one missed, one right again.
    let r = L.round("en", "en");
    const a1 = L.answer("tree", "en", true), a2 = L.answer("bench", "en", true), a3 = L.answer("window", "en", true), a4 = L.answer("lamp", "en", false), a5 = L.answer("tree", "en", true);
    ok(a1.fresh && a2.fresh && a3.fresh && !a4.fresh && !a5.fresh, "fresh: right for the first time only");
    [a1, a2, a3, a4, a5].forEach((a, i) => r.add(i !== 3, a.fresh));
    const item = S().mem.items["ni:en:tree"];
    ok(item && item.n >= 1 && S().mem.items["ni:en:lamp"].n === 0, "answers are memory items ni:en:<word> (right grows, wrong resets)");
    const board = Object.keys(S().mem.items).find((k) => /^we:a1:\d+:window$/.test(k));
    ok(board, "a board word also feeds its word board item (" + board + ")");
    const before = eco().carrots, html = r.finish();
    const paid = eco().carrots - before;
    ok(paid === 20 + Math.round(12 * 0.8) + 3 * 3 && /new material/.test(html), `a round with 3 new words pays the lesson rule: ${paid}`);
    ok(r.finish() === "" && eco().carrots === before + paid, "a round pays once");
    // The same words again: nothing new, so 1 carrot once a day, then 0.
    r = L.round("en", "en");
    for (const k of ["tree", "bench", "window", "tree", "bench"]) r.add(true, L.answer(k, "en", true).fresh);
    const b2 = eco().carrots; r.finish();
    ok(eco().carrots - b2 === 1, "a round of known words pays 1 (practice, once a day)");
    r = L.round("en", "en");
    for (const k of ["tree", "bench", "window", "tree", "bench"]) r.add(true, L.answer(k, "en", true).fresh);
    const b3 = eco().carrots; r.finish();
    ok(eco().carrots === b3, "and 0 the second time that day: nothing to farm");
    r = L.round("en", "en");
    for (const k of ["sofa", "kite"]) r.add(true, L.answer(k, "en", true).fresh);
    const b4 = eco().carrots;
    ok(r.finish() === "" && eco().carrots === b4, "a round stopped early pays nothing, even with new words");
    ok(S().life.nameIt.rounds === 4, "rounds are counted");

    const ws = load("es"), Ls = ws.POCO_LIFE_NAME_IT;
    const rs = Ls.round("es", "es");
    for (const k of ["tree", "bench", "window", "house", "door"]) rs.add(true, Ls.answer(k, "es", true).fresh);
    const c0 = ws.POCO_APP.ECO().carrots;
    ok(rs.finish() === "" && ws.POCO_APP.ECO().carrots === c0, "the Spanish side never pays carrots");
    ok(ws.POCO_APP.S.mem.items["ni:es:tree"], "but its answers are memory items ni:es:<word>");
    ok(/las flores|el árbol/.test(Ls.listHtml("es")) || Ls.listHtml("es") === "", "the word list draws");
    Ls.tapped("flowers");
    ok(/<b class="ni-f">las flores<\/b>/.test(Ls.listHtml("es")), "My words lists found words with their gender");
  }
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
