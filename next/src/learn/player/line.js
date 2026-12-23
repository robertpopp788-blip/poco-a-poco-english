/* One translated line, judged and told in words, for lines.js. Whether it says the same is worked out in idea.js.
     judgeLine({ id, k, line: { text, model, to }, typed, accept? })  -> the result lines.js shows: { ok, right, stay, say, head, html, mine, claim, score, kind }
   "My answer should count" looks at the line again by the rules (check.js), remembers it and sends it to the daily review. A line that was
   accepted once is simply right from then on. Two things that can't be the same (a taxi, a bus) aren't, however often she asks. */
import { state, save } from "../../core/state.js";
import { today } from "../../core/dates.js";
import { emit } from "../../core/bus.js";
import content from "../../core/content.js";
import { t, esc } from "../../core/i18n.js";
import { protestSentence } from "./check.js";
import { sameIdea } from "./idea.js";

const low = (s) => String(s).toLowerCase(), same = (a, b) => low(a).replace(/[^\p{L}\p{N}]+/gu, " ").trim() === low(b).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const claimed = (id, typed) => (state.S.protests || []).some((p) => p.id === id && p.ok && same(p.a, typed));
/** Marked pieces as html: what was found, what wasn't. */
export const markHtml = (pieces, { found = false } = {}) => pieces.map(([x, m]) => (m === "miss" ? `<span class="key miss">${esc(x)}</span>` : m === "key" && found ? `<span class="key">${esc(x)}</span>` : esc(x))).join("");

export function judgeLine({ id, k, line, typed, accept }) {
  const { text, model, to } = line, key = id + "-" + k, vocab = content.now().vocab, i = sameIdea({ vocab, text, model, typed, to });
  const was = claimed(key, typed);
  if (i.kind === "right" || was) return { ok: true, right: true, kind: "right", claimed: was, score: i.score, html: same(typed, model) ? null : esc(model) };
  const say = i.wrong.slice(0, 2).map((w) => (!w.want ? t(`The sentence doesn't say “${low(w.got)}”.`, `La oración no dice “${low(w.got)}”.`) : w.from ? t(`You wrote “${low(w.got)}”, but “${w.from}” is “${low(w.want)}”.`, `Escribiste “${low(w.got)}”, pero “${w.from}” es “${low(w.want)}”.`) : t(`You wrote “${low(w.got)}”. It says “${low(w.want)}”.`, `Escribiste “${low(w.got)}”. Dice “${low(w.want)}”.`)));
  if (i.gone.length && say.length < 2) { const l = i.gone.slice(0, 3).map((w) => `“${low(w)}”`).join(", "); say.push(t(`Missing: ${l}.`, `Falta: ${l}.`)); }
  if (i.no) say.unshift(i.model.some(([x]) => /^(no|not|never|nunca|don['’]t|doesn['’]t|didn['’]t|can['’]t|isn['’]t)$/i.test(x)) ? t("The sentence says no, and yours doesn't.", "La oración dice que no, y la tuya no.") : t("Yours says no, and the sentence doesn't.", "La tuya dice que no, y la oración no."));
  const WHY = { end: t("Your sentence stops half way.", "Tu oración se queda a la mitad."), order: t("The words are right, but they changed places, so it says something else.", "Las palabras están bien, pero cambiaron de lugar y dice otra cosa."), count: t("Look at how many there are.", "Fíjate en cuántos son."), who: t("Look at who it is about.", "Fíjate de quién habla."), when: t("Look at when it happens.", "Fíjate en cuándo pasa.") };
  if (i.why) say.push(WHY[i.why]);
  const base = { score: i.score, kind: i.kind, html: markHtml(i.model), mine: markHtml(i.mine) };
  if (i.kind === "nearly") return { ...base, ok: true, right: true, stay: true, head: t("Right, only shorter.", "Bien, solo más corta."), say };
  const claim = {
    run() {
      const sure = i.wrong.find((w) => w.sure), c = protestSentence(vocab, model, typed, to === "es"), half = i.gone.length > 0 || !!i.why, ok = !i.no && !sure && !half && c.ok;
      emit("protest", { kind: "sentence", item: key, to_es: to === "es", prompt: text, expected: model, answer: typed, auto_ok: ok });
      return { ok, why: i.no ? "One of them says no, and the other doesn't." : sure ? (sure.want ? `“${low(sure.got)}” and “${low(sure.want)}” are two different things.` : `The sentence doesn't say “${low(sure.got)}”.`) : i.gone.length ? `Something is still missing: ${i.gone.map((w) => `“${low(w)}”`).join(", ")}.` : i.why ? WHY[i.why].main : c.why };
    },
    accept() { (state.S.protests = state.S.protests || []).push({ id: key, a: typed, d: today(), ok: 1 }); save(); accept?.(); }
  };
  return { ...base, ok: false, right: false, head: i.kind === "far" ? t("Not this time. Read them side by side.", "Esta vez no. Compáralas.") : i.gone.length === 1 && !i.wrong.length ? t("Almost. One word is missing.", "Casi. Falta una palabra.") : i.wrong.length === 1 && !i.gone.length ? t("Almost. One word is different.", "Casi. Una palabra es distinta.") : t("Almost. Look at the marked words.", "Casi. Mira lo marcado."), say: i.kind === "far" ? [] : say, claim };
}
