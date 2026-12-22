/* The lesson schedule: when a grammar item, phrase, word, story or paragraph comes back, and how much new material a round brings.
   v90's rules and saved fields (app.js "spaced repetition + queue building"), without the page:
   S.items[id] = { box, due, seen, right, wrong, last }, and per skill P.skills[skill] = { ptr, load, good, hist }. */
import { addD } from "../memory/core.js";
import { shuffle } from "./items.js";

export const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
export const START_LOAD = { vocab: 3, grammar: 3, reading: 1, speaking: 2, translate: 1 };
export const MAX_LOAD = { vocab: 8, grammar: 7, reading: 1, speaking: 5, translate: 1 };
export const DUE_CAP = { vocab: 8, grammar: 6, reading: 1, speaking: 4, translate: 1 };
export const PRACTICE_N = { vocab: 8, grammar: 6, reading: 1, speaking: 4, translate: 1 };
export const SKILLS = ["grammar", "translate", "speaking"];                         // the day's three
export const ALL_SKILLS = ["vocab", "grammar", "reading", "speaking", "translate"]; // everything with saved progress

const firstIdx = (list, lvl) => { const i = (list || []).findIndex((x) => x.lvl >= lvl); return i < 0 ? 0 : i; };
export const skill0 = (C, k, lvl) => ({ ptr: firstIdx(C[k], lvl), load: START_LOAD[k], good: 0, hist: [] });
/** Every part of a saved side exists. Safe to call on any save, any time. */
export function fixProg(P, C) {
  ["skills", "days", "sorted", "para"].forEach((k) => (P[k] = P[k] || {}));
  ALL_SKILLS.forEach((k) => { if (!P.skills[k]) P.skills[k] = skill0(C, k, P.level || 1); });
  return P;
}
export function newProg(C, lvl, today) { return fixProg({ started: today, level: lvl, skills: {}, days: {}, sorted: {}, para: {} }, C); }
/** New material starts from this level. What was learned stays (the level check and the setting both do this). */
export function setLevel(P, C, lvl) { ALL_SKILLS.forEach((k) => { if (P.skills[k]) P.skills[k].ptr = firstIdx(C[k], lvl); }); P.level = lvl; }

const byDue = (S) => (a, b) => { const x = S.items[a.id], y = S.items[b.id]; return x.due < y.due ? -1 : x.due > y.due ? 1 : x.box - y.box; };
export const dueItems = (S, list, today) => (list || []).filter((it) => S.items[it.id] && S.items[it.id].due <= today).sort(byDue(S));

/** hard = "almost": it counts as right, doesn't move up, and comes back tomorrow. */
export function record(S, P, skill, it, ok, { today, practice, hard } = {}) {
  let s = S.items[it.id];
  if (!s) {
    s = S.items[it.id] = { box: 0, due: today, seen: 0, right: 0, wrong: 0 };
    const sk = P.skills[skill]; sk.ptr = Math.max(sk.ptr, it.i + 1);
  }
  s.seen++; s.last = today;
  if (ok && hard) { s.right++; if (!practice) s.due = addD(today, 1); }
  else if (ok) { s.right++; if (!practice) { s.box = Math.min(INTERVALS.length - 1, s.box + 1); s.due = addD(today, INTERVALS[s.box]); } }
  else { s.wrong++; s.box = Math.max(0, s.box - 2); s.due = addD(today, 1); }
  return s;
}

/** mode: "normal" (today's round), "practice" (the weakest, nothing new) or "extra" (another round: new things and a little review) */
export function buildQueue(S, P, C, skill, mode, today, rng) {
  const list = C[skill], sk = P.skills[skill], cap = DUE_CAP[skill];
  const fresh = list.slice(sk.ptr).filter((it) => !S.items[it.id]);
  if (mode === "practice") {
    const seen = list.filter((it) => S.items[it.id]).sort((a, b) => { const x = S.items[a.id], y = S.items[b.id]; return x.box - y.box || y.wrong - x.wrong; });
    return shuffle(seen.slice(0, PRACTICE_N[skill] * 2), rng).slice(0, PRACTICE_N[skill]).map((it) => ({ it, isNew: false, practice: true }));
  }
  const due = dueItems(S, list, today);
  if (mode === "extra") {
    // Nothing due: pull the nearest reviews forward, as practice, so an early review doesn't push them far out.
    const soon = list.filter((it) => S.items[it.id] && S.items[it.id].due > today).sort(byDue(S));
    if (skill === "translate") {
      if (due[0]) return [{ it: due[0], isNew: false }];
      if (fresh[0]) return [{ it: fresh[0], isNew: true }];
      return soon[0] ? [{ it: soon[0], isNew: false, practice: true }] : [];
    }
    const review = due.slice(0, cap).map((it) => ({ it, isNew: false })).concat(soon.slice(0, Math.max(0, cap - due.length)).map((it) => ({ it, isNew: false, practice: true })));
    return shuffle(review, rng).concat(fresh.slice(0, due.length > cap + 2 ? 0 : sk.load).map((it) => ({ it, isNew: true })));
  }
  if (skill === "translate") {
    const box = (it) => (S.items[it.id] ? S.items[it.id].box : 0), it = due[0] || fresh[0] || list.slice().sort((a, b) => box(a) - box(b))[0];
    return it ? [{ it, isNew: !S.items[it.id] }] : [];
  }
  // A pile of reviews has built up: hold back on new material.
  const newN = due.length > cap + 2 ? 0 : due.length > cap ? 1 : sk.load;
  return shuffle(due.slice(0, cap), rng).map((it) => ({ it, isNew: false })).concat(fresh.slice(0, newN).map((it) => ({ it, isNew: true })));
}

/** 85% twice in a row brings one more new thing a round; under 65% brings one less. */
export function overload(P, skill, acc) {
  const sk = P.skills[skill], before = sk.load;
  sk.hist = (sk.hist || []).concat(acc).slice(-8);
  if (skill === "translate") return "same";
  if (acc >= 0.85) sk.good++;
  else { sk.good = 0; if (acc < 0.65) sk.load = Math.max(1, sk.load - 1); }
  if (sk.good >= 2) { sk.load = Math.min(MAX_LOAD[skill], sk.load + 1); sk.good = 0; }
  return sk.load > before ? "up" : sk.load < before ? "down" : "same";
}

/** How an item is asked, by its box. First sight is always a choice with the tip open; typing and speaking come once it's known. */
export function grammarMode(q, s, hears, rng = Math.random) {
  if (q.retry || !s) return "choose";
  if (s.box <= 1) return "build";
  if (s.box === 2) return "type";
  if (s.box === 3) return hears ? "say" : "build";
  const m = hears ? ["type", "build", "say"] : ["type", "build"];
  return m[Math.floor(rng() * m.length)];
}
/** Vocabulary. First sight: meet the word, then pick it. v90's Word House typed from the start; typing now begins at box 2. */
export function vocabMode(q, s, { hears, speaks, cloze } = {}, rng = Math.random) {
  if (q.check) return "type";
  if (!s) return "meet";
  if (q.retry || s.box <= 1) return rng() < 0.5 ? "pick" : speaks ? "listen" : "pick";
  if (s.box <= 4) return rng() < 0.7 ? "type" : "mean";
  const m = ["type"].concat(hears ? "say" : [], speaks ? "dictate" : [], cloze ? "cloze" : []);
  return m[Math.floor(rng() * m.length)];
}
/** Speaking stage: 0 hear it and repeat, 1 read it yourself first, 2 say it from memory. */
export const speakStage = (q, box, hears) => (q.retry || !hears ? 0 : box <= 1 ? 0 : box <= 3 ? 1 : 2);
export const speakPass = (box) => (box >= 3 ? 0.85 : 0.7);
