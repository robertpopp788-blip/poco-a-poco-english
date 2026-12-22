/* The end of a round: the garland closes into a wreath around the score, then what this round was, what to remember, what it gave, and one
   button that leads on. On a phone one column, the missed ones right under the title; on a laptop the wreath on the left and the rest on
   a sheet of paper beside it. view is what the round's onEnd returned; every part is optional:
     title, line, lines: [text or t()], isNew                           (line: one line under the title; null for none)
     reward       what pay() gave: { amount, why: "first" | "new" | "again" | "done", total }. A single carrot is only a small tag
     kept         { n, text }  the reviews that stay longer now         day: [{ icon, name, done, now }]    goal: true
     next         { title, go, icon?, auto? }   auto: seconds until it goes on by itself; not when there is something to remember
                                           or she wants less motion, and any tap, key or scroll stops it     again: fn or { title, go }    home: { title, go }
     score, scoreSub   instead of "7/8"    pct    marks                  notes: [html, t() or an element], like lines
     grew         [{ name, sub, from, to, of }]                          tags: [{ icon, text, cls: "pop" for the one that shines }]
     missed       [{ text, sub?, say? }], missedRun: { title, go }       best: { prev: { pct }, better }  (progress.best()) */
import app from "../../core/app.js";
import { t } from "../../core/i18n.js";
import { iconSvg, carrotSvg } from "../../ui/icons.js";
import { h, words, anim, rise, burst, calm, pop } from "./dom.js";
import { wreath, piece } from "./garland.js";
import { speak } from "./follow.js";

/* The title is about this round: what stood out, then how it went. nth changes the words from round to round. */
function titleOf(sum, pct) {
  const one = (l) => l[(sum.nth || 0) % l.length], m = sum.marks, mended = m.filter((x) => x === "mended").length;
  if (pct === 100) return one([t("Flawless!", "¡Impecable!"), t("Not one miss!", "¡Ni una falla!"), t("Perfect round!", "¡Ronda perfecta!"), t("All of them!", "¡Todas!")]);
  if (sum.best >= 8) return t(`${sum.best} in a row!`, `¡${sum.best} seguidas!`);
  if (mended && mended === sum.total - sum.right) return one([t("You fixed every miss!", "¡Corregiste todas!"), t("Missed, then mastered!", "¡Fallaste y aprendiste!"), t("Every one mended!", "¡Todas corregidas!")]);
  if (pct >= 85) return one([t("Beautiful round!", "¡Qué buena ronda!"), t("So close to perfect!", "¡Casi perfecta!"), t("That was strong!", "¡Qué bien te salió!")]);
  if (pct >= 60) return one([t("Good work!", "¡Buen trabajo!"), t("Getting there!", "¡Ahí vas!"), t("Good round!", "¡Buena ronda!")]);
  return one([t("You kept going!", "¡Seguiste adelante!"), t("A tough one!", "¡Estuvo difícil!"), t("That's how it sticks!", "¡Así se aprende!")]);
}
const WHY = { first: () => t("First finish!", "¡Primera vez!"), new: () => t("for new material", "por material nuevo"), again: () => t("for practicing today", "por practicar hoy"), done: () => t("Today's carrot for this is already yours", "Ya tienes la zanahoria de hoy por esto") };
/* Missed ones in sight at once; the rest open with a tap. A laptop has room for two columns, unless each has a story to tell. */
const shown = (list) => (!matchMedia("(min-width: 900px)").matches ? 3 : list.some((m) => String(m.sub || "").length > 44 || m.text.length > 44) ? 4 : 12);
const tx = (v) => (v?.nodeType ? v : words(v));

function count(el, to, ms = 700) {
  if (calm() || !to) { el.textContent = to; return; }
  const t0 = performance.now() + 500, go = (now) => { const k = Math.max(0, Math.min(1, (now - t0) / ms)); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(go); };
  el.textContent = 0; requestAnimationFrame(go);
}

export function endScreen({ stage, root, sum, view, close, side }) {
  const pct = view.pct ?? sum.pct, marks = view.marks || sum.marks, act = (b) => (typeof b === "function" ? { go: b } : b), ic = (name) => h("span.pl-ic", { html: iconSvg(name) });
  const btn = (b, cls, title) => b && h("button.press.btn." + cls, { onclick: () => act(b).go(), "data-id": b.id }, b.icon ? ic(b.icon) : null, words(act(b).title || title));
  const score = view.score ?? `${sum.right}/${sum.total}`, W = h("div.pl-wreathbox", {}, wreath(side, marks), h("div.pl-score", {}, h("b", { text: score, "data-len": String(score).length > 4 ? "l" : "s" }), view.scoreSub ? h("small", { text: view.scoreSub }) : null));
  const missed = view.missed || [], bits = [], c = view.reward, big = c?.amount >= 5, parts = [];
  const line = view.line !== undefined ? view.line : pct < 60 && !missed.length ? t("These come back tomorrow.", "Vuelven mañana.") : null;

  /* this round */
  if (sum.best >= 3 && (view.title || !String(titleOf(sum, pct).main).startsWith(sum.best + " "))) bits.push(["fire", t(`${sum.best} in a row`)]);
  if (view.best?.prev) bits.push(view.best.better ? ["star", "New best!", "pop"] : [null, `Best ${view.best.prev.pct}%`]);
  if (c?.amount && !big) bits.push(["carrot", `+${c.amount}`]);
  (view.tags || []).forEach((x) => bits.push([x.icon, x.text, x.cls]));
  const head = h("div.pl-ehead", {}, h("h1.pl-etitle", {}, words(view.title || titleOf(sum, pct))), line ? h("p.pl-eline", {}, tx(line)) : null,
    bits.length ? h("div.pl-tags", {}, bits.map(([i, text, cls]) => h("span.chip", { class: cls }, i === "carrot" ? h("span.pl-ic", { html: carrotSvg(20) }) : i ? ic(i) : null, String(text)))) : null);

  /* what to remember */
  if (missed.length) {
    const row = (m) => h(m.say ? "button.pl-mrow" : "div.pl-mrow", { onclick: m.say ? () => speak(m.say) : null }, m.say ? ic("sound") : null, h("span", {}, h("b", { text: m.text }), m.sub ? h("small", { text: m.sub }) : null));
    const SHOWN = shown(missed), list = h("div.pl-mlist", { class: SHOWN === 12 && missed.length > 4 ? "two" : "" }, missed.map(row)), more = missed.length > SHOWN && h("button.pl-mmore", { onclick: () => { [...list.children].forEach((e) => { e.hidden = false; }); more.remove(); } }, words(t(`${missed.length - SHOWN} more`, `${missed.length - SHOWN} más`)));
    [...list.children].slice(SHOWN).forEach((e) => { e.hidden = true; });
    parts.push(h("section.pl-missed", {}, h("div.pl-mhead", {}, h("h2", {}, words(t("To remember", "Para recordar"))), btn(view.missedRun, "small")), list, more));
  }
  const notes = (view.notes || []).concat(view.lines || []).filter(Boolean), note = (n) => h("p.pl-note", {}, tx(n));
  notes.filter((n) => n.nodeType && (n.matches("button, :has(button)"))).forEach((n) => parts.push(h("div.pl-note", {}, n))); // what can be done with the missed ones

  /* what it gave */
  if (big) {
    const num = h("b", { text: c.amount }); count(num, c.amount);
    parts.push(h("div.pl-gain", {}, h("span.pl-cic", { html: carrotSvg(40) }), h("span.pl-cn", {}, "+", num), words((WHY[c.why] || WHY.new)())));
  }
  if (view.kept) { const num = h("b", { text: view.kept.n }); count(num, view.kept.n); parts.push(h("div.pl-gain.kept", {}, h("span.pl-cic", { html: `<svg viewBox="-20 -20 40 40" width="40" height="40" aria-hidden="true">${piece(side, 2, "full")}</svg>` }), h("span.pl-cn", {}, num), words(view.kept.text))); }
  (view.grew || []).forEach((g) => {
    const fill = h("i", { style: { "--v": g.from / g.of } });
    parts.push(h("div.pl-grew", {}, h("div", {}, h("b", { text: g.name }), h("small", { text: g.sub || `${g.to} of ${g.of}` })), h("div.meter", {}, fill)));
    setTimeout(() => fill.style.setProperty("--v", g.to / g.of), calm() ? 0 : 1100);
  });
  if (big && app.life && app.unlocked("shop")) { // what the carrots go to
    const w = h("div.pl-wish"); parts.push(w); app.life.WishBar({ onTap: () => { const x = app.life.wish(); app.go("shop", x ? { item: x.id } : {}, { replace: true }); } }).then((b) => b && w.replaceChildren(b)).catch(() => {});
  }
  notes.filter((n) => !(n.nodeType && n.matches("button, :has(button)"))).forEach((n) => parts.push(note(n)));

  /* today */
  let now = null;
  const left = view.day && !view.day.every((d) => d.done);
  if (view.day && (left || view.goal)) now = h("div.pl-day", { role: "img", "aria-label": `${view.day.filter((d) => d.done).length} of ${view.day.length} lessons done today` }, view.day.map((d) => {
    const e = h("div.pl-dayi", { class: (d.done ? "done" : "") + (d.now ? " now" : "") }, h("span.pl-dot", { html: iconSvg(d.done ? "check" : d.icon) }), h("small", { text: d.name }));
    if (d.now) anim(e.firstChild, [{ transform: "scale(0) rotate(-90deg)" }, { transform: "scale(1.3)", offset: 0.6 }, { transform: "none" }], { duration: 520, delay: 1300, fill: "backwards" });
    return e;
  }));
  else if (sum.nth > 1) { // one flower for every round of the day
    const n = Math.min(12, sum.nth), all = now = h("div.pl-bunch", {}, h("span.pl-bunchi", { "aria-hidden": "true" }, Array.from({ length: n }, (_, k) => h("i", { html: `<svg viewBox="-19 -19 38 38">${piece(side, k, "full")}</svg>` }))), words(t(`${sum.nth} rounds today`, `${sum.nth} rondas hoy`)));
    anim(all.querySelector("i:last-child"), [{ transform: "scale(0) rotate(-120deg)" }, { transform: "scale(1.4)", offset: 0.6 }, { transform: "none" }], { duration: 560, delay: 1200, fill: "backwards" });
  }

  const again = t("One more round", "Otra ronda"), first = view.next || view.again;
  const home = h("button.press.btn.quiet", { "data-id": "home", onclick: view.home?.go || close }, words(view.home?.title || t("Back to the island", "A la isla")));
  const foot = h("div.pl-ebtns", {}, h("div", {}, first ? btn(first, "main", again) : h("button.press.btn.main", { onclick: close }, words(t("Done", "Listo"))),
    first ? h("div.pl-erow", {}, view.next && view.again ? btn(view.again, "quiet", again) : null, home) : null));
  stage.replaceChildren(h("div.pl-end", { class: parts.length ? "" : "bare" }, h("div.pl-eleft", {}, W, head), parts.length ? h("div.pl-paper", {}, parts) : null, now && h("div.pl-today", {}, now))); stage.scrollTop = 0; root.append(foot);
  if (now && !view.goal && now.getBoundingClientRect().bottom > foot.getBoundingClientRect().top) { now.parentNode.remove(); now = null; } // what she missed goes first; half a row of dots under the button helps nobody
  [head, ...parts, ...(now ? [now] : [])].forEach((p, i) => rise(p, 380 + i * 100));
  rise(foot, 600);
  setTimeout(() => { const s = W.querySelector(".pl-score"); if (!s?.isConnected) return; pop(s, 1.15); if (pct >= 85 || view.goal || view.best?.better) burst(s, { n: pct === 100 ? 30 : 20, far: 200, host: root }); }, calm() ? 0 : 650);
  foot.querySelector(".btn").focus({ preventScroll: true });
  if (view.next?.auto && !missed.length && !calm()) onward(foot.querySelector(".btn"), view.next);
}
/* The button fills up and then goes on. After the first 900 ms, in which a fast Enter is ignored too (round.js). */
function onward(b, next) {
  const stop = () => { clearTimeout(a); clearTimeout(z); b.classList.remove("filling"); ["pointerdown", "keydown", "wheel", "touchmove"].forEach((e) => document.removeEventListener(e, stop, true)); document.removeEventListener("visibilitychange", stop); };
  let z = 0; const a = setTimeout(() => { b.style.setProperty("--fill", next.auto + "s"); b.classList.add("filling"); z = setTimeout(() => { stop(); if (b.isConnected) next.go(); }, next.auto * 1000); }, 900);
  ["pointerdown", "keydown", "wheel", "touchmove"].forEach((e) => document.addEventListener(e, stop, true)); document.addEventListener("visibilitychange", stop);
}
