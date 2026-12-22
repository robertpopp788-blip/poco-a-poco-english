/* BUILD: hear a sentence and put its words on the line. One tile may be a trap. Tap to place, tap to take back, drag to move.
   Keys: type a word (or its number) to place it, Space takes the nearest one, Backspace takes the last one back, Enter checks.
   item = { full, tiles: ["I", "went", …, "goed"], trap?, s? (the sentence with its gap, shown on request), hint?, check(words) -> bool, tip,
            from?: what it means: she builds it from the meaning, and the sound is only there if she asks } */
import { t } from "../../core/i18n.js";
import { shuffle } from "../../core/progress.js";
import { canSpeak } from "../../core/speech.js";
import { sentence, clue, whyHtml, heard, heardSlow, keycap } from "./bits.js";
import { draggable } from "./dom.js";

const bare = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
export default {
  render(stage, item, x) {
    const { h } = x, line = h("div.pl-line", { "aria-label": "Your sentence" }), bank = h("div.pl-bank"), peek = h("div.pl-tipbox");
    let locked = false, buf = "", bufT = 0;
    const tiles = shuffle(item.tiles).map((w, i) => {
      const b = h("button.press.word.pl-tile", { "data-w": w }, h("span", { text: w }), i < 9 ? keycap(i + 1) : null), home = h("span.pl-hole", {}, b);
      b.home = home; bank.append(home); b.addEventListener("click", () => toggle(b));
      draggable(b, { start: () => !locked, drop: (e, under) => { b.style.transform = ""; if (line.contains(under) || (under === line)) place(b, spotAt(e.clientX, e.clientY, b)); else if (b.parentNode === line && !line.contains(under)) back(b); } });
      return b;
    });
    tiles.forEach((b) => x.later(() => { b.home.style.minWidth = b.offsetWidth + "px"; b.home.style.minHeight = b.offsetHeight + "px"; }, 0));
    const built = () => [...line.children].filter((c) => c.classList.contains("pl-tile"));
    const spotAt = (px, py, self) => built().filter((b) => b !== self).findIndex((b) => { const r = b.getBoundingClientRect(); return py < r.top - 4 || (py < r.bottom + 4 && px < r.left + r.width / 2); });
    const changed = () => { x.touched = true; go.enable(!!built().length); line.classList.toggle("has", !!built().length); };
    const place = (b, at = -1) => { const rest = built().filter((c) => c !== b); x.glide(tiles, () => line.insertBefore(b, at < 0 ? null : rest[at] || null), { lift: b.parentNode === line ? 0 : 14 }); changed(); };
    const back = (b) => { x.glide(tiles, () => b.home.append(b)); changed(); };
    const toggle = (b) => { if (locked) return; buf = ""; b.parentNode === line ? back(b) : place(b); };
    const go = x.main(t("Check", "Revisar"), check, { disabled: true });
    async function check() {
      if (locked || !built().length) return; locked = true; go.hide();
      const mine = built(), ok = item.check(mine.map((b) => b.dataset.w));
      if (ok) {
        mine.forEach((b, i) => { b.classList.add("ok"); x.later(() => x.pop(b, 1.1), i * 45); });
        return x.settle({ ok, at: line, say: item.full, words: mine, });
      }
      // A miss: the words that were in place stay, the others walk to where they belong.
      const want = item.full.split(/\s+/), pool = tiles.slice(), order = want.map((w) => { const k = pool.findIndex((b) => b.dataset.w === w); return k < 0 ? null : pool.splice(k, 1)[0]; }).filter(Boolean);
      const right = new Set(order.filter((b, i) => mine[i]?.dataset.w === b.dataset.w));
      mine.forEach((b) => b.classList.add(right.has(b) ? "ok" : "off")); x.wobble(line); x.buzz([30, 50, 30]);
      await new Promise((r) => x.later(r, 750));
      x.glide(tiles, () => { mine.filter((b) => !order.includes(b)).forEach((b) => b.home.append(b)); order.forEach((b) => line.append(b)); }, { duration: 520, lift: 22 });
      order.forEach((b) => { b.classList.remove("off"); b.classList.add(right.has(b) ? "ok" : "fixed"); });
      tiles.forEach((b) => !order.includes(b) && b.classList.add("dim"));
      await new Promise((r) => x.later(r, 420));
      x.settle({ ok, say: item.full, words: order, why: whyHtml(item.tip, item.s ? item.full.split(/\s+/).filter((w) => !item.s.includes(w)) : []) });
    }
    x.el.append(...[h("p.pl-ask-l", {}, x.words(item.label || (item.from ? t("Build it in " + (x.lang === "es" ? "Spanish" : "English"), "Ármala en inglés") : null) || t(canSpeak ? "Listen and build it" : "Build the sentence", canSpeak ? "Escucha y ármala" : "Arma la oración"))), item.hint && !item.from && !canSpeak ? clue(item.hint) : null, item.from ? h("p.pl-from", { text: item.from, lang: x.lang === "es" ? "en" : "es" }) : null, item.prompt ? h("p.pl-sub", { text: item.prompt }) : null, line, peek, bank].filter(Boolean));
    tiles.forEach((b, i) => x.rise(b, 40 + i * 35));
    const show = () => { peek.replaceChildren(sentence(item.s, { lang: x.lang }).el); x.rise(peek.firstChild); };
    x.minor([canSpeak && heard(x, item.full), canSpeak && heardSlow(x, item.full), item.s && canSpeak && { id: "peek", icon: "eye", label: t("Show the gap", "Ver la frase"), run: (b) => { b.remove(); show(); } }]);
    if (!canSpeak && item.s) show();
    if (canSpeak && item.say !== false && !item.from) x.later(() => x.speak(item.full), 300);
    x.keys = (e, typing) => {
      if (typing) return false;
      if (e.key === "Backspace") { const b = built().pop(); if (buf) buf = ""; else if (b) back(b); return true; }
      if (/^[1-9]$/.test(e.key) && !buf && !tiles.some((b) => bare(b.dataset.w).startsWith(e.key))) { // "25" is typed, not tile 2
        const b = tiles[+e.key - 1]; if (b) toggle(b); return !!b; }
      if (!/^[\p{L}\d]$/u.test(e.key) && !((e.key === " " || e.key === "Enter") && buf)) return e.key === " " && e.target.tagName !== "BUTTON";
      // A word goes on the line when it is complete and couldn't become a longer one; Space or Enter takes the nearest.
      const free = tiles.filter((b) => b.parentNode !== line), like = (s) => free.filter((b) => bare(b.dataset.w).startsWith(s));
      if (e.key !== " " && e.key !== "Enter") { const c = bare(e.key); buf = like(buf + c).length ? buf + c : c; }
      clearTimeout(bufT); bufT = setTimeout(() => { buf = ""; mark([]); }, 2500);
      const m = like(buf), exact = m.find((b) => bare(b.dataset.w) === buf);
      if (exact && m.every((b) => bare(b.dataset.w) === buf) || ((e.key === " " || e.key === "Enter") && m.length)) { buf = ""; mark([]); place(exact || m[0]); } else mark(m);
      return true;
    };
    const mark = (m) => tiles.forEach((b) => b.classList.toggle("maybe", m.includes(b)));
    x.off(() => clearTimeout(bufT));
  }
};
