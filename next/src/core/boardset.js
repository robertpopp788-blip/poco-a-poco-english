import { PREVIEW } from "./mode.js";
/* The word boards of each level, built from boards.js, boards2.js, c1.js and es/boards*.js exactly as v90 built them.
   A board: { key: "a1", n?: 2.., name, nameEs, about, aboutEs, fan, plain?, theme?, all?: [every board of the level], list: [word] }
   A word:  { en: the word being learned, es: what it means, ex: a sentence with ___, pic: "" or a path from the repo root, pos, g }
   (On the Spanish side `en` holds the Spanish word and `es` the English one, so the same game works for both.) Show pic with asset(). */
const WB_POS = ["noun", "verb", "adj", "adv", "phrase"];
/* v90 wrote "Work · Trabajo" on one line; here English and Spanish are apart, so the screen decides (app.t).
   The Spanish side's lists are written Spanish first ("Trabajo · Work"): flip puts them right. */
const both = (t, flip) => { const [a, b] = String(t || "").split(" · "); return flip && b ? { about: b, aboutEs: a } : { about: a, aboutEs: b || "" }; };
const wordBoard = (key, rows, about, fan, es, flip) => ({ key, ...both(about, flip), fan, name: key.toUpperCase() + " words", list: (rows || []).filter(Array.isArray).map((r) => {
  const nu = es && WB_POS.includes(r[2]);
  return { en: r[es ? 1 : 0], es: r[es ? 0 : 1], ex: (nu ? r[3] : r[2]) || "", pic: `art/${key}/${r[0]}.jpg`, pos: nu ? r[2] : "", g: nu ? r[4] || "" : "" };
}) });
export const BOARD_LEVELS = [["a1", "Beginner · Principiante", ["apple", "dog", "sun"]], ["a2", "Elementary · Básico", ["butterfly", "beach", "cook"]], ["b1", "Intermediate · Intermedio", ["hug", "spicy", "lazy"]], ["b2", "Upper intermediate · Intermedio alto", ["achieve", "chase", "harvest"]], ["c1", "Advanced · Avanzado", ["thrive", "craving", "wander"]], ["c2", "Near native · Casi nativo", ["quaint", "engulf", "meander"]]];
export function boardSet(es) { // one board per level, easiest first
  const out = {}, main = es ? window.ES_BOARDS || {} : Object.assign({}, window.WORD_BOARDS, { c1: window.C1_WORDS }), more = es ? window.ES_BOARDS_MORE || {} : window.WORD_BOARDS_MORE || {};
  BOARD_LEVELS.forEach(([k, about, fan]) => { const rows = main[k]; if (rows && rows.length) out[k] = wordBoard(k, rows, about, fan, es); });
  // A level can have more boards (boards2.js). They are text only: no drawings or recordings yet, so pic is "" and plain is true.
  Object.keys(more).forEach((k) => { const A = out[k]; if (A && Array.isArray(more[k]) && more[k].length) A.all = [A].concat(more[k].map((m, i) => { const B = wordBoard(k, m.w, m.t, A.fan, es, es); B.list.forEach((w) => { w.pic = ""; }); return Object.assign(B, { n: i + 2, plain: true, name: `${A.name} ${i + 2}` }); })); });
  if (es) esBoards(out); else nextBoards(out);
  Object.values(out).forEach((A) => (A.all || [A]).forEach((B) => { B.nameEs = B.name.replace(/^(\w+) words/, "Palabras $1"); }));
  return out;
}
/* The remake's own boards for beginners (learn/en/boardwords.js), after v90's in their level. They have drawings of ours (pics: three for the card). */
function nextBoards(out) {
  Object.entries(window.NEXT_BOARDS || {}).forEach(([k, more]) => { const A = out[k]; if (A) A.all = (A.all || [A]).concat(more.map((m, i) => {
    const B = wordBoard(k, m.w, m.t, A.fan), n = (A.all || [A]).length + i + 1, art = (en) => `${PREVIEW ? "next/" : ""}art/words/${(m.w.find((r) => r[0] === en) || [])[3] || en}.svg`;
    B.list.forEach((w) => { w.pic = art(w.en); });
    return Object.assign(B, { n, theme: true, mine: true, pics: m.pics.map(art), name: `${A.name} ${n}` });
  })); });
}
/* Spanish side: 10 boards a level, from es/boards_lo.js (A1-B1) and es/boards_hi.js (B2-C2). A level or board they don't have
   comes from es/boards.js as before. Board 1 keeps its drawings when it is the same words as the drawn board; the others are plain. */
function esBoards(out) {
  const lo = window.ES_BOARDS_LO || {}, hi = window.ES_BOARDS_HI || {};
  BOARD_LEVELS.forEach(([k, about, fan]) => {
    const nu = (Array.isArray(lo[k]) && lo[k].length ? lo[k] : Array.isArray(hi[k]) ? hi[k] : []).filter((m) => m && Array.isArray(m.w) && m.w.length);
    if (!nu.length) return;
    const A = out[k], old = A ? A.all || [A] : [], drawn = A && !A.plain ? A.list.map((w) => w.es).join("|") : null;
    const all = [], n = nu.length >= 10 ? nu.length : Math.max(nu.length, old.length);
    for (let i = 0; i < n; i++) {
      let B = old[i];
      if (nu[i]) {
        B = Object.assign(wordBoard(k, nu[i].w, nu[i].t || about, fan, true, !!nu[i].t), { theme: true });
        if (!(i === 0 && drawn && B.list.map((w) => w.es).join("|") === drawn)) { B.list.forEach((w) => { w.pic = ""; }); B.plain = true; }
      }
      if (!B) continue;
      delete B.all; delete B.n; B.name = `${k.toUpperCase()} words${all.length ? " " + (all.length + 1) : ""}`;
      if (all.length) B.n = all.length + 1;
      all.push(B);
    }
    out[k] = all[0];
    if (all.length > 1) all[0].all = all;
  });
}
