/* Area 3: the lessons, and "go on where you left" as the next best thing to do. */
import app from "../../core/app.js";
import { savedRound } from "../player.js";
import { SKILLS, LESSON, doneToday } from "../../core/progress.js";
app.screen("lesson", { load: () => import("../lesson.js"), full: true }); // { skill, mode }
const half = () => {
  const r = app.side && app.side !== "geo" && savedRound(), left = r ? r.total - r.done : 0; if (!r || !["lesson", "words"].includes(r.kind) || left < 1) return null;
  const skill = r.params.skill || "words", mode = r.params.mode || "normal";
  return { left, title: r.title, skill, daily: mode === "normal" && SKILLS.includes(skill) && !doneToday(skill), step: { kind: "lesson", id: skill, icon: skill === "words" ? "cards" : skill, resume: true, go: ["lesson", { skill, mode }] } };
};
app.addStep(15, () => { const h = half(); return h?.daily ? { ...h.step, title: `${h.title}: ${h.left} to go`, titleEs: `Te faltan ${h.left}` } : null; });
/* An extra round is an extra: it comes after the day's three, is offered like any other round, and never says that something is missing. */
app.addStep(25, () => { const h = half(); return h && !h.daily ? { ...h.step, title: String(h.title), titleEs: LESSON[h.skill]?.[1] || "", again: true, sub: app.t("The round you left. Your place is kept.", "La ronda que dejaste. Guardamos tu lugar.") } : null; });
