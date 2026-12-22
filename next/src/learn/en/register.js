/* Area 3: the lessons, and "go on where you left" as the next best thing to do. */
import app from "../../core/app.js";
import { savedRound } from "../player.js";
app.screen("lesson", { load: () => import("../lesson.js"), full: true }); // { skill, mode }
app.addStep(15, () => {
  const r = app.side && app.side !== "geo" && savedRound(), left = r ? r.total - r.done : 0;
  if (!r || !["lesson", "words"].includes(r.kind) || left < 1) return null;
  const skill = r.params.skill || "words";
  return { kind: "lesson", id: skill, icon: skill === "words" ? "cards" : skill, title: `${r.title}: ${left} to go`, titleEs: `Te faltan ${left}`, resume: true, go: ["lesson", { skill, mode: r.params.mode || "normal" }] };
});
