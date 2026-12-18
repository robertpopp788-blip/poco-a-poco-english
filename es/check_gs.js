/* Checks es/grammar.js and es/speaking.js against the shapes in es/ES_SPEC.md.
   Run: node es/check_gs.js   (exits 1 on any error) */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const win = {};
const ctx = vm.createContext({ window: win });
for (const f of ["grammar.js", "speaking.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f });

const errors = [], warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const isStr = (s) => typeof s === "string" && s.trim().length > 0;
// Same idea as the app's answer check: lower case, no accents, ñ kept apart from n is NOT required here.
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ\s]/g, " ").replace(/\s+/g, " ").trim();
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;
const VOSOTROS = /(?<!\p{L})(vosotros|vosotras|vuestr[oa]s?|sois|os)(?!\p{L})|\p{L}+(áis|éis)(?!\p{L})/iu;
const LEVELS = ["1", "2", "3", "4"];

function checkText(where, s) {
  if (EMOJI.test(s)) err(`${where}: emoji found`);
  if (/\s{2,}/.test(s) || s !== s.trim()) err(`${where}: stray whitespace`);
}
function checkSpanish(where, s) {
  checkText(where, s);
  if (VOSOTROS.test(s.replace(/(dieci|veinti)séis/gi, ''))) err(`${where}: vosotros form? "${s}"`);
}

/* ---------- GRAMMAR ---------- */
const G = win.ES_GRAMMAR;
if (!G || typeof G !== "object") err("window.ES_GRAMMAR missing");
else {
  const keys = Object.keys(G).sort();
  if (keys.join() !== LEVELS.join()) err(`ES_GRAMMAR levels are ${keys.join()}, expected 1,2,3,4`);
  const seenSentence = new Map(), seenTitle = new Set();
  for (const lvl of LEVELS) {
    const topics = G[lvl] || [];
    if (!Array.isArray(topics)) { err(`grammar ${lvl}: not an array`); continue; }
    if (topics.length < 8 || topics.length > 10) err(`grammar ${lvl}: ${topics.length} topics (want 8-10)`);
    topics.forEach((tp, ti) => {
      const w = `grammar ${lvl}.${ti}`;
      const extra = Object.keys(tp).filter((k) => !["t", "tip", "items"].includes(k));
      if (extra.length) err(`${w}: unexpected keys ${extra.join()}`);
      if (!isStr(tp.t)) err(`${w}: missing t`);
      if (!isStr(tp.tip)) err(`${w}: missing tip`);
      else checkText(`${w} tip`, tp.tip);
      if (seenTitle.has(tp.t)) err(`${w}: duplicate topic title "${tp.t}"`);
      seenTitle.add(tp.t);
      if (!Array.isArray(tp.items)) { err(`${w}: items not an array`); return; }
      if (tp.items.length < 8 || tp.items.length > 12) err(`${w} "${tp.t}": ${tp.items.length} items (want 8-12)`);
      tp.items.forEach((it, ii) => {
        const wi = `${w}.${ii}`;
        if (!Array.isArray(it) || it.length !== 3) { err(`${wi}: item must be [sentence, answer, wrongs]`); return; }
        const [s, a, d] = it;
        if (!isStr(s) || !isStr(a) || !Array.isArray(d)) { err(`${wi}: bad types`); return; }
        checkSpanish(`${wi} sentence`, s);
        const blanks = s.split("___").length - 1;
        if (blanks !== 1) err(`${wi}: ${blanks} blanks in "${s}"`);
        if (/_{4,}/.test(s)) err(`${wi}: blank longer than ___`);
        // A hint in parentheses is only allowed at the very end (the app strips it from the spoken sentence).
        const paren = s.replace(/\s*\([^)]*\)\s*$/, "");
        if (/[()]/.test(paren)) err(`${wi}: parentheses only allowed as a trailing hint`);
        const answers = a.split("|");
        answers.forEach((x) => { if (!isStr(x) || x !== x.trim()) err(`${wi}: empty or untrimmed answer in "${a}"`); checkSpanish(`${wi} answer`, x); });
        if (new Set(answers.map(norm)).size !== answers.length) err(`${wi}: duplicate answers "${a}"`);
        if (d.length < 2) err(`${wi}: needs at least 2 wrong options`);
        d.forEach((x) => { if (!isStr(x)) err(`${wi}: empty wrong option`); else checkSpanish(`${wi} wrong`, x); });
        if (new Set(d).size !== d.length) err(`${wi}: duplicate wrong options`);
        const na = new Set(answers.map(norm));
        d.forEach((x) => { if (na.has(norm(x))) err(`${wi}: wrong option "${x}" matches an answer (accents ignored)`); });
        if (/___/.test(a) || d.some((x) => /___/.test(x))) err(`${wi}: blank inside an option`);
        // Capitalisation should match the position of the blank.
        const atStart = /^[¿¡]?___/.test(s);
        const cap = (x) => x[0] === x[0].toUpperCase() && x[0] !== x[0].toLowerCase();
        if (atStart && !cap(answers[0])) err(`${wi}: blank starts the sentence but answer is lower case`);
        if (!atStart && cap(answers[0]) && !/[.?!]\s+[¿¡]?___/.test(s)) warn(`${wi}: capitalised answer mid-sentence "${answers[0]}"`);
        d.forEach((x) => { if (cap(x) !== cap(answers[0])) err(`${wi}: wrong option "${x}" capitalised differently from the answer`); });
        const k = norm(s);
        if (seenSentence.has(k)) err(`${wi}: duplicate sentence (also ${seenSentence.get(k)})`);
        seenSentence.set(k, wi);
      });
    });
  }
}

/* ---------- SPEAKING ---------- */
const SP = win.ES_SPEAKING;
if (!SP || typeof SP !== "object") err("window.ES_SPEAKING missing");
else {
  const keys = Object.keys(SP).sort();
  if (keys.join() !== LEVELS.join()) err(`ES_SPEAKING levels are ${keys.join()}, expected 1,2,3,4`);
  const seenSay = new Map(), seenTalk = new Map();
  for (const lvl of LEVELS) {
    const L = SP[lvl] || {};
    const extra = Object.keys(L).filter((k) => !["say", "talk"].includes(k));
    if (extra.length) err(`speaking ${lvl}: unexpected keys ${extra.join()}`);
    const say = L.say || [], talk = L.talk || [];
    if (say.length < 22 || say.length > 28) err(`speaking ${lvl}: ${say.length} say (want about 25)`);
    if (talk.length < 5 || talk.length > 8) err(`speaking ${lvl}: ${talk.length} talk (want about 6)`);
    say.forEach((x, i) => {
      const w = `say ${lvl}.${i}`;
      if (!Array.isArray(x) || x.length < 1 || x.length > 2) { err(`${w}: must be [sentence] or [sentence, tip]`); return; }
      if (!isStr(x[0])) { err(`${w}: empty sentence`); return; }
      checkSpanish(w, x[0]);
      if (/\d/.test(x[0])) err(`${w}: digits in a say line "${x[0]}"`);
      if (/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s,.¿?¡!]/.test(x[0])) err(`${w}: unusual character in "${x[0]}"`);
      if (/_/.test(x[0])) err(`${w}: blank in a say line`);
      if (x.length === 2) { if (!isStr(x[1])) err(`${w}: empty tip`); else checkText(`${w} tip`, x[1]); }
      const k = norm(x[0]);
      if (seenSay.has(k)) err(`${w}: duplicate say line (also ${seenSay.get(k)})`);
      seenSay.set(k, w);
    });
    talk.forEach((x, i) => {
      const w = `talk ${lvl}.${i}`;
      if (!Array.isArray(x) || x.length !== 3) { err(`${w}: must be [prompt, minWords, hint]`); return; }
      if (!isStr(x[0])) err(`${w}: empty prompt`); else checkSpanish(w, x[0]);
      if (!Number.isInteger(x[1]) || x[1] < 3 || x[1] > 80) err(`${w}: bad min words ${x[1]}`);
      if (!isStr(x[2])) err(`${w}: empty hint`); else checkText(`${w} hint`, x[2]);
      const k = norm(x[0]);
      if (seenTalk.has(k)) err(`${w}: duplicate talk prompt (also ${seenTalk.get(k)})`);
      seenTalk.set(k, w);
    });
  }
}

/* ---------- Report ---------- */
for (const lvl of LEVELS) {
  const topics = (G && G[lvl]) || [];
  const items = topics.reduce((n, t) => n + ((t.items && t.items.length) || 0), 0);
  const s = (SP && SP[lvl]) || {};
  const tips = (s.say || []).filter((x) => x[1]).length;
  console.log(`Level ${lvl}: grammar ${topics.length} topics / ${items} items · speaking ${(s.say || []).length} say (${tips} with tips) / ${(s.talk || []).length} talk`);
}
warnings.forEach((w) => console.log("warn: " + w));
if (errors.length) { errors.forEach((e) => console.error("ERROR: " + e)); console.error(`${errors.length} error(s)`); process.exit(1); }
console.log("OK: grammar and speaking pass all checks.");
