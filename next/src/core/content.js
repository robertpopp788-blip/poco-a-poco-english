/* The learning content, from the old files in the repo root (the single source). Each side's files are one chunk, loaded the first time
   that side opens.
     await content.load("en")   -> { levels, vocab, grammar, reading, speaking, translate, boards, paras }
     content.get("en")          -> the same, or null while it isn't loaded.  content.now() = the open side's
     await content.load("geo")  -> { presidents, flagSets, flagLook, flagWhich, ...what geo.js works out: PRES, FLAG_SETS, FLAGS, LOOKS, CAPREG, presTyped ... }
     await content.map("us" | "eu" | "af")  -> { w, h, bg?, c: { place: { d, x, y } } }
     content.fixes              approved protests (POCO_FIXES) */
import "../../../fixes.js";
import { state, side, fixProg, ALL_SKILLS } from "./state.js";
import { emit } from "./bus.js";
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

const content = {
  get fixes() { return W.POCO_FIXES || { words: {}, sentences: {}, synonyms: [] }; },
  get: (s) => ready[s] || null,
  now: () => ready[side()] || null,
  measure,
  load(s) {
    if (!PACK[s]) return Promise.reject(new Error("No such side: " + s));
    return (waiting[s] = waiting[s] || PACK[s]().then((m) => {
      ready[s] = s === "geo" ? m.build() : language(s === "es");
      measure(); emit("content", { side: s });
      return ready[s];
    }).catch((e) => { delete waiting[s]; throw e; }));
  },
  map: (k) => MAP[k]().then(() => (k === "us" ? { w: 975, h: 610, c: W.US_MAP } : k === "eu" ? W.EU_MAP : W.AF_MAP))
};
export default content;
