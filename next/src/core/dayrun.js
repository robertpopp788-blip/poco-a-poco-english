/* The day's lessons one after another (v90's "Do all 3 now"): one press starts the first open one, and every end screen leads to the next
   by itself until none is left. Nothing of it is saved: going anywhere else ends it, and what is left is there as always.
     left()    the lessons still open today        startAll()    starts them
     following()  while it is on: the next open one, or null (and then it is over) */
import { SKILLS, doneToday } from "./progress.js";
import { go } from "./router.js";
import { on } from "./bus.js";

let running = false;
export const left = () => SKILLS.filter((k) => !doneToday(k));
export function startAll() { const k = left()[0]; if (!k) return; running = true; go("lesson", { skill: k, mode: "normal" }); }
export function following() { const k = running ? left()[0] : null; running = !!k; return k || null; }
on("screen", ({ name }) => { if (name !== "lesson" && name !== "round") running = false; });
