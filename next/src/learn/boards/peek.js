/* A closer look at a tile you've won: the picture big, the name, and what there is to know. It never holds up a player with a keyboard:
   more: an element under the text.   Enter, Space and Esc close it, and typing on closes it too and goes where it would have gone without the card. */
import { el, say, sayWord, hush, IconButton, asset } from "./deps.js";
export function peek(p) {
  if (!p || document.querySelector(".bd-peek")) return;
  const speak = p.say && (() => (p.word ? sayWord(p.say, p.sentence) : say(p.sentence ? `${p.say}. ${p.sentence}` : p.say)));
  const shut = IconButton("close", "Close", () => d.close());
  const d = el("dialog.over.ask.bd-peek", { "aria-label": p.title }, el("div.panel", { class: [p.wide && "wide", p.more && "long"].filter(Boolean).join(" ") }, p.img && el("img", { src: asset(p.img), alt: "" }),
    el("div.txt", p.kicker && el("p.bd-label", p.kicker), el("h2.display", p.title), p.sub && el("p.lead", p.sub), p.text && el("p", { html: p.text })), p.more && el("div.more", p.more),
    el("div.acts", p.tool, speak && IconButton("sound", "Hear it", speak), shut)));
  d.addEventListener("click", (e) => { if (!e.target.closest(".icon-btn")) d.close(); });
  d.addEventListener("keydown", (e) => {
    const plain = !e.ctrlKey && !e.metaKey && !e.altKey, on = e.target.closest?.("button");
    if (plain && (/^Arrow/.test(e.key) || (e.key.length === 1 && e.key !== " "))) { d.close(); return; }
    e.stopPropagation(); if (!plain || !/^(Enter| )$/.test(e.key)) return;
    if (e.repeat) e.preventDefault(); else if (!on) { e.preventDefault(); d.close(); }
  });
  d.addEventListener("close", () => { d.remove(); hush(); });
  document.body.append(d); d.showModal(); shut.focus({ preventScroll: true });
  if (speak) speak();
}
