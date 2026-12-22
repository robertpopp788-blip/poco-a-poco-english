/* The end of a round: the garland closes into a wreath around the score, carrots drop into the purse, what grew and what to
   remember come after, and one button leads on. Every part is optional:
   view = { score?, pct?, title?, line?, isNew?,
            carrots: { amount, why: "first" | "new" | "again" | "done", total } (what core/eco.js pay() returns),
            grew: [{ name, sub, from, to, of }], notes: [html or t()],
            missed: [{ text, sub?, say? }], missedRun: { label, run },
            day: [{ icon, name, done, now }], goal: true, streakDays,
            best: { prev: { pct }, better },
            next: { label, icon, run }, again: { label, run }, home: { label, run } } */
import { t } from "../../core/i18n.js";
import { iconSvg, carrotSvg } from "../../ui/icons.js";
import { h, words, anim, rise, burst, calm, pop } from "./dom.js";
import { wreath } from "./garland.js";
import { speak } from "./follow.js";

const TITLE = (pct) => (pct === 100 ? t("Flawless!", "¡Impecable!") : pct >= 85 ? t("Beautiful round!", "¡Qué buena ronda!") : pct >= 60 ? t("Good work!", "¡Buen trabajo!") : t("You kept going!", "¡Seguiste adelante!"));
const LINE = (pct) => (pct >= 85 ? null : pct >= 60 ? t("The ones you missed come back tomorrow.", "Las que fallaste vuelven mañana.") : t("Mistakes are how it sticks. These come back tomorrow.", "Así se aprende. Vuelven mañana."));
const WHY = { first: t("First finish!", "¡Primera vez!"), new: t("for new material", "por material nuevo"), again: t("for practising today", "por practicar hoy"), done: t("Today's carrot for this is already yours", "Ya tienes la zanahoria de hoy por esto") };
const tx = (v) => (v?.main !== undefined ? words(v) : typeof v === "string" ? h("span", { html: v }) : v);

function count(el, to, ms = 700) {
  if (calm() || !to) { el.textContent = to; return; }
  const t0 = performance.now() + 500, go = (now) => { const k = Math.max(0, Math.min(1, (now - t0) / ms)); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(go); };
  el.textContent = 0; requestAnimationFrame(go);
}

export function endScreen({ stage, root, sum, view, close, then, side }) {
  const pct = view.pct ?? sum.pct, marks = view.marks || sum.marks, run = (b) => () => (b.stay ? b.run() : then(b.run));
  const btn = (b, cls) => b && h("button." + cls, { onclick: run(b), "data-id": b.id }, b.icon ? h("span.pl-ic", { html: iconSvg(b.icon) }) : null, words(b.label));
  const W = h("div.pl-wreathbox", {}, wreath(side, marks), h("div.pl-score", {}, h("b", { text: view.score ?? `${sum.right}/${sum.total}` }), view.scoreSub ? h("small", { text: view.scoreSub }) : null));
  const parts = [W, h("h1.pl-etitle", {}, words(view.title || TITLE(pct)))];
  const line = view.line !== undefined ? view.line : LINE(pct);
  const bits = [];
  if (sum.best >= 3) bits.push(h("span.pl-tag", {}, h("span.pl-ic", { html: iconSvg("fire") }), `${sum.best} in a row`));
  if (view.best?.better && view.best.prev) bits.push(h("span.pl-tag.hot", {}, "New best!")); else if (view.best?.prev) bits.push(h("span.pl-tag", {}, `Best ${view.best.prev.pct}%`));
  (view.tags || []).forEach((x) => bits.push(h("span.pl-tag", {}, x.icon ? h("span.pl-ic", { html: iconSvg(x.icon) }) : null, x.text)));
  if (bits.length) parts.push(h("div.pl-tags", {}, bits));
  if (line) parts.push(h("p.pl-eline", {}, tx(line)));
  if (view.carrots) {
    const c = view.carrots, num = h("b", { text: c.amount });
    parts.push(c.amount ? h("div.pl-carrots", {}, h("span.pl-cic", { html: carrotSvg(40) }), h("span.pl-cn", {}, "+", num), words(WHY[c.why] || WHY.new)) : h("p.pl-eline", {}, words(WHY.done)));
    if (c.amount) count(num, c.amount);
  }
  if (view.day) parts.push(h("div.pl-day", { role: "img", "aria-label": `${view.day.filter((d) => d.done).length} of ${view.day.length} lessons done today` }, view.day.map((d) => {
    const e = h("div.pl-dayi", { class: (d.done ? "done" : "") + (d.now ? " now" : "") }, h("span.pl-dot", { html: iconSvg(d.done ? "check" : d.icon) }), h("small", { text: d.name }));
    if (d.now) anim(e.firstChild, [{ transform: "scale(0) rotate(-90deg)" }, { transform: "scale(1.3)", offset: 0.6 }, { transform: "none" }], { duration: 520, delay: 1300, fill: "backwards" });
    return e;
  })));
  (view.grew || []).forEach((g) => {
    const fill = h("i", { style: { width: (g.from / g.of) * 100 + "%" } });
    parts.push(h("div.pl-grew", {}, h("div", {}, h("b", { text: g.name }), h("small", { text: g.sub || `${g.to} of ${g.of}` })), h("div.pl-bar", {}, fill)));
    setTimeout(() => { fill.style.width = (g.to / g.of) * 100 + "%"; }, calm() ? 0 : 1100);
  });
  (view.notes || []).filter(Boolean).forEach((n) => parts.push(h("p.pl-note", {}, tx(n))));
  if (view.missed?.length) parts.push(h("section.pl-missed", {}, h("h2", {}, words(t("To remember", "Para recordar"))), view.missed.map((m) => h(m.say ? "button.pl-mrow" : "div.pl-mrow", { onclick: m.say ? () => speak(m.say) : null },
    m.say ? h("span.pl-ic", { html: iconSvg("sound") }) : null, h("span", {}, h("b", { text: m.text }), m.sub ? h("small", { text: m.sub }) : null))), view.missedRun ? btn({ ...view.missedRun }, "pl-small") : null));
  const first = view.next || view.again || { label: t("Done", "Listo"), run: null }, one = h("div.pl-ebtns", {},
    view.next ? btn(view.next, "pl-main") : view.again ? btn(view.again, "pl-main") : h("button.pl-main", { onclick: close }, words(first.label)),
    h("div.pl-erow", {}, view.next && view.again ? btn(view.again, "pl-small") : null, view.next || view.again ? h("button.pl-small", { "data-id": "home", onclick: view.home?.run ? run(view.home) : close }, words(view.home?.label || t("That's enough", "Ya es todo"))) : null));
  const wrap = h("div.pl-end", {}, parts);
  stage.replaceChildren(wrap); stage.scrollTop = 0; root.append(one);
  parts.forEach((p, i) => i && rise(p, 250 + i * 110));
  rise(one, 700);
  setTimeout(() => { const s = W.querySelector(".pl-score"); if (!s?.isConnected) return; pop(s, 1.15); if (pct >= 85 || view.goal || view.best?.better) burst(s, { n: pct === 100 ? 30 : 20, far: 200, host: root }); }, calm() ? 0 : 650);
  one.querySelector(".pl-main")?.focus({ preventScroll: true });
}
