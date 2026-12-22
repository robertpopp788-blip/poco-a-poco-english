/* The end of a round: the land opens up, the garland closes into a wreath around the score, carrots drop into the purse, then what grew
   and what to remember, and one button leads on. view is what the round's onEnd returned; every part is optional:
     title, lines: [text or t()], isNew                                 (line: one line under the title; null for none)
     reward       what pay() gave: { amount, why: "first" | "new" | "again" | "done", total }
     next         { title, go, icon? }     again: fn or { title, go }    home: { title, go }
     score, scoreSub   instead of "7/8"    pct    marks                  notes: [html or t()], like lines
     grew         [{ name, sub, from, to, of }]                          tags: [{ icon, text }]
     missed       [{ text, sub?, say? }], missedRun: { title, go }       day: [{ icon, name, done, now }]    goal: true
     best         { prev: { pct }, better }  (progress.best()) */
import app from "../../core/app.js";
import { t } from "../../core/i18n.js";
import { iconSvg, carrotSvg } from "../../ui/icons.js";
import { h, words, anim, rise, burst, calm, pop } from "./dom.js";
import { wreath } from "./garland.js";
import { speak } from "./follow.js";

const TITLE = (pct) => (pct === 100 ? t("Flawless!", "¡Impecable!") : pct >= 85 ? t("Beautiful round!", "¡Qué buena ronda!") : pct >= 60 ? t("Good work!", "¡Buen trabajo!") : t("You kept going!", "¡Seguiste adelante!"));
const LINE = (pct) => (pct >= 85 ? null : pct >= 60 ? t("The ones you missed come back tomorrow.", "Las que fallaste vuelven mañana.") : t("Mistakes are how it sticks. These come back tomorrow.", "Así se aprende. Vuelven mañana."));
const WHY = { first: t("First finish!", "¡Primera vez!"), new: t("for new material", "por material nuevo"), again: t("for practising today", "por practicar hoy"), done: t("Today's carrot for this is already yours", "Ya tienes la zanahoria de hoy por esto") };
const tx = (v) => (v?.nodeType ? v : words(v));

function count(el, to, ms = 700) {
  if (calm() || !to) { el.textContent = to; return; }
  const t0 = performance.now() + 500, go = (now) => { const k = Math.max(0, Math.min(1, (now - t0) / ms)); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(go); };
  el.textContent = 0; requestAnimationFrame(go);
}

export function endScreen({ stage, root, sum, view, close, side }) {
  const pct = view.pct ?? sum.pct, marks = view.marks || sum.marks, act = (b) => (typeof b === "function" ? { go: b } : b);
  const btn = (b, cls, title) => b && h("button.press.btn." + cls, { onclick: () => act(b).go(), "data-id": b.id }, b.icon ? h("span.pl-ic", { html: iconSvg(b.icon) }) : null, words(act(b).title || title));
  const score = view.score ?? `${sum.right}/${sum.total}`, W = h("div.pl-wreathbox", {}, wreath(side, marks), h("div.pl-score", {}, h("b", { text: score, "data-len": String(score).length > 4 ? "l" : "s" }), view.scoreSub ? h("small", { text: view.scoreSub }) : null));
  const parts = [h("h1.pl-etitle", {}, words(view.title || TITLE(pct)))], line = view.line !== undefined ? view.line : LINE(pct), bits = [];
  if (line) parts.push(h("p.pl-eline", {}, tx(line)));
  const c = view.reward;
  if (c) {
    const num = h("b", { text: c.amount });
    parts.push(c.amount ? h("div.pl-carrots", {}, h("span.pl-cic", { html: carrotSvg(40) }), h("span.pl-cn", {}, "+", num), words(WHY[c.why] || WHY.new)) : h("p.pl-eline.small", {}, words(WHY.done)));
    if (c.amount) count(num, c.amount);
    if (c.amount && app.life && app.unlocked("shop")) { // what the carrots go to
      const w = h("div.pl-wish"); parts.push(w); app.life.WishBar({ onTap: () => { const x = app.life.wish(); app.go("shop", x ? { item: x.id } : {}, { replace: true }); } }).then((b) => b && w.replaceChildren(b)).catch(() => {});
    }
  }
  if (sum.best >= 3) bits.push(["fire", `${sum.best} in a row`]);
  if (view.best?.prev) bits.push(view.best.better ? ["star", "New best!", "pop"] : [null, `Best ${view.best.prev.pct}%`]);
  (view.tags || []).forEach((x) => bits.push([x.icon, x.text]));
  if (bits.length) parts.push(h("div.pl-tags", {}, bits.map(([ic, text, cls]) => h("span.chip", { class: cls }, ic ? h("span.pl-ic", { html: iconSvg(ic) }) : null, text))));
  if (view.day) parts.push(h("div.pl-day", { role: "img", "aria-label": `${view.day.filter((d) => d.done).length} of ${view.day.length} lessons done today` }, view.day.map((d) => {
    const e = h("div.pl-dayi", { class: (d.done ? "done" : "") + (d.now ? " now" : "") }, h("span.pl-dot", { html: iconSvg(d.done ? "check" : d.icon) }), h("small", { text: d.name }));
    if (d.now) anim(e.firstChild, [{ transform: "scale(0) rotate(-90deg)" }, { transform: "scale(1.3)", offset: 0.6 }, { transform: "none" }], { duration: 520, delay: 1300, fill: "backwards" });
    return e;
  })));
  (view.grew || []).forEach((g) => {
    const fill = h("i", { style: { "--v": g.from / g.of } });
    parts.push(h("div.pl-grew", {}, h("div", {}, h("b", { text: g.name }), h("small", { text: g.sub || `${g.to} of ${g.of}` })), h("div.meter", {}, fill)));
    setTimeout(() => fill.style.setProperty("--v", g.to / g.of), calm() ? 0 : 1100);
  });
  (view.notes || []).concat(view.lines || []).filter(Boolean).forEach((n) => parts.push(h("p.pl-note", {}, tx(n))));
  if (view.missed?.length) parts.push(h("section.pl-missed", {}, h("h2", {}, words(t("To remember", "Para recordar"))), view.missed.map((m) => h(m.say ? "button.pl-mrow" : "div.pl-mrow", { onclick: m.say ? () => speak(m.say) : null },
    m.say ? h("span.pl-ic", { html: iconSvg("sound") }) : null, h("span", {}, h("b", { text: m.text }), m.sub ? h("small", { text: m.sub }) : null))), btn(view.missedRun, "small")));
  const again = t("One more round", "Otra ronda"), first = view.next || view.again;
  const home = h("button.press.btn.quiet", { "data-id": "home", onclick: view.home?.go || close }, words(view.home?.title || t("Back to the island", "A la isla")));
  const foot = h("div.pl-ebtns", {}, h("div", {}, first ? btn(first, "main", again) : h("button.press.btn.main", { onclick: close }, words(t("Done", "Listo"))),
    first ? h("div.pl-erow", {}, view.next && view.again ? btn(view.again, "quiet", again) : null, home) : null));
  stage.replaceChildren(h("div.pl-end", {}, W, h("div.pl-paper", {}, parts))); stage.scrollTop = 0; root.append(foot);
  parts.forEach((p, i) => rise(p, 420 + i * 110));
  rise(foot, 700);
  setTimeout(() => { const s = W.querySelector(".pl-score"); if (!s?.isConnected) return; pop(s, 1.15); if (pct >= 85 || view.goal || view.best?.better) burst(s, { n: pct === 100 ? 30 : 20, far: 200, host: root }); }, calm() ? 0 : 650);
  foot.querySelector(".btn").focus({ preventScroll: true });
}
