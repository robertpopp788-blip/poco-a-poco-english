/* What the Spanish exercises need from the content (es/*.js, built by es/content.js into ES_CONTENT). Pure functions, no page. */
import { ART, bareEs, deaccent, escRe, esWordRe, isElFem, normT } from "./check.js";

export const shuffle = (a, rng = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Translate items: a short Spanish paragraph, its English model, and the two side by side, sentence by sentence.
    The id is the paragraph's place in es/paras.js, so it never moves. */
export function transItems(paras) {
  return (paras || []).map((p, n) => p && Array.isArray(p.s) && {
    id: "etp" + n, lvl: p.lvl, title: p.title, kind: "translate", focus: p.g || "",
    pairs: p.s.map((x) => [String(x[1]).split(" | ")[0].trim(), x[0]]),
    text: p.s.map((x) => String(x[1]).split(" | ")[0].trim()).join(" "), model: p.s.map((x) => x[0]).join(" ")
  }).filter(Boolean).sort((a, b) => a.lvl - b.lvl);
}

/* ---------- grammar ---------- */
export const hintOf = (it) => { const m = it.s.match(/\(([^)]*)\)\s*$/); return m ? m[1] : ""; };
export const sentenceOf = (it) => it.s.replace(/\s*\([^)]*\)\s*$/, "").trim();
export const cleanFull = (it, ans) => sentenceOf(it).replace("___", ans || it.a[0]).trim();
export const normWord = (x) => normT(deaccent(x));

/** Word tiles for a sentence, with one trap: a wrong form that isn't in the sentence. */
export function tilesOf(it, rng) {
  const words = cleanFull(it).split(/\s+/), there = new Set(words.map(normWord));
  const trap = it.d.find((d) => !/\s/.test(d) && !there.has(normWord(d))) || null;
  return { trap, bank: shuffle(words.concat(trap ? [trap] : []).map((w, i) => ({ w, i })), rng) };
}
export const builtRight = (it, words) => { const got = normWord(words.join(" ")); return it.a.some((a) => normWord(cleanFull(it, a)) === got); };

/** A verb to conjugate: "Yo ___ en una oficina. (trabajar)" splits its choices into one stem and an ending each.
    Null when the forms share no stem (soy, eres, es): then they stay whole. Everything comes from the item itself. */
export function verbOf(it) {
  const inf = hintOf(it);
  if (!/^[a-záéíóúñü]+(ar|er|ir|ír)(se)?$/i.test(inf)) return null;
  const forms = [it.a[0]].concat(it.d);
  if (forms.some((f) => /\s/.test(f))) return { inf, stem: "", ends: null };
  let k = 0;
  while (forms.every((f) => f.length > k + 1 && f[k] === forms[0][k])) k++;
  return k >= 2 ? { inf, stem: forms[0].slice(0, k), ends: forms.map((f) => f.slice(k)) } : { inf, stem: "", ends: null };
}
const WHO = ["nosotros|nosotras|y yo", "ellos|ellas|ustedes", "yo", "tú", "él|ella|usted"]; // "y yo" is we, so it goes before "yo"
/** Who does it, when the sentence says so ("Mi hermano y yo ___"): the word to light up, or "". */
export function whoOf(it) {
  const s = sentenceOf(it);
  for (const src of WHO) { const m = s.match(esWordRe(src, "i")); if (m) return m[2]; }
  return "";
}

/* ---------- vocabulary ---------- */
/** The example with the word taken out, or null when the word isn't in it as written. */
export function clozeOf(it) {
  const re = esWordRe(escRe(bareEs(it.es)), "i");
  return it.ex && re.test(it.ex) ? it.ex.replace(re, "$1___") : null;
}
/** el or la? Only nouns written with one clear article; "el/la estudiante" and plurals are left out. */
export function genderOf(it) {
  const m = String(it.es).match(/^(el|la) ([^/()]+)$/i);
  if (!m) return null;
  const word = m[2].trim(), art = m[1].toLowerCase(), twin = isElFem(word) && art === "el";
  // Why, only when the ending tells the truth; the exceptions get their own line.
  const last = deaccent(word.split(" ")[0]), a = /a$/.test(last), o = /o$/.test(last);
  const why = twin ? `Feminine, but it takes el: el ${word}, las ${plural(word)}.`
    : art === "la" && /(cion|sion|dad|tad)$/.test(last) ? `Words ending in -${last.match(/(cion|sion|dad|tad)$/)[0].replace("ion", "ión")} are feminine.`
    : art === "la" && a ? "Most words ending in -a are feminine." : art === "el" && o ? "Most words ending in -o are masculine."
    : (art === "el" && a) || (art === "la" && o) ? `An exception: it ends in -${a ? "a" : "o"}, but it's ${art} ${word}.` : "";
  return { word, art, why, odd: twin || (art === "el" && a) || (art === "la" && o) };
}
const plural = (w) => { const [x, ...rest] = w.split(" "); return [/[aeiouáéó]$/.test(x) ? x + "s" : x + "es"].concat(rest).join(" "); };

/** A gender round: mostly fair ones, some exceptions, and both articles about as often. */
export function genderPick(list, n, rng = Math.random) {
  const all = shuffle(list.map((it) => ({ it, g: genderOf(it) })).filter((x) => x.g), rng);
  const take = (f, k) => all.filter(f).slice(0, k), half = Math.floor(n / 2);
  const odd = take((x) => x.g.odd, Math.max(1, Math.round(n / 5)));
  const la = take((x) => !x.g.odd && x.g.art === "la", half), el = take((x) => !x.g.odd && x.g.art === "el", n - half);
  return shuffle(odd.concat(shuffle(la.concat(el), rng)).slice(0, n), rng);
}

/* ---------- reading and paragraphs ---------- */
/** A story cut into plain text and phrases with a meaning: [{ t }, { t, en }, ...] */
export function glossed(it) {
  const map = {};
  Object.keys(it.gloss || {}).forEach((k) => (map[k.toLowerCase()] = it.gloss[k]));
  const keys = Object.keys(map).sort((a, b) => b.length - a.length).map(escRe), out = [];
  if (!keys.length) return [{ t: it.text }];
  const re = esWordRe(keys.join("|"), "gi");
  let at = 0;
  it.text.replace(re, (m, pre, w, i) => { const from = i + pre.length; if (from > at) out.push({ t: it.text.slice(at, from) }); out.push({ t: w, en: map[w.toLowerCase()] || "" }); at = from + w.length; return m; });
  if (at < it.text.length) out.push({ t: it.text.slice(at) });
  return out;
}
/** Lesson words found in a text, longest first: the "words that help". */
export function helpWords(text, vocab, max = 10) {
  const lower = String(text).toLowerCase();
  return vocab.filter((v) => { const w = bareEs(v.es.split("/")[0]); return w.length > 1 && lower.includes(w.toLowerCase()) && esWordRe(escRe(w), "i").test(text); })
    .sort((a, b) => b.es.length - a.es.length).slice(0, max);
}
export const plainMeaning = (en) => String(en).replace(/\s*\([^)]*\)/g, "");
export const hasArticle = (w) => ART.test(String(w));

/* ---------- choices ---------- */
const CLOSE = [["manager", "boss"]]; // either is fair, so never the wrong choice for the other
const close = (a, b) => CLOSE.some((g) => g.includes(a) && g.includes(b));
export function others(vocab, it, key, n, rng) {
  const pool = shuffle(vocab.filter((x) => x.id !== it.id && x[key] !== it[key] && !close(x.en, it.en)), rng);
  return pool.filter((x) => x.lvl === it.lvl).concat(pool.filter((x) => x.lvl !== it.lvl)).slice(0, n).map((x) => x[key]);
}
export function optionSet(correct, wrongs, rng) { const o = shuffle([correct].concat(wrongs), rng); return { o, idx: o.indexOf(correct) }; }
