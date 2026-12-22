/* The learning content, from the old files in the repo root (the single source). Each side's files are one chunk, loaded the first time
   that side opens.
     await content.load("en")   -> { levels, vocab, grammar, reading, speaking, translate, boards, paras }
     content.get("en")          -> the same, or null while it isn't loaded.  content.now() = the open side's
     await content.load("geo")  -> { presidents, flagSets, flagLook, flagWhich, ...what geo.js works out: PRES, FLAG_SETS, FLAGS, LOOKS, CAPREG, presTyped ... }
     await content.map("us" | "eu" | "af")  -> { w, h, bg?, c: { place: { d, x, y } } }
     content.fixes              the answers approved in the daily review: { words, sentences, synonyms }. fixes.js at the root of the site is read while the
                                game runs, never built in: the review changes that one file and nothing else. Network first, the last copy offline (sw.src.js) */
import { PREVIEW } from "./mode.js";
import { state, side, fixProg, ALL_SKILLS } from "./state.js";
import { emit, on } from "./bus.js";
import { boardSet } from "./boardset.js";

const W = globalThis;
const PACK = { en: () => import("./packs/en.js"), es: () => import("./packs/es.js"), geo: () => import("./packs/geo.js") };
const MAP = { us: () => import("../../../usmap.js"), eu: () => import("../../../euromap.js"), af: () => import("../../../africamap.js") };
const ready = {}, waiting = {};

/* The Translate lesson: one short paragraph in the language being learned, to write in your own. PARAS sentences are [spanish, english];
   ES_PARAS sentences are [english, "spanish | other good versions"]. The id is the paragraph's place in its file, so it stays put. */
const translateItems = (paras, es) => (paras || []).map((p, n) => p && Array.isArray(p.s) && {
  id: (es ? "etp" : "tp") + n, lvl: p.lvl, title: p.title, kind: "translate", s: p.s,
  text: p.s.map((x) => String(x[1]).split(" | ")[0].trim()).join(" "), model: p.s.map((x) => x[0]).join(" ")
}).filter(Boolean).sort((a, b) => a.lvl - b.lvl);

function language(es) {
  const c = es ? W.ES_CONTENT : W.CONTENT, paras = es ? W.ES_PARAS : W.PARAS;
  const out = { ...c, paras, translate: translateItems(paras, es), boards: boardSet(es) };
  ALL_SKILLS.forEach((k) => out[k].forEach((it, i) => (it.i = i)));
  return out;
}
/* New lessons measure an older save's missing parts. */
function measure() {
  if (!state.S) return;
  fixProg(state.S, ready.en); fixProg(state.S.es, ready.es);
}

let fixes = { words: {}, sentences: {}, synonyms: [] }, asked = 0;
/* Whatever stands in that file, an older or a damaged one too: only lists of texts come out of it. */
export function cleanFixes(f) {
  const o = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {}), texts = (l) => (Array.isArray(l) ? l.filter((x) => typeof x === "string" && x.trim()) : []), of = (x, fn) => Object.fromEntries(Object.entries(o(x)).map(([k, v]) => [k, fn(v)]));
  return { words: of(o(f).words, (v) => ({ en: texts(o(v).en), es: texts(o(v).es) })), sentences: of(o(f).sentences, texts), synonyms: (Array.isArray(o(f).synonyms) ? f.synonyms : []).map(texts).filter((g) => g.length > 1) };
}
function askFixes() { // once a visit, and again when she comes back hours later
  if (typeof document === "undefined" || !document.createElement || (asked && Date.now() - asked < 4 * 36e5)) return; asked = Date.now();
  const s = document.createElement("script"); s.src = (PREVIEW ? "../" : "") + "fixes.js"; s.async = true;
  s.onload = () => { fixes = cleanFixes(W.POCO_FIXES); s.remove(); }; s.onerror = () => { asked = 0; s.remove(); }; document.head.append(s);
}
on("wake", () => { if (asked) askFixes(); });

const content = {
  get fixes() { return fixes; },
  get: (s) => ready[s] || null,
  now: () => ready[side()] || null,
  measure,
  load(s) {
    if (!PACK[s]) return Promise.reject(new Error("No such side: " + s));
    return (waiting[s] = waiting[s] || PACK[s]().then((m) => {
      ready[s] = s === "geo" ? m.build() : language(s === "es");
      measure(); emit("content", { side: s }); if (s !== "geo") askFixes();
      return ready[s];
    }).catch((e) => { delete waiting[s]; throw e; }));
  },
  map: (k) => MAP[k]().then(() => (k === "us" ? { w: 975, h: 610, c: W.US_MAP } : k === "eu" ? W.EU_MAP : W.AF_MAP))
};
export default content;
