/* Poco a Poco - checks the Spanish-side content in es/vocab.js, es/boards.js, es/boards_lo.js and es/boards_hi.js.
   Run with: node es/check_content.js   (exit code 1 if any problem is found) */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { window: {} };
ctx.window.window = ctx.window;
vm.createContext(ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
["boards.js", "boards2.js", "c1.js", "es/vocab.js", "es/boards.js"].forEach(load);
["es/boards_lo.js", "es/boards_hi.js"].forEach((f) => { if (fs.existsSync(path.join(root, f))) load(f); });
const W = ctx.window;

const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);
const isStr = (s) => typeof s === "string" && s.trim() !== "";

/* Unaccented forms that are always wrong in these sentences (the accented word is meant). */
const ALWAYS_WRONG = ["tambien", "aqui", "alla", "alli", "adios", "despues", "ademas", "facil", "dificil", "rapido",
  "telefono", "numero", "musica", "pajaro", "arbol", "cafe", "jamas", "ingles", "frances", "mama", "papa",
  "manana", "nino", "nina", "ano", "anos", "senor", "senora", "espanol", "pequeno", "companero", "dia", "dias",
  "esta bien", "esta listo", "esta lista", "esta muy", "esta en", "esta aqui", "esta cerrado", "esta abierto",
  "mas o menos", "por que no", "que bueno", "que rico", "que bonito", "si, ", "si."];
const WORD_RE = (w) => new RegExp(`(^|[^a-záéíóúüñ])${w.replace(/[.?]/g, "\\$&")}($|[^a-záéíóúüñ])`, "i");
function checkSpanish(where, s) {
  const low = s.toLowerCase();
  ALWAYS_WRONG.forEach((w) => { if (WORD_RE(w).test(low)) bad(where, `missing accent: "${w}" in "${s}"`); });
  if (/^(que|como|donde|cuando|cuanto|quien)\b/i.test(s.replace(/^[¿¡—]+/, "")) && s.includes("?"))
    bad(where, `question word needs an accent: "${s}"`);
  if (s.includes("?") && !s.includes("¿")) bad(where, `missing ¿: "${s}"`);
  if (s.includes("!") && !s.includes("¡")) bad(where, `missing ¡: "${s}"`);
  if (/vosotros|vuestr|\bcoche\b|\bordenador\b|\bmóvil\b|\bzumo\b/i.test(s)) bad(where, `not Mexican Spanish: "${s}"`);
}

/* ---------- vocab ---------- */
const V = W.ES_VOCAB;
const counts = {};
if (!V || typeof V !== "object") bad("ES_VOCAB", "missing");
else {
  [1, 2, 3, 4].forEach((l) => {
    const list = V[l];
    if (!Array.isArray(list) || !list.length) { bad(`ES_VOCAB[${l}]`, "missing or empty"); return; }
    counts[l] = list.length;
    const seen = new Map();
    list.forEach((e, i) => {
      const where = `vocab ${l}-${i} (${e && e[0]})`;
      if (!Array.isArray(e) || e.length !== 4) { bad(where, "must be [spanish, english, example, translation]"); return; }
      if (!e.every(isStr)) { bad(where, "empty field"); return; }
      e.forEach((s) => { if (s !== s.trim()) bad(where, `extra spaces in "${s}"`); });
      const key = e[0].toLowerCase();
      if (seen.has(key)) bad(where, `duplicate of entry ${seen.get(key)} in level ${l}`);
      seen.set(key, i);
      checkSpanish(where, e[0]);
      checkSpanish(where, e[2]);
      if (e[2].includes("___")) bad(where, "example should be a full sentence, not a blank");
      if (!/[.!?"]$/.test(e[2])) bad(where, `example should end with punctuation: "${e[2]}"`);
      if (!/[.!?"]$/.test(e[3])) bad(where, `translation should end with punctuation: "${e[3]}"`);
    });
  });
  /* the same Spanish word should not be taught twice on different levels */
  const all = new Map();
  [1, 2, 3, 4].forEach((l) => (V[l] || []).forEach((e) => {
    const k = (e[0] || "").toLowerCase();
    if (all.has(k)) bad(`vocab ${l} (${e[0]})`, `also in level ${all.get(k)}`);
    else all.set(k, l);
  }));
}

/* ---------- boards ---------- */
function checkBoard(where, esList, enList) {
  if (!Array.isArray(esList)) { bad(where, "missing"); return; }
  if (esList.length !== enList.length) bad(where, `has ${esList.length} words, the English board has ${enList.length}`);
  const seen = new Map();
  esList.forEach((e, i) => {
    const w = `${where}[${i}] (${e && e[0]})`;
    if (!Array.isArray(e) || e.length !== 3) { bad(w, "must be [english, spanish, sentence]"); return; }
    if (!e.every(isStr)) { bad(w, "empty field"); return; }
    if (!enList[i] || enList[i][0] !== e[0]) bad(w, `English word must be "${enList[i] && enList[i][0]}" (same order as the English board)`);
    if ((e[2].match(/___/g) || []).length !== 1) bad(w, "sentence must have exactly one ___");
    if (/^(el|la|los|las|un|una) /i.test(e[1])) bad(w, "store the noun without its article");
    if (/[()\/]/.test(e[1])) bad(w, `the Spanish word must fit the blank as written: "${e[1]}"`);
    const k = e[1].toLowerCase();
    if (seen.has(k)) bad(w, `duplicate Spanish word "${e[1]}" (also at ${seen.get(k)})`);
    seen.set(k, `${where}[${i}]`);
    checkSpanish(w, e[2].replace("___", e[1]));
  });
  return seen;
}
const B = W.ES_BOARDS || {};
const boardCounts = {};
["a1", "a2", "b1", "b2", "c2"].forEach((lv) => {
  if (!W.WORD_BOARDS[lv]) return;
  checkBoard(`ES_BOARDS.${lv}`, B[lv], W.WORD_BOARDS[lv]);
  boardCounts[lv] = (B[lv] || []).length;
});
checkBoard("ES_BOARDS.c1", B.c1, W.C1_WORDS);
boardCounts.c1 = (B.c1 || []).length;

const M = W.ES_BOARDS_MORE || {};
Object.keys(W.WORD_BOARDS_MORE).forEach((lv) => {
  const en = W.WORD_BOARDS_MORE[lv], es = M[lv];
  if (!Array.isArray(es)) { bad(`ES_BOARDS_MORE.${lv}`, "missing"); return; }
  if (es.length !== en.length) bad(`ES_BOARDS_MORE.${lv}`, `has ${es.length} themes, the English side has ${en.length}`);
  const seenLevel = new Map();
  en.forEach((theme, ti) => {
    const t = es[ti];
    const where = `ES_BOARDS_MORE.${lv}[${ti}]`;
    if (!t || !isStr(t.t) || !Array.isArray(t.w)) { bad(where, "must be { t: theme, w: [...] }"); return; }
    Object.keys(theme).forEach((k) => { if (!(k in t)) bad(where, `missing field "${k}"`); });
    const seen = checkBoard(`${where} "${t.t}"`, t.w, theme.w) || new Map();
    seen.forEach((v, k) => { if (seenLevel.has(k)) bad(v, `duplicate Spanish word "${k}" (also at ${seenLevel.get(k)})`); else seenLevel.set(k, v); });
    boardCounts[`more.${lv}.${ti}`] = t.w.length;
  });
});

/* ---------- the 10 boards a level: es/boards_lo.js (A1-B1) and es/boards_hi.js (B2-C2) ----------
   { t: "Spanish · English", w: [[english, spanish, pos, sentence with ___, gender?] x 24] } x 10 per level */
const POS = ["noun", "verb", "adj", "adv", "phrase"], GENDERS = ["m", "f", "mp", "fp", "mf"];
const warnings = [];
const LEVEL_FILES = [["ES_BOARDS_LO", "es/boards_lo.js", ["a1", "a2", "b1"]], ["ES_BOARDS_HI", "es/boards_hi.js", ["b2", "c1", "c2"]]];
const levelWords = {}; // level -> Map(spanish -> where)
const tenCounts = {};
LEVEL_FILES.forEach(([name, file, levels]) => {
  const T = W[name];
  if (!T) { bad(name, `missing (${file})`); return; }
  if (T.stub) warnings.push(`${file} is a STUB: only partly filled in, so the 10 x 24 counts are not checked`);
  Object.keys(T).forEach((k) => { if (k !== "stub" && !levels.includes(k)) bad(`${name}.${k}`, `unexpected level (this file has ${levels.join(", ")})`); });
  levels.forEach((lv) => {
    const boards = T[lv], where0 = `${name}.${lv}`;
    if (!Array.isArray(boards)) { if (!T.stub) bad(where0, "missing"); return; }
    if (boards.length !== 10 && !T.stub) bad(where0, `has ${boards.length} boards, needs 10`);
    tenCounts[lv] = boards.map((b) => (b && Array.isArray(b.w) ? b.w.length : 0)).join("/");
    const seen = levelWords[lv] = new Map(), seenEn = new Map();
    boards.forEach((b, bi) => {
      const wb = `${where0}[${bi}]`;
      if (!b || !isStr(b.t) || !Array.isArray(b.w)) { bad(wb, "must be { t: title, w: [...] }"); return; }
      if (!/ · /.test(b.t)) bad(wb, `title should be "Spanish · English": "${b.t}"`);
      if (b.w.length !== 24) bad(wb, `has ${b.w.length} words, needs 24`);
      const boardEn = new Set();
      b.w.forEach((e, i) => {
        const w = `${wb}[${i}] (${e && e[0]})`;
        if (!Array.isArray(e) || e.length < 4 || e.length > 5) { bad(w, "must be [english, spanish, pos, sentence, gender?]"); return; }
        if (!e.every(isStr)) { bad(w, "empty field"); return; }
        e.forEach((x) => { if (x !== x.trim()) bad(w, `extra spaces in "${x}"`); });
        const [en, es, pos, sen, g] = e;
        if (!POS.includes(pos)) bad(w, `pos must be one of ${POS.join(", ")}: "${pos}"`);
        if (g !== undefined && pos !== "noun") bad(w, "only nouns have a gender");
        if (g !== undefined && !GENDERS.includes(g)) bad(w, `gender must be one of ${GENDERS.join(", ")}: "${g}"`);
        if ((sen.match(/___/g) || []).length !== 1) bad(w, "sentence must have exactly one ___");
        if (!/[.!?"]$/.test(sen)) bad(w, `sentence should end with punctuation: "${sen}"`);
        if (pos === "noun" && /^(el|la|los|las|un|una) /i.test(es)) bad(w, "store the noun without its article"); // a saying may start with one
        if (/[()\/]/.test(es)) bad(w, `the Spanish word must fit the blank as written: "${es}"`);
        if (/^___/.test(sen)) bad(w, "the blank should not start the sentence (the word is stored in lower case)");
        checkSpanish(w, sen.replace("___", es));
        if (boardEn.has(en.toLowerCase())) bad(w, `English "${en}" twice on one board`);
        boardEn.add(en.toLowerCase());
        if (seenEn.has(en.toLowerCase())) warnings.push(`${w}: English "${en}" also at ${seenEn.get(en.toLowerCase())}`);
        else seenEn.set(en.toLowerCase(), w);
        const k = es.toLowerCase();
        if (seen.has(k)) bad(w, `duplicate Spanish word "${es}" in ${lv} (also at ${seen.get(k)})`);
        else seen.set(k, `${wb}[${i}]`);
      });
    });
    // Board 1 is the drawn board: same words, same order (the pictures go by the English word)
    const drawn = B[lv], b1 = boards[0] && boards[0].w;
    if (Array.isArray(drawn) && Array.isArray(b1)) {
      const same = drawn.length === b1.length && drawn.every((r, i) => b1[i] && b1[i][0] === r[0] && b1[i][1] === r[1]);
      if (!same) (name === "ES_BOARDS_LO" ? bad : (where, m) => warnings.push(`${where}: ${m}`))(`${where0}[0]`, "board 1 should be the drawn board of es/boards.js (same words, same order); otherwise it shows no pictures");
      else b1.forEach((r, i) => { if (r[3] !== drawn[i][2]) warnings.push(`${where0}[0][${i}] (${r[0]}): sentence differs from es/boards.js`); });
    }
  });
});
// The same Spanish word on two levels: an error inside one file, a warning between the files (written by different hands)
const order = ["a1", "a2", "b1", "b2", "c1", "c2"];
order.forEach((lv, li) => (levelWords[lv] ? [...levelWords[lv]] : []).forEach(([k, where]) => {
  order.slice(0, li).forEach((lo) => {
    if (!levelWords[lo] || !levelWords[lo].has(k)) return;
    const msg = `"${k}" is also on a lower level, at ${levelWords[lo].get(k)}`;
    if (order.indexOf(lo) < 3 === li < 3) bad(where, msg); else warnings.push(`${where}: ${msg}`);
  });
}));

/* ---------- report ---------- */
const total = Object.values(counts).reduce((a, b) => a + b, 0);
console.log("Vocab per level:", JSON.stringify(counts), "total", total);
console.log("Boards:", JSON.stringify(boardCounts));
console.log("10 boards a level (words per board):", JSON.stringify(tenCounts));
if (warnings.length) { console.log(`\n${warnings.length} warning(s):`); warnings.forEach((w) => console.log(" ~ " + w)); }
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  problems.forEach((p) => console.log(" - " + p));
  process.exit(1);
}
console.log("All checks passed.");
