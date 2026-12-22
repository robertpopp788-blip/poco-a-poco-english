/* Spanish checking and content, the review scheduler, helpings, Trouble board and level check. No page.
   Run: node next/test/es-memory_test.mjs   (exits 1 on any failure) */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import * as K from "../src/learn/es/check.js";
import * as I from "../src/learn/es/items.js";
import * as Q from "../src/learn/es/schedule.js";
import * as M from "../src/learn/memory/core.js";
import * as H from "../src/learn/memory/helpings.js";
import * as T from "../src/learn/memory/trouble.js";
import * as L from "../src/learn/player/spoken.js";
import patch from "../src/core/packs/es-patch.js";
import { meaningOf } from "../src/learn/es/meanings.js";
import { levelCheck, questions } from "../src/learn/memory/level.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);
let fails = 0, passes = 0;
const ok = (c, msg) => { if (c) passes++; else { fails++; console.log("  FAIL " + msg); } };
const section = (t) => console.log("\n" + t);
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const win = {}; const ctx = vm.createContext({ window: win, console });
["es/vocab", "es/grammar", "es/speaking", "es/reading", "es/paras", "es/content", "data", "words", "words2", "words3", "es/boards_lo", "es/boards_hi", "es/boards"].forEach((f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f + ".js"), "utf8"), ctx, { filename: f }));
const C = win.ES_CONTENT;
const before = JSON.parse(JSON.stringify({ g: C.grammar, v: C.vocab, hi: win.ES_BOARDS_HI, lo: win.ES_BOARDS_LO })); patch(win); // the remake's repairs, as core/packs/es.js lays them on
C.translate = win.ES_PARAS.map((p, n) => ({ id: "etp" + n, s: p.s }));
["vocab", "grammar", "reading", "speaking", "translate"].forEach((k) => C[k].forEach((it, i) => (it.i = i)));

section("The scheduler is v90's: its own tests pass on the moved file");
{
  // v90's test file, with its require("./memory.js") pointed at the new core.
  const src = fs.readFileSync(path.join(ROOT, "memory_test.js"), "utf8").replace(/process\.exit\([^)]*\);?/, "globalThis.__res = [passes, fails];");
  const log = []; const f = new Function("require", "console", src);
  f((p) => (p === "./memory.js" ? M : require(p)), { log: (x) => log.push(x) });
  ok(globalThis.__res[0] >= 60 && !globalThis.__res[1], `memory_test.js on core.js: ${globalThis.__res}` + log.filter((x) => /FAIL/.test(x)).join("\n"));
  // The same learner on both, day by day: the saved data must be identical.
  const old = require(path.join(ROOT, "memory.js")), a = old.newMem(), b = M.newMem();
  const decks = [0, 1, 2, 3].map((n) => ({ key: "d" + n, side: "geo", items: Array.from({ length: 8 + n * 9 }, (_, i) => `d${n}#${i}`) }));
  [[old, a], [M, b]].forEach(([X, m]) => {
    const r = rng(5), sm = X.sideMem(m, "geo");
    for (let d = 0; d < 60; d++) {
      const day = X.addD("2026-02-20", d), p = X.plan(m, decks, day, { budget: 5, spi: 6 }); X.noteDay(sm, m, decks, day, p);
      p.fit.forEach((x) => { const qs = X.buildCheck(m, x.deck, day, r), res = qs.map((q) => ({ id: q.id, canary: q.canary, ok: r() < 0.85 })); res.forEach((z) => X.seen(m, z.id, { ok: z.ok, ms: 3000 + r() * 9000, day })); X.finishCheck(m, x.deck, res, day, X.levelCtx(m, "geo", sm, r, x.deck.key)); });
      const nx = decks[Math.floor(d / 9)]; if (nx && d % 3 === 0) { nx.items.forEach((id) => X.seen(m, id, { ok: r() < 0.95, ms: 4000, day })); X.learnRun(m, nx, { acc: 0.95, cover: 1, day }, X.levelCtx(m, "geo", sm, r, nx.key)); }
      X.clearedCheck(sm, m, decks, day);
    }
  });
  ok(JSON.stringify(a) === JSON.stringify(b) && Object.keys(a.items).length > 40, "60 days of the same learner save the same S.mem, byte for byte");
}

section("Checking Spanish (v90's rules)");
{
  const c = (v, w, adj) => K.checkEs(v, K.esAnswers(w, adj));
  ok(c("la casa", "la casa") === "ok" && c("casa", "la casa") === "ok" && c("CASA!", "la casa") === "ok", "the article, capitals and marks are optional");
  ok(c("esta", "está") === "accent" && c("nino", "el niño") === "accent", "a missing accent or ñ is right, but named");
  ok(c("computadira", "la computadora") === "close" && c("caso", "la casa") === "no", "one slip in a long word is close, in a short one it's a miss");
  ok(c("  ", "casa") === "empty" && c("preocupada", "preocupado", true) === "ok", "empty, and the feminine of an adjective");
  ok(K.accentMarks("adios", ["adiós"]).filter((x) => x[1]).map((x) => x[0]).join() === "ó", "the missed accent is the letter that gets marked");
  ok(K.accentMarks("nino", K.esAnswers("el niño")).map((x) => x[0]).join("") === "niño", "and the matched variant is shown");
  const by = (es) => C.vocab.find((v) => v.es === es);
  ok(K.esWordAnswers(by("la recámara")).includes("el cuarto") && K.esWordAnswers(by("el amigo")).includes("la amiga"), "variants from the English note count");
  ok(K.checkTyped("eat", K.enAnswers("to eat"), true) === "ok" && K.checkTyped("hi", K.enAnswers("hello / hi"), true) === "ok", "English answers: each choice, with or without to");
  let bad = 0, acc = 0;
  C.vocab.forEach((v) => { const a = K.esWordAnswers(v); a.forEach((x) => { if (K.checkEs(x, a) !== "ok") bad++; if (!["ok", "accent"].includes(K.checkEs(K.deaccent(x), a))) acc++; }); K.enAnswers(v.en).forEach((x) => { if (K.checkTyped(x, K.enAnswers(v.en), true) !== "ok") bad++; }); });
  C.grammar.forEach((g) => { g.a.forEach((x) => { if (K.checkEs(x, g.a) !== "ok") bad++; }); g.d.forEach((x) => { if (["ok", "accent"].includes(K.checkEs(x, g.a))) bad++; }); });
  ok(!bad && !acc, `every answer in the content is accepted, with and without accents, and no wrong option is (${bad}, ${acc})`);
  const agua = { en: "agua", g: "f", pos: "noun" };
  ok(K.boardArticle(agua) === "el" && K.articleNote("la agua", agua) === "el agua" && !K.articleNote("agua", agua) && !K.articleNote("un agua", agua), "the article note: el agua");
}

section("The same answers as v90's app.js");
{
  // v90's own functions, cut out of app.js and run next to ours.
  const app = fs.readFileSync(path.join(ROOT, "app.js"), "utf8"), from = app.indexOf("const normT ="), to = app.indexOf("/* ---------- spaced repetition");
  const v90 = new Function("isEs", "esc", app.slice(from, to) + "; return { checkEs, checkTyped, esAnswers, alignWords, wordsEs, normT };")(() => true, (x) => x);
  const r = rng(9); let diff = 0, n = 0;
  const spoil = (s) => { const k = Math.floor(r() * 5), i = Math.floor(r() * s.length); return k === 0 ? s : k === 1 ? K.deaccent(s) : k === 2 ? s.slice(0, i) + s.slice(i + 1) : k === 3 ? s.slice(0, i) + "x" + s.slice(i) : K.bareEs(s); };
  C.vocab.forEach((v) => { for (let k = 0; k < 6; k++) { const x = spoil(v.es), a = K.esAnswers(v.es, true); n++; if (v90.checkEs(x, v90.esAnswers(v.es, true)) !== K.checkEs(x, a)) diff++; } });
  C.speaking.forEach((s) => { const h = K.wordsEs(s.text).filter(() => r() > 0.2); if (JSON.stringify(v90.alignWords(v90.wordsEs(s.text), h)) !== JSON.stringify(K.alignWords(K.wordsEs(s.text), h))) diff++; });
  ok(n > 7000 && !diff, `${n} typed answers and every spoken sentence judged alike (${diff} differ)`);
}

section("The repairs to the content");
{
  const ids = (l) => l.map((x) => x.id).join(), all = JSON.stringify([C.grammar, C.vocab, C.reading, C.speaking, C.translate, win.ES_BOARDS_HI, win.ES_BOARDS_LO]);
  ok(ids(before.g) === ids(C.grammar) && ids(before.v) === ids(C.vocab), "every item keeps its id, so what is saved about it stays"); ok(!/oxxo|whatsapp|fortnight/i.test(all), "no brands, and American English");
  const words = (B) => Object.values(B).flatMap((l) => l.flatMap((b) => (b.w || []).map((r) => r[1]))).join(); ok(words(before.hi) === words(win.ES_BOARDS_HI) && words(before.lo) === words(win.ES_BOARDS_LO), "no Spanish word on a board changed: the save goes by it");
  const other = (l, was) => l.filter((x, i) => JSON.stringify({ ...x, i: 0 }) !== JSON.stringify({ ...was[i], i: 0 })).length, changed = other(C.grammar, before.g) + other(C.vocab, before.v); ok(changed === 3, `only what was meant to change did (${changed})`);
  const mole = C.grammar.find((x) => x.id === "eg3-0-2"); ok(/m[aá]s rico que ayer/.test(mole.s) && mole.a[0] === "está" && mole.full === mole.s.replace("___", "está") && /better today/.test(meaningOf(mole.id)), "the mole tastes better today: only está fits, and the English says so");
  ok(C.grammar.find((x) => x.id === "eg1-3-3").full === "Hay una tienda en la esquina." && meaningOf("eg1-3-3") === "There's a store on the corner.", "a store on the corner"); ok(Object.values(win.ES_BOARDS_HI).flat().some((b) => b.w.some((r) => r[1] === "quincena" && r[0] === "pay every two weeks")), "quincena is pay every two weeks");
}

section("Honest listening");
{
  const say = (t, h, l) => { const c = L.compareSpoken(t, h, l), n = L.spokenNote(c); return { c, n, told: n.diffs.map((d) => L.inWords(d)[0]).join(" ") }; };
  let x = say("Hola, mucho gusto.", "hola mucho susto"); ok(x.c.right === 2 && x.c.total === 3 && x.n.tier === "most" && x.told === "I heard “susto” where it says “gusto”.", "mucho susto is not mucho gusto: " + x.told);
  x = say("Quiero dos tacos de pastor, por favor.", "hoy no hay nadie aquí"); ok(x.c.right === 0 && x.n.tier === "none" && !x.n.diffs.length, "none right is called none, with no list of seven");
  x = say("Me gustan los tacos.", "me gusta los tacos"); ok(x.told === "I heard “gusta” where it says “gustan”.", "one letter can be a whole lesson"); x = say("Me llamo Ana.", "me Ana"); ok(x.told === "I didn't hear “llamo”.", "a word left out");
  for (const [t, h] of [["Había mucho tráfico.", "avia mucho trafico"], ["Tengo veinte años.", "tengo 20 años"], ["¿Nos vemos a las ocho en el café?", "nos vemos a las 8:00 en el café"], ["¿Por qué no vienes?", "porque no vienes"], ["Quiero un café.", "quiero 1 café"], ["Son treinta y cinco pesos.", "son 35 pesos"]]) ok(say(t, h).n.tier === "all", `what a phone can't help is forgiven: ${h}`);
  let bad = C.speaking.filter((s) => { const c = L.compareSpoken(s.text, K.deaccent(s.text).replace(/[^a-z0-9ñ\s]/g, "")); return c.right !== c.total || c.score !== 1 || c.words.length !== s.text.split(/\s+/).length; }); ok(!bad.length, "every sentence said as it is written comes through whole: " + bad.map((s) => s.id));
  bad = C.speaking.filter((s) => { const w = s.text.split(/\s+/), i = w.findIndex((v) => v.replace(/[^\p{L}]/gu, "").length > 3); if (i < 0) return false; const v = [...w]; v[i] = "zapato"; return w[i].toLowerCase().includes("zapato") ? false : L.compareSpoken(s.text, v.join(" ")).words[i][1] !== false; }); ok(!bad.length, "and one other word is always noticed, in its place: " + bad.map((s) => s.id));
  ok(!L.heardAll("tienes", "tiene hambre") && L.heardAll("tienes", "tú tienes hambre"), "a gap wants its own form"); ok(L.heardInGap("Nosotros ___ tacos los martes. (comer)", "comemos", "nosotros come tacos los martes") === "come", "and says what was heard in it");
  x = say("I work at a hotel.", "I walk at a hotel", "en"); ok(x.told === "I heard “walk” where it says “work”.", "English the same way"); ok(["it is 3 o'clock"].every((h) => say("It's three o'clock.", h, "en").n.tier === "all") && say("They're going to the store.", "their going to the store", "en").n.tier === "all" && say("I can't come.", "I cannot come", "en").n.tier === "all", "short forms, digits and words that sound alike");
  bad = [...win.CONTENT.speaking].filter((s) => L.compareSpoken(s.text, s.text.toLowerCase().replace(/[.,!?]/g, ""), "en").score !== 1); ok(!bad.length, "every English sentence comes through whole");
}

section("Translating into Spanish");
{
  const ways = win.ES_PARAS.flatMap((p) => p.s.map((s) => s[1].split(" | ").map((v) => v.trim()))); let bad = ways.filter((w) => w.some((v) => L.compareWritten(w, v).verdict !== "ok" || L.compareWritten(w, v.toLowerCase().replace(/[.,¿?¡!]/g, "")).verdict !== "ok")); ok(ways.length > 120 && !bad.length, `every accepted version of ${ways.length} sentences is right, without its marks too: ${bad[0]}`);
  bad = ways.filter((w) => !["ok", "accent"].includes(L.compareWritten(w, K.deaccent(w[0])).verdict)); ok(!bad.length, "a missing accent is right, and named"); const R = ["Me levanto a las seis todos los días.", "Todos los días me levanto a las seis."], v = (t, w = R) => L.compareWritten(w, t);
  ok(v("todos los dias me levanto a las 6").verdict === "accent" && v("todos los dias me levanto a las 6").model === R[1], "the nearest version is the one that is shown"); ok(v("Yo me levanto a las seis todos los días").verdict === "ok", "yo may be there or not");
  ok(v("Me levanta a las seis todos los días").verdict === "close" && v("Me levanta a las seis todos los días").words.find((x) => x[1] === "miss")[0] === "levanto", "another person of the verb is not right yet"); ok(v("Tengo dos hermanas y un hermano.", ["Tengo dos hermanos y una hermana."]).verdict === "no", "two sisters are not two brothers");
  const h = v("Tengo dos hermanas y un hermano.", ["Tengo dos hermanos y una hermana."]); ok(h.mine.filter((x) => !x[1]).map((x) => x[0]).join(" ") === "hermanas un hermano." && h.diffs[0].got === "hermanas" && h.diffs[0].want === "hermanos", "what is different is marked in hers too"); ok(!v("Yo me levanto a las seis todos los días").mine.some((x) => !x[1]), "and yo isn't");
  ok(v("Me lebanto a las seis todos los días.").words.find((x) => x[1] === "slip")?.[0] === "levanto", "a slip in a long word is called a slip"); ok(v("I get up at six").verdict === "no" && v("").verdict === "empty" && v("Tomo el autobús", ["Tomo el camión"]).verdict === "ok", "English isn't Spanish, nothing is nothing, autobús is camión");
}

section("Spanish content for the games");
{
  let bad = 0, verbs = 0;
  C.grammar.forEach((g) => { const t = I.tilesOf(g, rng(1)), words = t.bank.slice().sort((a, b) => a.i - b.i).map((x) => x.w); if (t.trap) words.pop(); if (!I.builtRight(g, words)) bad++; const v = I.verbOf(g); if (v) { verbs++; if (v.ends && (v.stem + v.ends[0] !== g.a[0] || v.ends.some((e) => !e))) bad++; } });
  ok(!bad, `every sentence can be built from its tiles, every ending joins its stem (${bad})`);
  ok(verbs > 100, `${verbs} items are verbs to conjugate`);
  const w = C.grammar.find((g) => g.s.startsWith("Mi hermano y yo ___")); ok(I.whoOf(w) === "y yo", "who does it: " + I.whoOf(w));
  const g = C.vocab.map(I.genderOf).filter(Boolean), of = (es) => I.genderOf(C.vocab.find((v) => v.es === es) || { es });
  ok(g.length > 350 && of("la mano").odd && of("el problema").odd && of("el agua").odd && !of("la casa").odd && !of("hacer"), `${g.length} nouns to sort, the exceptions known`);
  const lie = C.vocab.filter((v) => { const x = I.genderOf(v); return x && /Most words/.test(x.why) && ((x.art === "la") !== /a$/.test(K.deaccent(x.word.split(" ")[0]))); });
  ok(!lie.length, "the reason given is true for the word: " + lie.map((v) => v.es));
  const p = I.genderPick(C.vocab, 12, rng(3)); ok(p.length === 12 && new Set(p.map((x) => x.it.id)).size === 12 && p.filter((x) => x.g.art === "la").length >= 3 && p.filter((x) => x.g.art === "el").length >= 3, "a round of 12, both articles in it");
  ok(C.reading.every((s) => I.glossed(s).map((x) => x.t).join("") === s.text && I.glossed(s).filter((x) => x.en).length >= Object.keys(s.gloss).length), "stories cut into phrases lose nothing");
  ok(C.translate.length === win.ES_PARAS.length && C.translate.every((x) => I.pairsOf(x).every((q) => !/ \| /.test(q[0]))), "paragraphs line up sentence by sentence");
  const own = C.vocab.map(I.clozeOf).filter(Boolean); ok(own.length > 700 && own.every((x) => x.includes("___")), `${own.length} examples can hide their word`);
}

section("How an item is asked");
{
  const g = (box, o) => Q.grammarMode(o || {}, box == null ? null : { box }, true, rng(1));
  ok(g(null) === "choose" && g(0) === "build" && g(2) === "type" && g(3) === "say" && g(5, { retry: true }) === "choose" && Q.grammarMode({}, { box: 3 }, false) === "build", "grammar climbs: choose, build, type, say; no saying without a microphone");
  ok(Q.vocabMode({}, null) === "meet" && ["pick", "listen"].includes(Q.vocabMode({}, { box: 1 }, { speaks: true })) && Q.vocabMode({ check: true }, null) === "type", "a word is met before it is asked");
  ok(Q.speakStage({}, 0, true) === 0 && Q.speakStage({}, 2, true) === 1 && Q.speakStage({}, 5, true) === 2 && Q.speakStage({}, 5, false) === 0 && Q.speakPass(3) === 0.85, "speaking: repeat, read, from memory");
}

const deck = (key, n) => ({ key, side: "en", items: Array.from({ length: n }, (_, i) => `${key}#${i}`) });
section("Helpings");
{
  const day = "2026-05-20", decks = [deck("a", 24), deck("b", 24), deck("c", 24)];
  const S = { mem: M.newMem() }, m = S.mem, sm = M.sideMem(m, "en"); sm.spi = 5; sm.budget = 5;
  decks.forEach((d) => { d.items.forEach((id) => (m.items[id] = { s: 3, t: "2026-05-11", l: 0, n: 2 })); m.decks[d.key] = { side: "en", medal: 1, wob: 0, checks: 1, learned: "2026-05-01", next: "2026-05-14" }; });
  sm.days["2026-05-12"] = { act: true, plan: ["a"], kept: true };
  const p = H.today(S, m, sm, decks, "en", day);
  ok(p.back && p.fit.length === 1 && p.n === 12 && p.waiting === 2, `a week away with 36 answers waiting: today asks for ${p.n}, ${p.waiting} sets wait`);
  ok(H.minutes(p.secs) === 2, `and says ${H.minutes(p.secs)} min for 12 answers at 5 s of typing plus the time between them`);
  const qs = H.serve(S, m, p, day, rng(2)); ok(qs.length === 12 && new Set(qs.map((q) => q.id)).size === 12, "twelve questions, none twice");
  let end = null; qs.forEach((q) => { const e = H.answered(S, q.deck.key, q, true); if (e) end = e; });
  ok(end && end.res.length === 12 && !Object.keys(H.own(S).part).length, "the set's check is complete after the last one");
  M.finishCheck(m, decks[0], end.res, day, {}); M.clearedCheck(sm, m, decks, day);
  ok(sm.days[day].kept && sm.days[day].plan.length === 1, "that keeps the day, though more is waiting");
  const later = H.today(S, m, sm, decks, "en", day); ok(later.fit.length >= 1 && later.n >= 10, "going on is still possible");
  ok(H.split(36).join() === "12,12,12" && H.split(12).join() === "12" && H.split(13).join() === "7,6" && !H.split(0).length && H.split(23).join() === "12,11", "even helpings");
}
{
  // An everyday plan of two sets, stopped halfway and picked up again.
  const day = "2026-05-20", decks = [deck("a", 12), deck("b", 12)], S = { mem: M.newMem() }, m = S.mem, sm = M.sideMem(m, "en"); sm.spi = 4;
  decks.forEach((d) => { d.items.forEach((id, i) => (m.items[id] = i < 6 ? { s: 2, t: "2026-05-15", l: 0, n: 1 } : { s: 40, t: "2026-05-15", l: 0, n: 3 })); m.decks[d.key] = { side: "en", medal: 1, wob: 0, checks: 1, learned: "2026-05-01", next: day }; });
  sm.days["2026-05-19"] = { act: true };
  const p = H.today(S, m, sm, decks, "en", day), total = p.n;
  ok(!p.back && p.fit.length === 2 && p.helpings.length === 2 && total === 22, `two sets, ${p.helpings.join(" + ")} questions`);
  const q1 = H.serve(S, m, p, day, rng(4)); ok(q1[0].canary && q1[q1.length - 1].canary, "it starts and ends on something known");
  q1.slice(0, 5).forEach((q) => H.answered(S, q.deck.key, q, true));
  const p2 = H.today(S, m, sm, decks, "en", day), q2 = H.serve(S, m, p2, day, rng(8)), asked = new Set(q1.slice(0, 5).map((q) => q.id));
  ok(p2.n === total - 5 && q2.every((q) => !asked.has(q.id)), "stopped after five: the next helping goes on from there, nothing asked twice");
  ok(!H.serve(S, m, H.today(S, m, sm, decks, "en", "2026-05-21"), "2026-05-21", rng(1)).some((q) => q === undefined) && Object.values(H.own(S).part).every((x) => x.day === "2026-05-21"), "a new day starts its checks afresh");
  H.notePace(S, "en", sm, 14000); ok(H.perQuestion(S, "en", sm) > 7, "a slow answer moves the promised time up");
  ok(H.keepsFor({ s: 1 }) === 2 && H.tier({ s: 60, n: 3 }) === 4 && H.tier({ s: 1, n: 0 }) === 0 && H.span(23)[0] === "3 weeks" && H.span(1)[1] === "1 día" && H.span(80)[1] === "2 meses", "how long something keeps, in words");
}

section("Trouble board");
{
  const S = {}, US = "caps:us";
  ok(T.add(S, US, ["Vermont", "Nevada", "Vermont"]) === 2 && T.add(S, US, ["Nevada", "Maine"]) === 1 && T.ids(S, US).join() === "Vermont,Nevada,Maine", "adding, once each, in order");
  ok(T.remove(S, US, ["Maine", "Ohio"]) === 1, "taking off");
  T.seen(S, US, "Vermont", true); T.seen(S, US, "Vermont", true); T.seen(S, US, "Vermont", false); ok(T.run(S, US, "Vermont") === 0, "a miss starts the run again");
  [1, 2, 3].forEach(() => T.seen(S, US, "Vermont", true)); ok(T.ready(S, US).join() === "Vermont" && T.has(S, US, "Vermont"), "three in a row: ready, still on the board");
  ok(JSON.stringify(S.trouble) === JSON.stringify({ "caps:us": { ids: ["Vermont", "Nevada"], run: { Vermont: 3, Nevada: 0 } } }), "the saved shape is v90's");
  ok(T.isTrouble(S, "cu:Vermont") && !T.isTrouble(S, "ce:Vermont") && T.seen(S, US, "Ohio", true) === 0, "reviews see it as trouble");
  T.remove(S, US, ["Vermont", "Nevada"]); ok(!("caps:us" in S.trouble), "an empty board leaves nothing behind");
  T.add(S, "words:es", ["ws:a1:1:casa"]); ok(T.isTrouble(S, "ws:a1:1:casa") && T.memIdOf("caps:eu", "Moldova") === "ce:Moldova", "words have a board too");
}

section("The English of the sentences");
{
  const all = [...C.grammar, ...C.speaking], none = all.filter((x) => !meaningOf(x.id)), ask = all.filter((x) => /\?/.test(x.full || x.text) !== /\?/.test(meaningOf(x.id)));
  ok(all.length > 500 && !none.length, `every sentence has its English: ${none.map((x) => x.id)}`); ok(!ask.length, `questions stay questions: ${ask.map((x) => x.id)}`);
  ok(new Set(all.map((x) => meaningOf(x.id))).size > all.length - 8, "no two rows got mixed up"); ok(meaningOf("eg1-3-2") === "Are you hungry? Let's go eat." && meaningOf("nope") === "" && meaningOf("eg9-9-9") === "", "by item id");
}

section("Level check");
{
  const E = win.CONTENT, play = (C, side, knows, seed) => { const c = levelCheck(C, side, rng(seed)); let n = 0; while (!c.done && n++ < 40) c.answer(knows(c, n)); return c; };
  let worst = 0, beginner = 0;
  for (let s = 0; s < 40; s++) for (const [X, side] of [[C, "es"], [E, "en"]]) {
    const a = play(X, side, () => false, s), b = play(X, side, (c) => c.lvl < 2, s), d = play(X, side, () => true, s);
    if (a.level !== 1 || b.level !== 2 || d.level !== 3 || !d.passedTop) fails++, console.log("  FAIL level", side, a.level, b.level, d.level);
    worst = Math.max(worst, a.asked, b.asked, d.asked); beginner = Math.max(beginner, a.asked);
  }
  ok(beginner <= 3, `someone new answers at most ${beginner} questions`);
  ok(worst <= 13, `nobody answers more than ${worst}`);
  const g = levelCheck(C, "es", rng(1)); ok(g.q.gift, `it opens with a gift: ${g.q.prompt} = ${g.q.o[g.q.idx]}`);
  const ge = levelCheck(E, "en", rng(1)); ok(ge.q.gift, `and in English: ${ge.q.prompt} = ${ge.q.o[ge.q.idx]}`);
  for (let l = 1; l <= 3; l++) { const x = questions(C, l, "es", rng(l)); ok(x.qs.length === 5 && x.qs.slice(0, 2).every((q) => q.kind === "word") && x.qs.every((q) => new Set(q.o).size === q.o.length && q.o[q.idx]), `level ${l}: 2 words then 3 grammar, choices all different`); }
  // Four of five passes, three doesn't, exactly as v90.
  const c = levelCheck(C, "es", rng(3)); if (c.q.gift) c.answer(true); [true, false, true, true, true].forEach((x) => c.answer(x)); ok(c.lvl === 2 && c.scores[1] === 4, "four of five moves up");
  const d = levelCheck(C, "es", rng(3)); if (d.q.gift) d.answer(true); [true, true, true, false, false].forEach((x) => d.answer(x)); ok(d.of[1] === 5 && c.of[1] === 5, "each level knows how many it asked"); ok(d.done && d.level === 1 && d.scores[1] === 3, "three of five stays");
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
