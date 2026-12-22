/* Playing a round: what lessons, boards, quests and quick checks are made of (area 3). The screen itself is round.js; examples for
   everything here are in learn/README.md.

     registerExercise("choice", { render(stage, item, api), check(item, value) })
        render draws the question into `stage` and calls api.answer(value) once. check gives { ok, note?, answer? }.
        It may return a function that cleans up. api: { answer, item, first (first try), say, ctx }, and much more: README.md
        A heavy one can load later: registerExercise("map", { load: () => import("./map.js") })   (its default export is the rest)
     startRound({ id, kind, title, items, onAnswer, onEnd })
        items: [{ type, id?, ... }], played in order; a missed one comes back once, a few questions later.
          intro: true        a card that teaches; it isn't a question          count: 12    one item with 12 answers in it (api.tick)
          uncounted: true    asked, but not part of the score                  noRetry: true
        kind: "lesson" | "board" | "check" | "quest" ...    id: what is being played ("lesson:grammar", "wb:a1:1")
        onAnswer(item, ok, firstTry, res)  record it (progress.record ...)
        vary(item, look)   the same item asked another way: called when a third question in a row would look alike (lookOf, below). What is
          asked and when never changes, only how. Without it nothing changes (a quick game is one game).
        onEnd({ right, total, pct, missed, best, secs, ... }) -> what the end screen shows:
          { title?, reward? (what pay() gave), lines?: [text], isNew?, again?: fn, next?: { title, go } }   and more: player/end.js
        resume: { any plain data }   she can leave half way and go on later today; needs registerRound (below)
        retry: false       nothing comes back        finale(r) -> one more item after the last question (player/dash.js)
   Leaving half way, keys, music, the streak, the garland and the sun are the engine's.
   Events: "answer" { ok, streak, kind, id }, "round:end" { kind, id, pct, isNew, right, total, best, secs }, "round:leave" { kind, id, done, total }. */
import app from "../core/app.js";
import { state, side as openSide, save } from "../core/state.js";
import { today } from "../core/dates.js";

const types = new Map(), openers = new Map();
export const registerExercise = (type, def) => types.set(type, def);
export const exercise = (type) => types.get(type);
/** round: what is being played (or was played last). live: the round on screen, or null. */
/** How a question looks to her: two of one kind in a row are enough. Writing a word is one kind, in either direction. */
export function lookOf(x) {
  if (x.look) return x.look;
  const type = x.type.replace(/^es-/, "");
  if (type === "say") return x.gap ? "say-gap" : x.ask ? "say-word" : x.from ? "say-meaning" : "say-" + (x.stage || 0);
  if (type === "type") return x.listen ? "dictate" : x.s ? "gap" : "write";
  return type;
}
export const player = { round: null, live: null, means: {} };
/** What a sentence means, in the language she already speaks: player.means[side] = { "g1-0-0": "Soy de México.", … }, by the item's id (or a function of it).
    The round shows it after every answer (on the English side only with Spanish help on); some games ask by it. "" when nobody wrote one. */
export const meaning = (it, side = openSide()) => { const m = player.means[side]; return (it && (it.means || (typeof m === "function" ? m(it.id) : m?.[it.id]))) || ""; };
/** How many rounds she has finished today: each one is played a little later in the day (the sky), with another finish. */
export const roundsToday = () => { const n = state.S?.next?.rounds; return n && n.d === today() ? n.n : 0; };
export function countRound() { if (!state.S) return 0; const n = roundsToday() + 1; (state.S.next = state.S.next || {}).rounds = { d: today(), n }; save(); return n; }
export function startRound(round) { player.round = round; return app.go("round", {}, { replace: !!app.current()?.full }); }

/* ---------- leaving and coming back ----------
   A round with `resume` is kept in S.next.round[side] until the end of the day. registerRound says how its items are made again:
     registerRound("lesson", (params, saved) => startRound({ ...the same options, items: saved.items.map(...), restore: saved }))  */
export const registerRound = (kind, open) => openers.set(kind, open);
const shelf = () => { const n = state.S && (state.S.next = state.S.next || {}); return n && (n.round = n.round || {}); };
/** The round left half way today on this side, or null: { kind, id, title, params, done, total, items: [{ id, ... }] } */
export function savedRound(side = openSide()) { const r = shelf()?.[side]; return r && r.day === today() && r.items?.length ? r : null; }
export function keepRound(side, r) { const b = shelf(); if (b) { b[side] = r; save(); } }
export function dropSaved(side = openSide()) { const b = shelf(); if (b?.[side]) { delete b[side]; save(); } }
/** Opens the saved round. false if there is none, or it can't be opened any more. */
export function resumeRound(side = openSide()) { const r = savedRound(side), open = r && openers.get(r.kind); return open ? open(r.params, r) || false : false; }
