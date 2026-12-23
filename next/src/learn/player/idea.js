/* Does her sentence say the same? Other words, another order, digits for numbers and a slip of the pen are fine; a word that means something
   else isn't, and neither is half a sentence. Pure functions, no page. The words are in samewords.js.
     sameIdea({ vocab, text, model, typed, to: "es" | "en" })  ->
        { kind: "right" | "nearly" | "word" | "far" | "empty",
              right    nothing of the meaning is missing
              nearly   right, but a small extra like "very" or "then" was left out (gone says which). Never more than that
              word     a word is missing or says something else, or the sentence stops half way: not right
              far      most of it is something else
          score   the share of the key words (translate.js), as before
          wrong   [{ want, got, from?, sure }]    she wrote got where it says want (from: how the sentence to translate says it);
                                                  sure: they can't mean the same (taxi, bus)
          gone    [word]     not there at all
          no      true: one of the two says no and the other doesn't
          why     "end" it stops half way | "order" the words are there, but who is what has changed places | "who" he for she | "when" going to for did | "count" two for one | ""
          model, mine    both sentences as [[piece of text, null | "key" | "miss"]], ready to be marked } */
import TR from "../../../../translate.js?core";
import { deaccent, lev } from "../../core/answers.js";
import { protestSentence } from "./check.js";
import { WAYS, SAME, KINDS, SMALL, SOFT, DANGLE, numberAt } from "./samewords.js";

const plain = (w) => deaccent(w).replace(/[^a-z0-9ñ]/g, "").replace(/ñ/g, "n"), one = (w) => w.replace(/(?<=[^s])s$/, "");
const kinds = Object.fromEntries(["en", "es"].map((l) => [l, KINDS[l].map((k) => k.split(" ").map((g) => g.split("=")))]));
const groups = Object.fromEntries(["en", "es"].map((l) => [l, SAME[l].map((g) => g.split(" ").map((w) => (w.endsWith("*") ? [w.slice(0, -1), true] : [w, false])))]));
/** Can these two never mean the same? Only what is certain: two of a kind. */
export function apart(a, b, lang) {
  const id = (w) => (/^[A-Z#]/.test(w) ? w : plain(w)), x = id(a), y = id(b), at = (k, w) => k.findIndex((g) => g.some((m) => m === w || one(m) === one(w) || m + "es" === w)); if (!x || !y || x === y) return false;
  if (x[0] === "#" && y[0] === "#") return true;
  return kinds[lang].some((k) => { const i = at(k, x), j = at(k, y); return i >= 0 && j >= 0 && i !== j; }) && !kinds[lang].some((k) => { const i = at(k, x); return i >= 0 && i === at(k, y); });
}
const together = (a, b, lang) => kinds[lang].some((k) => k.some((g) => g.includes(a) && g.includes(b)));
const ideas = (w, lang) => { const M = ideas[lang] ||= new Map(); let r = M.get(w); if (!r) { r = new Set(); groups[lang].forEach((g, i) => { if (g.some(([m, begins]) => (begins ? w.startsWith(m) : w === m))) r.add(i); }); if (M.size > 4000) M.clear(); M.set(w, r); } return r; };
/* The word without its ending. */
const stem = (w, lang) => (/^[A-Z#]/.test(w) ? w : lang === "en" ? [1, 2].reduce((x) => x.replace(/(?<=.{3})(ing|ed|er|est|es|s|e|ly|y|ies)$/, ""), w) : w.replace(/(?<=.{3})(ariamos|eriamos|iriamos|abamos|iamos|aremos|eremos|iremos|aron|ieron|iera|ieras|ara|aras|ando|iendo|aria|eria|iria|are|ere|ire|ado|ada|ido|ida|ados|adas|idos|idas|amos|emos|imos|aba|aban|ian|ia|io|ar|er|ir|an|en|as|es|os|a|e|i|o|s)$/, ""));
const pieces = (text) => String(text).split(/([\p{L}\p{N}’'‘]+)/u); // every other one is a word
const CUT = [[/^(ca|could|would|should|must|do|does|did|is|are|was|were|has|have|had|wo|ai|need)n'?t$/, (m, v) => ({ wo: "will", ca: "can" }[v] || v) + " not"], [/'(s|ll|d|ve|re|m)$|s'$/, (m, x) => ({ ll: " will", d: " would", ve: " have", re: " are", m: " am" })[x] || (m === "s'" ? "s" : "")]];

/** The sentence as words with where they stand: [{ w: plain word | "#30" | "IDEA", i: [index of the word in the sentence] }] */
function read(text, lang) {
  let L = []; const P = pieces(text);
  for (let k = 1; k < P.length; k += 2) {
    const at = (k - 1) / 2, before = P[k - 1] || ""; let raw = deaccent(P[k]).replace(/ñ/g, "n").replace(/[’‘]/g, "'");
    if (/^\d+$/.test(raw) && /\d$/.test(P[k - 2] || "") && L.length) { if (before === ":" || before === ".") { if (+raw && L.length) L.push({ w: "#" + +raw, i: [at] }); continue; } if (before === "," && raw.length === 3) { L[L.length - 1].w += raw; L[L.length - 1].i.push(at); continue; } }
    if (raw === "o'clock") continue;
    if (lang === "en") CUT.forEach(([re, to]) => (raw = raw.replace(re, to)));
    raw.split(/[^a-z0-9#]+/).filter(Boolean).forEach((w) => L.push({ w, i: [at] }));
    if (/\$\s*$/.test(before)) L.push({ w: "pesos", i: [at] });
  }
  const N = []; for (let i = 0; i < L.length; ) { const n = L[i].w[0] === "#" ? null : numberAt(L.map((x) => x.w), i, lang); if (n) { N.push({ w: "#" + n.n, i: [...new Set(L.slice(i, n.to).flatMap((x) => x.i))] }); i = n.to; } else N.push(L[i++]); }
  L = N;
  for (const [re, to] of WAYS[lang]) for (let guard = 0; guard < 4; guard++) {
    const s = L.map((x) => x.w).join(" "), m = re.exec(s); if (!m || (m[0] && to === m[0])) break;
    const a = s.slice(0, m.index).split(" ").length - 1, was = L.slice(a, a + m[0].trim().split(" ").length), all = [...new Set(was.flatMap((x) => x.i))];
    const out = to.replace(/\$(\d)/g, (_, n) => m[n] || "").split(/\s+/).filter(Boolean).map((w) => ({ w, i: was.find((x) => x.w === w)?.i || all }));
    if (out.map((x) => x.w).join(" ") === was.map((x) => x.w).join(" ")) break;
    L.splice(a, was.length, ...out);
  }
  return L;
}

/** The word of the lessons behind want, as the sentence to translate says it: camión -> bus */
function fromOf(vocab, text, want, to) {
  const w = plain(want), low = " " + plain2(text) + " ", src = to === "es" ? "en" : "es", list = (s) => String(s).replace(/\([^)]*\)/g, "").split(/[/,;]/).map((x) => plain2(x).replace(/^(to|a|an|the|el|la|los|las|un|una) /, "").trim()).filter(Boolean);
  for (const v of vocab) if (list(v[to]).some((x) => x === w || one(x) === one(w))) { const s = list(v[src]).find((x) => low.includes(" " + x + " ") || low.includes(" " + x + "s ")); if (s) return s; }
  return "";
}
const plain2 = (s) => deaccent(String(s)).replace(/[^a-zñ0-9]+/g, " ").trim();

export function sameIdea({ vocab, text, model, typed, to }) {
  const there = TR.check(typed, model, to); if (there.verdict === "empty") return { kind: "empty", score: 0, wrong: [], gone: [], no: false, why: "", model: [], mine: [] };
  const M = read(model, to), T = read(typed, to), rawM = pieces(model).filter((_, i) => i % 2), rawT = pieces(typed).filter((_, i) => i % 2);
  const small = (x) => SMALL[to].has(x.w) || x.w === "#1" || x.w === "not" || x.w === "no" || (x.w.length < 2), said = (x, raw) => raw.slice(Math.min(...x.i), Math.max(...x.i) + 1).join(" ");
  const known = (a, b) => { // the lessons' dictionary, a slip of the pen, singular and plural
    if (/[A-Z#]/.test(a + b) || SMALL[to].has(a) || SMALL[to].has(b)) return false; if (a[0] !== b[0] && a.length > 5 && lev(a, b) <= 2) return false;
    return protestSentence(vocab, a, b, to === "es").ok;
  };
  const eq = (a, b) => { a = a.w; b = b.w; if (a === b) return true; if (apart(a, b, to)) return false; if (together(a, b, to)) return true; const A = ideas(a, to), B = ideas(b, to); for (const x of A) if (B.has(x)) return true; if (/^[A-Z#]/.test(a) || /^[A-Z#]/.test(b)) return false; return one(a) === one(b) || (stem(a, to).length > 2 && stem(a, to) === stem(b, to)) || (a.length >= 5 && b.length >= 5 && a[0] === b[0] && lev(a, b) <= (a.length >= 9 ? 2 : 1) && !(A.size && B.size)) || known(a, b); };
  const keyM = M.map((x, at) => ({ ...x, at: at / M.length, k: at })).filter((x) => !small(x)), keyT = T.map((x, at) => ({ ...x, at: at / T.length, k: at })).filter((x) => !small(x));
  /* What of the model isn't in hers, what of hers isn't in the model. */
  const lost = [], seen = new Set(); keyM.forEach((x) => { if (!seen.has(x.w)) { seen.add(x.w); if (!T.some((y) => eq(x, y))) lost.push(x); } });
  const odd = keyT.filter((y) => !M.some((x) => eq(x, y))), soft = (x) => SOFT[to].has(x.w), hard = lost.filter((x) => !soft(x)), light = lost.filter(soft);
  const wrong = [], gone = [], take = (p, o, sure) => { odd.splice(odd.indexOf(o), 1); wrong.push({ want: said(p, rawM), got: said(o, rawT), from: fromOf(vocab, text, /^[A-Z#]/.test(p.w) ? said(p, rawM) : p.w, to), sure, at: p.at, p, o }); };
  /* First the ones that are certainly each other's place (bus, taxi), then by where they stand. */
  let rest = hard.filter((p) => { const o = odd.find((o) => apart(p.w, o.w, to)); if (o) take(p, o, true); return !o; });
  rest.forEach((p) => { const o = odd.filter((o) => !soft(o)).sort((a, b) => Math.abs(a.at - p.at) - Math.abs(b.at - p.at))[0]; o && Math.abs(o.at - p.at) < 0.4 ? take(p, o, false) : gone.push(p); });
  /* Something more that isn't in the model and changes it: another number, "less", "bad". */
  odd.filter((o) => o.w[0] === "#" || /^(before|after|antes|near|far|cerca|lejos|like|love|hate|gusta|odio|less|fewer|few|bad|stop|last|next|yesterday|today|tomorrow|ayer|hoy|PROXIMO|pasado|pasada|menos|mal|poco|pocos|pocas|sin)$/.test(o.w)).forEach((o) => { odd.splice(odd.indexOf(o), 1); wrong.push({ want: "", got: said(o, rawT), from: "", sure: true, at: o.at, p: null, o }); });
  wrong.sort((a, b) => a.at - b.at);
  const says = (L) => L.some((x) => /^(not|no|neither|nor|nunca|jamas|nadie|nada|tampoco|ni|sin|ningun|ninguna|ninguno)$/.test(x.w)), nos = (L) => L.filter((x) => (to === "es" ? x.w === "no" : /^(not|no|neither|nor)$/.test(x.w))).length, no = says(M) !== says(T) || (nos(M) > 0 && nos(T) > 0 && nos(M) !== nos(T));
  const why = wrong.length || gone.length ? "" : halfway(M, T, to) ? "end" : swapped(M, T, keyM, eq, to) ? "order" : miscounted(M, T, eq) ? "count" : someoneElse(text, model, typed, to) ? "who" : later(model, typed, to) ? "when" : "";
  const n = seen.size, share = n ? 1 - (hard.length + (why ? 0.5 : 0)) / n : 1, right = !wrong.length && !gone.length && !no && !why;
  const cut = (L) => new Set(L.flatMap((x) => (x ? x.i : []))), missM = cut([...wrong.map((w) => w.p), ...gone, ...light]), missT = cut(wrong.map((w) => w.o)), keysM = cut(keyM), keysT = cut(keyT);
  const mark = (s, keys, bad) => pieces(s).map((x, i) => (i % 2 ? [x, bad.has((i - 1) / 2) ? "miss" : keys.has((i - 1) / 2) ? "key" : null] : [x, null])).filter((x) => x[0]);
  return { kind: right ? (light.length ? "nearly" : "right") : share < 0.45 ? "far" : "word", score: there.score, wrong: wrong.map(({ p, o, ...w }) => w), gone: [...gone, ...(right ? light : [])].map((x) => said(x, rawM)), no, why, model: mark(model, keysM, missM), mine: mark(typed, keysT, missT) };
}
/* "I'm not going to work for a": every key word may be there and it still stops half way. */
const halfway = (M, T, to) => { const end = T[T.length - 1]?.w; return DANGLE[to].has(end) && M[M.length - 1]?.w !== end; };
/* "My mother is tall and my father is short" for the other way round: two pairs of a kind that have changed partners. And who is smaller than whom, what is between what. */
const AFTER = { en: /^(in|than|between|if|unless|WHEN|before|after|BESIDE)$/, es: /^(en|que|entre|si|AMENOS|cuando|mientras|antes|JUNTO)$/ };
function swapped(M, T, keyM, eq, to) {
  const pos = (L, x) => L.findIndex((y) => eq(x, y)), keys = keyM.filter((x, i) => keyM.findIndex((y) => y.w === x.w) === i), pairs = [];
  keys.forEach((a, i) => keys.slice(i + 1).forEach((b) => { if (apart(a.w, b.w, to)) { const p = pos(T, a), q = pos(T, b); if (p >= 0 && q >= 0 && p !== q) pairs.push([a, b, p < q]); } }));
  if (pairs.some(([a, b, s], i) => pairs.slice(i + 1).some(([c, d, z]) => new Set([a, b, c, d]).size === 4 && s !== z))) return true;
  const next = (L, k, n) => L.slice(k + 1).filter((x) => !SMALL[to].has(x.w) && x.w !== "#1" && x.w !== "not" && x.w !== "no" && !SOFT[to].has(x.w)).slice(0, n);
  return M.some((x, k) => { if (!AFTER[to].test(x.w) || (x.w === "que" && !M.slice(0, k).some((y) => /^(mas|menos)$/.test(y.w)))) return false; const want = M.flatMap((y, j) => (y.w === x.w ? next(M, j, 3) : [])), got = T.map((y, j) => (y.w === x.w && (x.w !== "que" || T.slice(0, j).some((z) => /^(mas|menos)$/.test(z.w))) ? next(T, j, 1)[0] : null)).filter(Boolean); return got.length > 0 && want.length > 0 && got.every((g) => !want.some((w) => eq(w, g)) && M.some((w) => eq(w, g))); });
}
/* "one brother and two sisters" for two brothers and one sister. */
function miscounted(M, T, eq) {
  const counted = (L) => L.slice(1).map((x, i) => [x, L[i].w === "a" || L[i].w === "an" ? "#1" : L[i].w]).filter(([x, n]) => n[0] === "#" && x.w[0] !== "#"), A = counted(M), B = counted(T);
  return A.some(([x, n]) => { const o = B.find(([y]) => eq(x, y)); return o && o[1] !== n; });
}
/* "I'm going to study" for "I have studied": only when hers looks ahead, the model looks back, and nothing in hers does. */
const AHEAD = { en: /\b(will|won't|going to(?! (?:the|my|a)\b)|gonna)\b|\w['’]ll\b/i, es: /(^|\s)(voy|vas|va|vamos|van) a \S+[aei]r/i }, BACK = { en: /\b(was|were|had|did|didn['’]t|yesterday|last|have|has|told|said|went|bought|paid|\w{2,}ed)\b|\w['’]ve\b/i, es: /(^|\s)(he|ha|hemos|han|fui|fue|tuve|era|estaba|dijo|ayer|pasado|comimos)(?=\s|$)/i };
const later = (model, typed, to) => AHEAD[to].test(typed) && !AHEAD[to].test(model) && BACK[to].test(model) && !BACK[to].test(typed) && !/\b(if|si|has|have)\b/i.test(to === "en" ? model.replace(/^\w+ (have|has) \w+(ed|en)\b/i, "") : model);
/* He for she, your for my: only where the sentence to translate says which. */
function someoneElse(text, model, typed, to) {
  const has = (s, re) => re.test(" " + s.toLowerCase().replace(/[^\p{L}]+/gu, " ") + " "), swap = (a, b) => has(model, a) && !has(typed, a) && has(typed, b) && !has(model, b);
  if (to === "es") return swap(/ ella /, / él /) || swap(/ él /, / ella /) || swap(/ (mi|mis) /, / (tu|tus) /) || swap(/ (tu|tus) /, / (mi|mis) /);
  if (has(model, /^ i /) && has(typed, /^ (he|she|they|we|you) /)) return true;
  return (has(text, / (ella|él) /) && (swap(/ (she|her) /, / (he|his|him) /) || swap(/ (he|his|him) /, / (she|her) /))) || swap(/ (can|could|will|would) you /, / (can|could|may|shall) i (?!have|see|get)/) || swap(/ my /, / your /) || swap(/ your /, / my /);
}
