/* SPOT: whole sentences on strips of paper, one of them right. The word that differs only lights up afterwards.
   item = { options: [{ text, w (its word), at (where the word starts in text) }], right: the right one's text, tip }   Keys: 1, 2, 3 */
import { t } from "../../core/i18n.js";
import { shuffle } from "../../core/progress.js";
import { h, esc } from "./dom.js";
import { hintButton, whyHtml, keycap } from "./bits.js";

export default {
  render(_, item, x) {
    const tip = h("div.pl-tipbox"); let locked = false;
    const strips = shuffle(item.options).map((o, i) => {
      const line = h("span", { lang: x.lang }, o.text.slice(0, o.at), h("em", { text: o.w }), o.text.slice(o.at + o.w.length));
      const b = h("button.press.word.pl-strip", { "data-w": o.text, onclick: () => choose(b) }, line, keycap(i + 1)); b.o = o; return b;
    });
    const right = strips.find((b) => b.o.text === item.right), rest = (b) => strips.forEach((s) => s !== b && s !== right && s.classList.add("gone"));
    async function choose(b) {
      if (locked) return; locked = x.touched = true;
      if (b === right) { rest(b); b.classList.add("ok"); return x.settle({ ok: true, at: b, say: item.right, value: b.o.w }); }
      b.classList.add("no"); x.wobble(b); x.buzz([30, 50, 30]); await x.wait(700);
      rest(b); right.classList.add("fixed"); x.pop(right, 1.04);
      x.settle({ ok: false, value: b.o.w, say: item.right, body: `<s>${esc(b.o.w)}</s> <b>${esc(right.o.w)}</b>`, why: whyHtml(item.tip, [right.o.w, b.o.w]) });
    }
    x.el.append(h("p.pl-ask-l", {}, x.words(t("Which one is right?", "¿Cuál está bien?"))), h("div.pl-strips", {}, strips), tip);
    strips.forEach((s, i) => x.rise(s, 60 + i * 90));
    x.minor([hintButton(x, tip, item.tip)]);
    x.keys = (e) => { const b = /^[1-9]$/.test(e.key) && strips[+e.key - 1]; if (b) choose(b); return !!b; };
  }
};
/** The strips of a gap sentence: "She ___ tea." with drinks | drink. */
export const strips = (s, words) => { const at = s.indexOf("___"); return words.map((w) => ({ text: s.replace("___", w), w, at })); };
