/* Two copies of one person's progress that both went on: another phone, another tab, an old page left open. No page, no network, no clock.
     base    the copies both may have grown from: what the account held when this device last saw it, what was sent and never answered, kept copies.
             The fullest one that both have everything of is used; without one (null) nothing is taken for granted
     theirs  what the account (or the other tab) holds now          mine  what this device has
     merge(base, theirs, mine) -> { S, ask }
   What was LEARNED always comes together: words, days, best scores, medals and trophies only ever grow, so the better or later record wins.
   The ISLAND (carrots, things, farm, companions, villagers) is one thing and is never mixed: animals fed twice or a harvest sold twice would come
   out of it. If only one copy did something there, that island goes on and the carrots the other one earned by learning are added to it. If both
   did, `ask` holds both results, { mine, theirs }, and the person picks; S is null then. Care is never a choice (care.js): fed, watered or
   given a meal on either copy means fed, on every island that can come out of here. What the days do by themselves is nobody's doing.
   Nothing is paid twice: every payment has a name (S.next.pays, written by eco.js), and the same name counts once. Payments v90 made have no name:
   of those only the part that can't be the same ones is added.
   What both changed and can't be compared (the chosen level, a setting) follows the copy saved last. */
import { projection, mark } from "./prints.js";
import { care, keepsakes, lived } from "./care.js";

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
/* Boards left half way (learn/boards/half.js). Finished or started over on either copy: over, however far the other one went on with it. The same one on both: the farther. */
const SIX = 6, half = grows((b, t, m) => {
  if (!plain(t) || !plain(m)) return plain(t) ? t : m; const ids = (x) => (Array.isArray(x.done) ? x.done : []), done = [...new Set([...ids(t), ...ids(m)])].slice(-60), over = new Set(done), far = (x) => num(x?.won?.length), out = {};
  const pick = (x, y) => (!plain(x) ? y : !plain(y) ? x : x.id && x.id === y.id && far(x) !== far(y) ? (far(x) > far(y) ? x : y) : num(x.at) >= num(y.at) ? x : y);
  for (const sd of keys(t, m)) if (sd !== "done") out[sd] = Object.fromEntries(keys(t[sd], m[sd]).map((k) => { const l = [t[sd]?.[k], m[sd]?.[k]].filter((x) => plain(x) && !over.has(x.id)); return [k, pick(l[0], l[1])]; }).filter((x) => x[1]).sort((x, y) => num(y[1].at) - num(x[1].at)).slice(0, SIX));
  return { ...out, ...(done.length ? { done } : {}) };
});
const nextOf = fields({ half, open: table(first), won: table(table(most)), pays, trail: (b, t, m, late) => { const [x, y] = late === "m" ? [t, m] : [m, t]; return [...new Set([].concat(x || []).filter((k) => ![].concat(y || []).includes(k)).concat(y || []))].slice(-80); }, rev: most, did: most, food: most, epoch: most, isle: most, last: table(most), aside: (b, t, m) => t.concat(m.filter((x) => !t.some((y) => same(x, y)))).slice(-200) });
/* The remake's own part. A copy that lacks it, or a piece of it, never had it (a page of v90 from before the switch): nobody throws a whole piece away. Besides what is
   taken out for good when it is mended, or told; the island's own (life, days) come with the island. */
const GONE = ["aside", "fresh", "news"], next = grows((b, t, m, late) => { if (!plain(t) || !plain(m)) return plain(t) ? t : m; const S = nextOf(b, t, m, late); for (const k of keys(t, m)) if (!has(S, k) && !GONE.includes(k)) S[k] = has(t, k) ? t[k] : m[k]; return S; });
const LIFE = ["geoLearn", "nameIt", "sound"]; // the parts of S.life that are learning or a preference; the rest is the island
const ISLAND = { eco: 1, life: 1 };
const all = (b, t, m, late) => fields({
  ...levels(t, m), ...PROG, items: table(item), es: prog(), geo: fields({ days: table(day) }), pres: fields({ items: table(item), best: table(score) }), flags: bests, caps: bests, capsEu: bests, capsAf: bests,
  trouble: table(fields({ ids: set })), mem: fields({ items: table(memory), decks: table(deck), sides: table(ach) }), mission: fields({ en: fields({ d: goals, w: goals }), es: fields({ d: goals, w: goals }), geo: fields({ d: goals, w: goals }) }),
  revSeen: most, savedAt: most, next, eco: last, life: last
})(b, t, m, late);

/* ---------- which copy grew from which ---------- */
/* Every payment old has a name for is known to now too. The list is limited: what is older than its first day fell off the end. */
const names = (S) => (S?.next?.pays || []).filter(Array.isArray);
const knows = (N, O) => { const n = names(N), has = new Set(n.map((x) => x[0])), from = n.length >= PAYS ? n[0][2] || "" : ""; return names(O).every((x) => has.has(x[0]) || (x[2] || "") <= from && !!from); };
/* Everything old has is also in now: nothing learned or earned is missing. */
export function contains(now, old) {
  const N = plain(now) ? now : {}, O = plain(old) ? old : {}, every = (a, b, ok) => Object.keys(b || {}).every((k) => a && has(a, k) && ok(a[k], b[k]));
  const P = (n, o) => every(n?.days, o?.days, (x, y) => !plain(y) || Object.keys(y).every((k) => plain(x) && has(x, k))) && Object.keys(o || {}).filter((k) => LEVEL.test(k)).every((k) => every(n?.[k]?.bests, o[k]?.bests, (x, y) => num(x?.pct) >= num(y?.pct)));
  const isle = num(N.next?.isle) > num(O.next?.isle); // an island picked on purpose since: its carrots don't count
  return every(N.items, O.items, (x, y) => num(x?.seen) >= num(y?.seen)) && P(N, O) && (!O.es || P(N.es, O.es)) && every(N.geo?.days, O.geo?.days, () => true) && every(N.pres?.items, O.pres?.items, (x, y) => num(x?.seen) >= num(y?.seen))
    && [["pres", "best"], ["flags", "bests"], ["caps", "bests"], ["capsEu", "bests"], ["capsAf", "bests"]].every(([a, b]) => every(N[a]?.[b], O[a]?.[b], (x, y) => num(x?.pct) >= num(y?.pct)))
    && knows(N, O) && every(N.mem?.items, O.mem?.items, () => true) && every(N.mem?.decks, O.mem?.decks, (x, y) => num(x?.medal) >= num(y?.medal)) && (isle || num(N.eco?.total) >= num(O.eco?.total));
}
/* And nobody who was looked after there goes hungry here: the other one's care would change nothing (days() is below). */
export const fed = (now, old) => { if (!now?.eco || !old?.eco) return true; const e = copy(now.eco); return same(care(e, old.eco, null, days(now, old)), now.eco); };
/* now went on from old: nothing done on the island there is undone here, and the boards left half way are as far or over. contains() doesn't look at these: a copy that
   only lacks them is still one both can have grown from. Whoever takes a copy over without bringing the two together has to ask this too. */
export function follows(now, old) {
  const n = now?.next || {}, o = old?.next || {}, ids = (x) => (Array.isArray(x.half?.done) ? x.half.done : []), over = new Set(ids(n));
  if (old?.eco && num(n.isle) <= num(o.isle) && (num(n.did) < num(o.did) || (projection(now) !== projection(old) && !(n.trail || []).includes(mark(old)) && num(n.did) <= num(o.did)))) return false;
  for (const sd of keys(o.half, n.half)) if (sd !== "done") {
    const N = n.half?.[sd], O = o.half?.[sd];
    if (plain(N) && Object.values(N).some((x) => x?.id && ids(o).includes(x.id))) return false; // it was over
    if (plain(O) && Object.entries(O).some(([k, x]) => plain(x) && !over.has(x.id) && !(plain(N?.[k]) && (N[k].id === x.id ? num(N[k].won?.length) >= num(x.won?.length) : num(N[k].at) >= num(x.at))))) return false;
  }
  return true;
}
/* The copy both grew from, as far as anybody can tell: the fullest one that both have everything of. */
export const grew = (now, old) => num(now.next?.did) >= num(old.next?.did) && contains(now, old);
export function common(list, a, b) {
  let best = null; for (const x of [].concat(list || [])) if (x && grew(a, x) && grew(b, x) && (!best || size(x) > size(best) || (size(x) === size(best) && num(x.savedAt) > num(best.savedAt)))) best = x;
  return best;
}
/* How much there is, roughly: words, days, best scores, medals and the carrots ever earned. */
export function size(S) {
  if (!plain(S)) return 0; const n = (o) => (plain(o) ? Object.keys(o).length : 0), P = (p) => 5 * n(p?.days) + Object.keys(p || {}).filter((k) => LEVEL.test(k)).reduce((a, k) => a + 3 * n(p[k]?.bests), 0);
  return n(S.items) + n(S.mem?.items) + n(S.pres?.items) + P(S) + P(S.es) + 5 * n(S.geo?.days) + 3 * [S.pres?.best, S.flags?.bests, S.caps?.bests, S.capsEu?.bests, S.capsAf?.bests].reduce((a, o) => a + n(o), 0) + Math.round(num(S.eco?.total) / 40);
}

/* ---------- the island ---------- */
const byOld = (S) => S.next?.by !== S.savedAt; // the last to save it was v90 (or an older remake), which names no payments and marks nothing
const acted = (b, x) => ((num(x.next?.did) !== num(b.next?.did) || byOld(x)) && projection(x) !== projection(b)) || num(x.next?.food) !== num(b.next?.food);
/* The payments S names and b hasn't: nor under a name nor by its traces (v90 was paid and named nothing). */
const named = (S, b) => { const old = new Set((b?.next?.pays || []).map((x) => x[0])), sb = b && scores(b); return (S.next?.pays || []).filter((x) => Array.isArray(x) && !old.has(x[0]) && num(x[1]) > 0 && !(b && had(b, x, sb))); };
const had = (S, x, scored) => {
  const [kind, side, id, more] = x[0].split("|"); if (kind === "first") return scored.has(side); if (kind === "trophy") return !!S.mem?.sides?.[side]?.ach?.[id];
  if (kind === "goal") { const m = S.mission?.[side], g = [m?.d?.date === id && m.d, "w" + m?.w?.start === id && m.w].find(Boolean); return !!g && (g.list || []).some((y) => y.id === more && y.got); }
  return !!x[3] && S.eco?.day?.date === x[2] && num(S.eco.day.runs?.[x[3]]) >= (kind === "new" ? num(+more) : 1);
};
const total = (l) => l.reduce((a, x) => a + num(x[1]), 0);
/* Every board and Geography game somebody finished, as eco.js names it: "en:wb:c1:4" -> the best percent. Every version writes these scores, so they say who was paid even where no name does. */
const GEO = { pres: ["pres", "best"], flags: ["flags", "bests"], capsus: ["caps", "bests"], capseu: ["capsEu", "bests"], capsaf: ["capsAf", "bests"] };
function scores(S) {
  const out = new Map(), put = (k, x) => out.set(k, Math.max(out.get(k) ?? -1, num(x?.pct))), boards = (P, sd) => Object.keys(P || {}).filter((l) => LEVEL.test(l)).forEach((l) => Object.entries(P[l]?.bests || {}).forEach(([k, x]) => {
    const [, lvl, n] = /^([abc][12])(?:-(\d+))?$/.exec(l); put(`${sd}:wb:${lvl}:${n || /^(\d+):/.exec(k)?.[1] || 1}`, x);
  }));
  boards(S, "en"); boards(S.es, "es"); for (const g in GEO) Object.entries(S[GEO[g][0]]?.[GEO[g][1]] || {}).forEach(([k, x]) => put(`geo:${g}:${k}`, x));
  return out;
}
const worth = (pct) => 30 + Math.round(pct / 10); // what a first finish pays (eco.js)
/* What the other copy earned by learning and this island doesn't have yet. A payment is [name, carrots, day, key] (eco.js). */
const proof = (b, win, x, S = scores(win)) => { // this island's copy can show that it wasn't paid there: no trophy, no goal taken, no such lesson on that day, no score on that board
  const [kind, side, id, more] = x[0].split("|");
  if (kind === "trophy") return !win.mem?.sides?.[side]?.ach?.[id];
  if (kind === "goal") { const m = win.mission?.[side], w = id?.[0] === "w", g = w ? m?.w : m?.d, at = (w ? "w" + (g?.start || "") : g?.date) || ""; if (at <= id) return at !== id || !(g.list || []).some((y) => y.id === more && y.got); } // that day hadn't come there
  if (kind === "new") { const [sd, , k] = (id || "").split(":"), d = (sd === "es" ? win.es : win)?.days?.[side]; // new|day|side:lesson:skill|n
    if (!plain(d) || !has(d, k)) return true; }
  if (kind === "first" && /:(wb|pres|flags|caps\w\w):/.test(side)) return !S.has(side);
  const d = win.eco?.day, was = b?.eco?.day; return !!x[3] && d?.date === x[2] && num(d.runs?.[x[3]]) <= (was?.date === d.date ? num(was.runs?.[x[3]]) : 0);
};
/* Without a copy both grew from, the names and the scores alone tell what this island was paid. */
export function owed(b, win, lose) {
  const sw = scores(win), sl = scores(lose), W = named(win, b), L = named(lose, b), paid = new Set(W.map((x) => x[0])), apart = L.filter((x) => !paid.has(x[0])), sure = total(apart.filter((x) => proof(b, win, x, sw)));
  const pay = (l) => l.reduce((a, [, pct]) => a + worth(pct), 0), firsts = (S, l, was) => { const n = new Set(l.map((x) => x[0])); return [...S].filter(([k]) => !was?.has(k) && !n.has("first|" + k)); };
  if (!b) {
    const n = names(win), from = n.length >= PAYS ? n[0][2] || "" : "", known = (x) => (x[2] || "") > from && !(/^first/.test(x[0]) && sw.has(x[0].slice(6)));
    return (n.length ? total(apart.filter(known)) : sure) + Math.min(num(lose.eco?.total), pay(firsts(sl, L).filter(([k]) => !sw.has(k) && !paid.has("first|" + k))));
  }
  /* Earned without a name (v90). Its first finishes are known by their scores: those the other copy doesn't have are owed. The rest (lessons, goals) only as far as it can't be the same ones. */
  const sb = scores(b), blind = (S, l) => Math.max(0, num(S.eco?.total) - num(b.eco?.total) - total(l)), bl = blind(lose, L), bw = blind(win, W), fl = firsts(sl, L, sb), fw = firsts(sw, W, sb), boards = Math.min(bl, pay(fl.filter(([k]) => !sw.has(k)))), restL = Math.max(0, bl - pay(fl)), restW = Math.max(0, bw - pay(fw));
  const twice = total(W.filter((x) => !/^first/.test(x[0]) && !proof(b, lose, x, sl))); // named here, and v90 may have been paid the same there
  const doubt = apart.filter((x) => !proof(b, win, x, sw) && !(/^first/.test(x[0]) && sw.has(x[0].slice(6)))); // named there, and v90 may have been paid the same here
  return sure + boards + Math.max(0, total(doubt) - restW) + Math.max(0, restL - Math.max(0, restW - total(doubt)) - Math.min(restL, twice));
}
const clocks = (a, b) => { const out = { ...b, ...a }; for (const k in b || {}) if (a?.[k] && (num(b[k][1]) > num(a[k][1]) || (num(b[k][1]) === num(a[k][1]) && b[k][0] > a[k][0]))) out[k] = b[k]; return out; }; // when each device last saw it
const days = (a, b) => (lived(a) === null || lived(b) === null ? null : lived(a) - lived(b));
function island(S, b, win, lose) {
  const n = owed(b, win, lose);
  for (const k in ISLAND) { delete S[k]; if (win[k] !== undefined) S[k] = copy(win[k]); }
  for (const k of LIFE) { const x = deep(b?.life?.[k], win.life?.[k], lose.life?.[k], "t"); if (x !== undefined) (S.life ||= {})[k] = copy(x); }
  if (win.next?.life !== undefined) S.next.life = copy(win.next.life); else delete S.next.life;
  // A board both finished, there with a name and here by v90 without one: what counts from now on is what this island got for it
  const wn = new Set(names(win).map((x) => x[0])), sw = scores(win); for (const x of names(S)) if (/^first/.test(x[0]) && !wn.has(x[0]) && sw.has(x[0].slice(6))) x[1] = worth(sw.get(x[0].slice(6)));
  const w = win.next?.days, o = lose.next?.days, f = win.eco?.farm?.date, g = lose.eco?.farm?.date; delete S.next.days;
  if (w || (o && f && g)) S.next.days = { ...(w ? copy(w) : { n: Math.max(0, lived(lose) + Math.round((Date.parse(f) - Date.parse(g)) / 864e5) || 0), f }), by: clocks(w?.by, o?.by) }; // v90 counts nothing: by the dates then
  const e = S.eco, d = lose.eco?.day; if (!e) return S;
  care(e, lose.eco, S.next.life, days(win, lose)); keepsakes(S, lose);
  if (n) { e.carrots = num(e.carrots) + n; e.total = num(e.total) + n; }
  if (e.day && d && d.date === e.day.date) { // today's one carrot for practice is one, whichever copy got it
    e.day.paid = { ...(d.paid || {}), ...(e.day.paid || {}) }; e.day.runs = table(most)(null, e.day.runs || {}, d.runs || {}); if (n) e.day.earned = num(e.day.earned) + n;
  }
  return S;
}
/* The farther copy of an island nobody touched: the days it lived through by itself are the same ones. */
const ahead = (t, m) => { const n = days(t, m); if (n) return n > 0 ? t : m; const at = (S) => [S.eco?.farm?.date, S.eco?.jobs?.date, S.eco?.crops?.date, S.eco?.day?.date].map((x) => x || "").sort().at(-1), a = at(t), b = at(m); return a !== b ? (a > b ? t : m) : num(t.eco?.total) >= num(m.eco?.total) ? t : m; };

export function merge(base, theirs, mine) {
  const b = common(base, theirs, mine), late = num(mine.savedAt) >= num(theirs.savedAt) ? "m" : "t";
  const learned = () => { const S = copy(all(b, theirs, mine, late)); S.next = S.next || {}; if (b && [theirs, mine].some((x) => byOld(x) && acted(b, x))) S.next.did = num(S.next.did) + 1; return S; }; // what v90 did is marked from here on
  const both = () => ({ S: null, ask: { mine: island(learned(), b, mine, theirs), theirs: island(learned(), b, theirs, mine) } });
  const one = (win) => ({ S: island(learned(), b, win, win === mine ? theirs : mine), ask: null });
  if (!theirs.eco || !mine.eco) return one(theirs.eco ? theirs : mine);
  if (projection(theirs) === projection(mine)) return one(ahead(theirs, mine));
  const been = (x, y) => (x.next?.trail || []).includes(mark(y)), T = been(theirs, mine), Y = been(mine, theirs); if (T !== Y) return one(T ? theirs : mine); // one of them is an earlier moment of the other
  if (!b) return both();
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
  const last = [].concat(base || [])[0]; // what the account held when this device last saw it
  if (last && num(mine.savedAt) === num(last.savedAt) && contains(mine, last) && contains(theirs, last) && follows(theirs, last) && fed(theirs, mine)) return { do: "take" }; // nothing happened here since
  const { S, ask } = merge(base, theirs, mine); if (ask) return { do: "ask", whole: false, ask };
  return { do: "both", S };
}
