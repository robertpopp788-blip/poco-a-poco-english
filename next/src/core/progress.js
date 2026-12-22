/* What to study: the spaced repetition of the lessons, how much new material a day, today's lessons, and the word boards' records.
   Carried over from v90's app.js: the numbers and the saved shape are the same. The warm-up (memory.js) are area 5's. */
import { state, side, P, save, SKILLS } from "./state.js";
import { today, addDays } from "./dates.js";
import content from "./content.js";
import { close } from "./answers.js";
import { FIRST_MAX } from "./eco.js";
import { emit } from "./bus.js";
export { SKILLS };

/* Days until an item comes back, by its box. A right answer moves it up one box. */
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
export const MAX_LOAD = { vocab: 8, grammar: 7, reading: 1, speaking: 5, translate: 1 };
export const DUE_CAP = { vocab: 8, grammar: 6, reading: 1, speaking: 4, translate: 1 };   // most reviews in a lesson
export const PRACTICE_N = { vocab: 8, grammar: 6, reading: 1, speaking: 4, translate: 1 };
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
const list = (skill) => (content.now() || {})[skill] || [];
/* Where she is in a lesson's course: { level: "A2", learned: 12, strong: 4, of: 105 }. The level is that of the next new item. */
export function levelNow(skill) {
  const l = list(skill), box = (it) => state.S.items[it.id]?.box ?? -1; if (!l.length) return null;
  return { level: content.now().levels[l[Math.min(P().skills[skill].ptr, l.length - 1)].lvl].split(" · ")[0], learned: l.filter((it) => box(it) >= 0).length, strong: l.filter((it) => box(it) >= 4).length, of: l.length };
}

/* hard = "almost knew it": counts as right but the item doesn't move up, and comes back tomorrow. */
export function record(skill, it, ok, practice, hard) {
  let s = state.S.items[it.id];
  if (!s) {
    s = state.S.items[it.id] = { box: 0, due: today(), seen: 0, right: 0, wrong: 0 };
    const sk = P().skills[skill]; sk.ptr = Math.max(sk.ptr, it.i + 1);
  }
  s.seen++; s.last = today();
  if (ok && hard) {
    s.right++;
    if (!practice) s.due = addDays(today(), 1);
  } else if (ok) {
    s.right++;
    if (!practice) { s.box = Math.min(INTERVALS.length - 1, s.box + 1); s.due = addDays(today(), INTERVALS[s.box]); }
  } else {
    s.wrong++; s.box = Math.max(0, s.box - 2); s.due = addDays(today(), 1);
  }
  save();
}
export function dueItems(skill) {
  const t = today();
  return list(skill).filter((it) => { const s = state.S.items[it.id]; return s && s.due <= t; })
    .sort((a, b) => { const sa = state.S.items[a.id], sb = state.S.items[b.id]; return sa.due < sb.due ? -1 : sa.due > sb.due ? 1 : sa.box - sb.box; });
}
/* mode: "normal" (today's session), "practice" (review weakest, no new), "extra" (keep learning: new + a little review) */
export function weakest(skill, n) {
  const seen = list(skill).filter((it) => state.S.items[it.id])
    .sort((a, b) => { const sa = state.S.items[a.id], sb = state.S.items[b.id]; return sa.box - sb.box || sb.wrong - sa.wrong; })
    .slice(0, n * 2);
  return shuffle(seen).slice(0, n);
}
export function buildQueue(skill, mode) {
  const all = list(skill), sk = P().skills[skill];
  let fresh = all.slice(sk.ptr).filter((it) => !state.S.items[it.id]);
  if (mode === "practice") {
    return weakest(skill, PRACTICE_N[skill]).map((it) => ({ it, isNew: false, practice: true }));
  }
  const due = dueItems(skill);
  if (mode === "extra") {
    // Another round, same shape as the normal session. If nothing is due, pull forward the reviews
    // coming up soonest (practice: true so reviewing early doesn't push them unrealistically far out).
    const cap = DUE_CAP[skill];
    const t = today();
    const soon = list(skill).filter((it) => state.S.items[it.id] && state.S.items[it.id].due > t)
      .sort((a, b) => { const sa = state.S.items[a.id], sb = state.S.items[b.id]; return sa.due < sb.due ? -1 : sa.due > sb.due ? 1 : sa.box - sb.box; });
    if (skill === "translate") {
      if (due[0]) return [{ it: due[0], isNew: false }];
      if (fresh[0]) return [{ it: fresh[0], isNew: true }];
      return soon[0] ? [{ it: soon[0], isNew: false, practice: true }] : [];
    }
    const review = due.slice(0, cap).map((it) => ({ it, isNew: false }))
      .concat(soon.slice(0, Math.max(0, cap - due.length)).map((it) => ({ it, isNew: false, practice: true })));
    const newN = due.length > cap + 2 ? 0 : sk.load;
    return shuffle(review).concat(fresh.slice(0, newN).map((it) => ({ it, isNew: true })));
  }
  if (skill === "translate") {
    const it = due[0] || fresh[0] || all.slice().sort((a, b) => (state.S.items[a.id] ? state.S.items[a.id].box : 0) - (state.S.items[b.id] ? state.S.items[b.id].box : 0))[0];
    return it ? [{ it, isNew: !state.S.items[it.id] }] : [];
  }
  const cap = DUE_CAP[skill];
  const take = shuffle(due.slice(0, cap));
  // Catch-up mode: if a pile of reviews has built up, hold back on new material.
  const newN = due.length > cap + 2 ? 0 : due.length > cap ? 1 : sk.load;
  return take.map((it) => ({ it, isNew: false })).concat(fresh.slice(0, newN).map((it) => ({ it, isNew: true })));
}
/* Progressive overload: do well twice in a row -> more new material tomorrow.
   Struggle -> ease off. */
export function overload(skill, acc) {
  const sk = P().skills[skill], before = sk.load;
  sk.hist = (sk.hist || []).concat(acc).slice(-8);
  if (skill === "translate") return "same";
  if (acc >= 0.85) sk.good++;
  else if (acc < 0.65) { sk.good = 0; sk.load = Math.max(1, sk.load - 1); }
  else sk.good = 0;
  if (sk.good >= 2) { sk.load = Math.min(MAX_LOAD[skill], sk.load + 1); sk.good = 0; }
  return sk.load > before ? "up" : sk.load < before ? "down" : "same";
}


/* ---------- a lesson's end ---------- */
/* Writes down a finished lesson. mode "normal" is today's own; "extra" and "practice" don't count towards the day.
   -> { trend: "up" | "down" | "same" | null, load, goal: true if this finished today's three } */
export function finishLesson(skill, { mode = "normal", correct, total, newCount = 0, acc = total ? correct / total : 1 }) {
  let trend = null, goal = false;
  if (mode === "normal") {
    const d = P().days[today()] = P().days[today()] || {}, had = SKILLS.every((k) => d[k]);
    d[skill] = { c: correct, n: total, new: newCount };
    trend = overload(skill, acc);
    goal = !had && SKILLS.every((k) => d[k]);
  }
  save();
  if (goal) emit("goal", { kind: "day" });
  return { trend, load: P().skills[skill].load, goal };
}
/* An empty lesson (nothing due, nothing new) still counts as done today. */
export function emptyLesson(skill) { const d = P().days[today()] = P().days[today()] || {}; d[skill] = { c: 0, n: 0, empty: true }; save(); }
export const doneToday = (skill) => !!((P() || {}).days || {})[today()]?.[skill];
/* The Geography side counts its days apart. */
export function geoRound() { const g = state.S.geo = state.S.geo || {}; g.days = g.days || {}; g.days[today()] = (g.days[today()] || 0) + 1; save(); }

/* ---------- multiple choice ---------- */
/* n wrong answers for a word, its own level first, never one that would also be right. key: "es" | "en" */
export function others(it, key, n) {
  const pool = shuffle(list("vocab").filter((x) => x.id !== it.id && x[key] !== it[key] && !close(x.en, it.en)));
  const same = pool.filter((x) => x.lvl === it.lvl);
  return same.concat(pool.filter((x) => x.lvl !== it.lvl)).slice(0, n).map((x) => x[key]);
}
export function optionSet(correct, wrongs) { const o = shuffle([correct].concat(wrongs)); return { o, idx: o.indexOf(correct) }; }

/* ---------- word boards: which one, and its records ---------- */
const isEs = () => side() === "es";
export const boards = () => (content.now() || {}).boards || {};
/* The level picked; until one is picked, the level of the daily lessons. */
export const boardLevel = () => { const B = boards(); return B[P().wbLevel] || B[["a1", "a2", "b1", "b2"][(P().level || 1) - 1]] || B.a1 || Object.values(B)[0]; };
export const boardNow = () => { const A = boardLevel(); return (A && A.all && A.all[(P().wbNum || {})[A.key] - 1]) || A; };
export const allBoards = () => [].concat(...Object.values(boards()).map((A) => A.all || [A]));
/* Where a board's best scores are. English: one record a level, and the first board's keys have no number. Spanish: one record a
   board (S.es.b1, S.es["b1-7"]). m: "tap" | "one" | "type"... */
export const boardKey = (B, hard, m) => (B.n && !isEs() ? B.n + ":" : "") + (m || "tap") + (hard ? ":hard" : "");
export const boardId = (B) => (isEs() && B.n ? `${B.key}-${B.n}` : B.key);
export const boardRecord = (B) => { const id = boardId(B), x = P()[id] = P()[id] || {}; x.bests = x.bests || {}; return x; };
/* The name a board is paid under, and whether it was ever finished, in any mode. */
export const boardThing = (B) => `wb:${B.key}:${B.n || 1}`;
export const boardDone = (B) => Object.keys((P()[boardId(B)] || {}).bests || {}).some((k) => isEs() || (B.n ? k.startsWith(B.n + ":") : !/^\d+:/.test(k)));
/* Save a round's score if it beats the best. bests[key] = { pct, secs, at } */
export function best(bests, key, { right, total, secs, can = true }) {
  const pct = Math.round((right / total) * 100), prev = bests[key];
  const better = can && (!prev || pct > prev.pct || (pct === prev.pct && secs < prev.secs));
  if (better) { bests[key] = { pct, secs, at: today() }; save(); }
  return { pct, secs, prev, better };
}

/* ---------- the next best thing to do ----------
   Each area offers steps: addStep(order, fn). fn() gives null or { kind, id, title, sub, icon, go: [screen, params], n?, of? }.
   nextStep() is the first one offered, lowest order first: 10 the warm-up, 20 today's lessons, 30 a new board, 40 another round. */
const steps = [];
export function addStep(order, fn) { steps.push({ order, fn }); steps.sort((a, b) => a.order - b.order); }
export function nextStep() {
  for (const s of steps) try { const x = s.fn(); if (x) return x; } catch (e) { console.error("step", e); }
  return null;
}
/* Everything on offer now, for whoever wants to show more than the first (the flags beside the doors in the world). */
export const stepsNow = () => steps.map((s) => { try { return s.fn(); } catch (e) { return null; } }).filter(Boolean);
const lang = () => side() !== "geo" && P() && content.now();
export const LESSON = { grammar: ["Grammar", "Gramática"], translate: ["Translate", "Traducir"], speaking: ["Speaking", "Pronunciación"] };
addStep(20, () => {
  if (!lang()) return null;
  const left = SKILLS.filter((k) => !doneToday(k)); if (!left.length) return null;
  const k = left[0];
  return { kind: "lesson", id: k, icon: k, title: LESSON[k][0], titleEs: LESSON[k][1], n: SKILLS.length - left.length + 1, of: SKILLS.length, go: ["lesson", { skill: k, mode: "normal" }] };
});
addStep(30, () => {
  if (!lang()) return null;
  const B = boardNow(); if (!B || boardDone(B)) return null;
  return { kind: "board", id: boardThing(B), icon: "boards", title: B.name, titleEs: B.nameEs, carrots: FIRST_MAX, go: ["board", { set: "words", id: boardId(B) }] };
});
addStep(40, () => {
  if (!lang()) return null;
  const k = SKILLS.slice().sort((x, y) => dueItems(y).length - dueItems(x).length)[0];
  return { kind: "lesson", id: k, icon: k, title: LESSON[k][0], titleEs: LESSON[k][1], again: true, go: ["lesson", { skill: k, mode: "extra" }] };
});
