/* Checks es/reading.js and es/paras.js against the shapes in es/ES_SPEC.md.
   Run: node es/check_rp.js   (exit code 1 if there are errors; warnings do not fail) */
const fs = require("fs"), path = require("path"), vm = require("vm");

const errors = [], warnings = [];
const err = (m) => errors.push(m), warn = (m) => warnings.push(m);
const load = (file) => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, file), "utf8"), ctx, { filename: file });
  return ctx.window;
};
const isStr = (s) => typeof s === "string" && s.trim().length > 0;
const EMOJI = /\p{Extended_Pictographic}/u;
const noEmoji = (where, s) => { if (EMOJI.test(s)) err(`${where}: contains an emoji`); };
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
const words = (s) => String(s).split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const balanced = (s, open, close) => (s.split(open).length === s.split(close).length);
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Mirrors app.js esc(), which is applied to the text before glosses are highlighted.
const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- reading ---------- */
const R = load("reading.js").ES_READING;
const WORDS = { 1: [60, 80], 2: [80, 140], 3: [120, 185], 4: [180, 220] };
const readCounts = {};
if (!R || typeof R !== "object") err("window.ES_READING is missing");
else {
  const keys = Object.keys(R).sort();
  if (keys.join(",") !== "1,2,3,4") err(`ES_READING levels should be 1-4, got ${keys.join(",")}`);
  const titles = new Set();
  keys.forEach((L) => {
    const list = R[L];
    if (!Array.isArray(list)) { err(`ES_READING[${L}] is not an array`); return; }
    readCounts[L] = list.length;
    if (list.length < 7 || list.length > 10) warn(`ES_READING[${L}] has ${list.length} stories (about 8 expected)`);
    list.forEach((st, i) => {
      const at = `reading ${L}.${i} "${st && st.title}"`;
      if (!st || typeof st !== "object") { err(`${at}: not an object`); return; }
      const extra = Object.keys(st).filter((k) => !["title", "text", "gloss", "qs"].includes(k));
      if (extra.length) err(`${at}: unexpected keys ${extra.join(",")}`);
      if (!isStr(st.title)) err(`${at}: missing title`);
      if (titles.has(st.title)) err(`${at}: duplicate title`); titles.add(st.title);
      if (!isStr(st.text)) { err(`${at}: missing text`); return; }
      noEmoji(at, JSON.stringify(st));
      const n = words(st.text), [lo, hi] = WORDS[L] || [0, 1e9];
      if (n < lo || n > hi) warn(`${at}: ${n} words (target ${lo}-${hi})`);
      if (!balanced(st.text, "“", "”")) err(`${at}: unbalanced “ ” quotes`);
      if (!balanced(st.text, "¿", "?")) warn(`${at}: ¿ and ? counts differ`);
      if (!balanced(st.text, "¡", "!")) warn(`${at}: ¡ and ! counts differ`);
      if (/\s[,.;:]/.test(st.text) || /\s{2,}/.test(st.text)) err(`${at}: stray space before punctuation or double space`);

      // gloss
      const g = st.gloss;
      if (!g || typeof g !== "object" || Array.isArray(g)) err(`${at}: gloss must be an object`);
      else {
        const gk = Object.keys(g);
        if (gk.length < 6 || gk.length > 10) err(`${at}: ${gk.length} gloss entries (6-10 expected)`);
        const lower = new Set();
        gk.forEach((k) => {
          if (!isStr(g[k])) err(`${at}: gloss "${k}" has no English`);
          if (lower.has(k.toLowerCase())) err(`${at}: gloss "${k}" duplicated (case-insensitive)`); lower.add(k.toLowerCase());
          if (!st.text.includes(k)) { err(`${at}: gloss key "${k}" is not in the text exactly`); return; }
          // Whole-word match with Unicode-aware boundaries (the phrase must not sit inside a longer word).
          const uni = new RegExp("(?<![\\p{L}\\d])" + escRe(k) + "(?![\\p{L}\\d])", "u");
          if (!uni.test(st.text)) err(`${at}: gloss key "${k}" only appears inside a longer word`);
          // app.js passageHtml uses an ASCII \b regex on the escaped text: warn if that would not highlight it.
          const ascii = new RegExp("\\b(" + escRe(k.toLowerCase()) + ")\\b", "gi");
          if (!ascii.test(escHtml(st.text))) warn(`${at}: gloss "${k}" would not be highlighted by the English-side ASCII \\b regex`);
        });
      }

      // questions
      if (!Array.isArray(st.qs) || st.qs.length !== 3) { err(`${at}: needs exactly 3 questions`); return; }
      st.qs.forEach((q, j) => {
        const qa = `${at} q${j + 1}`;
        if (!Array.isArray(q) || q.length !== 3 || !isStr(q[0]) || !isStr(q[1]) || !Array.isArray(q[2])) { err(`${qa}: shape must be [question, correct, [wrong, wrong]]`); return; }
        if (q[2].length !== 2 || !q[2].every(isStr)) err(`${qa}: needs exactly 2 wrong answers`);
        const all = [q[1]].concat(q[2]).map(norm);
        if (q[2].map(norm).includes(norm(q[1]))) err(`${qa}: the correct answer is also among the wrong options`);
        if (new Set(all).size !== all.length) err(`${qa}: options are not all different`);
        const spanishQ = /¿/.test(q[0]) && /\?$/.test(q[0]);
        const englishQ = /^[A-Z]/.test(q[0]) && /\?$/.test(q[0]) && !/[¿¡ñáéíóú]/i.test(q[0].replace(/(Sofía|Día de Muertos|Cancún)/g, ""));
        if (L <= 2 && !englishQ) err(`${qa}: level ${L} questions should be in English`);
        if (L >= 3 && !spanishQ) err(`${qa}: level ${L} questions should be in Spanish (¿...?)`);
      });
    });
  });
}

/* ---------- paragraphs ---------- */
const P = load("paras.js").ES_PARAS;
const paraCounts = {};
if (!Array.isArray(P)) err("window.ES_PARAS is missing or not an array");
else {
  if (P.length < 18 || P.length > 24) warn(`ES_PARAS has ${P.length} paragraphs (about 20 expected)`);
  const titles = new Set();
  P.forEach((p, i) => {
    const at = `para ${i} "${p && p.title}"`;
    if (!p || typeof p !== "object") { err(`${at}: not an object`); return; }
    const extra = Object.keys(p).filter((k) => !["lvl", "title", "g", "s"].includes(k));
    if (extra.length) err(`${at}: unexpected keys ${extra.join(",")}`);
    if (![1, 2, 3, 4].includes(p.lvl)) err(`${at}: lvl must be 1-4`);
    paraCounts[p.lvl] = (paraCounts[p.lvl] || 0) + 1;
    if (i > 0 && P[i - 1].lvl > p.lvl) warn(`${at}: paragraphs are not ordered by level`);
    if (!isStr(p.title)) err(`${at}: missing title`);
    if (titles.has(p.title)) err(`${at}: duplicate title`); titles.add(p.title);
    if (!isStr(p.g)) err(`${at}: missing grammar focus g`);
    noEmoji(at, JSON.stringify(p));
    if (!Array.isArray(p.s) || p.s.length < 5 || p.s.length > 8) { err(`${at}: needs 5-8 sentences`); return; }
    p.s.forEach((x, j) => {
      const sa = `${at} s${j + 1}`;
      if (!Array.isArray(x) || x.length !== 2 || !isStr(x[0]) || !isStr(x[1])) { err(`${sa}: shape must be [english, spanish]`); return; }
      if (/[ñáéíóú¿¡]/i.test(x[0].replace(/\b\p{Lu}[\p{L}]*/gu, "").replace(/piñata/g, ""))) warn(`${sa}: English side has Spanish characters: ${x[0]}`);
      if (!/[.?!]$/.test(x[0])) err(`${sa}: English should end with . ? or !`);
      if (/\|/.test(x[0])) err(`${sa}: English must not contain |`);
      if (/\|/.test(x[1]) && !/ \| /.test(x[1])) err(`${sa}: alternatives must be separated by " | "`);
      const alts = x[1].split(" | ");
      const seen = new Set();
      alts.forEach((a, k) => {
        const aa = `${sa} alt${k + 1}`;
        if (a !== a.trim() || !a) err(`${aa}: empty or untrimmed`);
        if (/\|/.test(a)) err(`${aa}: stray |`);
        if (!/[.?!]$/.test(a)) err(`${aa}: should end with . ? or !: ${a}`);
        if (!balanced(a, "¿", "?")) err(`${aa}: ¿ and ? do not match: ${a}`);
        if (!balanced(a, "¡", "!")) err(`${aa}: ¡ and ! do not match: ${a}`);
        if (/\s[,.;:?!]/.test(a) || /\s{2,}/.test(a)) err(`${aa}: stray space before punctuation or double space`);
        const n = norm(a);
        if (seen.has(n)) err(`${aa}: duplicates another alternative once accents and punctuation are ignored`);
        seen.add(n);
      });
    });
  });
  [1, 2, 3, 4].forEach((L) => { if (!paraCounts[L]) err(`ES_PARAS has no level ${L} paragraphs`); });
}

/* ---------- report ---------- */
console.log("ES_READING stories per level:", JSON.stringify(readCounts));
console.log("ES_PARAS paragraphs per level:", JSON.stringify(paraCounts), "total", Array.isArray(P) ? P.length : 0);
if (warnings.length) console.log(`\n${warnings.length} warning(s):\n  ` + warnings.join("\n  "));
if (errors.length) { console.log(`\n${errors.length} error(s):\n  ` + errors.join("\n  ")); process.exit(1); }
console.log("\nOK: no errors.");
