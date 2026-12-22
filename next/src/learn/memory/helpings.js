/* Reviews in small helpings, with times that are true.
   v90 said "about 3 min" for 36 typed answers after a week away: it counted typing only, and served everything at once.
   Here the day's plan is still the scheduler's (core.js, the same budget and dates), but it is served about ten questions at a
   time, the time is what a question really takes from start to next (measured, S.next.mem.spq), and it is always rounded up.
   After some days away, today's plan is one helping. The rest waits without a word about being late. */
import { plan, noteDay, buildCheck, recall, diff, addD, DUE_K, shuffle } from "./core.js";

export const HELPING = 12, AWAY = 4;

/** Our own additions to the save, under S.next.mem: { spq: { side: seconds }, part: { deckKey: { day, qs, res } } } */
export function own(S) { const n = (S.next ||= {}), m = (n.mem ||= {}); m.spq ||= {}; m.part ||= {}; return m; }

/** Seconds a question really takes here, from being shown to the next one. Starts from the answer pace v90 measured. */
export const perQuestion = (S, side, sm) => own(S).spq[side] || (sm.spi || 6) + 3;
export function notePace(S, side, sm, ms) {
  if (ms < 800 || ms > 60000) return;
  own(S).spq[side] = Math.round((perQuestion(S, side, sm) * 0.88 + (Math.min(40000, ms) / 1000) * 0.12) * 10) / 10;
}
/** Whole minutes, rounded up; null under 50 seconds ("under a minute"). */
export const minutes = (secs) => (secs < 50 ? null : Math.ceil(secs / 60));

/** Days since anything was done on this side before today (0 = yesterday or never). */
export function daysAway(sm, day) {
  const last = Object.keys(sm.days).filter((k) => k < day && (sm.days[k].act || sm.days[k].kept)).sort().pop();
  return last ? diff(last, day) - 1 : 0;
}

/** Today: { due, fit, rolled, upcoming, helpings: [n, n, ...], n, secs, back } and the day's record kept up to date. */
export function today(S, mem, sm, decks, side, day, { lessons = 0 } = {}) {
  const spq = perQuestion(S, side, sm), p = plan(mem, decks, day, { budget: sm.budget, spi: spq, lessons });
  p.back = daysAway(sm, day) >= AWAY;
  const set = (sm.days[day] || {}).plan;
  if (p.back && !set && p.fit.length > 1) { // the first helping only: sets up to about a dozen questions
    let n = 0; const keep = [];
    p.fit.forEach((x) => { if (!keep.length || n + x.n <= HELPING) { keep.push(x); n += x.n; } });
    p.rolled = p.due.filter((x) => !keep.includes(x)); p.fit = keep;
  } else if (p.back && set) { // later the same day: what today asked for first, the rest stays optional
    const mine = p.fit.filter((x) => set.includes(x.deck.key));
    if (mine.length) { p.rolled = p.due.filter((x) => !mine.includes(x)); p.fit = mine; }
  }
  noteDay(sm, mem, decks, day, p);
  const part = own(S).part;
  const left = (x) => { const o = part[x.deck.key]; return o && o.day === day ? o.qs.length - o.res.length : x.n; };
  p.n = p.fit.reduce((a, x) => a + left(x), 0);
  p.helpings = split(p.n);
  p.secs = (p.helpings[0] || 0) * spq;
  p.allSecs = p.n * spq;
  p.waiting = p.rolled.length;
  return p;
}
/** 36 -> [12, 12, 12], 13 -> [7, 6]: even, never a leftover of one. */
export function split(n) {
  if (!n) return [];
  const k = Math.ceil(n / HELPING), out = [];
  for (let i = 0; i < k; i++) out.push(Math.floor(n / k) + (i < n % k ? 1 : 0));
  return out;
}

/** The next helping's questions: [{ deck, id, canary }]. A set can run over two helpings: what's asked is kept until it is
    finished, so a set always gets the whole check the scheduler built. A half-done set from another day starts over. */
export function serve(S, mem, p, day, rng) {
  const part = own(S).part, n = p.helpings[0] || 0, out = [];
  Object.keys(part).forEach((k) => { if (part[k].day !== day) delete part[k]; });
  for (const x of p.fit) {
    if (out.length >= n) break;
    const o = part[x.deck.key] ||= { day, qs: buildCheck(mem, x.deck, day, rng), res: [] };
    o.qs.slice(o.res.length, o.res.length + n - out.length).forEach((q) => out.push({ deck: x.deck, id: q.id, canary: q.canary }));
  }
  return warmStart(out, mem, day);
}
/** Start and end on something she knows well, when there is one. Only the order inside a set changes. */
export function warmStart(qs, mem, day) {
  const r = (q) => recall(mem.items[q.id], day);
  const best = (list) => list.reduce((a, q) => (q.canary && (!a || r(q) > r(a)) ? q : a), null);
  if (qs.length < 4) return qs;
  const first = best(qs), rest = qs.filter((q) => q !== first);
  if (!first) return qs;
  const last = best(rest);
  return [first].concat(rest.filter((q) => q !== last), last ? [last] : []);
}
/** One answer. True when that finished the set's check (then call core.finishCheck with done.res). */
export function answered(S, deckKey, q, ok) {
  const o = own(S).part[deckKey];
  if (!o || o.res.some((r) => r.id === q.id)) return null;
  o.res.push({ id: q.id, ok, canary: !!q.canary });
  // Questions are served in order but may be asked in another one: keep the asked ones first, so a break resumes right.
  o.qs.sort((a, b) => o.res.some((r) => r.id === b.id) - o.res.some((r) => r.id === a.id));
  if (o.res.length < o.qs.length) return null;
  delete own(S).part[deckKey];
  return o;
}

/** Fading items come up as a choice, which the scheduler counts as an easier answer (o.easy). Everything still known is recalled from nothing. */
export const asChoice = (mem, q, day) => !q.canary && recall(mem.items[q.id], day) < 0.5;

/* ---------- what you know now ---------- */
/** How long an item keeps from today: the scheduler's own number, in days. */
export const keepsFor = (it) => (it ? Math.max(1, Math.round(DUE_K * it.s)) : 0);
/** 0 not learned, 1 learned (under a week), 2 solid (a week), 3 locked in (a month), 4 for good (three months or more) */
export const tier = (it) => { const d = keepsFor(it); return !it || !it.n ? 0 : d >= 90 ? 4 : d >= 30 ? 3 : d >= 7 ? 2 : 1; };
export function tiers(mem, decks) {
  const out = [0, 0, 0, 0, 0], seen = new Set();
  decks.forEach((d) => d.items.forEach((id) => { if (!seen.has(id)) { seen.add(id); out[tier(mem.items[id])]++; } }));
  return out;
}
/** 1 -> ["1 day", "1 día"], 21 -> ["3 weeks", "3 semanas"], 400 -> ["over a year", "más de un año"] */
export function span(days) {
  const s = (n, a, b) => [`${n} ${a}${n === 1 ? "" : "s"}`, `${n} ${b[n === 1 ? 0 : 1]}`];
  if (days >= 365) return ["over a year", "más de un año"];
  if (days >= 60) return s(Math.floor(days / 30), "month", ["mes", "meses"]);
  if (days >= 14) return s(Math.floor(days / 7), "week", ["semana", "semanas"]);
  return s(Math.max(1, days), "day", ["día", "días"]);
}
export { addD, shuffle };
