/* The lessons' rules against the real v90 app, side by side: same questions, same verdicts, same schedule, same carrots, over 60 days with
   the same luck. Then the sentences the games are made of: every grammar item can be built, picked and typed. */
import { createRequire } from "node:module";
import { load, check, finish } from "./lib.mjs";
import patch from "../src/core/packs/es-patch.js"; // the small repairs to the Spanish content are laid over v90's too
const v90 = createRequire(import.meta.url)("./learn/v90.cjs");
const same = (name, a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b); check(name, x === y, x === y ? "" : `\n   now ${x?.slice(0, 200)}\n   v90 ${y?.slice(0, 200)}`); };
const seeded = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
const GAME = { mc: "pick", tiles: "build", type: "type", say: "say" }; // what v90 called them
const R = seeded(7), SK = ["vocab", "grammar", "reading", "speaking", "translate"], RealDate = Date, realRandom = Math.random;
const prog = () => ({ started: "2026-01-01", level: 1, skills: Object.fromEntries(SK.map((k) => [k, { ptr: 0, load: 3, good: 0, hist: [] }])), days: {}, sorted: {}, para: {} });
const seed = () => ({ v: 1, ...prog(), settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] }, items: {}, eco: { carrots: 0, total: 0 }, es: prog() });

for (const side of ["en", "es"]) {
  const { w, A } = v90(side, seed()), es = side === "es", C = A.C; if (es) patch({ ES_CONTENT: C });
  const { mods: [St, An, Pr, Eco, ContentM, K], close } = await load(["src/core/state.js", "src/core/answers.js", "src/core/progress.js", "src/core/eco.js", "src/core/content.js", "src/learn/player/check.js"], { storage: { "pocoapoco.next.v1": seed(), "pocoapoco.next.side": side } });
  const content = ContentM.default; St.load(); await content.load(side); St.state.S = St.repair(JSON.parse(JSON.stringify(A.S)));
  const N = content.now(), S = St.state.S;
  for (const k of ["grammar", "speaking", "translate", "vocab"]) { const mended = new Set(side === "es" ? ["eg1-3-3", "eg3-0-2"] : []), of = (l) => l.map((t) => [t.id, t.i, mended.has(t.id) || t.text || t.s || t.en]); same(`${side} ${k} content`, of(N[k]), of(C[k])); } // two sentences are the remake's own (core/packs/es-patch.js)

  // verdicts: right answers, typos, missing accents, other words, junk
  const mangle = (s) => { const i = Math.floor(R() * s.length), k = R(); return k < 0.3 ? s : k < 0.5 ? s.slice(0, i) + s.slice(i + 1) : k < 0.65 ? s.slice(0, i) + "x" + s.slice(i) : k < 0.75 ? s.toUpperCase() + "!" : k < 0.85 ? An.deaccent(s) : k < 0.92 ? "to " + s : s.split(" ")[0]; };
  for (const it of C.grammar) for (const base of it.a.concat(it.d, it.full)) for (let k = 0; k < 3; k++) { const x = mangle(base); same(`checkTyped ${x} / ${it.a}`, An.checkTyped(x, it.a, false), A.checkTyped(x, it.a, false)); same(`checkEs ${x} / ${it.a}`, An.checkEs(x, it.a), A.checkEs(x, it.a)); }
  for (const it of C.speaking) for (let k = 0; k < 3; k++) { const x = mangle(it.text).split(" ").filter(() => R() > 0.15).join(" "); same("alignWords " + x, K.spoken(it.text, x, side).hit, es ? A.alignWords(A.wordsEs(it.text), A.wordsEs(x)) : A.alignWords(A.wordsOf(it.text), A.wordsOf(x))); }
  for (const v of C.vocab.slice(0, 300)) same("esAnswers " + v.es, An.esAnswers(v.es, true), A.esAnswers(v.es, true));
  for (const g of C.grammar) { same("cleanFull", K.cleanFull(g), A.cleanFull(g)); same("hintOf", K.hintOf(g), A.hintOf(g)); }

  // every grammar sentence can be built, and its trap is a wrong word
  for (const g of N.grammar) { const T = K.tilesOf(g, side); check(`${g.id} can be built: ${T.full}`, K.checkTiles(g, T.words, side) && !(T.trap && K.checkTiles(g, T.words.concat(T.trap), side)) && !g.d.includes(g.a[0])); }

  // 60 days of lessons with the same luck
  let day = 0, rounds = 0; const shift = (D) => class extends D { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + day * 864e5); } static now() { return RealDate.now() + day * 864e5; } }, WD = w.Date, setDate = (D) => Object.defineProperty(globalThis, "Date", { value: D, configurable: true, writable: true });
  for (; day < 60; day += 1 + Math.floor(R() * 2)) {
    setDate(shift(RealDate)); w.Date = shift(WD);
    for (const skill of ["grammar", "translate", "speaking", "vocab"]) for (const mode of R() < 0.3 ? ["normal", "extra"] : R() < 0.2 ? ["normal", "practice"] : ["normal"]) {
      const luck = Math.floor(R() * 1e9); Math.random = seeded(luck); w.Math.random = seeded(luck);
      const a = Pr.buildQueue(skill, mode), b = A.buildQueue(skill, mode), flat = (q) => q.map((x) => [x.it.id, x.isNew, !!x.practice]);
      same(`${side} day ${day} ${skill} ${mode}: the questions`, flat(a), flat(b));
      let right = 0; const good = R() < 0.6 ? 0.92 : 0.5;
      a.forEach((x, i) => { const yes = R() < good, hard = R() < 0.05; if (yes) right++; if (skill === "grammar") same("the ladder", K.grammarMode(x, S.items[x.it.id], false), GAME[A.grammarMode(b[i], A.S.items[x.it.id])]); Pr.record(skill, x.it, yes, x.practice, hard); A.record(skill, b[i].it, yes, !!b[i].practice, hard); });
      const acc = a.length ? right / a.length : 1, nNew = a.filter((x) => x.isNew).length;
      if (mode === "normal") same("overload", Pr.overload(skill, acc), A.overload(skill, acc));
      const before = A.S.eco.carrots, got = Eco.payLesson(skill, acc, mode, nNew); A.lessonReward(skill, acc, mode, nNew);
      same(`${side} day ${day} ${skill} ${mode}: the carrots`, got.amount, A.S.eco.carrots - before); rounds++;
    }
  }
  close(); setDate(RealDate); w.Date = WD; Math.random = realRandom;
  same(side + ": the schedule after 60 days", S.items, A.S.items); same(side + ": the skills", St.P().skills, A.P().skills); same(side + ": the purse", S.eco.carrots, A.S.eco.carrots);
  console.log(`${side}: ${rounds} rounds compared`); w.close();
}
finish(); process.exit(process.exitCode);
