/* One question from memory, for the warm-up and the Trouble board: a word, a president, a flag or a capital.
   It is area 3's typing (or picking, for something that has nearly faded) with a picture, a word about the answer, and what the answer
   did for it: "Keeps for 3 weeks".
     recallItem(id, { choice, key })   an item for startRound; land(ok, ms, easy) -> { keeps, was } or { run } is called on the first answer. */
import app from "../../core/app.js";
import { say } from "../../core/speech.js";
import { registerExercise } from "../player.js";
import typeGame from "../player/type.js";
import pickGame from "../player/pick.js";
import { el, Icon, words } from "../../ui/index.js";
import { typing } from "../es/exercises.js";
import { catalog, choicesFor, helpings, trouble, side } from "./index.js";
import "./memory.css";

const VERDICT = new Set(["ok", "close", "accent", "no", "empty"]);
export function recallItem(id, { choice, land, ...rest }) {
  const it = catalog().items[id], picks = choice ? choicesFor(id) : null, s = side(), spanish = s === "es" && it.kind === "word";
  const label = it.kind === "word" && s === "en" ? app.t(it.ask, it.askEs) : it.ask;
  const base = { id, type: "recall", mem: it, land, label, prompt: it.prompt || " ", full: it.answer, say: it.kind === "word" ? it.answer : null, ...rest };
  return picks && picks.length > 2 ? { ...base, choice: true, options: picks, right: it.answer, say: it.kind === "word" ? undefined : false }
    : { ...base, lang: spanish ? "es" : "en", answers: it.answers || [it.answer], show: it.answer, check: it.check, dontKnow: true, noAuto: true };
}
/** "Keeps for 3 weeks", with a small sprout that has grown to that. */
export function keepChip(days, ok = true) {
  const [en, es] = helpings.span(days), lvl = days >= 90 ? 4 : days >= 30 ? 3 : days >= 7 ? 2 : 1;
  return ok ? el("p.mm-keep", el("span.mm-tile", { "data-l": lvl }), el("span", words(app.t(days >= 90 ? "Yours for good" : `Keeps for ${en}`, days >= 90 ? "Tuyo para siempre" : `Dura ${es}`))))
    : el("p.mm-keep", Icon("refresh"), el("span", words(app.t("Comes back soon", "Vuelve pronto"))));
}
/** On the Trouble board: how many of the three in a row are there. */
const GRAD = trouble.GRAD, runChip = (n) => el("p.mm-keep", el("span.mm-dots", { "aria-hidden": "true" }, Array.from({ length: GRAD }, (_, i) => el("i", { class: i < n ? "on" : "" }))), el("span", words(n >= GRAD ? app.t("Ready to leave the board", "Ya puede salir del tablero") : app.t(`${n} in a row`, `${n} seguidas`))));
const NOPIC = () => app.t("That picture didn't load. It doesn't count.");
export const recall = {
  render(_, item, x) {
    const it = item.mem, t0 = Date.now(), land = x.settle; let first = 0;
    // Some names need a word more ("Which Adams?"): say it and let her finish, it isn't a miss.
    const check = item.check;
    if (check) item = { ...item, check: (v) => { const r = check(v); if (VERDICT.has(r)) return r; hint.replaceChildren(String(r).replace(/<[^>]+>/g, "")); x.rise(hint); return "empty"; } };
    const hint = el("p.mm-hint", { role: "status" });
    let shown = null; // the flag that is asked about, when there is one
    x.settle = (res) => {
      if (shown && !shown.naturalWidth) return x.drop(NOPIC()); // answered before it could be seen: that says nothing about her
      const ms = (first || Date.now()) - t0, r = item.retry ? null : item.land?.(res.ok, ms, !!item.choice), extra = [];
      if (it.after && it.img) extra.push(el("img.mm-after", { src: it.img, alt: "", onerror: (e) => e.target.remove() }));
      const art = res.ok && it.article && res.value && it.article(res.value); if (art) extra.push(el("p", "With its article: ", el("b", { lang: "es" }, art)));
      if (r?.run != null) { if (res.ok) extra.push(runChip(r.run)); } else if (r) extra.push(keepChip(r.keeps, res.ok));
      hint.remove();
      return land({ ...res, extra: extra.length ? el("div.mm-extra", extra) : null, wait: res.ok ? Math.max(res.wait || 0, r ? 1500 : 1100) : undefined });
    };
    const out = (item.choice ? pickGame : side() === "es" && it.kind === "word" ? typing : typeGame).render(_, item, x), card = x.el.querySelector(".pl-card");
    const pic = it.after ? null : it.img || (it.pic && app.asset(it.pic));
    if (pic && card) {
      const img = el("img.mm-pic", { src: pic, alt: it.kind === "flag" ? "A flag" : "", class: it.kind }); card.prepend(img);
      // A flag is the whole question: without it nothing can be answered, so it is taken out and nothing is written down. A drawing only helps.
      if (it.kind === "flag") shown = img;
      x.on(img, "error", () => { if (shown) x.drop(NOPIC()); else img.remove(); });
    }
    card?.after(hint);
    const input = x.el.querySelector("input"); if (input) { if (it.kind !== "word") input.autocapitalize = "words"; x.on(input, "input", () => { hint.replaceChildren(); }); x.on(input, "keydown", (e) => { if (e.key === "Enter" && !first && input.value.trim()) first = Date.now(); }); }
    return out;
  }
};
registerExercise("recall", recall);
export { say };
