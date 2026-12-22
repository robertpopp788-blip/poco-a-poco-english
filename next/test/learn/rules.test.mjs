/* The ported learning rules against the real v90 app: same questions, same verdicts, same schedule, same carrots.
   Run: node next/test/learn/rules.test.mjs */
import { createRequire } from "node:module";
import * as K from "../../src/learn/player/check.js";
import * as Q from "../../src/learn/player/schedule.js";
import * as Pay from "../../src/learn/player/pay.js";
const load = createRequire(import.meta.url)("./v90.cjs");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("  FAIL " + m); } };
const eq = (a, b, m) => { const x = JSON.stringify(a), y = JSON.stringify(b); ok(x === y, `${m}\n     port ${x?.slice(0, 200)}\n     v90  ${y?.slice(0, 200)}`); };
const seeded = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
const R = seeded(7);

const sk = { ptr: 0, load: 3, good: 0, hist: [] };
const seed = () => ({ v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] },
  skills: Object.fromEntries(Q.ALL_SKILLS.map((k) => [k, { ...sk }])), items: {}, days: {}, sorted: {}, para: {}, eco: { carrots: 0, total: 0 },
  es: { started: "2026-01-01", level: 1, skills: Object.fromEntries(Q.ALL_SKILLS.map((k) => [k, { ...sk }])), days: {}, sorted: {}, para: {} } });

for (const side of ["en", "es"]) {
  const { w, A } = load(side, seed());
  const es = side === "es", C = A.C;
  const content = Q.prepContent({ ...JSON.parse(JSON.stringify({ vocab: C.vocab, grammar: C.grammar, reading: C.reading, speaking: C.speaking })) }, es ? w.ES_PARAS : w.PARAS, es);
  eq(content.translate.map((t) => [t.id, t.text, t.model, t.i]), C.translate.map((t) => [t.id, t.text, t.model, t.i]), side + " translate items");

  // verdicts: right answers, typos, missing accents, other words, junk
  const mangle = (s) => { const i = Math.floor(R() * s.length), k = R(); return k < 0.3 ? s : k < 0.5 ? s.slice(0, i) + s.slice(i + 1) : k < 0.65 ? s.slice(0, i) + "x" + s.slice(i) : k < 0.75 ? s.toUpperCase() + "!" : k < 0.85 ? K.deaccent(s) : k < 0.92 ? "to " + s : s.split(" ")[0]; };
  let n = 0;
  for (const it of C.grammar) for (const base of it.a.concat(it.d, it.full)) for (let k = 0; k < 3; k++) {
    const x = mangle(base); n++;
    eq(K.checkTyped(x, it.a, false), A.checkTyped(x, it.a, false), `checkTyped ${x} / ${it.a}`);
    eq(K.checkEs(x, it.a), A.checkEs(x, it.a), `checkEs ${x} / ${it.a}`);
  }
  for (const it of C.speaking) for (let k = 0; k < 3; k++) {
    const x = mangle(it.text).split(" ").filter(() => R() > 0.15).join(" "), t = K.wordsIn(it.text, side);
    eq(K.alignWords(t, K.wordsIn(x, side)), A.alignWords(es ? A.wordsEs(it.text) : A.wordsOf(it.text), es ? A.wordsEs(x) : A.wordsOf(x)), "alignWords " + x);
  }
  for (const v of C.vocab.slice(0, 300)) eq(K.esAnswers(v.es, true), A.esAnswers(v.es, true), "esAnswers " + v.es);
  for (const g of C.grammar) { eq(K.cleanFull(g), A.cleanFull(g), "cleanFull"); eq(K.hintOf(g), A.hintOf(g), "hintOf"); }
  console.log(`${side}: ${n} typed answers compared`);

  // 60 days of lessons: the same luck must give the same questions, the same boxes and the same carrots on both sides
  const S = JSON.parse(JSON.stringify(A.S));
  const prog = Q.fixProg(es ? S.es : S, content), RealDate = Date;
  let day = 0, rounds = 0, asked = 0;
  const shift = (D) => class extends D { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + day * 864e5); } static now() { return RealDate.now() + day * 864e5; } };
  const WD = w.Date;
  for (day = 0; day < 60; day += 1 + Math.floor(R() * 2)) {
    globalThis.Date = shift(RealDate); w.Date = shift(WD);
    for (const skill of ["grammar", "translate", "speaking", "vocab"]) for (const mode of R() < 0.3 ? ["normal", "extra"] : R() < 0.2 ? ["normal", "practice"] : ["normal"]) {
      const luck = Math.floor(R() * 1e9);
      Math.random = seeded(luck); w.Math.random = seeded(luck);
      const a = Q.buildQueue(S, prog, content, skill, mode), b = A.buildQueue(skill, mode);
      const flat = (q) => q.map((x) => [x.it.id, x.isNew, !!x.practice]);
      eq(flat(a), flat(b), `day ${day} ${skill} ${mode} queue`);
      let right = 0; const good = R() < 0.6 ? 0.92 : 0.5;
      a.forEach((x, i) => { const yes = R() < good, hard = R() < 0.05; if (yes) right++; asked++;
        if (skill === "grammar") { const s1 = S.items[x.it.id]; eq(Q.grammarMode(x, s1, false), A.grammarMode(b[i], A.S.items[x.it.id]), "ladder"); }
        Q.record(S, prog, skill, x.it, yes, x.practice, hard); A.record(skill, b[i].it, yes, !!b[i].practice, hard); });
      const acc = a.length ? right / a.length : 1, nNew = a.filter((x) => x.isNew).length;
      if (mode === "normal") eq(Q.overload(prog, skill, acc), A.overload(skill, acc), "overload");
      const before = A.S.eco.carrots, got = Pay.payLesson(S, side, skill, acc, mode, nNew); A.lessonReward(skill, acc, mode, nNew);
      eq(got.n, A.S.eco.carrots - before, `day ${day} ${skill} ${mode} pay`);
      rounds++;
    }
  }
  globalThis.Date = RealDate; w.Date = WD;
  eq(S.items, A.S.items, side + " items after 60 days");
  eq(prog.skills, A.P().skills, side + " skills after 60 days");
  eq(S.eco.carrots, A.S.eco.carrots, side + " purse after 60 days");
  console.log(`${side}: ${rounds} rounds, ${asked} questions over 60 days`);
  w.close();
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
