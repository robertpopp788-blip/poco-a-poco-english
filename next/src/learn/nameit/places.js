/* Name it on Geography Island, the rules: what stands there, what it asks, and what comes next. In English. No page and no three.js here.
     the six statues        who is this?                       today's six of Presidents' Walk
     the flagpole           whose flag is this?                any flag of the world goes up
     the Map House          a state and its capital
     the World Atlas        a country and its capital, Europe and Africa
     the signpost           a city: which country, or which state?
     the balloon            a landmark somewhere in the world  sights.js
   A question: { kind, spot (what lights up), id (what is remembered), mem? (its item in S.mem), ask, clue, pic | art | shape, name (the answer), say, note,
                 check(typed) -> "ok" | "close" | "no" | "empty" | a hint in words, options() -> four names } */
import { checkTyped, deaccent } from "../../core/answers.js";
import { SIGHTS } from "./sights.js";

const plain = (s) => deaccent(String(s)).replace(/[’']/g, "").trim();
const typed = (v, names) => { const n = plain(v).replace(/^(the|its|it is|this is|thats|that is)\s+/i, ""); return checkTyped(n, names.map((x) => plain(x).replace(/^the\s+/, "")), false); };

/* ---------- what stands on the island ---------- */
export const PLACES = {
  hall: ["Presidents' Hall", "Its dome looks like the one on the Capitol in Washington, D.C.", "Which building is for the presidents?"],
  flags: ["Flag Tower", "Almost two hundred countries, and every one has a flag of its own.", "Where can you learn the flags of the world?"],
  flagpole: ["Flagpole", "A new flag goes up here every day.", "Where does the flag of the day go up?"],
  maps: ["Map House", "Fifty states, and each one has its own capital.", "Where can you learn the capitals of the fifty states?"],
  world: ["World Atlas", "The line around the middle of the Earth is the Equator.", "What shows you the whole Earth at once?"],
  signs: ["Signpost", "Every arm points to a capital, and says how far it is.", "What tells you how far away the capitals are?"],
  museum: ["Museum", "What the sea brings to the island is kept here.", "Where is everything kept that the sea brings?"],
  looks: ["Look-alikes", "Some flags are almost twins. Romania and Chad, for example.", ""],
  looks2: ["Look-alikes", "Some flags are almost twins. Indonesia and Monaco, for example.", ""],
  quiz: ["Quiz Show", "Five questions about presidents, flags and capitals.", "Where can you play a quiz?"],
  balloon: ["Hot-air balloon", "People first flew in one in 1783, over Paris.", "What could take you high above the island?"],
  compass: ["Compass rose", "Its points are north, east, south and west.", "What shows you where north is?"]
};
const MODEL = { bld_hall: "hall", bld_flags: "flags", bld_flagpole: "flagpole", bld_maps: "maps", bld_world: "world", bld_signs: "signs", bld_museum: "museum", bld_looks: "looks", bld_looks2: "looks2", bld_quiz: "quiz", dyn_balloon: "balloon", ground_compass: "compass" };
/** The model's name -> its key here: "bust1" to "bust6", a key of PLACES, or null */
export const spotOf = (name) => { const n = String(name || "").replace(/\.\d+$/, ""), b = n.match(/^bld_(bust[1-6])$/); return b ? b[1] : MODEL[n] || null; };

/* ---------- the questions ---------- */
/* Capitals on the arms of the signpost, one per arm (life/geo-learn.js SIGNS). */
const SIGNPOST = ["France", "United Kingdom", "Italy", "Russia", "Iceland", "Greece", "Egypt", "Kenya", "South Africa", "Senegal", "Nigeria", "Morocco", "Hawaii", "Alaska", "California", "Texas", "Massachusetts", "Florida"];
const REGION = { us: ["maps", "state"], eu: ["world", "country"], af: ["world", "country"] };

/** Questions({ G: content.get("geo"), items: the memory catalog's items, options(id): four answers, statues: today's six as places in G.presidents }) */
export function Questions({ G, items, options, statues, mix = (l) => l }) {
  const four = (right, pool) => mix([right, ...mix(pool.filter((x) => x !== right)).slice(0, 3)]);
  const pres = (p, spot) => ({ kind: "statue", spot, id: p.id, mem: p.id, ask: "Who is this?", clue: `${G.ordinal(p.n)} president of the United States`, pic: G.presPic(p), name: p.name, note: G.presidents[p.n - 1][3], small: `${G.ordinal(p.n)} president, ${G.presidents[p.n - 1][1]}`, check: items[p.id].check, options: () => options(p.id) });
  const capitalOf = (name) => { for (const k of ["eu", "af"]) { const c = G.CAPREG[k].list.find((x) => x.st === name); if (c) return `Its capital is ${c.cap}`; } return ""; };
  const flag = (f) => ({ kind: "flag", spot: "flagpole", id: "f:" + f.code, mem: "f:" + f.code, ask: "Whose flag is this?", clue: "", flag: G.flagPic(f), name: f.name, small: capitalOf(f.name), note: "", check: items["f:" + f.code].check, options: () => options("f:" + f.code) });
  const row = (id) => { const k = { "cu:": "us", "ce:": "eu", "ca:": "af" }[id.slice(0, 3)], R = G.CAPREG[k], c = R.list.find((x) => x.st === id.slice(3)); return { k, R, c }; };
  const capital = (id) => { const { k, c } = row(id), [spot, what] = REGION[k]; return { kind: "capital", spot, id, mem: id, ask: "What's its capital?", clue: c.st, shape: [k, c.st], name: c.cap, small: `Capital of ${c.st}`, note: "", what, check: items[id].check, options: () => options(id) }; };
  /* The other way round: it counts for the same capital. */
  const city = (id) => { const { k, R, c } = row(id), what = REGION[k][1], names = [c.st, ...(G.FLAGS.find((f) => f.name === c.st)?.ans || [])]; return { kind: "city", spot: "signs", id, mem: id, ask: `Which ${what} is it in?`, clue: "", sign: c.cap, name: c.st, small: `${c.cap} is its capital`, note: "", shape: null, after: [k, c.st], check: (v) => typed(v, names), options: () => four(c.st, R.list.map((x) => x.st)) }; };
  const sight = (s) => ({ kind: "sight", spot: "balloon", id: "s:" + s.id, ask: "What is this landmark?", clue: "", art: s, name: s.name, small: s.where, note: s.fact, check: (v) => typed(v, [s.name, ...(s.alts || [])]), options: () => four(s.name, SIGHTS.map((x) => x.name)) });
  const caps = Object.keys(items).filter((id) => items[id].kind === "cap");
  const pool = {
    statue: () => statues.map((k, i) => pres(G.PRES[k], "bust" + (i + 1))),
    flag: () => G.FLAGS.map(flag), capital: () => caps.map(capital), city: () => caps.filter((id) => SIGNPOST.includes(id.slice(3))).map(city), sight: () => SIGHTS.map(sight)
  };
  /* She hears about a thing and goes to find it: a statue by what that president did, a building by what it's for. */
  const find = () => [...statues.map((k, i) => ({ kind: "find", spot: "bust" + (i + 1), id: G.PRES[k].id, mem: G.PRES[k].id, ask: "Find the statue", clue: G.presidents[k][3], name: G.PRES[k].name, small: `${G.ordinal(k + 1)} president, ${G.presidents[k][1]}`, note: "", pic: G.presPic(G.PRES[k]) })),
    ...Object.entries(PLACES).filter(([, p]) => p[2]).map(([key, p]) => ({ kind: "find", spot: key, id: "p:" + key, ask: "Find it on the island", clue: p[2], name: p[0], small: "", note: p[1] }))];
  return { pool, find, pres };
}

/* ---------- a round ---------- */
/** Five questions, five different things on the island: statues, a flag, a landmark, a capital, a city. */
export const PLAN = ["statue", "flag", "sight", "capital", "statue", "city"];
/** What to ask of one kind: what she just missed, then what is fading, then the next new ones, then anything.
    o = { asked: [ids], late: Set, items: S.mem.items, recall(item, day), day, right: { id: count }, order: ids in the order they are learned } */
export function choose(list, { asked = [], late = new Set(), items = {}, recall = () => 1, day, right = {}, rng = Math.random }) {
  const left = list.filter((q) => !asked.includes(q.id)); if (!left.length) return null;
  const rank = (q) => { if (late.has(q.mem || q.id)) return 0; const it = q.mem ? items[q.mem] : null, new_ = q.mem ? !it : !right[q.id]; return it && recall(it, day) < 0.9 ? 1 : new_ ? 2 : 3; };
  const by = [0, 1, 2, 3].map((n) => left.filter((q) => rank(q) === n)), first = by.findIndex((l) => l.length);
  // Something new comes in now and then, also while a lot is fading; new ones in their order, a handful at a time.
  const from = first === 1 && by[2].length && rng() < 0.3 ? by[2].slice(0, 6) : first === 2 ? by[2].slice(0, 6) : by[first].slice(0, 8);
  return from[Math.floor(rng() * from.length)];
}
/** Speech has no capitals and no commas, and it likes to begin with "it's". */
export const heardName = (text) => String(text || "").replace(/[.,!?]/g, " ").trim().replace(/^(it's|its|it is|this is|that's|that is|i think it's|i think|he's|he is|president)\s+/i, "").replace(/^(it's|president|the flag of)\s+/i, "").trim();
