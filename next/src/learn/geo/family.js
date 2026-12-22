/* A family of look-alikes, one under the other, each with what tells it apart.   onTap(f): a closer look   me: the one it is about */
import { el, esc, asset } from "../boards/deps.js";
import { flagPic } from "./data.js";
import { same, tell } from "./tells.js";
import "./family.css";

export const flagImg = (f) => `<img src="${asset(flagPic(f))}" alt="" draggable="false" class="${f.code === "np" ? "free" : ""}">`; // Nepal's flag isn't a rectangle: no frame around it
export const family = (fam, { onTap, me, know } = {}) => el("section.fam", { "data-fam": fam[0].code }, el("h3", same(fam)), el("div.fam-rows", fam.map((f) => el(onTap ? "button.fam-row" : "div.fam-row", { type: onTap ? "button" : null, class: f === me ? "me" : "", onclick: onTap ? () => onTap(f) : null },
  el("span.fam-flag", { html: flagImg(f) }), el("span.fam-t", el("b", { class: know?.(f) ? "know" : "" }, f.name), el("small", tell(f)))))));
export const families = (fams, o) => el("div.fams", fams.map((x) => family(x, o)));
/* Two that were mixed up, side by side, as html */
export const versus = (a, b) => `<span class="fam-two">${[a, b].map((f) => `<span>${flagImg(f)}<b>${esc(f.name)}</b><small>${esc(tell(f))}</small></span>`).join("")}</span>`;
