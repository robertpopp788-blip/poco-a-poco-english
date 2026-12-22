/* Answer checking the lessons share. The word matching itself is core/answers.js; this adds what the games need on top: how much of
   a sentence was said, the tiles of a sentence, the grammar ladder, and "my answer should count" (v90's rules, unchanged). */
import { normT, lev, deaccent, wordsOf, wordsEs, alignWords } from "../../core/answers.js";
import { pick } from "../../core/progress.js";

/** Words of a sentence in lang "en" or "es", ready to compare. */
export const wordsIn = (s, lang) => (lang === "es" ? wordsEs(s) : wordsOf(s));
/** How much of a sentence was said: { hit: [bool per word], score: 0..1, chunks: [{ text, ok }] } - chunks are the written words. */
export function spoken(text, txt, lang) {
  const target = wordsIn(text, lang), hit = alignWords(target, wordsIn(txt, lang));
  let off = 0;
  const chunks = String(text).split(/\s+/).map((w) => {
    const n = wordsIn(w, lang).length, idx = [];
    for (let k = 0; k < n; k++) idx.push(off + k);
    off += n;
    return { text: w, ok: idx.every((k) => hit[k]) };
  });
  return { hit, score: target.length ? hit.filter(Boolean).length / target.length : 0, chunks };
}

/* ---------- grammar sentences ("I ___ to work. (go)") ---------- */
export const hintOf = (it) => { const m = it.s.match(/\(([^)]*)\)\s*$/); return m ? m[1] : ""; };
export const cleanFull = (it, ans) => it.s.replace("___", ans || it.a[0]).replace(/\s*\([^)]*\)\s*$/, "").trim();
/** The words of a build-the-sentence question, plus one trap word that doesn't belong (or none). */
export function tilesOf(it, lang) {
  const norm = lang === "es" ? (x) => normT(deaccent(x)) : normT, full = cleanFull(it), words = full.split(/\s+/), inside = new Set(words.map(norm));
  const trap = it.d.find((d) => !/\s/.test(d) && !inside.has(norm(d)));
  return { full, words, trap: trap || "", bank: words.concat(trap ? [trap] : []) };
}
export function checkTiles(it, built, lang) {
  const norm = lang === "es" ? (x) => normT(deaccent(x)) : normT, mine = norm(built.join(" "));
  return it.a.some((a) => norm(cleanFull(it, a)) === mine);
}

/** The grammar ladder: first sight = pick a word, then build the sentence, type the word, say it, then a mix.
    q = { retry }, s = S.items[id] before this answer, hear = the browser can listen. */
export function grammarMode(q, s, hear) {
  if (q.retry || !s) return "pick";
  if (s.box <= 1) return "build";
  if (s.box === 2) return "type";
  if (s.box === 3) return hear ? "say" : "build";
  return pick(hear ? ["type", "build", "say"] : ["type", "build"]);
}

/* ---------- "My answer should count": re-checked by rules ----------
   Right if it's the same word with a small typo, another article, plural or gender; if the lessons' own dictionary says it
   means the same; or if it's on the synonym list (plus the ones approved in fixes.js). */
const esTerms = (es) => String(es).split("/").map((x) => deaccent(x.replace(/\([^)]*\)/g, "")).replace(/[^a-zñ0-9\s]/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean);
const SYN = [
  "dad|father", "mom|mother|mum", "kid|child", "kids|children", "big|large", "small|little", "begin|start", "end|finish",
  "buy|purchase", "car|automobile", "sofa|couch", "cab|taxi", "movie|film", "fall|autumn", "trash|garbage|rubbish",
  "pants|trousers", "apartment|flat", "store|shop", "street|road", "fast|quick", "rich|wealthy", "maybe|perhaps",
  "speak|talk", "angry|mad", "glad|happy", "sad|unhappy", "smart|intelligent|clever", "pretty|beautiful", "ill|sick",
  "near|close", "afraid|scared", "hard|difficult", "job|work", "jobs|work", "wife|spouse", "husband|spouse", "boss|manager",
  "doctor|physician", "teacher|professor", "listen|hear", "look|see|watch", "get|obtain|receive", "help|assist",
  "gift|present", "home|house", "photo|picture", "hi|hello", "bye|goodbye", "toilet|bathroom|restroom", "cookie|biscuit",
  "candy|sweets", "vacation|holiday", "sidewalk|pavement", "elevator|lift", "soccer|football", "cell phone|phone|mobile",
  "rude|impolite", "shy|timid", "tired|exhausted", "angry|furious", "gather|meet", "fix|repair", "quit|resign", "hire|employ",
  "fire|dismiss", "earn|make", "lend|loan", "chore|task", "meal|food", "journey|trip", "customer|client", "sad|upset"
].map((g) => g.split("|"));
let FIX = { words: {}, sentences: {}, synonyms: [] };
/** Hands over the answers of the daily review (core/content.js, fixes). A newer list may come during a visit: what it adds counts from then on. */
export function useFixes(f) {
  if (!f || f === FIX) return;
  FIX = { words: f.words || {}, sentences: f.sentences || {}, synonyms: f.synonyms || [] };
  FIX.synonyms.forEach((g) => SYN.push(g.map((x) => normT(x))));
}
export const fixedSentence = (id, input, split) => (FIX.sentences[id] || []).some((x) => split(x).join(" ") === split(input).join(" "));
/** Answers accepted for this word besides its own: earlier accepted protests (S.extra) and the approved fixes. */
export const extraAnswers = (S, it, k) => ((S.extra && S.extra[it.id] && S.extra[it.id][k]) || []).concat((FIX.words[it.id] && FIX.words[it.id][k]) || []);

const DICTS = new WeakMap();
function dict(vocab) {
  let D = DICTS.get(vocab); if (D) return D;
  const en2es = new Map(), es2en = new Map(), add = (m, k, v) => { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(v); };
  vocab.forEach((v) => { const en = normT(v.en); esTerms(v.es).forEach((e) => { add(en2es, en, e); add(es2en, e, en); }); });
  DICTS.set(vocab, D = { en2es, es2en });
  return D;
}
const synOf = (w) => { const n = normT(w), out = new Set([n]); SYN.forEach((g) => { if (g.includes(n)) g.forEach((x) => out.add(x)); }); return out; };
const stripEn = (w) => normT(w).replace(/^(to|a|an|the) /, "");
const enForms = (w) => { const b = stripEn(w); return [b, b.replace(/(ies)$/, "y"), b.replace(/(es|s)$/, ""), b + "s"]; };
const stripEs = (w) => (esTerms(w)[0] ? esTerms(w)[0].replace(/^(el|la|los|las|un|una|unos|unas|lo) /, "") : "");
const esStem = (w) => stripEs(w).replace(/(es|s)$/, "").replace(/[aoe]$/, "");
const typo = (a, b) => (a.length >= 6 && lev(a, b) <= 1) || (a.length >= 9 && lev(a, b) <= 2); // short words: no leeway (horse is not house)

/** { ok, why } for one word. vocab: that side's word list. toEs: the answer was typed in Spanish. */
export function protestWord(vocab, it, input, toEs) {
  const D = dict(vocab);
  if (toEs) {
    const mine = stripEs(input), targets = esTerms(it.es).map((x) => x.replace(/^(el|la|los|las|un|una|lo) /, ""));
    if (!mine) return { ok: false, why: "Type an answer first." };
    if (targets.includes(mine)) return { ok: true, why: "Same word, the article doesn't matter." };
    const meanings = D.es2en.get(mine) || D.es2en.get(deaccent(input).trim()), want = synOf(it.en);
    if (meanings && [...meanings].some((m) => want.has(m) || [...synOf(m)].some((x) => want.has(x)))) return { ok: true, why: `“${input}” also means “${it.en}”.` };
    if (meanings) return { ok: false, why: `“${input}” means “${[...meanings].slice(0, 2).join(" / ")}”, not “${it.en}”.` };
    const plural = (x, y) => [x + "s", x + "es"].includes(y) || [y + "s", y + "es"].includes(x);
    if (targets.some((x) => plural(x, mine))) return { ok: true, why: "Same word, singular or plural." };
    if (targets.some((x) => esStem(x) === esStem(mine) && esStem(x).length >= 4)) return { ok: true, why: "Same word, just the other gender (o/a)." };
    if (targets.some((x) => typo(x, mine))) return { ok: true, why: "Just a small spelling slip." };
    return { ok: false, why: `“${input}” isn't a Spanish word for “${it.en}” that I can find.` };
  }
  const forms = enForms(input), target = enForms(it.en);
  if (!forms[0]) return { ok: false, why: "Type an answer first." };
  if (forms.some((f) => target.includes(f))) return { ok: true, why: "Same word (article, “to” or plural)." };
  const want = synOf(target[0]);
  if (forms.some((f) => want.has(f))) return { ok: true, why: `“${input}” means the same as “${it.en}”.` };
  const targetEs = new Set(esTerms(it.es));
  for (const f of forms) {
    const es = D.en2es.get(f);
    if (es && [...es].some((x) => targetEs.has(x))) return { ok: true, why: `“${input}” is also “${[...es].find((x) => targetEs.has(x))}” in Spanish.` };
  }
  const es = forms.map((f) => D.en2es.get(f)).find(Boolean);
  if (es) return { ok: false, why: `“${input}” is “${[...es].slice(0, 2).join(" / ")}” in Spanish, a different word.` };
  if (typo(target[0], forms[0])) return { ok: true, why: "Just a small spelling slip." };
  return { ok: false, why: `“${input}” isn't an English word for “${it.es}” that I can find.` };
}
const SMALL = new Set(["a", "an", "the", "to", "el", "la", "los", "las", "un", "una", "unos", "unas", "lo", "yo", "tu", "de", "que"]);
/** { ok, why, missing } for a whole sentence: synonyms, typos, gender and plural count, small words are ignored. */
export function protestSentence(vocab, model, input, toEs) {
  const D = dict(vocab);
  const split = (s) => (toEs ? deaccent(s).replace(/[^a-zñ0-9\s]/g, " ") : wordsOf(s).join(" ")).split(/\s+/).filter(Boolean);
  const target = split(model).filter((w) => !SMALL.has(w)), mine = split(input);
  if (!target.length) return { ok: true, why: "", missing: [] };
  const same = (a, b) => {
    if (a === b) return true;
    const known = toEs ? D.es2en : D.en2es;
    if (typo(a, b) && !(known.has(a) && known.has(b))) return true;
    if (toEs) {
      if (esStem(a).length >= 3 && esStem(a) === esStem(b)) return true;
      const ma = D.es2en.get(a), mb = D.es2en.get(b);
      return !!(ma && mb && [...ma].some((x) => mb.has(x)));
    }
    if (enForms(a).some((f) => enForms(b).includes(f))) return true;
    if ([...synOf(a)].includes(b)) return true;
    const ea = D.en2es.get(a), eb = D.en2es.get(b);
    return !!(ea && eb && [...ea].some((x) => eb.has(x)));
  };
  const missing = target.filter((w) => !mine.some((m) => same(w, m))), score = 1 - missing.length / target.length;
  return score >= 0.75
    ? { ok: true, missing, why: missing.length ? `Close enough! Only small differences (${missing.join(", ")}).` : "Same meaning, different wording." }
    : { ok: false, missing, why: `Still missing the meaning of: ${missing.join(", ")}` };
}
/** Remembers an accepted protest, so it counts straight away next time (S.extra, S.protests as in v90). */
export function rememberAnswer(S, it, input, toEs, day) {
  const e = ((S.extra = S.extra || {})[it.id] = S.extra[it.id] || { en: [], es: [] }), k = toEs ? "es" : "en", v = toEs ? deaccent(input).trim() : input.trim();
  if (!e[k].includes(v)) e[k].push(v);
  (S.protests = S.protests || []).push({ id: it.id, a: input, d: day, ok: 1 });
}
