/* The "lesson:es" screen: app.go("lesson", { skill, mode? }). It opens the round; a lesson left half way today goes on where it was. */
import app from "../../core/app.js";
import { savedRound, resumeRound, dropSaved } from "../player.js";
import { start, LESSONS } from "./lessons.js";

export default async function (el, { skill = "grammar", mode = "normal", again = false }, ctx) {
  await app.content.load("es"); if (ctx.signal.aborted) return;
  const what = LESSONS.includes(skill) ? skill : "grammar", r = savedRound("es"), same = r?.kind === "lesson" && r.params.skill === what && (r.params.mode || "normal") === mode;
  if (same && !again && resumeRound("es")) return;
  if (same) dropSaved("es");
  start(what, { mode });
}
