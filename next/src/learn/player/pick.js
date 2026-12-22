/* PICK: a sentence with a gap and a few words under it. Tap a word (or drag it, or press its number) and it flies into the gap.
   item = { s: "She ___ tea.", options: ["drinks", "drink"], right: "drinks", full, tip, prompt?: words over it (then s is optional) } */
import { t } from "../../core/i18n.js";
import { shuffle } from "../../core/progress.js";
import { sentence, clue, hintButton, whyHtml, keycap } from "./bits.js";
import { draggable } from "./dom.js";

export default {
  render(stage, item, x) {
    if (item.right == null) item = { ...item, right: item.answer, keepOrder: true, body: true }; // "choice": { prompt, options, answer, label? }
    const { h } = x, S = item.s ? sentence(item.s, { lang: x.lang }) : null, tip = h("div.pl-tipbox"), opts = item.keepOrder ? item.options : shuffle(item.options);
    const gap = S?.gap, card = h("div.pl-card", {}, item.prompt ? h("p.pl-prompt", { text: item.prompt }) : null, S?.el, S ? clue(S.hint) : null, item.sub ? h("p.pl-sub", { text: item.sub }) : null);
    let locked = false;
    const choose = async (b) => {
      if (locked) return; locked = x.touched = true;
      const w = b.dataset.w, ok = w === item.right, right = chips.find((c) => c.dataset.w === item.right);
      chips.forEach((c) => c !== b && c !== right && c.classList.add("dim"));
      if (gap) { b.classList.add("gone"); await x.fly(b, gap); if (x.dead) return; gap.textContent = w; gap.classList.add("in"); }
      if (ok) {
        (gap || b).classList.add("ok"); if (right && right !== b) right.classList.add("dim");
        return x.settle({ ok, at: gap || b, say: item.say === false ? null : item.full || w, words: S?.words, value: w });
      }
      // A miss: the word sits there crossed out for a moment, then the right one takes its place.
      const no = gap || b; no.classList.add("no"); x.wobble(no); x.buzz([30, 50, 30]);
      await new Promise((r) => x.later(r, 620));
      if (gap) { right.classList.add("gone"); gap.classList.remove("no"); gap.classList.add("swap"); await x.fly(right, gap); if (x.dead) return; gap.textContent = item.right; } else right.classList.add("ok");
      (gap || right).classList.remove("swap"); (gap || right).classList.add("fixed");
      x.settle({ ok, value: w, say: item.say === false ? null : item.full || item.right, words: S?.words, body: `<s>${x.h("i", { text: w }).innerHTML}</s> <b>${x.h("i", { text: item.right }).innerHTML}</b>`, why: item.why || whyHtml(item.tip, [item.right, w]) });
    };
    const chips = opts.map((w, i) => h("button.press.word.pl-chip", { "data-w": w, onclick: (e) => choose(e.currentTarget) }, h("span", { text: w }), keycap(i + 1)));
    if (gap) chips.forEach((c) => draggable(c, {
      start: () => !locked, move: (e) => { const r = gap.getBoundingClientRect(); gap.classList.toggle("near", Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < 90); },
      drop: (e, under) => { const near = gap.classList.contains("near") || card.contains(under); gap.classList.remove("near"); if (near) choose(c); c.style.transform = ""; }
    }));
    x.el.append(h("p.pl-ask-l", {}, x.words(item.label || t("Fill the gap", "Completa la frase"))), card, tip, h("div.pl-chips", { class: (opts.some((w) => w.length > 14) ? "long " : "") + (gap ? "used" : "") }, chips));
    chips.forEach((c, i) => x.rise(c, 60 + i * 60));
    x.minor([hintButton(x, tip, item.tip)]);
    x.keys = (e, typing) => { const c = !typing && /^[1-9]$/.test(e.key) && chips[+e.key - 1]; if (c) choose(c); return !!c; };
  }
};
