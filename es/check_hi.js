/* Poco a Poco - checks the Spanish-side B2, C1 and C2 word boards in es/boards_hi.js.
   Run with: node es/check_hi.js   (exit code 1 if any problem is found; notes are printed but do not fail) */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { window: {} };
ctx.window.window = ctx.window;
vm.createContext(ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
["es/vocab.js", "es/boards.js", "es/boards_hi.js"].forEach(load);
const W = ctx.window;

const problems = [];
const notes = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);
const note = (where, msg) => notes.push(`${where}: ${msg}`);
const isStr = (s) => typeof s === "string" && s.trim() !== "";

const LEVELS = ["b2", "c1", "c2"];
const BOARDS = 10;
const WORDS = 24;
const POS = ["noun", "verb", "adj", "adv", "phrase"];

/* Unaccented forms that are always wrong in these sentences (the accented word is meant). Same list as check_content.js. */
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
  if ((s.match(/\?/g) || []).length !== (s.match(/¿/g) || []).length) bad(where, `¿ and ? do not pair up: "${s}"`);
  if ((s.match(/!/g) || []).length !== (s.match(/¡/g) || []).length) bad(where, `¡ and ! do not pair up: "${s}"`);
  if (/vosotros|vuestr|\bcoche\b|\bordenador\b|\bmóvil\b|\bzumo\b|\bgafas\b|\bpatata|\bconducir\b/i.test(s)) bad(where, `not Mexican Spanish: "${s}"`);
  if (/\s{2,}|\s[,.;:!?]/.test(s)) bad(where, `spacing: "${s}"`);
}

/* Words already taught on A1-B1 (vocab levels 1-3 and the a1, a2, b1 boards): repeating them on B2-C2 is only a note. */
const strip = (s) => s.toLowerCase().replace(/^(el|la|los|las|un|una) /, "");
const basics = new Map();
[1, 2, 3].forEach((l) => ((W.ES_VOCAB || {})[l] || []).forEach((e) => basics.set(strip(e[0]), `ES_VOCAB[${l}]`)));
["a1", "a2", "b1"].forEach((l) => ((W.ES_BOARDS || {})[l] || []).forEach((e) => basics.set(e[1].toLowerCase(), `ES_BOARDS.${l}`)));
if (W.ES_BOARDS_LO) Object.keys(W.ES_BOARDS_LO).forEach((l) => (W.ES_BOARDS_LO[l] || []).forEach((b) =>
  ((b && b.w) || []).forEach((e) => { if (Array.isArray(e) && isStr(e[1])) basics.set(e[1].toLowerCase(), `ES_BOARDS_LO.${l}`); })));

const H = W.ES_BOARDS_HI;
const acrossLevels = new Map();
const counts = {};
if (!H || typeof H !== "object") bad("ES_BOARDS_HI", "missing");
else LEVELS.forEach((lv) => {
  const boards = H[lv];
  if (!Array.isArray(boards)) { bad(`ES_BOARDS_HI.${lv}`, "missing"); return; }
  if (boards.length !== BOARDS) bad(`ES_BOARDS_HI.${lv}`, `has ${boards.length} boards, needs ${BOARDS}`);
  counts[lv] = boards.map((b) => (b && Array.isArray(b.w) ? b.w.length : 0));
  const seen = new Map();
  const titles = new Set();
  boards.forEach((b, bi) => {
    const where = `${lv}[${bi}]`;
    if (!b || typeof b !== "object" || !Array.isArray(b.w)) { bad(where, "must be { t, w: [...] }"); return; }
    if (!isStr(b.t) || !/^[^·]+ · [^·]+$/.test(b.t)) bad(where, `title must be "Spanish · English": "${b.t}"`);
    if (titles.has(b.t)) bad(where, `title used twice in ${lv}: "${b.t}"`);
    titles.add(b.t);
    if (b.w.length !== WORDS) bad(where, `has ${b.w.length} words, needs ${WORDS}`);
    b.w.forEach((e, i) => {
      const w = `${where} "${b.t}" [${i}] (${e && e[1]})`;
      if (!Array.isArray(e) || e.length < 4 || e.length > 5) { bad(w, "must be [english, spanish, pos, sentence, gender?]"); return; }
      const [en, es, pos, sentence, gender] = e;
      if (![en, es, pos, sentence].every(isStr)) { bad(w, "empty field"); return; }
      e.forEach((s) => { if (typeof s === "string" && s !== s.trim()) bad(w, `extra spaces in "${s}"`); });
      if (!POS.includes(pos)) bad(w, `pos must be one of ${POS.join(", ")}, not "${pos}"`);
      if (pos === "noun") { if (gender !== "m" && gender !== "f") bad(w, "nouns need gender \"m\" or \"f\""); }
      else if (e.length === 5) bad(w, "only nouns carry a gender");
      if (pos === "verb" && !/(ar|er|ir|ír)(se|le|la|lo|las|los)?$/.test(es.split(" ")[0])) bad(w, `verb should be an infinitive: "${es}"`);
      if ((sentence.match(/___/g) || []).length !== 1) bad(w, "sentence must have exactly one ___");
      if (pos === "noun" && /^(el|la|los|las|un|una) /i.test(es)) bad(w, "store the noun without its article");
      if (/[()\/¿?¡!]/.test(es)) bad(w, `the Spanish word must fit the blank as written: "${es}"`);
      if (es !== es.toLowerCase() && !/^[A-ZÁÉÍÓÚÑ]{2,}$/.test(es)) note(w, `has capitals: "${es}"`);
      if (/(^|[.!?]\s+|^[¿¡])___/.test(sentence) || /^[¿¡"—]*___/.test(sentence)) bad(w, `the blank starts a sentence, so the lowercase word would be wrong: "${sentence}"`);
      if (!/[.!?]$/.test(sentence)) bad(w, `sentence should end with punctuation: "${sentence}"`);
      checkSpanish(w, sentence.replace("___", es));
      const k = es.toLowerCase();
      if (seen.has(k)) bad(w, `duplicate Spanish word "${es}" in ${lv} (also at ${seen.get(k)})`);
      seen.set(k, `${where}[${i}]`);
      if (acrossLevels.has(k) && acrossLevels.get(k).lv !== lv) note(w, `also on ${acrossLevels.get(k).at}`);
      else acrossLevels.set(k, { lv, at: `${where}[${i}]` });
      if (basics.has(k) && bi > 0) note(w, `already taught in ${basics.get(k)}`);
    });
  });

  /* board 1 keeps the current ES_BOARDS words in the same order (they have pictures) */
  const old = (W.ES_BOARDS || {})[lv];
  const first = boards[0] && boards[0].w;
  if (!Array.isArray(old)) bad(`ES_BOARDS.${lv}`, "missing, cannot compare board 1");
  else if (Array.isArray(first)) {
    if (first.length !== old.length) bad(`${lv}[0]`, `has ${first.length} words, ES_BOARDS.${lv} has ${old.length}`);
    old.forEach((o, i) => {
      const n = first[i];
      if (!n) return;
      if (n[0] !== o[0]) bad(`${lv}[0][${i}]`, `English word must be "${o[0]}" (same order as ES_BOARDS.${lv}, for the pictures)`);
      if (n[1] !== o[1]) bad(`${lv}[0][${i}]`, `Spanish word must be "${o[1]}" (as in ES_BOARDS.${lv})`);
      if (n[3] !== o[2]) note(`${lv}[0][${i}] (${o[1]})`, `sentence differs from ES_BOARDS: "${n[3]}" (was "${o[2]}")`);
    });
  }
});

console.log("Words per board:", JSON.stringify(counts));
if (notes.length) {
  console.log(`\n${notes.length} note(s):`);
  notes.forEach((p) => console.log(" - " + p));
}
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  problems.forEach((p) => console.log(" - " + p));
  process.exit(1);
}
console.log("\nAll checks passed.");
