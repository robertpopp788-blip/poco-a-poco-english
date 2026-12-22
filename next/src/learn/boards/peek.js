/* A closer look at a tile you've won: the picture big, the name, and what there is to know. */
import { el, say, sayWord, hush, IconButton, asset } from "./deps.js";
export function peek(p) {
  if (!p || document.querySelector(".bd-peek")) return;
  const speak = p.say && (() => (p.word ? sayWord(p.say, p.sentence) : say(p.sentence ? `${p.say}. ${p.sentence}` : p.say)));
  const d = el("dialog.over.ask.bd-peek", { ariaLabel: p.title }, el("div.panel", { class: p.wide ? "wide" : "" }, p.img && el("img", { src: asset(p.img), alt: "" }),
    el("div.txt", p.kicker && el("p.bd-label", p.kicker), el("h2.display", p.title), p.sub && el("p.lead", p.sub), p.text && el("p", { html: p.text })),
    el("div.acts", speak && IconButton({ icon: "sound", label: "Hear it", onClick: speak }), IconButton({ icon: "close", label: "Close", onClick: () => d.close() }))));
  d.addEventListener("click", (e) => { if (!e.target.closest(".icon-btn")) d.close(); });
  d.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); d.close(); } });
  d.addEventListener("close", () => { d.remove(); hush(); });
  document.body.append(d); d.showModal();
  if (speak) speak();
}
