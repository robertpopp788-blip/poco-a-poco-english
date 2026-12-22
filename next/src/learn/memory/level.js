/* The level check's rules, without the page. A level is still five questions (2 words, 3 grammar from different topics) and four
   right passes it, as in v90. It's quicker because it stops as soon as a level is decided: four right, or two misses.
   Someone new answers two or three questions, someone at B1 about thirteen. Words come before grammar, and the first question is a
   gift: a word that is nearly the same in both languages. It never counts against anyone. */
import { deaccent, bareEs } from "../es/check.js";
import { shuffle, optionSet, others } from "../es/items.js";

export const NEED = 4, OF = 5, TOP = 3;

const same = (it) => { const en = String(it.en).toLowerCase(), es = deaccent(bareEs(it.es)); return en.length >= 4 && !/[\s(/]/.test(en) && !/[\s(/]/.test(es) && (es === en || (es.slice(0, 5) === en.slice(0, 5) && Math.abs(es.length - en.length) <= 1)); };

export function questions(C, lvl, side, rng = Math.random) {
  const es = side === "es", learn = es ? "es" : "en", mine = es ? "en" : "es";
  const clean = (s) => String(s).replace(/\s*\([^)]*\)/g, "");
  const word = (it, gift) => { const { o, idx } = optionSet(clean(it[mine]), others(C.vocab, it, mine, 3, rng).map(clean), rng); return { kind: "word", id: it.id, prompt: it[learn], say: it[learn], o, idx, gift, know: it[learn], means: clean(it[mine]) }; };
  const words = shuffle(C.vocab.filter((x) => x.lvl === lvl), rng);
  const by = {};
  C.grammar.filter((x) => x.lvl === lvl).forEach((g) => (by[g.topic] = by[g.topic] || []).push(g));
  const gram = shuffle(Object.keys(by), rng).slice(0, 3).map((t) => {
    const it = by[t][Math.floor(rng() * by[t].length)], { o, idx } = optionSet(it.a[0], it.d, rng);
    return { kind: "gap", id: it.id, topic: t, prompt: it.s, say: it.full, o, idx, know: it.full };
  });
  const gift = lvl === 1 && words.find(same);
  return { gift: gift ? word(gift, true) : null, qs: words.filter((w) => w !== gift).slice(0, 2).map((w) => word(w)).concat(gram) };
}

/** const c = levelCheck(C, side); c.q is the question; c.answer(true | false | null for "new to me"); c.done, c.level, c.know,
    c.scores[level] = right answers, c.of[level] = how many were asked (the gift doesn't count) */
export function levelCheck(C, side, rng = Math.random) {
  const c = { lvl: 1, level: 1, asked: 0, right: 0, wrong: 0, know: [], scores: {}, of: {}, done: false, q: null, up: false, side };
  let set = questions(C, 1, side, rng), i = 0;
  c.q = set.gift || set.qs[0];
  c.answer = (ok) => {
    const q = c.q;
    c.asked++; c.up = false;
    if (ok) c.know.push(q);
    if (!q.gift) { if (ok) c.right++; else c.wrong++; i++; }
    if (!q.gift) { c.scores[c.lvl] = c.right; c.of[c.lvl] = c.right + c.wrong; }
    if (c.right >= NEED || c.wrong > OF - NEED) {
      const pass = c.right >= NEED;
      if (pass && c.lvl < TOP) { c.lvl++; c.up = true; c.right = c.wrong = i = 0; set = questions(C, c.lvl, side, rng); }
      else { c.done = true; c.level = c.lvl; c.passedTop = pass; c.q = null; return c; }
    }
    c.level = c.lvl; c.q = set.qs[i];
    return c;
  };
  /** Stopping early is fine: the level reached so far. */
  c.stop = () => { c.done = true; c.q = null; return c; };
  return c;
}
