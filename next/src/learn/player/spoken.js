/* What she said or wrote against the sentence, word by word: what came through, and what came out as something else. Both languages use it.
   Nothing is waved through because it looks alike: "susto" is not "gusto", "walk" is not "work". Only what a phone or a hand can't help is forgiven:
     said      words that sound the same (vaca = baca, their = there), numbers written as digits, "por que" and "porque", "it's" and "it is"
     written   (Spanish) a missing accent counts but is shown, one slip in a long word is named
   What it says about them comes as [English, Spanish help], ready for app.t(). Pure functions, no page.
     const c = compareSpoken("Hola, mucho gusto.", "hola mucho susto", "es")   -> { score, words: [[word, came through?]], right, total, diffs: [{ want, got }] }
     const n = spokenNote(c)   -> { tier: "all" | "most" | "some" | "none", count: [en, es], diffs: up to two worth naming }      inWords(diff) -> [en, es] */
import { deaccent, lev } from "../../core/answers.js";

/* ---------- words ---------- */
const ONES = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve".split(" ");
const TENS = "treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(" "), HUNDREDS = "ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos".split(" ");
/** 35 -> ["treinta", "y", "cinco"] */
export function spell(n) {
  if (n < 30) return [ONES[n]];
  if (n < 100) return [TENS[Math.floor(n / 10) - 3], ...(n % 10 ? ["y", ONES[n % 10]] : [])];
  if (n === 100) return ["cien"];
  if (n < 1000) return [HUNDREDS[Math.floor(n / 100) - 1], ...(n % 100 ? spell(n % 100) : [])];
  if (n < 1e6) return [...(n < 2000 ? [] : spell(Math.floor(n / 1000))), "mil", ...(n % 1000 ? spell(n % 1000) : [])];
  return [String(n)];
}
const clock = (h, m) => [...spell(+h), ...(+m === 0 ? [] : +m === 30 ? ["y", "media"] : +m === 15 ? ["y", "cuarto"] : ["y", ...spell(+m)])];
const EN = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), EN10 = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
export function spellEn(n) {
  if (n < 20) return [EN[n]];
  if (n < 100) return [EN10[Math.floor(n / 10) - 2], ...(n % 10 ? [EN[n % 10]] : [])];
  if (n < 1000) return [EN[Math.floor(n / 100)], "hundred", ...(n % 100 ? spellEn(n % 100) : [])];
  if (n < 1e6) return [...spellEn(Math.floor(n / 1000)), "thousand", ...(n % 1000 ? spellEn(n % 1000) : [])];
  return [String(n)];
}
const clockEn = (h, m) => [...spellEn(+h), ...(+m === 0 ? [] : +m < 10 ? ["oh", ...spellEn(+m)] : spellEn(+m))];
/* Short forms are said and written both ways: "it's" is "it is", "gonna" is "going to". */
const LONG = { "can't": "can not", cannot: "can not", "won't": "will not", gonna: "going to", wanna: "want to", gotta: "got to", "let's": "let us", okay: "ok" };
const long = (w) => (LONG[w] || w.replace(/n't$/, " not").replace(/'m$/, " am").replace(/'re$/, " are").replace(/'ve$/, " have").replace(/'ll$/, " will").replace(/'d$/, " would").replace(/'s$/, " is")).split(" ").map((x) => x.replace(/[^a-z]/g, ""));
/** The words of a text, each with the way it was written: [{ w: plain, raw }] */
export function tokens(text, lang = "es") {
  const out = [], s = String(text ?? "").replace(/[’‘]/g, "'").replace(/(\d)[.,](?=\d{3}\b)/g, "$1"), en = lang === "en";
  for (const m of s.matchAll(/(\d{1,2}):(\d{2})|\d+|[\p{L}\p{M}']+/gu)) {
    const ws = m[1] ? (en ? clockEn : clock)(m[1], m[2]) : /^\d+$/.test(m[0]) ? (en ? spellEn : spell)(+m[0]) : en ? long(deaccent(m[0]).replace(/^'+|'+$/g, "")) : [deaccent(m[0]).replace(/[^a-z]/g, "")];
    const digit = /^\d/.test(m[0]); ws.filter(Boolean).forEach((w, i, all) => out.push({ w, raw: digit && all.length > 1 ? w : m[0], digit }));
  }
  return out;
}
/** How a word sounds in Mexican Spanish, near enough: b = v, h is silent, ll = y, c/z/s before e and i. */
export const sound = (w) => w.replace(/ch/g, "#").replace(/h/g, "").replace(/ll/g, "y").replace(/qu(?=[ei])/g, "k").replace(/gu(?=[ei])/g, "%").replace(/g(?=[ei])/g, "j").replace(/c(?=[ei])/g, "s").replace(/[cq]/g, "k").replace(/%/g, "g").replace(/z/g, "s").replace(/v/g, "b").replace(/([bcdfgklmnpst])\1/g, "$1").replace(/^ps/, "s");
/* English spelling hides its sounds, so the words that sound alike are listed. */
const ALIKE = "to too two|their there theyare|your youare|its itis|no know|by buy bye|here hear|right write|for four|see sea|meet meat|week weak|one won|eight ate|hour our|son sun|wear where|would wood|new knew|threw through|weather whether|piece peace|mail male|sale sail|tail tale|wait weight|whole hole|flower flour|red read|blue blew|night knight|plain plane|road rode|some sum|steal steel|waste waist|allowed aloud|break brake|fair fare|pair pear|stairs stares|be bee|i eye|color colour|favorite favourite|gray grey|passed past|not knot|cent scent sent|dear deer|heard herd|made maid|nose knows|toe tow|rain reign|ant aunt|theater theatre|mom mum|hi high".split("|").map((g) => g.split(" "));
const thin = (w) => w.replace(/([b-df-hj-np-tv-z])\1/g, "$1");
const alike = (a, b) => ALIKE.some((g) => g.includes(a) && g.includes(b));
const ONE = new Set(["un", "uno", "una"]);
const one = (a, b) => (a.digit || b.digit) && ONE.has(a.w) && ONE.has(b.w);
const said = { es: (a, b) => a.w === b.w || sound(a.w) === sound(b.w) || one(a, b), en: (a, b) => a.w === b.w || thin(a.w) === thin(b.w) || alike(a.w, b.w) };
const written = (a, b) => a.w === b.w || one(a, b);

/* ---------- side by side ---------- */
const glued = (list, i) => (list[i + 1] ? { w: list[i].w + list[i + 1].w } : null);
/** line(want, got, same) -> { pairs: [{ want, got, ok }], extra: [token] }: every wanted word with the one she used in its place (got: null, it's missing). */
function line(want, got, same) {
  const m = want.length, n = got.length, cost = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(Infinity)), from = Array.from({ length: m + 1 }, () => new Array(n + 1));
  const far = (a, b) => 0.6 + 0.4 * (lev(a.w, b.w) / Math.max(a.w.length, b.w.length));
  cost[0][0] = 0;
  const step = (i, j, c, di, dj, kind) => { if (c < cost[i + di][j + dj] - 1e-9) { cost[i + di][j + dj] = c; from[i + di][j + dj] = [di, dj, kind]; } };
  for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
    const c = cost[i][j]; if (c === Infinity) continue; const a = want[i], b = got[j], a2 = a && glued(want, i), b2 = b && glued(got, j);
    if (a && b) { const ok = same(a, b); step(i, j, c + (ok ? 0 : far(a, b)), 1, 1, ok ? "ok" : "other"); }
    if (a2 && b && same(a2, b)) step(i, j, c, 2, 1, "ok"); if (a && b2 && same(a, b2)) step(i, j, c, 1, 2, "ok");
    if (a) step(i, j, c + 0.7, 1, 0, "gone"); if (b) step(i, j, c + 0.5, 0, 1, "extra");
  }
  const pairs = [], extra = [];
  for (let i = m, j = n; i || j;) {
    const [di, dj, kind] = from[i][j]; i -= di; j -= dj;
    if (kind === "extra") extra.unshift(got[j]);
    else for (let k = di - 1; k >= 0; k--) pairs.unshift({ want: want[i + k], got: kind === "gone" ? null : got[j + Math.min(k, dj - 1)], ok: kind === "ok" });
  }
  return { pairs, extra };
}
const rawWords = (text) => String(text).split(/\s+/).filter(Boolean);
/** The pairs, gathered by the words as they stand in the sentence: [[word, ok], ...] */
function onWords(text, pairs, lang) { let off = 0; return rawWords(text).map((w) => { const n = tokens(w, lang).length, mine = pairs.slice(off, off + n); off += n; return [w, mine.every((p) => p.ok)]; }); }

/* ---------- speaking ---------- */
const low = (w) => (w === "I" ? w : w.toLowerCase());
export function compareSpoken(text, heard, lang = "es") {
  const { pairs } = line(tokens(text, lang), tokens(heard, lang), said[lang]), words = onWords(text, pairs, lang), shown = words.filter(([w]) => tokens(w, lang).length), seen = new Set();
  return { score: pairs.length ? pairs.filter((p) => p.ok).length / pairs.length : 0, words, right: shown.filter((w) => w[1]).length, total: shown.length,
    diffs: pairs.filter((p) => !p.ok).map((p) => ({ want: low(p.want.raw), got: p.got && low(p.got.raw) })).filter((d) => d.want !== d.got && !seen.has(d.want) && seen.add(d.want)) };
}
/** Is every word of the answer in what was heard, and in order? */
export const heardAll = (answer, heard, lang = "es") => { const t = tokens(answer, lang); return t.length > 0 && line(t, tokens(heard, lang), said[lang]).pairs.every((p) => p.ok); };
/** The word that was heard in a gap: "Nosotros ___ tacos", "nosotros come tacos" -> "come" */
export function heardInGap(s, answer, heard, lang = "es") {
  const at = tokens(String(s).split("___")[0], lang).length, n = tokens(answer, lang).length, { pairs } = line(tokens(String(s).replace(/\([^)]*\)/g, "").replace("___", answer), lang), tokens(heard, lang), said[lang]);
  return pairs.slice(at, at + n).map((p) => p.got?.raw).filter(Boolean).join(" ").toLowerCase();
}
/** What to say about it, honestly: how much came through, and the differences worth naming (none when it was another sentence altogether). */
export function spokenNote(c) {
  const tier = c.right === c.total ? "all" : !c.right ? "none" : c.right * 2 < c.total ? "some" : "most";
  return { tier, count: [`${c.right} of ${c.total} words came through`, `Se oyeron ${c.right} de ${c.total} palabras`], diffs: tier === "most" || (tier === "some" && c.diffs.length < 3) ? c.diffs.slice(0, 2) : [] };
}
/** One difference in plain words. */
export const inWords = (d) => (d.got ? [`I heard “${d.got}” where it says “${d.want}”.`, `Oí “${d.got}” donde dice “${d.want}”.`] : [`I didn't hear “${d.want}”.`, `No oí “${d.want}”.`]);

/* ---------- writing Spanish ---------- */
const PRONOUN = new Set("yo tu el ella usted nosotros nosotras ustedes ellos ellas".split(" ")); // "Yo trabajo" is as right as "Trabajo"
const TWINS = [["carro", "coche", "auto"], ["camion", "autobus"], ["celular", "telefono"], ["luego", "despues"], ["pequeno", "chico"], ["pequena", "chica"], ["recamara", "habitacion", "cuarto"], ["papas", "padres"], ["regresar", "volver"], ["cocinar", "preparar"], ["lindo", "bonito"], ["linda", "bonita"], ["rico", "delicioso"], ["rica", "deliciosa"]];
const twin = (a, b) => TWINS.some((g) => g.includes(a) && g.includes(b));
const accents = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/** compareWritten(["Trabajo en una oficina.", …every accepted way], typed) -> against the one she came nearest to:
      { model, score, verdict: "ok" | "accent" | "close" | "no" | "empty", words: [[word, "ok" | "accent" | "slip" | "miss"]], extra,
        mine: [[her word, right?]], diffs: [{ want, got }] the words that are another one or missing } */
export function compareWritten(models, typed) {
  const mine = tokens(typed); if (!mine.length) return { model: models[0], score: 0, verdict: "empty", words: rawWords(models[0]).map((w) => [w, "miss"]), extra: [], mine: [], diffs: [] };
  let best = null;
  for (const model of models) {
    const want = tokens(model), r = line(want, mine, (a, b) => written(a, b) || twin(a.w, b.w)), extra = r.extra.filter((x) => !PRONOUN.has(x.w));
    const how = r.pairs.map((p) => (p.ok ? (p.got && p.want.w === p.got.w && !p.got.digit && !p.want.digit && accents(p.want.raw) !== accents(p.got.raw) ? "accent" : "ok") : p.got && p.want.w.length >= 5 && lev(p.want.w, p.got.w) <= 1 && p.want.w.slice(-2) === p.got.w.slice(-2) ? "slip" : "miss"));
    const good = how.filter((h) => h === "ok" || h === "accent").length + how.filter((h) => h === "slip").length * 0.75, score = Math.max(0, good - extra.length * 0.5) / want.length;
    if (!best || score > best.score + 1e-9) { let off = 0; best = { model, score, extra, how, pairs: r.pairs, words: rawWords(model).map((w) => { const n = tokens(w).length, h = how.slice(off, off + n); off += n; return [w, ["miss", "slip", "accent"].find((k) => h.includes(k)) || "ok"]; }) }; }
  }
  const { how, pairs, ...out } = best, bad = how.filter((h) => h === "miss").length, off = new Set(out.extra); pairs.forEach((p, i) => p.got && (how[i] === "miss" || how[i] === "slip") && off.add(p.got));
  let at = 0; out.mine = rawWords(typed).map((w) => { const n = tokens(w).length, own = mine.slice(at, at + n); at += n; return [w, !own.some((t) => off.has(t))]; });
  out.diffs = pairs.filter((_, i) => how[i] === "miss").map((p) => ({ want: low(p.want.raw), got: p.got && low(p.got.raw) }));
  return { ...out, verdict: out.extra.length || bad || how.includes("slip") ? (out.score >= 0.7 ? "close" : "no") : how.includes("accent") ? "accent" : "ok" };
}
