/* The Spanish lessons. The round, its end screen and the exercises both languages share are area 3's (player/); here is what each Spanish
   item becomes, and four lessons only this side has.
     start(skill, { mode, restore })
        the day's three:   grammar   translate   speaking
        extra lessons:     vocab (words)   reading (stories)      saved like v90 saved them: S.items, S.es.skills
        quick games:       gender (el or la?)   verbs (endings)   one carrot a day; the bests are in S.next.es */
import app from "../../core/app.js";
import content from "../../core/content.js";
import * as pr from "../../core/progress.js";
import { canListen, canSpeak } from "../../core/speech.js";
import { esc } from "../../core/i18n.js";
import { registerExercise, registerRound, startRound, player } from "../player.js";
import { grammarItem, translateItem, lessonEnd, startLesson, speakPairs, inDays, inARow } from "../player/lessons.js";
import { cleanFull } from "../player/check.js";
import { checkEs, checkTyped, esWordAnswers, enAnswers, bareEs } from "./check.js";
import { grammarMode, vocabMode, speakStage, speakPass } from "./schedule.js";
import * as I from "./items.js";
import { meaningOf } from "./meanings.js";
player.means.es = meaningOf; // for the games that go by meaning, and the list of missed ones
import { NAMES, LESSONS } from "./names.js";
import { typing, hear, verb, gender, speaking, talking, story } from "./exercises.js";

Object.entries({ "es-type": typing, "es-hear": hear, "es-verb": verb, "es-gender": gender, "es-say": speaking, "es-talk": talking, "es-story": story }).forEach(([k, d]) => registerExercise(k, d));

export { NAMES, LESSONS };
const S = () => app.S, C = () => content.get("es"), box = (it) => S().items[it.id];
const own = () => { const n = (S().next ||= {}); return (n.es ||= {}); };

/* ---------- what each item becomes ---------- */
const tipOf = (it) => ({ title: it.topic, text: it.tip });
export function verbItem(q) {
  const v = I.verbOf(q.it); if (!v || !v.ends) return null;
  return { id: q.it.id, ref: q.it, type: "es-verb", it: q.it, verb: v, who: I.whoOf(q.it), full: cleanFull(q.it), english: meaningOf(q.it.id), tip: tipOf(q.it), isNew: q.isNew, practice: q.practice, retry: q.retry };
}
export function makeGrammar(q) {
  const it = q.it, mode = grammarMode(q, box(it), canListen);
  if (mode === "choose") return verbItem(q) || { ...grammarItem(q, "pick"), english: meaningOf(it.id) };
  if (mode === "say") return { id: it.id, ref: it, practice: q.practice, type: "es-say", text: cleanFull(it), english: meaningOf(it.id), gap: { s: it.s, accept: it.a }, who: I.whoOf(it), tip: tipOf(it) };
  const x = { ...grammarItem(q, mode), english: meaningOf(it.id) };
  return mode === "type" ? { ...x, type: "es-type", note: undefined } : x;
}
export function makeSpeaking(q) {
  const it = q.it, b = box(it)?.box || 0, base = { id: it.id, ref: it, isNew: q.isNew, practice: q.practice, text: it.text, english: meaningOf(it.id), lvl: it.lvl };
  return it.kind === "talk" ? { ...base, type: "es-talk", min: it.min, tip: it.tip } : { ...base, type: "es-say", stage: speakStage(q, b, canListen), need: speakPass(b), tip: it.tip ? { text: it.tip } : null };
}
/* The board drawing for a word, found by its Spanish. */
let pics = null;
function picOf(it) {
  if (!pics) { pics = new Map(); pr.allBoards().forEach((B) => B.list.forEach((w) => w.pic && pics.set(bareEs(w.en).toLowerCase(), w.pic))); }
  const p = pics.get(bareEs(it.es).toLowerCase()); return p ? app.asset(p) : "";
}
const accepted = (it, k) => ((S().extra?.[it.id]?.[k]) || []).concat(content.fixes.words[it.id]?.[k] || []);
/** One word, as [cards]: a new one is met first, then asked. */
export function makeWord(q) {
  const it = q.it, V = C().vocab, en = I.plainMeaning(it.en), cloze = I.clozeOf(it), base = { id: it.id, ref: it, isNew: q.isNew, practice: q.practice };
  let mode = vocabMode(q, box(it), { hears: canListen, speaks: canSpeak, cloze: !!cloze });
  const pick = (back) => ({ ...base, type: "pick", prompt: back ? en : it.es, label: back ? "How do you say it in Spanish?" : "What does it mean?", ...(back ? { options: [it.es, ...I.others(V, it, "es", 3)], right: it.es, full: it.es } : { options: [en, ...I.others(V, it, "en", 3).map(I.plainMeaning)], right: en, full: it.es }), why: back ? "" : `<p><b lang="es">${esc(it.es)}</b> ${esc(en)}</p>` });
  if (mode === "meet") return [{ type: "meet", id: "meet:" + it.id, intro: true, word: it.es, means: en, ex: it.ex, pic: picOf(it) }, pick(true)];
  if (mode === "pick") return [pick(Math.random() < 0.5)];
  if (mode === "listen") return [{ ...pick(true), type: "es-hear", english: en, hear: it.es, prompt: " ", label: "What do you hear?" }];
  if (mode === "say") return [{ ...base, type: "es-say", ask: en, text: bareEs(it.es.split("/")[0]) }];
  if (mode === "mean") { const a = enAnswers(it.en).concat(accepted(it, "en")); return [{ ...base, type: "es-type", lang: "en", label: "What does it mean?", prompt: it.es, answers: a, show: a[0], check: (v) => checkTyped(v, a, true), say: it.es }]; }
  const a = esWordAnswers(it).concat(accepted(it, "es")), x = { ...base, type: "es-type", answers: a, show: it.es.split("/")[0].trim(), check: (v) => checkEs(v, a), say: it.es, noAuto: true };
  if (mode === "dictate") return [{ ...x, listen: it.es, label: "Write what you hear", detail: esc(en) }];
  if (mode === "cloze") return [{ ...x, english: it.exEn, s: cloze, show: bareEs(x.show), label: `Finish the sentence: ${en}` }];
  return [{ ...x, prompt: en, sub: `Starts with ${bareEs(it.es)[0]}. The article is optional.`, label: "Write it in Spanish" }];
}
/** A topic never seen before opens with its idea, shown on a sentence that isn't asked in this round. */
function withRules(items) {
  const G = C().grammar, asked = new Set(items.map((x) => x.id)), seen = new Set();
  return items.flatMap((x) => {
    const it = x.ref, mates = G.filter((g) => g.topic === it.topic);
    if (!x.isNew || seen.has(it.topic) || mates.some((g) => box(g))) return [x];
    seen.add(it.topic); const e = mates.find((g) => !asked.has(g.id)) || mates[mates.length - 1];
    return [{ type: "rule", id: "rule:" + it.id, intro: true, title: it.topic, text: it.tip, example: { s: e.s, a: e.a[0], english: meaningOf(e.id) } }, { ...x, isNew: true }];
  });
}
const dash = (refs, key) => { const list = refs.slice(0, 6); return list.length < 4 ? null : { type: "dash", id: "dash", key, cards: list }; };

/* ---------- the lessons ---------- */
export function start(skill, { mode = "normal", restore } = {}) {
  if (skill === "gender" || skill === "verbs") return play(skill);
  const all = C()[skill], find = (id) => all.find((x) => x.id === id);
  let acc = null;
  const queue = restore ? restore.items.map((s) => ({ it: find(s.id), isNew: s.isNew, practice: s.practice, retry: s.retry })).filter((q) => q.it) : pr.buildQueue(skill, mode);
  const make = { grammar: makeGrammar, speaking: makeSpeaking, translate: (q) => translateItem(q, (a) => { acc = a; }), vocab: makeWord, reading: (q) => ({ id: q.it.id, ref: q.it, isNew: q.isNew, practice: q.practice, type: "es-story", it: q.it, count: q.it.qs.length, noRetry: true }) }[skill];
  let items = queue.flatMap(make); const refs = [...new Set(queue.map((q) => q.it))];
  if (skill === "grammar" && !restore) items = withRules(items);
  if (!items.length && mode === "normal" && pr.SKILLS.includes(skill)) pr.emptyLesson(skill);
  const grew = growth(skill, refs), extra = () => start(skill, { mode: "extra" });
  const again = { grammar: (x) => makeGrammar({ it: x.ref, practice: x.practice, retry: true }), speaking: (x) => makeSpeaking({ it: x.ref, practice: x.practice, retry: true }), vocab: (x) => makeWord({ it: x.ref, practice: x.practice, retry: true }).pop() }[skill];
  return startRound({
    id: "lesson:" + skill, kind: "lesson", title: NAMES[skill], items, restore, again, resume: { skill, mode },
    onAnswer: (x, ok, first, res) => first && pr.record(skill, x.ref, ok, !!x.practice, res.hard),
    finale: skill === "grammar" ? (r) => dash([...new Set([...r.missed.map((m) => m.ref), ...refs])].map((it) => ({ id: it.id, s: it.s, options: [it.a[0], it.d[0]], right: it.a[0] })), "es:grammar") : skill === "speaking" ? () => speakPairs(refs) : undefined,
    onEnd(sum) {
      if (!sum.total) return { pct: 100, score: "", title: "All caught up!", line: "Nothing to review right now.", next: inARow() || nextLesson(), again: skill === "translate" ? null : extra };
      if (skill === "reading") return storyEnd(sum, mode, grew, extra);
      const tr = skill === "translate", a = tr ? acc ?? sum.acc : null;
      const v = lessonEnd({ skill, mode, sum, grew, acc: a ?? undefined, again: extra, ...(tr ? { correct: a >= 0.8 ? 1 : 0, total: 1, score: Math.round(a * 100) + "%" } : {}), ...(skill === "vocab" ? { miss: (it) => ({ text: it.es, sub: I.plainMeaning(it.en), say: it.es }) } : tr ? {} : { miss: (it) => { const text = it.text || cleanFull(it); return { text, sub: meaningOf(it.id), say: text }; } }) });
      if (tr && mode === "normal") { const n = inDays(refs[0]); v.notes.push(n > 1 ? `This paragraph comes back in ${n} days.` : "This paragraph comes back tomorrow."); }
      if (sum.right === sum.total || tr) v.line = v.goal ? v.line : null;
      return v;
    }
  });
}
/** What to do after a lesson that isn't one of the three. */
export function nextLesson() { const k = pr.SKILLS.find((x) => !pr.doneToday(x)); return k ? { icon: k, title: `Next: ${NAMES[k]}`, go: () => app.go("lesson", { skill: k }, { replace: true }) } : null; }
function storyEnd(sum, mode, grew, again) {
  const reward = app.payLesson("reading", sum.acc, mode, sum.newCount); if (mode === "normal") pr.overload("reading", sum.acc);
  S().es.days[app.today()] ||= {}; app.save();
  return { reward, grew: grew(), isNew: sum.newCount > 0, line: sum.acc >= 0.85 ? null : "Read it once more another day. It gets easier each time.", next: nextLesson(), again };
}
// The English side's lessons are area 3's; both share the shelf for a round left half way.
registerRound("lesson", (p, saved) => (app.side === "es" ? start : startLesson)(p.skill, { mode: p.mode, restore: saved }));

/** What grew: topics, or the level's words, phrases, stories. */
const UNIT = { grammar: "questions", speaking: "phrases", vocab: "words", reading: "stories", translate: "paragraphs" };
function growth(skill, refs) {
  const name = (it) => (skill === "grammar" ? it.topic : `${NAMES[skill]}, ${String(C().levels[it.lvl]).split(" · ")[1] || it.lvl}`), names = new Set(refs.map(name));
  const count = () => { const m = new Map(); C()[skill].forEach((it) => { const k = name(it); if (!names.has(k)) return; const e = m.get(k) || { n: 0, of: 0 }; e.of++; if ((box(it)?.box || 0) >= 1) e.n++; m.set(k, e); }); return m; };
  const was = count();
  return () => [...count()].filter(([k, e]) => e.n > was.get(k).n).slice(0, 2).map(([k, e]) => ({ name: k, sub: `${e.n} of ${e.of} ${UNIT[skill]}`, from: was.get(k).n, to: e.n, of: e.of }));
}

/* ---------- quick games ---------- */
/* Words she has met first, then the words of her level. They never change the lessons' schedule. */
function play(skill) {
  const lvl = S().es.level || 1, known = (l) => l.filter((it) => box(it)), reach = (l) => { const k = known(l), rest = l.filter((it) => !box(it) && it.lvl <= lvl); return k.concat(pr.shuffle(rest).slice(0, Math.max(0, 40 - k.length))); };
  const items = skill === "gender" ? I.genderPick(reach(C().vocab), 12).map(({ it, g }) => ({ id: it.id, type: "es-gender", g, means: I.plainMeaning(it.en), pic: picOf(it) }))
    : pr.shuffle(reach(C().grammar.filter((it) => I.verbOf(it)?.ends))).slice(0, 10).map((it) => ({ ...verbItem({ it }), quick: true }));
  return startRound({
    id: skill, kind: "game", title: NAMES[skill], items,
    onEnd(sum) {
      const o = own(), prev = o[skill], better = !prev || sum.pct > prev.pct || (sum.pct === prev.pct && sum.best > (prev.best || 0));
      if (better) o[skill] = { pct: sum.pct, best: sum.best, at: app.today() };
      S().es.days[app.today()] ||= {}; app.save();
      return { reward: app.pay("play:" + skill, "again"), best: { prev, better: better && !!prev }, missed: sum.missed.map((x) => (skill === "gender" ? { text: `${x.g.art} ${x.g.word}`, sub: x.g.why, say: `${x.g.art} ${x.g.word}` } : { text: x.full, sub: x.english, say: x.full })), line: sum.pct >= 85 ? null : "The more you play, the more your ear decides for you.",
next: nextLesson(), again: () => play(skill) };
    }
  });
}

