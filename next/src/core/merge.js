/* Two copies of one person's progress that both went on: another phone, another tab, an old page left open. No page, no network, no clock.
     base    the copy both grew from: what the account held when this device last saw it (null when nobody knows)
     theirs  what the account (or the other tab) holds now          mine  what this device has
     merge(base, theirs, mine) -> { S, ask }
   What was LEARNED always comes together: words, days, best scores, medals and trophies only ever grow, so the better or later record wins.
   The ISLAND (carrots, things, farm, companions, villagers) is one thing and is never mixed: animals fed twice or a harvest sold twice would come
   out of it. If only one copy did something there, that island goes on and the carrots the other one earned by learning are added to it. If both
   did, `ask` holds both results, { mine, theirs }, and the person picks; S is null then.
   Nothing is paid twice: every payment has a name (S.next.pays, written by eco.js), and the same name counts once. Payments v90 made have no name:
   of those only the part that can't be the same ones is added.
   What both changed and can't be compared (the chosen level, a setting) follows the copy saved last. */
import { projection } from "./prints.js";

const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v), has = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
export const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
export function same(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  const k = Object.keys(a); return k.length === Object.keys(b).length && k.every((x) => has(b, x) && same(a[x], b[x]));
}
const num = (v) => (typeof v === "number" && isFinite(v) ? v : 0), keys = (...o) => [...new Set(o.flatMap((x) => (plain(x) ? Object.keys(x) : [])))];

/* ---------- how two versions of one thing become one: fn(base, theirs, mine, late) ; late = "t" or "m", the copy saved last ---------- */
const last = (b, t, m, late) => (t === undefined ? m : m === undefined ? t : same(t, b) ? m : same(m, b) ? t : late === "m" ? m : t);
/* Objects field by field. Gone from one copy and untouched in the other: gone. */
const fields = (of = {}, rest = deep) => (b, t, m, late) => {
  if (!plain(t) || !plain(m)) return last(b, t, m, late);
  const out = {}, B = plain(b) ? b : null;
  for (const k of keys(t, m)) {
    if (B && has(B, k) && (!has(t, k) || !has(m, k)) && !of[k]?.grows && same(B[k], has(t, k) ? t[k] : m[k])) continue;
    out[k] = !has(t, k) ? m[k] : !has(m, k) ? t[k] : (of[k] || rest)(B?.[k], t[k], m[k], late);
  }
  return out;
};
const grows = (fn) => { const f = (...a) => fn(...a); f.grows = true; return f; };
const deep = (b, t, m, late) => (same(t, m) ? t : plain(t) && plain(m) ? fields()(b, t, m, late) : last(b, t, m, late));
const most = grows((b, t, m) => (typeof t === "number" && typeof m === "number" ? Math.max(t, m) : t ?? m));
const first = grows((b, t, m) => (typeof t === "string" && typeof m === "string" ? (t < m ? t : m) : t ?? m)); // the earlier day
const table = (fn) => grows((b, t, m, late) => (plain(t) && plain(m) ? Object.fromEntries(keys(t, m).map((k) => [k, !has(t, k) ? m[k] : !has(m, k) ? t[k] : fn(b?.[k], t[k], m[k], late)])) : plain(t) ? t : m));
const sum = (b, t, m) => (b === undefined ? Math.max(num(t), num(m)) : Math.max(num(t) + num(m) - num(b), num(t), num(m)));

/* A word or sentence to learn: the copy that saw it last knows how well it goes; every time it was seen counts. */
const item = (b, t, m) => {
  if (same(t, b)) return m; if (same(m, b)) return t;
  const lateOne = (t.last || "") !== (m.last || "") ? ((t.last || "") > (m.last || "") ? t : m) : num(t.seen) >= num(m.seen) ? t : m;
  return { ...(lateOne === t ? m : t), ...lateOne, ...Object.fromEntries(["seen", "right", "wrong"].filter((k) => has(t, k) || has(m, k)).map((k) => [k, sum(b?.[k], t[k], m[k])])) };
};
const memory = (b, t, m) => (same(t, b) ? m : same(m, b) ? t : (t.t || "") !== (m.t || "") ? ((t.t || "") > (m.t || "") ? t : m) : num(t.n) >= num(m.n) ? t : m);
const score = (b, t, m) => (num(t?.pct) !== num(m?.pct) ? (num(t?.pct) > num(m?.pct) ? t : m) : num(t?.secs) <= num(m?.secs) ? t : m);
/* A day: every lesson of both; of the same lesson the longer one. */
const lesson = (b, t, m) => (typeof t === "number" && typeof m === "number" ? Math.max(t, m) : plain(t) && plain(m) ? (num(t.n) >= num(m.n) ? t : m) : t || m);
const day = grows((b, t, m) => (plain(t) && plain(m) ? table(lesson)(b, t, m) : lesson(b, t, m)));
const skill = fields({ ptr: most });
const deck = (b, t, m) => { if (same(t, b)) return m; if (same(m, b)) return t; const l = (t.last || "") !== (m.last || "") ? ((t.last || "") > (m.last || "") ? t : m) : num(t.checks) >= num(m.checks) ? t : m; const o = l === t ? m : t; return { ...o, ...l, medal: Math.max(num(t.medal), num(m.medal)), ...(t.learned && m.learned ? { learned: first(0, t.learned, m.learned) } : {}) }; };
/* A list of short words (what gives trouble): what either added is in, what either took out is out. */
const set = (b, t, m) => (Array.isArray(t) && Array.isArray(m) ? [...new Set(t.concat(m))].filter((x) => (t.includes(x) && m.includes(x)) || !Array.isArray(b) || !b.includes(x)) : t || m);
const bests = fields({ bests: table(score) });
const LEVEL = /^[abc][12](-\d+)?$/, levels = (...o) => Object.fromEntries(keys(...o).filter((k) => LEVEL.test(k)).map((k) => [k, bests]));
const PROG = { started: first, skills: table(skill), days: table(day), sorted: table(most), para: table(fields({ best: most })) };
const prog = (extra = {}) => (b, t, m, late) => fields({ ...levels(t, m), ...PROG, ...extra })(b, t, m, late);
const ach = fields({ days: table(day), ach: table(first), pb: most, quick: most, comeback: most, bestKeep: most });
const goals = (b, t, m, late) => { // a goal taken on either copy is taken
  const from = (x) => x.date || x.start || ""; if (!plain(t) || !plain(m)) return t || m; if (from(t) !== from(m)) return from(t) > from(m) ? t : m;
  const [a, o] = late === "m" ? [m, t] : [t, m], of = new Map((o.list || []).map((x) => [x.id, x]));
  return { ...o, ...a, ...(a.days || o.days ? { days: [...new Set([...(t.days || []), ...(m.days || [])])].sort() } : {}), list: (a.list || []).map((x) => { const y = of.get(x.id); return y ? { ...y, ...x, n: Math.max(num(x.n), num(y.n)), ...(x.done || y.done ? { done: x.done || y.done } : {}), ...(x.got || y.got ? { got: true } : {}) } : x; }) };
};
const PAYS = 300; // names kept: far more than two copies can earn apart
const pays = grows((b, t, m) => { const seen = new Set(); return (t || []).concat(m || []).filter((x) => Array.isArray(x) && !seen.has(x[0]) && seen.add(x[0])).slice(-PAYS); });
const next = fields({ open: table(first), won: table(table(most)), pays, rev: most, did: most, epoch: most, isle: most, last: table(most), aside: (b, t, m) => t.concat(m.filter((x) => !t.some((y) => same(x, y)))).slice(-200) });
const LIFE = ["geoLearn", "nameIt", "sound"]; // the parts of S.life that are learning or a preference; the rest is the island
const ISLAND = { eco: 1, life: 1 };
const all = (b, t, m, late) => fields({
  ...levels(t, m), ...PROG, items: table(item), es: prog(), geo: fields({ days: table(day) }), pres: fields({ items: table(item), best: table(score) }), flags: bests, caps: bests, capsEu: bests, capsAf: bests,
  trouble: table(fields({ ids: set })), mem: fields({ items: table(memory), decks: table(deck), sides: table(ach) }), mission: fields({ en: fields({ d: goals, w: goals }), es: fields({ d: goals, w: goals }), geo: fields({ d: goals, w: goals }) }),
  revSeen: most, savedAt: most, next, eco: last, life: last
})(b, t, m, late);

/* ---------- which copy grew from which ---------- */
/* Everything old has is also in now: nothing learned or earned is missing. */
export function contains(now, old) {
  const N = plain(now) ? now : {}, O = plain(old) ? old : {}, every = (a, b, ok) => Object.keys(b || {}).every((k) => a && has(a, k) && ok(a[k], b[k]));
  const P = (n, o) => every(n?.days, o?.days, (x, y) => !plain(y) || Object.keys(y).every((k) => plain(x) && has(x, k))) && Object.keys(o || {}).filter((k) => LEVEL.test(k)).every((k) => every(n?.[k]?.bests, o[k]?.bests, (x, y) => num(x?.pct) >= num(y?.pct)));
  const isle = num(N.next?.isle) > num(O.next?.isle); // an island picked on purpose since: its carrots don't count
  return every(N.items, O.items, (x, y) => num(x?.seen) >= num(y?.seen)) && P(N, O) && (!O.es || P(N.es, O.es)) && every(N.geo?.days, O.geo?.days, () => true) && every(N.pres?.items, O.pres?.items, (x, y) => num(x?.seen) >= num(y?.seen))
    && [["pres", "best"], ["flags", "bests"], ["caps", "bests"], ["capsEu", "bests"], ["capsAf", "bests"]].every(([a, b]) => every(N[a]?.[b], O[a]?.[b], (x, y) => num(x?.pct) >= num(y?.pct)))
    && every(N.mem?.items, O.mem?.items, () => true) && every(N.mem?.decks, O.mem?.decks, (x, y) => num(x?.medal) >= num(y?.medal)) && (isle || num(N.eco?.total) >= num(O.eco?.total));
}
/* How much there is, roughly: words, days, best scores, medals and the carrots ever earned. */
export function size(S) {
  if (!plain(S)) return 0; const n = (o) => (plain(o) ? Object.keys(o).length : 0), P = (p) => 5 * n(p?.days) + Object.keys(p || {}).filter((k) => LEVEL.test(k)).reduce((a, k) => a + 3 * n(p[k]?.bests), 0);
  return n(S.items) + n(S.mem?.items) + n(S.pres?.items) + P(S) + P(S.es) + 5 * n(S.geo?.days) + 3 * [S.pres?.best, S.flags?.bests, S.caps?.bests, S.capsEu?.bests, S.capsAf?.bests].reduce((a, o) => a + n(o), 0) + Math.round(num(S.eco?.total) / 40);
}

/* ---------- the island ---------- */
const byOld = (S) => S.next?.by !== S.savedAt; // the last to save it was v90 (or an older remake), which names no payments and marks nothing
const acted = (b, x) => (num(x.next?.did) !== num(b.next?.did) || byOld(x)) && projection(x) !== projection(b);
const named = (S, b) => { const old = new Set((b?.next?.pays || []).map((x) => x[0])); return (S.next?.pays || []).filter((x) => Array.isArray(x) && !old.has(x[0]) && num(x[1]) > 0); };
const total = (l) => l.reduce((a, x) => a + num(x[1]), 0);
/* What the other copy earned by learning and this island doesn't have yet. A payment is [name, carrots, day, key] (eco.js). */
const proof = (b, win, x) => { // this island's copy can show that it wasn't paid there: no trophy, or no such round on that day
  const [kind, side, id] = x[0].split("|"); if (kind === "trophy") return !win.mem?.sides?.[side]?.ach?.[id];
  const d = win.eco?.day, was = b.eco?.day; return !!x[3] && d?.date === x[2] && num(d.runs?.[x[3]]) <= (was?.date === d.date ? num(was.runs?.[x[3]]) : 0);
};
export function owed(b, win, lose) {
  const W = named(win, b), L = named(lose, b), paid = new Set(W.map((x) => x[0])), blind = (S, l) => Math.max(0, num(S.eco?.total) - num(b.eco?.total) - total(l)); // blind: earned without a name
  const apart = L.filter((x) => !paid.has(x[0])), sure = total(apart.filter((x) => proof(b, win, x))), bl = blind(lose, L), bw = blind(win, W);
  return sure + Math.max(0, total(apart) - sure + bl - bw - Math.min(bl, total(W)));
}
function island(S, b, win, lose) {
  const n = b ? owed(b, win, lose) : 0;
  for (const k in ISLAND) { delete S[k]; if (win[k] !== undefined) S[k] = copy(win[k]); }
  for (const k of LIFE) { const x = deep(b?.life?.[k], win.life?.[k], lose.life?.[k], "t"); if (x !== undefined) (S.life ||= {})[k] = copy(x); }
  if (win.next?.life !== undefined) S.next.life = copy(win.next.life); else delete S.next.life;
  const e = S.eco, o = lose.eco?.day; if (!e) return S;
  if (n) { e.carrots = num(e.carrots) + n; e.total = num(e.total) + n; }
  if (e.day && o && o.date === e.day.date) { // today's one carrot for practice is one, whichever copy got it
    e.day.paid = { ...(o.paid || {}), ...(e.day.paid || {}) }; e.day.runs = table(most)(null, e.day.runs || {}, o.runs || {}); if (n) e.day.earned = num(e.day.earned) + n;
  }
  return S;
}
/* The farther copy of an island nobody touched: the days it lived through by itself are the same ones. */
const ahead = (t, m) => { const at = (S) => [S.eco?.farm?.date, S.eco?.jobs?.date, S.eco?.crops?.date, S.eco?.day?.date].map((x) => x || "").sort().at(-1), a = at(t), b = at(m); return a !== b ? (a > b ? t : m) : num(t.eco?.total) >= num(m.eco?.total) ? t : m; };

export function merge(base, theirs, mine) {
  const b = base && contains(theirs, base) && contains(mine, base) ? base : null, late = num(mine.savedAt) >= num(theirs.savedAt) ? "m" : "t";
  const learned = () => { const S = copy(all(b, theirs, mine, late)); S.next = S.next || {}; return S; };
  const both = () => ({ S: null, ask: { mine: island(learned(), b, mine, theirs), theirs: island(learned(), b, theirs, mine) } });
  const one = (win) => ({ S: island(learned(), b, win, win === mine ? theirs : mine), ask: null });
  if (!theirs.eco || !mine.eco) return one(theirs.eco ? theirs : mine);
  if (projection(theirs) === projection(mine) && (b || num(theirs.eco.carrots) === num(mine.eco.carrots))) return one(ahead(theirs, mine));
  if (!b) return contains(theirs, mine) ? one(theirs) : contains(mine, theirs) ? one(mine) : both();
  const t = acted(b, theirs), m = acted(b, mine);
  return t && m ? both() : one(t ? theirs : m ? mine : ahead(theirs, mine));
}

/* ---------- this device and the account ----------
   What to do when the account holds something this device hasn't seen. `stranger`: the progress here was never this account's.
     { do: "take" }        the account's copy goes on here          { do: "keep" }   this device's goes to the account
     { do: "both", S }     the two together                         { do: "ask", ask: { mine, theirs }, whole }   the person picks: an island, or (whole) one of two different progresses
   aside: "mine" | "theirs" = that copy has something the result doesn't, so it is kept first (copies.js). */
const FEW = 60; // a guest's first minutes: less than this never makes anybody choose
export function decide({ base = null, theirs, mine, stranger = false, blank = () => false }) {
  if (!mine) return { do: "take" };
  const et = num(theirs.next?.epoch), em = num(mine.next?.epoch); // somebody started over, or loaded a backup, on purpose
  if (blank(mine) && em <= et) return { do: "take" };
  if (stranger) {
    if (blank(theirs) || contains(mine, theirs)) return { do: "keep" };
    if (contains(theirs, mine)) return { do: "take" };
    return size(mine) < FEW && size(mine) * 4 < size(theirs) ? { do: "take", aside: "mine" } : { do: "ask", whole: true, ask: { mine, theirs } };
  }
  if (et !== em) return et > em ? { do: "take", aside: contains(theirs, mine) ? null : "mine" } : { do: "keep", aside: contains(mine, theirs) ? null : "theirs" };
  if (base && num(mine.savedAt) === num(base.savedAt) && contains(theirs, base)) return { do: "take" }; // nothing happened here since
  const { S, ask } = merge(base, theirs, mine); if (ask) return { do: "ask", whole: false, ask };
  if (contains(theirs, mine) && !base) return { do: "take" };
  return { do: "both", S };
}
