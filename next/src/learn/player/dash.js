/* DASH: the quick finish. It repeats what the round just taught, so it is won easily, and it changes nothing: no scores, no schedule.
   Three games take turns, so two rounds in a row don't end the same way:
     fuse    this or that, before the fuse burns down                 ← →
     truth   a sentence of this round comes back, maybe with one word changed: right, or changed?   ← →
     pairs   the words or sentences and what they mean, in two columns                              1-5, then 1-5
   item = { intro: true, key: "en:grammar", style?: one of the three, cards: [{ id, s? | word?, options: [a, b], right, means? }] } */
import { t } from "../../core/i18n.js";
import { shuffle } from "../../core/progress.js";
import { state, save } from "../../core/state.js";
import { meaning, roundsToday } from "../player.js";
import { game } from "./sound.js";
import { sentence, keycap, unhint } from "./bits.js";
import { fitWords } from "./dom.js";

const INTRO = {
  fuse: () => [t("quick ones", "rápidas"), t("You just learned these. Beat the fuse!", "Acabas de verlas. ¡Gánale a la mecha!")],
  truth: () => [t("sentences", "oraciones"), t("You just saw them. Did one word change?", "Acabas de verlas. ¿Cambió una palabra?")],
  pairs: () => [t("pairs", "pares"), t("Match each one with what it means.", "Une cada una con lo que significa.")]
};
const text = (c) => (c.s ? unhint(c.s).text.replace("___", c.right) : c.word);
const pairOf = (c) => ({ id: c.id, a: text(c), b: c.means || (c.s ? meaning({ id: c.id }) : c.right) || "" });
/** The pairs that fit on a phone: the shortest sentences first, no meaning twice. */
export const pairsOf = (cards) => { const seen = new Set(), all = cards.map(pairOf).filter((p) => p.b && !seen.has(p.a) && !seen.has(p.b) && seen.add(p.a) && seen.add(p.b)), long = all.some((p) => p.a.length > 16); return long ? all.sort((p, q) => p.a.length + p.b.length - q.a.length - q.b.length).slice(0, 4) : all.slice(0, 5); };
const styles = (item) => (item.style ? [item.style] : [item.cards[0].options && "fuse", item.cards.every((c) => c.s && c.options) && "truth", pairsOf(item.cards).length >= 4 && "pairs"].filter(Boolean));

export default {
  render(stage, item, x) {
    const { h } = x, can = styles(item), style = can[roundsToday() % can.length] || "fuse", cards = style === "pairs" ? pairsOf(item.cards) : item.cards;
    const N = state.S.next = state.S.next || {}, best = (N.dash = N.dash || {})[item.key] || 0;
    const G = { right: 0, alive: true, raf: 0, h, x, cards, score: h("div.pl-dscore", {}, cards.map(() => h("i"))), top: h("div.pl-dashtop"), body: h("div.pl-dashbody") };
    G.mark = (i, ok) => { G.score.children[i].className = ok ? "on" : "off"; if (ok) G.right++; };
    G.over = () => { G.alive = false; cancelAnimationFrame(G.raf); if (!item.opener) { const n = G.right; x.round.extra = { ...x.round.extra, dash: { n, of: cards.length, best: style !== "pairs" && n > best && best > 0 } }; if (style !== "pairs" && n > best) { N.dash[item.key] = n; save(); } } x.minor([]); game.scene(null); x.later(() => x.next(), 650); };
    G.top.append(G.score);
    const [name, how] = INTRO[style]();
    G.body.append(h("div.pl-card", {}, h("p.pl-word", { text: `${cards.length} ${name.main}` }), h("p.pl-sub", {}, x.words(how))));
    x.el.dataset.style = style;
    x.el.append(h("p.pl-ask-l", {}, x.words(item.opener ? t("Warm-up", "Calentamiento") : t("Quick finish", "Final rápido"))), G.top, G.body);
    const start = x.main(t("Go!", "¡Ya!"), () => { start.hide(); x.minor([]); if (style !== "pairs") game.scene("dash"); (style === "pairs" ? pairs : flash)(G, style); });
    x.minor([{ id: "skip", label: t("Skip", "Saltar"), run: () => { G.alive = false; x.next(); } }]);
    x.off(() => { G.alive = false; cancelAnimationFrame(G.raf); game.scene(null); });
  }
};

/* Two big answers and a fuse that burns a little faster each time. */
function flash(G, style) {
  const { h, x, cards } = G, fuse = h("i"), card = h("div.pl-card.dash"), pads = h("div.pl-pads"), truth = style === "truth"; let i = -1, lock = true, until = 0, span = 0, want = "";
  G.top.append(h("div.pl-fuseline", {}, fuse)); G.body.replaceChildren(card, pads);
  const burn = () => { if (!G.alive || x.dead) return; const left = until - performance.now(); fuse.style.transform = `scaleX(${Math.max(0, left / span)})`; if (left <= 0 && !lock) return hit(null); G.raf = requestAnimationFrame(burn); };
  const deal = () => {
    if (x.dead) return; if (++i >= cards.length) return G.over();
    const c = cards[i], S = c.s ? sentence(c.s, { lang: x.lang }) : null, same = Math.random() < 0.5; card.S = S;
    card.replaceChildren(S ? S.el : h("p.pl-word", { text: c.word, "data-len": c.word.length > 12 ? "l" : "s" }));
    if (truth) { S.gap.textContent = same ? c.right : c.options.find((o) => o !== c.right); S.gap.classList.add("plain"); }
    want = truth ? (same ? "yes" : "no") : c.right;
    const opts = truth ? [["yes", t("Right", "Bien"), "check"], ["no", t("Changed", "Cambió"), "swap"]] : shuffle(c.options).map((o) => [o, o]);
    pads.replaceChildren(...opts.map(([w, label, icon], k) => h("button.press.pl-pad", { "data-w": w, "data-len": String(label).length > 9 ? "l" : "s", onclick: (e) => hit(e.currentTarget) }, icon ? h("span.pl-ic", { html: x.icon(icon) }) : null, truth ? x.words(label) : h("span", { text: label }), keycap(k ? "→" : "←"))));
    fitWords(G.body); x.rise(card, 0, 24); span = Math.max(truth ? 4600 : 3600, (truth ? 8000 : 7000) - i * 500); until = performance.now() + span; lock = false; cancelAnimationFrame(G.raf); burn();
  };
  const hit = (b) => {
    if (lock) return; lock = true; cancelAnimationFrame(G.raf); const c = cards[i], ok = !!b && b.dataset.w === want, S = card.S;
    [...pads.children].forEach((p) => p.classList.add(p.dataset.w === want ? "ok" : "dim"));
    if (S) { S.gap.textContent = c.right; S.gap.classList.remove("plain"); S.gap.classList.add(ok ? "ok" : "fixed"); }
    G.mark(i, ok); x.tick(ok, { at: b || card, count: false, bonus: true, id: c.id }); x.later(deal, ok ? (truth && want === "no" ? 900 : 520) : 1400);
  };
  x.keys = (e) => { const k = { ArrowLeft: 0, ArrowRight: 1, 1: 0, 2: 1 }[e.key]; if (k == null || lock || !pads.children[k]) return false; hit(pads.children[k]); return true; };
  deal();
}

/* Two columns. One from each side; the pairs that are found sink back. A wrong pair only costs its light. */
function pairs(G) {
  const { h, x, cards } = G, slips = new Set(), sel = [null, null]; let found = 0, lock = false;
  const first = shuffle(cards), other = first.slice(1 + Math.floor(Math.random() * (cards.length - 1))).concat(first).slice(0, cards.length); // no pair side by side
  const col = (k) => (k ? other : first).map((p, i) => { const b = h("button.press.word.pl-pair", { "data-pair": p.id, "aria-pressed": "false", lang: k === (x.side === "es" ? 1 : 0) ? "en" : "es", onclick: () => take(k, b) }, h("span", { text: k ? p.b : p.a }), keycap(i + 1)); b.p = p; return b; });
  const cols = [col(0), col(1)], box = h("div.pl-pairs", { "data-len": cards.some((p) => p.a.length > 16) ? "l" : "s" }, cols.map((c) => h("div", {}, c)));
  G.body.replaceChildren(box); fitWords(G.body); cols.flat().forEach((b, i) => x.rise(b, 40 + i * 30));
  const put = (k, b) => { sel[k]?.classList.remove("sel"); sel[k]?.setAttribute("aria-pressed", "false"); sel[k] = b; b?.classList.add("sel"); b?.setAttribute("aria-pressed", "true"); };
  function take(k, b) {
    if (lock || b.classList.contains("ok")) return; if (sel[k] === b) return put(k, null);
    put(k, b); const [p, q] = sel; if (!p || !q) { if (!k) x.speak(b.p.a); return; }
    const ok = p.p === q.p; put(0, null); put(1, null);
    if (!ok) { slips.add(p.p.id); [p, q].forEach((c) => { c.classList.add("no"); x.wobble(c); }); lock = true; x.later(() => { lock = false; [p, q].forEach((c) => c.classList.remove("no")); }, 480); return x.tick(false, { count: false, bonus: true, quiet: false, id: p.p.id }); }
    [p, q].forEach((c) => { c.setAttribute("aria-disabled", "true"); c.classList.add("ok"); x.pop(c, 1.06); x.later(() => c.classList.add("met"), 520); });
    G.mark(found++, !slips.has(p.p.id)); x.tick(true, { at: q, count: false, bonus: true, id: p.p.id });
    if (found === cards.length) x.later(G.over, 500);
  }
  x.keys = (e, typing) => { if (typing || !/^[1-9]$/.test(e.key)) return false; const k = sel[0] ? 1 : 0, b = cols[k][+e.key - 1]; if (b) take(k, b); return !!b; };
}
