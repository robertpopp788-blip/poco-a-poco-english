/* What waits in a lesson, said the same way on Today and on Learn: what this round asks, not everything that is due (a pile of 44 is
   worked off six a day, core/progress.js DUE_CAP).   inside("grammar") -> { fresh, back, text: "5 new, 2 to review", textEs, mins, pay } */
import app from "../core/app.js";
import { buildQueue, dueItems, DUE_CAP } from "../core/progress.js";
import { lessonPay } from "../core/eco.js";
import { left, startAll } from "../core/dayrun.js";
import { Button, el } from "../ui/index.js";

export function inside(skill) {
  const q = buildQueue(skill, "normal"), fresh = q.filter((x) => x.isNew).length, back = q.length - fresh;
  if (skill === "translate") return { text: "One short paragraph", textEs: "Un párrafo corto", mins: 3, pay: lessonPay(1, fresh), fresh, back };
  return { text: [fresh && `${fresh} new`, back && `${back} to review`].filter(Boolean).join(", "), textEs: [fresh && `${fresh} ${fresh === 1 ? "nueva" : "nuevas"}`, back && `${back} para repasar`].filter(Boolean).join(", "), mins: Math.max(1, Math.round(q.length * 0.4)), pay: fresh ? lessonPay(1, fresh) : 1, fresh, back };
}
/* Of what is due, as much as one round takes. */
export const dueNow = (skill) => Math.min(dueItems(skill).length, DUE_CAP[skill] || Infinity);

/* "Do all 3 now", 8 min, as long as there is more than one to do. */
export function AllNow() {
  const l = app.side !== "geo" && app.content.now() && app.S ? left() : []; if (l.length < 2) return null;
  const mins = l.reduce((n, k) => n + inside(k).mins, 0), [en, es] = l.length === 3 ? ["Do all 3 now", "Haz las 3 ahora"] : ["Do the other 2 now", "Haz las otras 2 ahora"];
  return Button(app.t(en, es), startAll, { kind: "soft", wide: true, id: "all-now", class: "all-now", icon: "play", end: el("span.num", `${mins} min`) });
}
