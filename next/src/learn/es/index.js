/* The Spanish side's lessons, for the Learn screen: the daily three, the extras and the two quick games. Same shape as en/index.js.
     lessons()   [{ id, icon, name, daily?, done?, n?, due?, sub?, go: [screen, params] }] */
import app from "../../core/app.js";
import content from "../../core/content.js";
import { SKILLS, doneToday, dueItems, buildQueue } from "../../core/progress.js";
import { NAMES } from "./names.js";

export function lessons() {
  const go = (skill, mode = "normal") => ["lesson", { skill, mode }], size = (k) => buildQueue(k, "normal").length, best = app.S?.next?.es || {};
  const some = (list) => list.some((it) => app.S.items[it.id]), C = content.get("es"); if (!C) return [];
  return SKILLS.map((id) => ({ id, icon: id, daily: true, name: NAMES[id], done: doneToday(id), n: size(id), due: dueItems(id).length, go: go(id, doneToday(id) ? "extra" : "normal") })).concat([
    { id: "vocab", icon: "cards", name: NAMES.vocab, n: size("vocab"), due: dueItems("vocab").length, sub: some(C.vocab) ? "New ones and old friends" : "Your first words", go: go("vocab") },
    { id: "reading", icon: "reading", name: NAMES.reading, n: size("reading"), due: dueItems("reading").length, sub: "A short read, three questions", go: go("reading") },
    { id: "gender", icon: "swap", name: NAMES.gender, sub: best.gender ? `Your best: ${best.gender.pct}%` : "A quick game with two doors", go: go("gender") },
    { id: "verbs", icon: "grammar", name: NAMES.verbs, sub: best.verbs ? `Your best: ${best.verbs.pct}%` : "A quick game with endings", go: go("verbs") }
  ]);
}
