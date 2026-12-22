/* SORT: a deck of words. Write what the word means and it goes to the words you know; throw it to the left (or say "not yet") and it
   goes to the words to learn. Not knowing is not a mistake here.
   item = { cards: [{ id, word, answer (shown), check(typed) -> verdict, to: "en" | "es", hear? }], count: cards.length,
            place(card, known), protest?(x, card, typed, accept) -> element } */
import { t } from "../../core/i18n.js";
import { draggable } from "./dom.js";

export default {
  render(stage, item, x) {
    const { h } = x, deck = item.cards.slice(); let known = 0, learn = 0, lock = false, top = null, card = null;
    const pile = h("div.pl-deck"), kN = h("b", { text: 0 }), lN = h("b", { text: 0 }), kBox = h("div.pl-basket.know", {}, h("span.pl-ic", { html: x.icon("check") }), kN, x.words(t("I know", "Ya sé"))), lBox = h("div.pl-basket.learn", {}, h("span.pl-ic", { html: x.icon("learn") }), lN, x.words(t("To learn", "Por aprender")));
    const inp = h("input.pl-in.wide", { type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "go", "aria-label": "Your answer" }), ask = h("p.pl-ask-l");
    const go = x.main(t("Check", "Revisar"), () => check(), { disabled: true });
    const drop = async (el, isKnown) => {
      const c = card; lock = true; const box = isKnown ? kBox : lBox; await x.fly(el, box, { duration: 320, scale: 0.25, arc: 30 }); if (x.dead) return;
      if (isKnown) kN.textContent = ++known; else lN.textContent = ++learn; x.pop(box, 1.12); item.place(c, isKnown);
      x.tick(true, { at: box, id: c.id, mark: isKnown ? "full" : "mended", quiet: !isKnown });
      next();
    };
    const notYet = () => {
      if (lock || !card) return; lock = true; go.hide(); inp.blur();
      top.classList.add("turn"); top.append(h("p.pl-mean", { text: card.answer })); x.rise(top.lastChild); if (card.hear) x.speak(card.hear);
      const el = top, typed = inp.value.trim();
      const p = typed && item.protest && item.protest(x, card, typed, () => { drop(el, true); }); if (p) top.append(p);
      field.hidden = true; x.minor([]); const n = x.main(t("Learn it", "A aprenderla"), () => { n.hide(); drop(el, false); }); n.el.focus({ preventScroll: true });
    };
    function check() {
      if (lock) return; const r = card.check(inp.value); if (r === "empty") return inp.focus();
      if (r === "no") { x.wobble(top); return notYet(); }
      lock = true; go.hide(); top.classList.add("ok"); top.append(h("p.pl-mean", { text: card.answer })); if (card.hear) x.speak(card.hear); const el = top; x.later(() => drop(el, true), 520);
    }
    function next() {
      card = deck.shift(); if (!card) return x.quietly({ ok: true, noRetry: true, known, learn }), x.round.extra = { ...(x.round.extra || {}), known, learn }, x.next();
      lock = false; field.hidden = false;
      top = h("div.pl-wcard", {}, h("p.pl-word", { text: card.word, "data-len": card.word.length > 12 ? "l" : "s" })); pile.replaceChildren(...deck.slice(0, 2).map((_, i) => h("i.pl-under", { style: { "--i": i + 1 } })).reverse(), top); x.rise(top, 0, -14);
      const el = top; draggable(el, { axis: "x", start: () => !lock, move: (e, dx) => { el.dataset.lean = dx < -60 ? "learn" : ""; lBox.classList.toggle("near", dx < -60); }, drop: (e, u, dx) => { lBox.classList.remove("near"); el.dataset.lean = ""; if (dx < -90) { el.style.transform = ""; notYet(); } else { el.animate?.([{ transform: el.style.transform }, { transform: "none" }], { duration: 200 }); el.style.transform = ""; } } });
      ask.replaceChildren(x.words(card.to === "es" ? t("Write it in Spanish", "Escríbela en español") : t("Write it in English", "Escríbela en inglés")));
      inp.value = ""; inp.lang = card.to; x.main(t("Check", "Revisar"), check, { disabled: true });
      x.minor([{ id: "idk", icon: "back", label: t("Not yet", "Todavía no"), run: notYet }]);
      if (card.hearFirst) x.speak(card.hear); inp.focus({ preventScroll: true });
    }
    const field = h("div.pl-field", {}, inp);
    x.on(inp, "input", () => { x.touched = true; const b = x.round.root.querySelector(".pl-dock .pl-main"); b.disabled = !inp.value.trim(); if (!lock && card.exact && card.exact(inp.value)) check(); });
    x.keys = (e, typing) => { if (e.key === "ArrowLeft" && (!typing || !inp.value)) { notYet(); return true; } return false; };
    x.el.append(ask, h("div.pl-sort", {}, lBox, pile, kBox), field); next();
  }
};
