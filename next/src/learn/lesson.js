/* The "lesson" screen: { skill, mode }. It only opens the right round; a lesson left half way today goes on where it was. */
import app from "../core/app.js";
import { savedRound, resumeRound, dropSaved } from "./player.js";
import { doneToday } from "../core/progress.js";
import { startLesson } from "./player/lessons.js";
export default async function (root, { skill = "grammar", mode, again = false }, ctx) {
  const side = app.side, gone = () => ctx.signal.aborted || app.side !== side; // she went away, or to another side, while it loaded
  await app.content.load(side); if (gone()) return; mode ||= doneToday(skill) ? "extra" : "normal"; // a door on the island doesn't say
  const en = side === "en" ? await import("./en/index.js") : null; if (gone()) return;
  const r = savedRound(), same = r && (r.kind === "lesson" ? r.params.skill === skill : r.kind === skill) && (r.params.mode || "normal") === mode;
  if (same && !again && resumeRound()) return;
  if (same) dropSaved();
  if (en) return void en.start(skill, { mode });
  startLesson(skill, { mode });
}
