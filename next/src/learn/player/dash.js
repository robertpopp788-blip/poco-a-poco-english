/* DASH: the quick finish. Two big answers, one fuse that burns a little faster each time. It repeats what the round just taught, so it is
   won easily, and it changes nothing: no scores, no schedule. Left and right arrows on a laptop.
   item = { intro: true, cards: [{ s? | word?, options: [a, b], right, full? }] } */
import { t } from "../../core/i18n.js";
import { shuffle } from "../../core/progress.js";
import { state, save } from "../../core/state.js";
import { game } from "./sound.js";
import { sentence, keycap } from "./bits.js";

export default {
  render(stage, item, x) {
    const { h } = x, cards = item.cards; let i = -1, right = 0, lock = true, raf = 0, until = 0, span = 0, alive = true;
    const N = state.S.next = state.S.next || {}, best = (N.dash = N.dash || {})[item.key] || 0;
    const fuse = h("i"), score = h("div.pl-dscore", {}, cards.map(() => h("i"))), card = h("div.pl-card.dash"), pads = h("div.pl-pads");
    const over = () => { alive = false; cancelAnimationFrame(raf); x.round.extra = { ...x.round.extra, dash: { n: right, of: cards.length, best: right > best } }; if (right > best) { N.dash[item.key] = right; save(); } x.minor([]); game.scene(null); x.later(() => x.next(), 650); };
    const burn = () => { if (!alive || x.dead) return; const left = until - performance.now(); fuse.style.transform = `scaleX(${Math.max(0, left / span)})`; if (left <= 0 && !lock) return hit(null); raf = requestAnimationFrame(burn); };
    const deal = () => {
      if (x.dead) return; if (++i >= cards.length) return over();
      const c = cards[i], S = c.s ? sentence(c.s, { lang: x.lang }) : null; pads.dataset.gap = "";
      card.replaceChildren(S ? S.el : h("p.pl-word", { text: c.word, "data-len": c.word.length > 12 ? "l" : "s" })); card.S = S;
      pads.replaceChildren(...shuffle(c.options).map((o, k) => h("button.press.pl-pad", { "data-w": o, onclick: (e) => hit(e.currentTarget) }, h("span", { text: o }), keycap(k ? "→" : "←"))));
      x.rise(card, 0, 24); span = Math.max(3600, 7000 - i * 500); until = performance.now() + span; lock = false; cancelAnimationFrame(raf); burn();
    };
    const hit = (b) => {
      if (lock) return; lock = true; cancelAnimationFrame(raf); const c = cards[i], ok = !!b && b.dataset.w === c.right, S = card.S;
      [...pads.children].forEach((p) => p.classList.add(p.dataset.w === c.right ? "ok" : "dim"));
      if (S) { S.gap.textContent = c.right; S.gap.classList.add(ok ? "ok" : "fixed"); }
      score.children[i].className = ok ? "on" : "off"; if (ok) right++;
      x.tick(ok, { at: b || card, count: false, bonus: true, id: c.id }); x.later(deal, ok ? 520 : 1300);
    };
    x.el.append(h("p.pl-ask-l", {}, x.words(t("Quick finish", "Final rápido"))), h("div.pl-dashtop", {}, score, h("div.pl-fuseline", {}, fuse)), card, pads);
    card.append(h("p.pl-word", { text: `${cards.length} quick ones` }), h("p.pl-sub", {}, x.words(t("You just learned these. Beat the fuse!", "Acabas de verlas. ¡Gánale a la mecha!"))));
    const start = x.main(t("Go!", "¡Ya!"), () => { start.hide(); x.minor([]); game.scene("dash"); deal(); });
    x.minor([{ id: "skip", label: t("Skip", "Saltar"), run: () => { alive = false; x.next(); } }]);
    x.keys = (e) => { const k = { ArrowLeft: 0, ArrowRight: 1, 1: 0, 2: 1 }[e.key]; if (k == null || lock || !pads.children[k]) return false; hit(pads.children[k]); return true; };
    x.off(() => { alive = false; cancelAnimationFrame(raf); game.scene(null); });
  }
};
