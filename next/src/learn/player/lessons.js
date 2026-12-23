/* The three daily lessons, for both language sides: which questions (core/progress.js, v90's spaced review), which game each one is
   today, what it writes down, and what the end screen says.
     startLesson(skill, { mode })      skill: "grammar" | "translate" | "speaking", mode: "normal" | "extra" | "practice" */
import TR from "../../../../translate.js?core";
import "./types.js";
import app from "../../core/app.js";
import { following } from "../../core/dayrun.js";
import { startRound, registerRound, meaning } from "../player.js";
import { state, side as openSide, P, save, streak } from "../../core/state.js";
import { today } from "../../core/dates.js";
import content from "../../core/content.js";
import { t, esc } from "../../core/i18n.js";
import { checkTyped, checkEs, esMatch, bareEs, esWordRe, escRe } from "../../core/answers.js";
import { SKILLS, LESSON, buildQueue, shuffle, record, overload, finishLesson, emptyLesson, doneToday, dueItems, DUE_CAP } from "../../core/progress.js";
import { payLesson } from "../../core/eco.js";
import { canListen } from "../../core/speech.js";
import { judgeLine } from "./line.js";
import { take, played, enough } from "./enough.js";
import { grammarMode, tilesOf, checkTiles, cleanFull, hintOf, wordsIn } from "./check.js";

const helpOn = () => !!state.S?.settings?.es;
const isEs = () => openSide() === "es";
const NOUN = { vocab: ["words", "palabras"], grammar: ["questions", "preguntas"], speaking: ["phrases", "frases"], translate: ["paragraphs", "párrafos"] };

/* ---------- grammar ---------- */
/* A step of the ladder can wear two costumes, taken in turn, so a round of new sentences isn't the same question seven times:
   pick (the word that fits, or the strip that is right) and build (by ear, or from what it means). */
let turn = Math.floor(Math.random() * 4);
/** What a sentence means, where the learner wants to see it. */
const knownMeaning = (it) => (isEs() || helpOn() ? meaning(it) : "");
const stripsOf = (it) => { const s = it.s.replace(/\s*\([^)]*\)\s*$/, ""), at = s.indexOf("___"), words = [it.a[0], ...shuffle(it.d).slice(0, 2)], options = words.map((w) => ({ text: s.replace("___", w), w, at })); return { options, right: options[0].text }; };
const tipOf = (it) => ({ title: it.topic, text: it.tip, help: !isEs() && helpOn() ? it.tipEs || "" : "" });
export function grammarItem(q, force) {
  const it = q.it, lang = isEs() ? "es" : "en", mode = force || grammarMode(q, state.S.items[it.id], canListen), full = cleanFull(it);
  const base = { id: it.id, ref: it, isNew: q.isNew, practice: q.practice, full, tip: tipOf(it) };
  if (mode === "spot" || (mode === "pick" && force !== "pick" && !q.retry && turn++ % 2)) return { ...base, type: "spot", ...stripsOf(it) };
  if (mode === "pick") return { ...base, type: "pick", s: it.s, options: [it.a[0], ...it.d], right: it.a[0] };
  if (mode === "build") { const w = tilesOf(it, lang), from = !force && knownMeaning(it); return { ...base, type: "build", ...(from && turn++ % 2 ? { from, means: "" } : {}), tiles: w.bank, trap: w.trap, s: it.s, hint: hintOf(it), check: (mine) => checkTiles(it, mine, lang) }; }
  if (mode === "say") return { ...base, type: "say", text: full, gap: { s: it.s, accept: it.a }, tip: null, instead: () => grammarItem(q, "build") };
  return { ...base, type: "type", s: it.s, answers: it.a, show: it.a[0], check: (v) => (lang === "es" ? checkEs(v, it.a) : checkTyped(v, it.a, false)), note: (v, r) => (r === "accent" ? `Watch the accent: ${esMatch(v, it.a)}` : undefined) };
}
/** The same question asked another way, never a harder one: for startRound's vary. */
export function grammarOther(x, look) {
  const q = { it: x.ref, isNew: x.isNew, practice: x.practice, retry: x.retry }, known = (state.S.items[x.ref.id]?.box || 0) >= 2 && !x.retry;
  return grammarItem(q, look === "pick" || look === "verb" ? "spot" : look === "spot" ? "pick" : look === "build" ? (known ? "type" : "spot") : "build");
}
/* A topic she has never seen opens with its idea, shown on a sentence that isn't asked in this round. */
function withRules(items, asked) {
  const seen = new Set(), out = [];
  for (const x of items) {
    const it = x.ref;
    if (x.isNew && !seen.has(it.topic)) {
      seen.add(it.topic);
      const mates = content.now().grammar.filter((g) => g.topic === it.topic);
      if (!mates.some((g) => state.S.items[g.id])) { const e = mates.find((g) => !asked.has(g.id)) || mates[mates.length - 1]; out.push({ type: "rule", id: "rule:" + it.id, intro: true, title: it.topic, text: it.tip, help: tipOf(it).help, example: { s: e.s, a: e.a[0] } }); }
    }
    out.push(x);
  }
  return out;
}
/* The quick finish: the missed ones first, then the rest, as "this or that". */
function grammarDash(asked, missed) {
  const list = [...new Set([...missed, ...asked.slice().reverse()])].slice(0, 6);
  return list.length < 4 ? null : { type: "dash", id: "dash", key: openSide() + ":grammar", cards: list.map((it) => ({ id: it.id, s: it.s, options: [it.a[0], it.d[0]], right: it.a[0] })) };
}

/* ---------- speaking ---------- */
const sayTip = (it) => (it.tip && (isEs() || helpOn()) ? `<p>${esc(it.tip)}</p>` : null);
export function speakingItem(q, avoid) {
  const it = q.it, s = state.S.items[it.id], box = s ? s.box : 0, base = { id: it.id, ref: it, isNew: q.isNew, practice: q.practice, text: it.text };
  if (it.kind === "talk") return { ...base, type: "talk", min: it.min, tip: isEs() || helpOn() ? it.tip : "", noRetry: true };
  /* avoid: the look that came twice already. Repeating becomes reading, reading and remembering go by the meaning, or by ear. */
  if (avoid) { const means = knownMeaning(it), stage = avoid === "say-0" ? 1 : 0; return { ...base, type: "say", stage: avoid !== "say-0" && avoid !== "say-meaning" && means ? 2 : stage, need: box >= 3 ? 0.85 : 0.7, tip: sayTip(it), means: "", ...(avoid !== "say-0" && avoid !== "say-meaning" && means ? { from: means } : { before: means }) }; }
  const stage = q.retry || !canListen ? 0 : box <= 1 ? 0 : box <= 3 ? 1 : 2, from = stage && knownMeaning(it);
  return { ...base, type: "say", stage, need: box >= 3 ? 0.85 : 0.7, tip: sayTip(it), means: "", ...(from && turn++ % 2 ? { from } : { before: knownMeaning(it) }) };
}

/* ---------- translate ---------- */
const lit = (r) => { const by = {}; r.parts.forEach((p) => { if (p.key) { const w = p.w.toLowerCase(); by[w] = by[w] || p.hit; } }); return Object.values(by); };
/** The lesson words inside a text, longest first. */
export function helpWords(text) {
  const es = isEs(), low = text.toLowerCase(), tw = (v) => (es ? v.es : v.en), nw = (v) => (es ? v.en : v.es);
  const has = es ? (v) => { const w = bareEs(v.es.split("/")[0]); return w.length > 1 && low.includes(w.toLowerCase()) && esWordRe(escRe(w), "i").test(text); }
    : (v) => low.includes(v.en.toLowerCase()) && new RegExp("\\b" + escRe(v.en) + "(s|es|ed|d|ing)?\\b", "i").test(text);
  return content.now().vocab.filter(has).sort((a, b) => tw(b).length - tw(a).length).slice(0, 10).map((v) => ({ w: tw(v), m: nw(v).replace(/\s*\([^)]*\)/g, "") }));
}
export function translateItem(q, done) {
  const it = q.it, es = isEs(), to = es ? "en" : "es", lines = it.s.map((x) => ({ text: String(x[1]).split(" | ")[0].trim(), model: x[0], lang: es ? "es" : "en", to }));
  return { id: it.id, ref: it, isNew: q.isNew, practice: q.practice, type: "lines", title: it.title, lines, count: lines.length, noRetry: true,
    live: (k, v) => lit(TR.check(v, lines[k].model, to)), help: (k) => helpWords(lines[k].text).slice(0, 5),
    judge: (k, v) => judgeLine({ id: it.id, k, line: lines[k], typed: v }),
    review: { check: (all) => { const r = TR.check(all, it.model, to); return { score: r.score, title: r.verdict === "ok" ? t("A great translation!", "¡Muy buena traducción!") : r.verdict === "close" ? t("Close! Compare them.", "¡Casi! Compáralas.") : t("Compare them", "Compáralas") }; },
      // Her mark decides. The key words only set how many carrots: at least 80% for "got it", at most 50% for "not quite".
      done: (got, score) => { done(got ? Math.max(score, 0.8) : Math.min(score, 0.5)); return { ok: got }; } } };
}

/* ---------- a lesson ---------- */
const MAKE = { grammar: (q) => grammarItem(q), speaking: (q) => speakingItem(q) };
const byId = (skill) => new Map(content.now()[skill].map((it) => [it.id, it]));
const missLine = { grammar: (it) => ({ text: cleanFull(it), sub: knownMeaning(it), say: cleanFull(it) }), speaking: (it) => ({ text: it.text, sub: knownMeaning(it), say: it.text }), translate: (it) => ({ text: it.title, sub: t("comes back tomorrow").main }) };
/* A round with speaking ends on the sentences and what they mean. */
export const speakPairs = (list) => { const cards = list.filter((it) => it.kind !== "talk" && meaning(it)).map((it) => ({ id: it.id, word: it.text, right: meaning(it) })); return cards.length < 4 ? null : { type: "dash", id: "dash", key: openSide() + ":speaking", style: "pairs", cards }; };
/** Days from now until an item comes back, and in words. */
export const inDays = (it) => { const s = state.S.items[it.id]; return s ? Math.max(1, Math.round((new Date(s.due + "T12:00") - new Date(today() + "T12:00")) / 864e5)) : 1; };
/** The reviews she got right: how many stay with her longer now, and when they come back. null when there were none. */
function kept(refs, missed, fresh) {
  const S = state.S.items, l = [...new Set(refs)].filter((it) => it && S[it.id] && !missed.has(it.id) && !fresh.has(it.id)); if (!l.length) return null;
  const d = l.map(inDays), a = Math.min(...d), b = Math.max(...d), n = l.length, when = a === b ? [a === 1 ? "tomorrow" : `in ${a} days`, a === 1 ? "mañana" : `en ${a} días`] : [`in ${a} to ${b} days`, `en ${a} a ${b} días`];
  return { n, text: t(`remembered. ${n === 1 ? "It comes" : "They come"} back ${when[0]}.`, `${n === 1 ? "recordada. Vuelve" : "recordadas. Vuelven"} ${when[1]}.`) };
}
/** What grew: topics (or levels) with one more item known than before the round. */
function growth(list, group, sub) {
  const count = () => { const m = new Map(); list().forEach((it) => { const g = group(it), e = m.get(g) || { n: 0, of: 0 }; e.of++; if ((state.S.items[it.id]?.box || 0) >= 1) e.n++; m.set(g, e); }); return m; };
  const a = count();
  return () => [...count()].filter(([k, v]) => v.n > a.get(k).n).sort((p, q) => (q[1].n - a.get(q[0]).n) - (p[1].n - a.get(p[0]).n) || q[1].n / q[1].of - p[1].n / p[1].of).slice(0, 2).map(([k, v]) => ({ name: k, sub: sub(v), from: a.get(k).n, to: v.n, of: v.of }));
}
/** While she does the day's three in a row: the next one, which starts by itself (auto: seconds). Otherwise null. */
export const inARow = () => { const k = following(); return k ? { id: "next", icon: k, title: t(`Next: ${LESSON[k][0]}`, `Sigue: ${LESSON[k][1]}`), auto: 5, go: () => app.go("lesson", { skill: k, mode: "normal" }, { replace: true }) } : null; };
/** Pays, writes the lesson down and makes the end screen. o = { skill, mode, sum, acc, correct, total, grew, score, miss, again } */
export function lessonEnd(o) {
  const { skill, mode, sum } = o, acc = o.acc ?? sum.acc, was = SKILLS.filter(doneToday).length;
  const carrots = payLesson(skill, acc, mode, sum.newCount), daily = SKILLS.includes(skill);
  const w = daily ? finishLesson(skill, { mode, correct: o.correct ?? sum.right, total: o.total ?? sum.total, newCount: sum.newCount, acc })
    : { trend: mode === "normal" ? overload(skill, acc) : null, load: P().skills[skill].load, goal: false };
  save();
  const N = NOUN[skill], n = w.load, notes = [];
  if (w.trend === "up") notes.push(t(`Level up! Next time: ${n} new ${N[0]}.`, `¡Subes! La próxima: ${n} ${N[1]} nuevas.`));
  else if (w.trend === "down") notes.push(t(`Next time a little easier: ${n} new, more review.`, `La próxima, más fácil: ${n} nuevas y más repaso.`));
  else if (w.trend === "same" && skill !== "translate" && acc >= 0.85) notes.push(t(`One more round like this and you get ${n + 1} new ones.`, `Otra ronda así y te tocan ${n + 1} nuevas.`));
  const S = byId(skill), days = streak(), step = app.nextStep();
  const last = step?.again; // nothing new is left today: one button offers more, not two
  const items = (sum.items || []).filter((x) => x.ref), view = { pct: Math.round(acc * 100), reward: carrots, kept: skill === "translate" ? null : kept(items.map((x) => x.ref), new Set(sum.missedIds), new Set(items.filter((x) => x.isNew).map((x) => x.ref.id))), notes, grew: o.grew?.() || [], isNew: sum.newCount > 0, score: o.score,
    missed: skill === "translate" && sum.extra.lines?.length ? sum.extra.lines : [...new Set(sum.missedIds)].map((id) => S.get(id)).filter(Boolean).map(o.miss || missLine[skill]),
    day: daily ? SKILLS.map((k) => ({ icon: k, name: LESSON[k][0], done: doneToday(k), now: k === skill && mode === "normal" && SKILLS.filter(doneToday).length > was })) : null,
    next: (daily && mode === "normal" && inARow()) || (step && !last ? { id: "next", icon: step.icon, title: t(`Next: ${step.title}`, `Sigue: ${step.titleEs || step.title}`), go: () => app.go(step.go[0], step.go[1], { replace: true }) } : null),
    again: { id: "again", title: t("One more round", "Otra ronda"), go: () => (o.again ? o.again() : startLesson(skill, { mode: "extra" })) } };
  /* The day is full of new things: say so, and let stopping be the easy way. Going on is review. */
  played(skill, mode, sum.newCount); if (enough() && mode !== "practice" && !w.goal) {
    view.grew = []; // this is what counts now, and it has to fit
    view.notes.push(t("Enough new things for today. A rest helps it stick.", "Ya fue bastante nuevo por hoy. Descansar ayuda."));
    if (!view.next) { view.next = { id: "enough", title: t("Enough for today", "Basta por hoy"), go: () => app.back() }; view.home = { title: t("Review once more", "Un repaso más"), go: view.again.go }; view.again = null; }
  }
  if (w.goal) { view.goal = true; view.title = t("Today's three are done!", "¡Las tres de hoy, listas!"); view.line = t(`${days} ${days === 1 ? "day" : "days"} in a row.`, `${days} ${days === 1 ? "día" : "días"} de racha.`); }
  return view;
}

export function startLesson(skill, { mode = "normal", restore = null } = {}) {
  const C = content.now(); let queue, acc = null;
  if (restore) { const all = byId(skill); queue = restore.items.map((s) => ({ it: all.get(s.id), isNew: s.isNew, practice: s.practice, retry: s.retry })); if (queue.some((q) => !q.it)) return null; }
  else queue = take(skill, mode);
  const make = skill === "translate" ? (q) => translateItem(q, (a) => (acc = a)) : MAKE[skill];
  let items = queue.map(make); const asked = new Set(queue.map((q) => q.it.id));
  const refs = [...asked].map((id) => queue.find((q) => q.it.id === id).it);
  if (skill === "grammar" && !restore) items = withRules(items, asked);
  if (!items.length && mode === "normal") emptyLesson(skill);
  const topics = new Set(refs.map((it) => it.topic)), level = (it) => C.levels[it.lvl].split(" · ")[1] || C.levels[it.lvl];
  const grew = growth(() => (skill === "grammar" ? C.grammar.filter((it) => topics.has(it.topic)) : C[skill].filter((it) => refs.some((r) => r.lvl === it.lvl))), skill === "grammar" ? (it) => it.topic : (it) => `${LESSON[skill][0]}, ${level(it)}`, (v) => `${v.n} of ${v.of} ${NOUN[skill][0]}`);
  return startRound({
    id: "lesson:" + skill, kind: "lesson", title: t(LESSON[skill][0], LESSON[skill][1]), items, restore,
    resume: { skill, mode }, again: skill === "grammar" ? (x) => grammarItem({ it: x.ref, practice: x.practice, retry: true }) : skill === "speaking" ? (x) => speakingItem({ it: x.ref, practice: x.practice, retry: true }) : undefined,
    vary: { grammar: grammarOther, speaking: (x, look) => (x.type === "say" ? speakingItem({ it: x.ref, isNew: x.isNew, practice: x.practice, retry: x.retry }, look) : null) }[skill],
    onAnswer: (x, ok, first, res) => first && record(skill, x.ref, ok, !!x.practice, res.hard),
    finale: skill === "grammar" ? (r) => grammarDash(refs, r.missed.map((m) => m.ref)) : skill === "speaking" ? () => speakPairs(refs) : undefined,
    onEnd(sum) {
      if (!sum.total) return { pct: 100, score: "", title: t("All caught up!", "¡Vas al día!"), line: t("Nothing to review right now.", "Nada que repasar por ahora."), next: inARow() };
      const tr = skill === "translate", a = tr ? acc ?? sum.acc : null;
      const v = lessonEnd({ skill, mode, sum, grew, acc: a ?? undefined, ...(tr ? { correct: a >= 0.8 ? 1 : 0, total: 1 } : {}) });
      if (tr) v.pct = Math.round((100 * sum.right) / sum.total); // one number for the whole end: the lines that say the same
      if (tr && mode === "normal") { const n = inDays(refs[0]); v.notes.push(n > 1 ? t(`This paragraph comes back in ${n} days.`, `Este párrafo vuelve en ${n} días.`) : t("This paragraph comes back tomorrow.", "Este párrafo vuelve mañana.")); }
      if (sum.extra.dash) v.tags = [{ icon: "checks", text: `Quick finish ${sum.extra.dash.n}/${sum.extra.dash.of}${sum.extra.dash.best ? ", your best" : ""}` }];
      if (sum.right === sum.total || tr) v.line = v.goal ? v.line : null;
      return v;
    }
  });
}
registerRound("lesson", (p, saved) => startLesson(p.skill, { mode: p.mode, restore: saved }));
/** How many questions the next round has, for a button: { n, due, isNew } */
export const lessonSize = (skill) => { const q = buildQueue(skill, "normal"); return { n: q.length, isNew: q.filter((x) => x.isNew).length, due: Math.min(dueItems(skill).length, DUE_CAP[skill]) }; };
export { today, wordsIn };
