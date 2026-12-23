/* Medals outside the memory screens: on the cards of Learn, in the sheet of a board, and the whole shelf on the trophies page. */
import app from "../../core/app.js";
import { el, words, Button, Icon } from "../../ui/index.js";
import { boardThing } from "../../core/progress.js";
import * as M from "./index.js";
import { minutesPick } from "./reviews.js";
import "./memory.css";

const { helpings: H } = M, en = () => app.side !== "geo" && app.side === "en", t = (a, b) => app.t(a, en() ? b : "");

/* ---------- a card of Learn ---------- */
/** The sets behind an item of a shelf (src/screens/shelves.js): "wb:a1:2", "pres:13-24", "capsus:map:1-10", "flags:eu". */
export function setsOf(id) {
  const c = M.catalog(); if (!c) return [];
  const [game, ...rest] = String(id).split(":"), key = rest.join(":");
  if (game === "wb") return c.decks.filter((d) => d.board && boardThing(d.board) === id).map(M.setInfo);
  if (game === "pres" && !/^\d/.test(key)) return M.setsFor("pres", `1-${app.content.get("geo").PRES.length}`).map(M.setInfo);
  return M.setsFor(/^lk/.test(key) ? "looks" : game, key).map(M.setInfo);
}
const when = (s) => (s.due ? ["today", "hoy"] : H.span(Math.max(1, s.inDays || 1)));
/** On a card: the medal and when it is asked again. Nothing before a set was learned. Several sets: the weakest medal and how many. */
export function chip(id) {
  const all = setsOf(id), got = all.filter((s) => s.learned); if (!got.length) return null;
  const one = all.length === 1 && all[0], low = Math.min(...got.map((s) => s.medal || 1)), text = one ? when(one)[0] : `${got.length} of ${all.length}`;
  return el("span.mm-chip", { class: one ? (one.due ? "due" : "") + (one.wobbly ? " wob" : "") : "", role: "img", "aria-label": one ? `${M.LEVEL[low]}. Next check ${one.due ? "today" : "in " + text}` : `${text} sets learned` }, el("span", { html: M.medalSvg(low, 26) }), el("b", text));
}
/** In the sheet of a board: the same in a sentence. */
export function line(id) {
  const all = setsOf(id), got = all.filter((s) => s.learned); if (!all.length) return null;
  if (all.length > 1) return el("div.mm-line", el("span.mm-few", got.sort((a, b) => b.medal - a.medal).slice(0, 5).map((s) => el("span", { html: M.medalSvg(s.medal, 30) }))), el("p", el("b", words(t(`${got.length} of ${all.length} sets learned`, `${got.length} de ${all.length} grupos aprendidos`)))));
  const s = all[0], [a, b] = when(s);
  return el("div.mm-line", el("span", { html: M.medalSvg(s.medal, 40) }), el("p", s.learned ? [el("b", words(t(M.LEVEL[s.medal], M.LEVEL_ES[s.medal]))), el("small", words(s.due ? t("Up for a check today", "Toca repasarlo hoy") : t(`${s.wobbly ? "A bit wobbly. " : ""}Next check in ${a}`, `${s.wobbly ? "Un poco flojo. " : ""}Próximo repaso en ${b}`)))]
    : [el("b", words(t("No medal yet", "Todavía sin medalla"))), el("small", words(t("90% on the first try wins it", "Se gana con 90% a la primera")))]));
}

/* ---------- the room ---------- */
const HOW = [null, ["90% on the first try", "90% a la primera"], ["Still there a week later", "Sigue una semana después"], ["Still there a month later", "Sigue un mes después"], ["Still there three months later", "Sigue tres meses después"]];
const two = (x) => [x.main ?? x, x.help && el("small.mm-help", { lang: "es" }, x.help)];
/** All medals, every set on its shelf, the minutes a day and your own pace. For the trophies page. */
export function room() {
  const o = M.overview(), c = M.catalog(); if (!o) return null;
  const all = c.decks.map(M.setInfo), n = [1, 2, 3, 4].map((l) => all.filter((s) => s.medal === l).length), sum = n.reduce((a, b) => a + b, 0), sm = M.sideRec(), box = el("div.mm-room");
  /* The flags stand together, and so do the levels that have a single set. A shelf nobody has touched yet stays folded. */
  const cases = [], put = (id, name, f, label) => { let k = cases.find((x) => x.id === id); if (!k) cases.push(k = { id, name, sets: [] }); k.sets.push(...f.sets.map((s) => ({ ...s, label: label || s.deck.range || s.deck.short }))); };
  for (const f of o.fams) f.fam.startsWith("flags:") ? put("flags", "Flags of the world", f) : f.fam.startsWith("wb:") && f.sets.length === 1 ? put("wb", "First words", f, f.sets[0].deck.level) : put(f.fam, f.name, f);
  const shelf = (f) => { const got = f.sets.filter((s) => s.learned).length; return el("details.mm-case", { open: f.sets.some((s) => s.tried || s.learned) }, el("summary", el("span", f.name), el("span.dim.num", `${got} of ${f.sets.length}`)), el("div.mm-plank", f.sets.map((s) => el("button.mm-stand", { type: "button", class: s.learned ? (s.due ? "due" : "") : "empty", "aria-label": `${s.deck.name}. ${M.LEVEL[s.medal]}${s.wobbly ? ", wobbly" : ""}${s.learned ? `, next check ${s.due ? "today" : "in " + when(s)[0]}` : s.tried ? ", started" : ""}`, onclick: () => app.go(...s.deck.go) },
    el("span", { class: s.wobbly ? "wob" : "", html: M.medalSvg(s.medal, 48) }), el("b", s.label), el("small", s.learned ? when(s)[0] : s.tried ? "started" : ""))))); };
  box.append(el("section", el("h2.title", two(t("Medals", "Medallas"))), el("div.mm-levels", n.map((k, i) => el("div", { class: k ? "" : "none" }, el("span", { html: M.medalSvg(i + 1, 64) }), el("b.num", String(k)), el("span.n", M.LEVEL[i + 1]), el("small", two(t(...HOW[i + 1])))))),
    o.streak > 1 || o.bestStreak > 1 ? el("p.mm-rest", Icon("fire"), el("b", `Kept up ${o.streak} ${o.streak === 1 ? "day" : "days"} in a row${o.bestStreak > o.streak ? `, best ${o.bestStreak}` : ""}`)) : null),
  el("section", el("h2.title", two(t("Every set on its shelf", "Cada set en su repisa"))), el("p.dim", sum ? "Under each medal: when it is asked again." : "Learn a set and its medal stands here."), el("div.mm-cases", cases.map(shelf))),
  el("section.mm-time", minutesPick(), el("p.small.dim", `What doesn't fit waits for tomorrow. You answer in about ${String(Math.round(sm.spi || 6))} seconds.`)));
  return box;
}
