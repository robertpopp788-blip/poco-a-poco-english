/* Goals: daily and weekly missions that pay carrots. Rules ported as is from missions.js. */
import { root } from "./links.js";
import { addD, monday as weekStart, span } from "./dates.js";
function rngFor(seed) {
  let h = 1779033703;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const LEARN_EVENTS = ["lesson", "board", "ace", "best"];
const fn = (v) => (typeof v === "function" ? v : () => v);
const def = (t, goal, pay, ev, calc) => ({ t, goal, pay: fn(pay), ev: ev && fn(ev), calc });
const lesson = (c) => (c.side === "geo" ? "board" : "lesson");

const DEFS = {
  checks: def("d", 1, (c) => (c.heavy ? 30 : 20), 0, (c) => (c.kept ? 1 : 0)),
  lessons: def("d", 2, 15, lesson),
  learn: def("d", 1, 25, 0, (c, m) => c.learnedToday - (m.b || 0)),
  ace: def("d", 1, 20, "ace"), best: def("d", 1, 15, "best"), fish: def("d", 1, 10, "fish"),
  place: def("d", 1, 10, "place"), use: def("d", 1, 10, "use"), visit: def("d", 1, 15, "visit"), friend: def("d", 1, 20, "friend"),
  keep5: def("w", 5, 100, 0, (c, m, w) => c.keptSince(w.from)),
  days5: def("w", 5, 80, 0, (c, m, w) => c.activeSince(w.from, w.days)),
  learn2: def("w", 2, 100, 0, (c, m, w) => c.learnedSince(w.from)),
  medal: def("w", 1, 90, 0, (c, m) => c.medalsUp(m.mb || {})),
  lots: def("w", (c) => (c.side === "geo" ? 8 : 12), 70, lesson),
  fish5: def("w", 5, 50, "fish"), harvest: def("d", 1, 10, "harvest"), harvest5: def("w", 5, 50, "harvest"),
  taxes: def("d", 1, 10, "tax"), outing: def("d", 1, 10, "outing"), cook: def("d", 1, 10, "cook"), cook3: def("w", 3, 50, "cook")
};

function pickDaily(c, rng) {
  rng = rng || Math.random;
  const learn = [], rest = rng() < 0.5 ? ["lessons", "ace"] : ["ace", "lessons"];
  const canLearn = c.canLearn && !c.heavy && !c.hold;
  if (c.due && !c.kept) learn.push("checks");
  if (canLearn && c.light) learn.push("learn");
  learn.push(rest[0]);
  if (canLearn && !c.light) learn.push("learn");
  learn.push(rest[1], "best");
  const isle = "rod:fish crops:harvest taxDue:taxes tavern:outing cook:cook spare:place usable:use".split(" ").map((s) => s.split(":")).filter(([k]) => c[k]).map(([, id]) => id);
  if (c.friends > 0) isle.push("visit");
  else if (c.friends === 0 && c.account) isle.push("friend");
  const one = isle.length ? isle[Math.floor(rng() * isle.length)] : null;
  return learn.slice(0, one ? 2 : 3).concat(one ? [one] : []);
}

function pickWeekly(c, rng) {
  rng = rng || Math.random;
  const out = [c.learned ? "keep5" : "days5"], more = [];
  const add = (id) => more.splice(rng() < 0.4 ? 1 : more.length, 0, id), busy = () => more.slice(0, 2).some((id) => id.endsWith("5"));
  if (c.canMedal) more.push("medal");
  if (!c.hold && !c.heavy) more.push("learn2");
  more.push("lots");
  if (c.rod) add("fish5");
  if (c.crops && !busy()) add("harvest5");
  if (c.recipes && !busy()) add("cook3");
  if (more.length < 2) more.push("learn2");
  return out.concat(more.slice(0, 2));
}
function make(id, c) {
  const D = DEFS[id], m = { id, goal: fn(D.goal)(c), pay: D.pay(c), n: 0 };
  if (D.ev) m.ev = D.ev(c);
  if (id === "learn") m.b = c.learnedToday;
  if (id === "medal") m.mb = c.medals();
  return m;
}

function extra(x) {
  return { id: x.id, goal: x.goal || 1, pay: Math.max(10, Math.min(40, x.pay || 15)), n: 0, ev: LEARN_EVENTS.includes(x.ev) ? x.ev : "lesson", en: x.en, es: x.es, tag: x.tag, icon: x.icon, tint: x.tint, extra: 1 };
}

function ensure(st, c, rng) {
  const s = (st[c.side] ||= {});
  if (s.d?.date !== c.day) s.d = { date: c.day, list: pickDaily(c, rng || rngFor("d" + c.side + c.day)).map((id) => make(id, c)) };
  if (!s.d.list.some((m) => m.extra)) { const x = (c.extras || [])[0]; if (x?.id) s.d.list.push(extra(x)); }
  const ws = weekStart(c.day);
  if (s.w?.start !== ws) s.w = { start: ws, from: c.day, days: [], list: pickWeekly(c, rng || rngFor("w" + c.side + ws)).map((id) => make(id, c)) };
  return s;
}

function progress(m, c, w) {
  const D = DEFS[m.id];
  let n = m.n || 0;
  if (D?.calc && !m.done) n = Math.max(n, D.calc(c, m, w || {}) || 0);
  m.n = n = Math.min(m.goal, n);
  if (n >= m.goal && !m.done) m.done = c.day;
  return n;
}

function note(st, side, kind, day) {
  const s = st[side], done = [];
  if (!s) return done;
  const lists = [];
  if (s.d?.date === day) lists.push(s.d.list);
  if (s.w?.start === weekStart(day)) {
    lists.push(s.w.list);
    if (LEARN_EVENTS.includes(kind) && !s.w.days.includes(day)) { s.w.days.push(day); done.changed = true; }
  }
  lists.flat().forEach((m) => {
    if (m.got || m.done || m.ev !== kind) return;
    m.n = Math.min(m.goal, (m.n || 0) + 1); done.changed = true;
    if (m.n >= m.goal) { m.done = day; done.push(m); }
  });
  return done;
}
function status(st, c) {
  const s = st[c.side];
  if (!s) return { d: [], w: [], done: 0, ready: 0, dDone: 0 };
  const row = (w) => (m) => ({ m, n: progress(m, c, w) });
  const d = s.d?.date === c.day ? s.d.list.map(row(s.d)) : [];
  const w = s.w?.start === weekStart(c.day) ? s.w.list.map(row(s.w)) : [];
  const all = d.concat(w), n = (l, f) => l.filter((x) => f(x.m)).length;
  return { d, w, done: n(all, (m) => m.done), dDone: n(d, (m) => m.done), ready: n(all, (m) => m.done && !m.got) };
}

function claim(st, c, which, id, eco) {
  const part = st[c.side]?.[which];
  if (!part || (which === "d" ? part.date !== c.day : part.start !== weekStart(c.day))) return 0;
  const m = part.list.find((x) => x.id === id);
  if (!m || m.got) return 0;
  progress(m, c, part);
  if (!m.done) return 0;
  m.got = true;
  eco.carrots = (eco.carrots || 0) + m.pay; eco.total = (eco.total || 0) + m.pay;
  return m.pay;
}
export const missions = { DEFS, pickDaily, pickWeekly, make, extra, ensure, progress, note, status, claim, weekStart, addD, span, rngFor };
export default missions;
