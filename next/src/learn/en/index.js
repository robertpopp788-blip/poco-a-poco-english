/* The English side's lessons: the daily three, and the extras. Each start() opens a round.
     start("grammar" | "translate" | "speaking" | "words" | "sort" | "paragraph", { mode })
     lessons()   what there is and how much, for the Learn screen: [{ id, icon, name, daily?, done?, n?, isNew?, due?, left?, total?, sub?, go: [screen, params] }] */
import { startLesson, lessonSize } from "../player/lessons.js";
import { startWords, startSort, startParagraph, unsorted, nextPara } from "./words.js";
import "./meanings.js";
import { mayBeNew } from "../player/enough.js";
import { t } from "../../core/i18n.js";
import { P } from "../../core/state.js";
import { doneToday, dueItems, LESSON, SKILLS } from "../../core/progress.js";
import content from "../../core/content.js";

const EXTRA = { words: startWords, vocab: startWords, sort: startSort, paragraph: startParagraph };
export const start = (what, o = {}) => (EXTRA[what] ? EXTRA[what](o) : startLesson(what, o));
export function lessons() {
  const left = unsorted().length, nx = nextPara(), due = dueItems("vocab").length, go = (skill, mode = "normal") => ["lesson", { skill, mode }];
  return SKILLS.map((id) => ({ id, icon: id, daily: true, name: t(...LESSON[id]), done: doneToday(id), ...lessonSize(id), go: go(id, doneToday(id) ? "extra" : "normal") })).concat([
    { id: "words", icon: "cards", name: t("Words", "Palabras"), n: Math.min(8, due) + (mayBeNew("vocab") ? P().skills.vocab.load : 0), due, go: go("words") },
    left ? { id: "sort", icon: "shuffle", name: t("Sort your words", "Ordena tus palabras"), left, total: content.now().vocab.length, go: go("sort") } : null,
    nx ? { id: "paragraph", icon: "swap", name: t("Both ways", "Ida y vuelta"), sub: nx.p.title, go: go("paragraph") } : null
  ].filter(Boolean));
}
