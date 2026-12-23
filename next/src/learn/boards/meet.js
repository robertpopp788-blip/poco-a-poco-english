/* Meeting a few before they are asked: three at a time, each with its picture, its name and one thing to remember.

     introduce(queue, card, { kind, items, size })  -> what a board's `meet` wants, or null when nobody has to be introduced
        queue   the items in the order they are asked           card(item) -> { img | art, kicker, title, sub, text, say, word, sentence }, as for peek.js
        kind    "presidents" | "caps" | "flags" | "words": only for a player whose first board of that kind this is
        order   how three on show are arranged, when it isn't the order they are asked
        items   the ones to introduce, whoever plays (Learn them bit by bit)
     meet.hold(item, then)  -> true when a card is up first (nothing can be pressed meanwhile); then() runs once it has gone
     meet.on()              a card is up, or on its way             meet.done() the board is finished: the next one asks right away
     meet.had(items)        a board that goes on: these were found already
   "Just ask me" stops it for good: on this board, and on the next ones of its kind. */
import { app, el, t, words, say, sayWord, hush, asset, Button, Icon } from "./deps.js";
import { drop } from "./fx.js";
import { allBoards, boardDone } from "../../core/progress.js";
import "./meet.css";

const key = (kind) => (kind === "words" ? `words:${app.side}` : kind), met = () => { const n = (app.S.next = app.S.next || {}), l = (n.learn = n.learn || {}); if (!l.met || typeof l.met !== "object") l.met = {}; return l.met; };
const scored = (x) => !!x && Object.keys(x.bests || x.best || {}).length > 0;
/* Has this player never finished a board of this kind? An older save says so with its scores. */
export function isNew(kind) {
  const S = app.S; if (!S || S.next?.learn?.met?.[key(kind)]) return false;
  if (kind === "presidents") return !scored(S.pres) && !Object.keys(S.pres?.items || {}).length;
  if (kind === "flags") return !scored(S.flags) && !S.flags?.best;
  if (kind === "caps") return ![S.caps, S.capsEu, S.capsAf].some(scored);
  return !allBoards().some(boardDone);
}
/* The first three, then the next three: each three shuffled, so they are asked right after they were met */
export const byThrees = (list, shuffle, size = 3) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => shuffle(list.slice(i * size, i * size + size))).flat();

export function introduce(queue, card, { kind, items, size = 3, order = queue }) {
  if (!items && !isNew(kind)) return null;
  let left = (items || queue).slice(), up = false, dlg = null, timer = 0; const first = left[0], end = () => { left = []; if (kind) { met()[key(kind)] = 1; app.save(); } };
  return {
    on: () => up, done: end, had(them) { left = left.filter((x) => !them.includes(x)); }, off() { clearTimeout(timer); up = false; dlg?.close(); },
    hold(item, then, wait = 0) {
      if (!left.includes(item)) return false;
      const now = [item, ...left.filter((x) => x !== item)].slice(0, size); left = left.filter((x) => !now.includes(x)); up = true;
      timer = setTimeout(() => { dlg = show(now.slice().sort((a, b) => order.indexOf(a) - order.indexOf(b)).map(card), items ? "new" : now.includes(first), (skip) => { dlg = null; up = false; if (skip) end(); then(); }); }, wait);
      return true;
    }
  };
}
const N = [["", ""], ["one", "uno"], ["two", "dos"], ["three", "tres"]];
function show(cards, first, then) {
  let skip = false; const n = N[cards.length] || [cards.length, cards.length];
  const speak = (c) => (c.word ? sayWord(c.say, c.sentence) : say(c.sentence ? `${c.say}. ${c.sentence}` : c.say));
  const one = (c) => el("button.mt-card", { type: "button", "aria-label": `${c.title}. Hear it`, onclick: () => speak(c) }, c.img ? el("img", { src: asset(c.img), alt: "" }) : c.art ? el("span.mt-art", { html: c.art }) : null,
    el("span.mt-t", c.kicker && el("small", c.kicker), el("b", c.title), c.sub && el("span", c.sub), c.text && el("span.mt-x", { html: c.text })), el("i", { "aria-hidden": "true" }, Icon("sound")));
  const go = Button(t("Now ask me", "Ahora pregúntame"), () => d.close(), { wide: true, icon: "play", id: "ready" }), no = Button(t("Just ask me, no cards", "Solo pregúntame"), () => { skip = true; d.close(); }, { kind: "quiet", small: true, id: "skip-meet" });
  const d = el("dialog.over.ask.mt", { "aria-label": "Meet them first" }, el("div.panel", el("header", el("h2.display", { html: first === "new" ? words(cards.length > 1 ? `Meet ${n[0]} new ones` : "Meet a new one", cards.length > 1 ? `Conoce ${n[1]} nuevos` : "Conoce uno nuevo") : first ? words(`Meet the first ${n[0]}`, `Conoce ${n[1] === "uno" ? "el primero" : "los primeros " + n[1]}`) : words(cards.length > 1 ? `The next ${n[0]}` : "One more", cards.length > 1 ? `Los siguientes ${n[1]}` : "Uno más") }), el("p.dim", { html: words("Press a card to hear it.", "Toca una tarjeta para oírla.") })), el("div.mt-cards", cards.map(one)), el("footer", go, no)));
  d.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter" && e.repeat) e.preventDefault(); });
  d.addEventListener("close", () => { d.remove(); hush(); then(skip); });
  document.body.append(d); d.showModal(); go.focus({ preventScroll: true, focusVisible: false });
  d.querySelectorAll(".mt-card").forEach((x, i) => drop(x, 80 + i * 90));
  return d;
}
