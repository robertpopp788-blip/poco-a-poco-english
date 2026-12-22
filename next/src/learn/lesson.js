/* A first simple lesson for both languages: today's items as multiple choice. Area 3 replaces "lesson:en", area 5 "lesson:es". */
import app from "../core/app.js";
import * as pr from "../core/progress.js";
import { startRound } from "./player.js";
import { el } from "../ui/index.js";
export default async function (root, { skill = "grammar", mode = "normal" }) {
  root.append(el("p", "Loading…")); await app.content.load(app.side);
  const queue = pr.buildQueue(skill, mode), all = app.content.now()[skill];
  if (!queue.length) { pr.emptyLesson(skill); return app.go("home", {}, { replace: true }); }
  const make = (q) => {
    const it = q.it;
    if (skill === "grammar") return { type: "choice", label: it.topic, prompt: it.s.replace("___", "_____"), options: pr.shuffle([it.a[0], ...it.d]), answer: it.a[0], q };
    return { type: "choice", label: skill === "speaking" ? "Which one means what you'd say?" : it.title, prompt: skill === "speaking" ? it.text.split(" ").slice(0, -1).join(" ") + " ___" : it.text, options: pr.shuffle([it, ...pr.shuffle(all.filter((x) => x.text !== it.text)).slice(0, 2)]).map((x) => (skill === "speaking" ? x.text.split(" ").pop() : x.model)), answer: skill === "speaking" ? it.text.split(" ").pop() : it.model, q };
  };
  startRound({
    id: "lesson:" + skill, kind: "lesson", title: pr.LESSON[skill][0], items: queue.map(make),
    onAnswer: (item, ok, first) => { if (first) pr.record(skill, item.q.it, ok, item.q.practice); },
    onEnd: ({ right, total }) => {
      const newCount = queue.filter((q) => q.isNew).length, reward = app.payLesson(skill, right / total, mode, newCount);
      const f = pr.finishLesson(skill, { mode, correct: right, total, newCount }), step = app.nextStep();
      return { reward, isNew: newCount > 0, lines: f.goal ? ["Today's three lessons are done!"] : [], next: step && { title: "Next: " + step.title, go: () => app.go(...step.go) } };
    }
  });
}
