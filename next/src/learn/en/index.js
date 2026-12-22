/* The English side's lessons. Screens call these; each one opens a full-screen round and calls onExit when she leaves it.
     start("grammar" | "translate" | "speaking" | "words" | "sort" | "paragraph", { mode, chain, onExit })
     resume()         the round left half way today      lessons()    what there is, for the Learn screen */
import { startLesson, lessonSize } from "../player/lessons.js";
import { startWords, startSort, startParagraph, unsorted, nextPara } from "./words.js";
import { resumeRound, savedRound } from "../player.js";
import { t } from "../../core/i18n.js";
import { P } from "../../core/state.js";
import { doneToday, dueItems } from "../../core/progress.js";
import content from "../../core/content.js";

const EXTRA = { words: startWords, sort: startSort, paragraph: startParagraph };
export async function start(what, o = {}) { await content.load("en"); return EXTRA[what] ? EXTRA[what](o) : startLesson(what, o); }
export async function resume() { await content.load("en"); return resumeRound("en"); }
export { savedRound };
/** For the Learn screen: the three daily ones, then the extras. */
export function lessons() {
  const day = ["grammar", "translate", "speaking"].map((id) => ({ id, icon: id, daily: true, done: doneToday(id), ...lessonSize(id) }));
  const names = { grammar: t("Grammar", "Gramática"), translate: t("Translate", "Traducir"), speaking: t("Speaking", "Pronunciación") };
  const left = unsorted().length, nx = nextPara();
  return day.map((d) => ({ ...d, name: names[d.id] })).concat([
    { id: "words", icon: "cards", name: t("Words", "Palabras"), n: Math.min(8, dueItems("vocab").length) + P().skills.vocab.load, due: dueItems("vocab").length },
    left ? { id: "sort", icon: "shuffle", name: t("Sort your words", "Ordena tus palabras"), left, total: content.now().vocab.length } : null,
    nx ? { id: "paragraph", icon: "swap", name: t("Both ways", "Ida y vuelta"), sub: nx.p.title } : null
  ].filter(Boolean));
}
