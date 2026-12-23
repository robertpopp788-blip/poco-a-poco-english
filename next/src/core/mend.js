/* A damaged part of a save never stops the game. What can't be read is taken out, whole, and kept as it was in S.next.aside
   (`{ at: "eco.pets.owned", was: {...}, day }`), so nothing is lost and the rest goes on. The next time the save is opened every kept
   part is tried again: a companion only a newer version knows comes back by itself.
     mend(S)                 the shape of everything, before the first screen. -> how many parts were put aside just now
     mendIds(S, W)           companions, jobs and pens this version doesn't know; once the island's rules are loaded (core/eco.js)
   Unknown fields are never touched: they belong to a newer version. */
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/* ---------- what a part must look like: a kind is fn(value, path, out) -> the value to keep, or BAD ---------- */
const BAD = Symbol("bad");
const num = (v) => (typeof v === "number" && isFinite(v) ? v : typeof v === "string" && v.trim() && isFinite(+v) ? +v : BAD); // "845" is 845
const count = (v) => { const n = num(v); return n === BAD || n < 0 ? BAD : n; };
const str = (v) => (typeof v === "string" ? v : BAD);
const date = (v) => (typeof v === "string" && /^\d{4}-\d\d-\d\d/.test(v) && !isNaN(Date.parse(v)) ? v : BAD);
const any = (v) => v;
/* A record. "name!" must be there and right, or the whole record is put aside; any other wrong field only goes itself. */
const rec = (fields) => {
  const list = Object.entries(fields).map(([k, kind]) => [k.replace("!", ""), kind, k.endsWith("!")]);
  return (v, at, out) => {
    if (!plain(v)) return BAD;
    for (const [k, kind, must] of list) {
      if (v[k] === undefined || v[k] === null) { if (must) return BAD; if (v[k] === null && kind.box) delete v[k]; continue; }
      const was = v[k], now = kind(was, at + k + ".", out);
      if (now !== BAD) { if (now !== was) v[k] = now; } else if (must) return BAD; else { out.push({ at: at + k, was }); delete v[k]; }
    }
    return v;
  };
};
/* A table: every entry the same kind. */
const map = (kind) => {
  const f = (v, at, out) => {
    if (!plain(v)) return BAD;
    for (const k of Object.keys(v)) { const was = v[k], now = kind(was, at + k + ".", out); if (now === BAD) { out.push({ at: at + k, was }); delete v[k]; } else if (now !== was) v[k] = now; }
    return v;
  };
  f.box = true; return f;
};
/* A list. hole: empty places are fine (a plot with nothing planted) */
const list = (kind, hole) => {
  const f = (v, at, out) => {
    if (!Array.isArray(v)) return BAD;
    for (let i = 0; i < v.length; i++) {
      const was = v[i]; if (hole && (was === null || was === undefined)) { v[i] = null; continue; }
      const now = kind(was, at + i + ".", out);
      if (now !== BAD) v[i] = now; else { if (was !== null && was !== undefined) out.push({ at: at.slice(0, -1), was }); if (hole) v[i] = null; else v.splice(i--, 1); }
    }
    return v;
  };
  f.box = true; return f;
};
const box = (fields) => { const f = rec(fields); f.box = true; return f; };

/* ---------- the save ---------- */
/* Nobody sees one word ten thousand times: two tabs of an earlier build could add their counts up without end. What is left then is what the word's box says. */
const MANY = 1e4, word = rec({ "box!": count, due: date, seen: count, right: count, wrong: count, last: date });
const item = (v, at, out) => { const x = word(v, at, out); if (x !== BAD && [x.seen, x.right, x.wrong].some((n) => n > MANY)) { x.right = Math.max(1, Math.min(x.box, 9)); x.wrong = x.wrong > 0 && x.wrong <= MANY ? x.wrong : 0; x.seen = x.right + x.wrong; } return x; };
const score = rec({ "pct!": num, secs: num, at: date }), bests = box({ bests: map(score), groups: list(num) });
const skill = rec({ ptr: count, load: count, good: count, hist: list(num) }), day = map(any), LEVELS = ["a1", "a2", "b1", "b2", "c1", "c2"];
const prog = { started: date, level: count, skills: map(skill), days: map(day), sorted: map(any), para: map(any), wbNum: map(num), ...Object.fromEntries(LEVELS.map((k) => [k, bests])) };
const goals = box({ date, start: date, from: date, days: list(date), list: list(rec({ "id!": str, goal: num, pay: num, n: num })) }), side = box({ d: goals, w: goals });
const placed = list(rec({ "id!": str, x: num, z: num, rot: num }));
const eco = {
  carrots: num, total: num, inv: map(count), placed, indoor: placed, diary: list(rec({ "id!": str, "date!": date })), fish: map(count), wear: box({ player: map(any), pet: map(any) }),
  coop: box({ eggs: list(rec({ laid: date })), chickens: list(rec({})) }), land: box({ size: count }), day: box({ date, earned: num, runs: map(num), paid: map(any) }),
  pets: box({ starter: str, active: str, stones: num, owned: list(rec({ "id!": str, "through!": date, lastMeal: date })) }),
  farm: box({ "date!": date, next: num, feed: num, collected: map(num), losses: list(any), pens: map(rec({ "animals!": list(rec({ hunger: num })), limit: count, stock: count, ready: count })) }),
  crops: box({ date, harvested: map(num), farms: map(rec({ "plots!": list(rec({ "crop!": str, grown: num, dry: num, wet: date, planted: date }), true), sprinkler: num })) }),
  jobs: box({ date, house: count, workers: list(rec({ "pet!": str, "job!": str, since: date, last: date, paid: num, morale: num, today: box({}) })), reports: list(rec({ "date!": date, "lines!": list(rec({ "pet!": str })) })), night: box({ date, "inBed!": list(str), fresh: list(str) }), outing: box({ date }), outings: list(rec({})) }),
  tax: box({ week: date, mark: num, bills: list(rec({ "base!": num, "due!": date, fee: num, paid: date, issued: date, week: date })) }),
  kitchen: box({ seen: map(any), known: list(str), cooked: map(num) }), offshore: box({ records: map(rec({})), stars: num })
};
const life = {
  npc: box({ people: map(rec({ points: num, recent: list(any), likes: list(any), unlocked: list(any) })), mail: list(rec({})), discounts: map(any) }), quests: box({ sides: map(box({ list: list(rec({})) })), count: map(num) }),
  collect: box({ bag: map(num), found: map(any), donated: map(any), pieces: map(list(any)), rewards: map(any) }), social: box({ album: list(rec({})), stats: map(num) }), events: box({ seen: map(any), cups: list(rec({ "date!": date })) }),
  geoLearn: box({}), nameIt: box({}), shops: box({}), sound: box({})
};
/* Boards left half way are a kindness, not progress: what is damaged or far too big just goes, and isn't kept aside. The largest real one (every flag) is about 6 KB. */
const HALF = 20000, halves = (v) => {
  if (!plain(v)) return {}; const out = {};
  for (const k of Object.keys(v)) {
    if (k === "done") { if (Array.isArray(v.done)) out.done = v.done.filter((x) => typeof x === "string" && x.length < 40).slice(-60); }
    else if (plain(v[k])) out[k] = Object.fromEntries(Object.entries(v[k]).filter(([n, h]) => n.length < 200 && plain(h) && Array.isArray(h.q) && Array.isArray(h.won) && JSON.stringify(h).length < HALF).sort((a, b) => (+b[1].at || 0) - (+a[1].at || 0)).slice(0, 6));
  }
  return out;
};
const SAVE = rec({
  ...prog, savedAt: num, settings: box({ times: list(str), name: str }), items: map(item), es: box(prog), pres: box({ items: map(item), best: map(score) }), flags: box({ bests: map(score), group: str, look: str }),
  caps: bests, capsEu: bests, capsAf: bests, geo: box({ days: map(any) }), trouble: map(box({ ids: list(str), run: map(num) })), mission: box({ en: side, es: side, geo: side }),
  mem: box({ items: map(rec({ s: num, t: date, l: num, n: num })), decks: map(rec({ medal: num, checks: num, learned: date, last: date, next: date })), sides: map(rec({ budget: num, days: map(rec({})), ach: map(any), spi: num })) }),
  eco: box(eco), life: box(life), next: box({ half: halves, open: map(any), life: box({}), won: map(map(num)), pays: list(list(any)), did: num, rev: num, by: num, epoch: num, isle: num, last: map(num), fresh: rec({ "d!": date, n: num, s: map(any) }) })
});

/* ---------- putting aside, and back ---------- */
const dig = (S, path) => path.reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), S);
/* Every kept part goes back to its place if that is still free; what is still wrong is put aside again right after. */
function back(S, kept) {
  return kept.filter((x) => {
    if (!x || typeof x.at !== "string") return false;
    const path = x.at.split("."), end = path.pop(), home = dig(S, path);
    if (path.some((_, i) => Array.isArray(dig(S, path.slice(0, i + 1))))) return true; // a field of something in a list: lists move, so it only stays kept
    if (Array.isArray(home?.[end])) { home[end].push(x.was); return false; }
    if (!home || typeof home !== "object" || home[end] !== undefined) return true;
    home[end] = x.was; return false;
  });
}
const today = () => { const d = new Date(), two = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; }; // the local day, like every day in the save
const same = (a, b) => a.at === b.at && JSON.stringify(a.was) === JSON.stringify(b.was);
export function mend(S) {
  if (!plain(S.next)) S.next = {};
  const kept = Array.isArray(S.next.aside) ? S.next.aside : [], out = [], stay = back(S, kept);
  delete S.next.aside;
  SAVE(S, "", out);
  for (const k of Object.keys(S.es || {}).concat(Object.keys(S))) if (/^[abc][12]-\d+$/.test(k)) for (const o of [S, S.es]) if (o && k in o && bests(o[k], k + ".", out) === BAD) { out.push({ at: (o === S ? "" : "es.") + k, was: o[k] }); delete o[k]; }
  return note(S, kept, stay, out);
}
function note(S, kept, stay, out) {
  const all = stay.concat(out.map((x) => kept.find((k) => same(k, x)) || { ...x, day: today() }));
  if (all.length) S.next.aside = all.slice(-200); else delete S.next.aside;
  const fresh = out.filter((x) => !kept.some((k) => same(k, x)));
  if (fresh.length) console.warn("Put aside, couldn't be read:", fresh.map((x) => x.at).join(", "));
  return fresh.length;
}
export function mendIds(S, W) {
  const e = S?.eco, types = W.POCO_PETS?.types, jobs = W.POCO_JOBS?.jobs, pens = W.POCO_FARM?.species, out = []; if (!e || !types) return 0;
  const sift = (l, ok, at) => { if (Array.isArray(l)) for (let i = 0; i < l.length; i++) if (!ok(l[i])) { out.push({ at, was: l[i] }); l.splice(i--, 1); } };
  if (e.pets) {
    if (!Array.isArray(e.pets.owned)) e.pets.owned = [];
    sift(e.pets.owned, (p) => types.has(p.id), "eco.pets.owned");
    if (!types.has(e.pets.starter) || types.get(e.pets.starter).price) e.pets.starter = e.pets.owned.find((p) => !types.get(p.id).price)?.id || "bunny";
  }
  const gone = new Set(out.map((x) => x.was.id));
  if (e.jobs) sift(e.jobs.workers, (w) => !gone.has(w.pet) && types.has(w.pet) && (!jobs || jobs.some((j) => j.id === w.job)), "eco.jobs.workers");
  if (pens) for (const k of Object.keys(e.farm?.pens || {})) if (!pens[k]) { out.push({ at: "eco.farm.pens." + k, was: e.farm.pens[k] }); delete e.farm.pens[k]; }
  const kept = S.next.aside || [];
  return out.length ? note(S, kept, kept, out) : 0;
}
