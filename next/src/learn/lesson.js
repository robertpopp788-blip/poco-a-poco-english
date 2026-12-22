/* The "lesson" screen: { skill, mode }. It only opens the right round; a lesson left half way today goes on where it was. */
import app from "../core/app.js";
import { savedRound, resumeRound, dropSaved } from "./player.js";
import { startLesson } from "./player/lessons.js";
export default async function (root, { skill = "grammar", mode = "normal", again = false }) {
  await app.content.load(app.side);
  const en = app.side === "en" ? await import("./en/index.js") : null, r = savedRound(), same = r && (r.kind === "lesson" ? r.params.skill === skill : r.kind === skill) && (r.params.mode || "normal") === mode;
  if (same && !again && resumeRound()) return;
  if (same) dropSaved();
  if (en) return void en.start(skill, { mode });
  startLesson(skill, { mode });
}
