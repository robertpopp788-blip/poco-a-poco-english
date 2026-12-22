/* The round engine (area 3 owns this; a first working version so boards, geography, Spanish and quests can be built on it).
     registerExercise("choice", { render(stage, item, api), check(item, value) })
        render draws the question into `stage` and calls api.answer(value) once. check gives { ok, note?, answer? }.
        It may return a function that cleans up. api: { answer, item, first (first try), say, ctx }
     startRound({ id, kind, title, items, onEnd })
        items: [{ type, id?, ... }], played in order; a missed one comes back once near the end.
        kind: "lesson" | "board" | "check" | "quest" ...    id: what is being played ("lesson:grammar", "wb:a1:1")
        onAnswer(item, ok, firstTry)  record it (progress.record ...)
        onEnd({ right, total, pct, missed, best, secs }) -> what the end screen shows: { title?, reward? (what pay() gave), lines?: [text], isNew?, again?: fn, next?: { title, go } }
   Events: "answer" { ok, streak, kind, id }, "round:end" { kind, id, pct, isNew }. */
import app from "../core/app.js";
const types = new Map();
export const registerExercise = (type, def) => types.set(type, def);
export const exercise = (type) => types.get(type);
export const player = { round: null };
export function startRound(round) { player.round = round; return app.go("round", {}, { replace: !!app.current()?.full }); }
