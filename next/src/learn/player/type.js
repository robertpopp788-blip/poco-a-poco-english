/* TYPE: the answer is written into the gap itself, or into letter boxes under a word. The moment it is exactly right it lands by itself.
   item = { s: "She ___ tea." | prompt: "la casa", sub?, pic?, listen?: text to type down, answers: [...], check(text) -> verdict,
            show (the right spelling), full?, say?, slots?: true (letter boxes), start?: "h" (first letter), tip, dontKnow?: true, note?(typed, verdict) } */
import { t } from "../../core/i18n.js";
import { normT } from "../../core/answers.js";
import { sentence, clue, whyHtml, hintButton, letters, heard, heardSlow } from "./bits.js";

export default {
  render(stage, item, x) {
    const { h } = x, right = item.show || item.answers[0], tip = h("div.pl-tipbox");
    const inp = h("input.pl-in", { type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "go", "aria-label": "Your answer", lang: item.lang || x.lang });
    const S = item.s ? sentence(item.s, { gap: h("span.pl-gap.typing", {}, inp), lang: x.lang }) : null, slots = item.slots && !S ? h("div.pl-slots", { "aria-hidden": "true" }) : null;
    const field = S ? null : h("div.pl-field", { class: slots ? "slotted" : "" }, slots, inp);
    let locked = false;
    const size = () => {
      inp.style.width = Math.max(S ? 4 : 0, [...inp.value].length + 1.4) + "ch"; if (!S) inp.style.width = "";
      if (!slots) return;
      const v = [...inp.value], n = Math.max([...right].length, v.length);
      slots.replaceChildren(...Array.from({ length: n }, (_, i) => right[i] === " " && !v[i] ? h("i.sp") : h("i", { class: (v[i] ? "on" : i === v.length ? "at" : ""), text: v[i] || (i === 0 && item.start) || "" })));
      slots.style.setProperty("--n", n);
    };
    const show = (cls, html) => { const f = h("span.pl-typed", { class: cls, html }); (S ? S.gap : field).replaceChildren(f); if (S) { S.gap.className = "pl-gap " + cls; } return f; };
    const finish = async (r, typed) => {
      locked = true; go.hide();
      const ok = r !== "no", clean = normT(typed) === normT(right);
      if (ok) {
        x.hold();
        const f = show("ok", clean ? h("i", { text: right }).innerHTML : letters(typed, right));
        return x.settle({ ok, at: f, value: typed, verdict: r, say: item.say || item.full || right, words: S?.words, title: item.note?.(typed, r) || (r === "close" ? t("Almost! Check the spelling.", "¡Casi! Revisa cómo se escribe.") : r === "accent" ? t("Yes! Watch the accent.") : undefined), body: item.detail, wait: r === "ok" ? 0 : 2600 });
      }
      if (typed.trim()) { const f = show("no", h("i", { text: typed }).innerHTML); x.wobble(f); x.buzz([30, 50, 30]); await new Promise((d) => x.later(d, 620)); }
      const f = show("fixed", letters(typed, right)); x.pop(f, 1.06);
      x.settle({ ok, value: typed, verdict: r, say: item.say || item.full || right, words: S?.words, body: (typed.trim() ? `<s>${h("i", { text: typed.trim() }).innerHTML}</s> ` : "") + `<b>${h("i", { text: right }).innerHTML}</b>` + (item.detail ? `<div>${item.detail}</div>` : ""), why: whyHtml(item.tip, [right, typed]), extra: typed.trim() && item.protest ? item.protest(x, typed) : null });
    };
    const check = () => { if (locked) return; const v = inp.value, r = item.check(v, x); if (r === "empty") return inp.focus(); finish(r, v); };
    const go = x.main(t("Check", "Revisar"), check, { disabled: true });
    x.on(inp, "input", () => { if (locked) return; x.touched = true; size(); go.enable(!!inp.value.trim()); if (normT(inp.value) && inp.value.trim().toLowerCase() === right.toLowerCase() && !item.noAuto) finish("ok", inp.value); });
    const ears = item.listen ? h("div.pl-ears", {}, h("button.pl-ear", { "aria-label": "Listen", html: x.icon("sound"), onclick: () => x.speak(item.listen, { word: item.word }) }), h("button.pl-ear.small", { "aria-label": "Listen slowly", html: x.icon("slow"), onclick: () => x.speak(item.listen, { slow: true }) })) : null;
    x.el.append(h("p.pl-ask-l", {}, x.words(item.label || (item.listen ? t("Type what you hear", "Escribe lo que oyes") : t("Type the missing word", "Escribe la palabra que falta")))),
      h("div.pl-card", {}, item.pic ? h("img.pl-pic", { src: item.pic, alt: "" }) : null, ears, item.prompt ? h("p.pl-word", { text: item.prompt, "data-len": [...item.prompt].length > 14 ? "l" : "s" }) : null, S?.el, S ? clue(S.hint) : null, item.sub ? h("p.pl-sub", { text: item.sub }) : null, field), tip);
    size();
    if (field) x.on(field, "click", () => inp.focus());
    x.minor([item.hear && heard(x, item.hear), item.listen && null, hintButton(x, tip, item.tip), item.dontKnow && { id: "idk", label: t("I don't know yet", "No sé"), run: () => { if (!locked) { inp.blur(); finish("no", ""); } } }]);
    if (item.listen || item.hear) x.later(() => x.speak(item.listen || item.hear, { word: item.word }), 280);
    inp.focus({ preventScroll: true }); // at once: a phone only opens its keyboard inside a tap
  }
};
export { heardSlow };
