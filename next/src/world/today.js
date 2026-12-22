/* Which building has something for you today: the lessons not done yet, a board you haven't finished, on Geography the game that is next.
   Places put it on their doors: ctx.add({ ..., today: () => today.lesson("grammar") }) and the engine stands a small flag beside it. */
import app from "../core/app.js";
import { boardDone, boardNow, doneToday, stepsNow } from "../core/progress.js";

const ready = () => !!(app.S && app.P?.() && app.content.now());
/* a board's id on the Geography side -> the door it is behind */
const DOOR = [[/^flags:lk1/, "looks"], [/^flags:lk2/, "looks2"], [/^flags:/, "flags"], [/^pres:/, "pres"], [/^capsus:/, "maps"], [/^caps/, "world"]];
export const doorOf = (id) => DOOR.find(([r]) => r.test(id || ""))?.[1] || null;
export const today = {
  lesson: (skill) => app.side !== "geo" && ready() && !doneToday(skill),
  board: () => { const b = app.side !== "geo" && ready() && boardNow(); return !!b && !boardDone(b); },
  geo: (at) => app.side === "geo" && !!app.S && doorOf(stepsNow().find((s) => s.kind === "board" && !s.again)?.id) === at,
};
