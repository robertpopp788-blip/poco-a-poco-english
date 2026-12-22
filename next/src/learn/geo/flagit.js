/* The Trouble board, from anywhere in Geography: a button that puts one item on it, or takes it off.
   key: "caps:us" | "caps:eu" | "caps:af" | "flags" | "pres"     id: the state or country, the flag's code, the president's id */
import * as G from "./state.js";
import { el, Icon, Button } from "../boards/deps.js";

export function flagit(key, id, name, done) {
  const b = el("button.press.icon-btn.bd-flagit", { type: "button", onclick: () => { if (G.trHas(key, id)) G.trRemove(key, [id]); else G.trAdd(key, [id]); paint(); done?.(); } }, Icon("trouble"));
  const paint = () => { const on = G.trHas(key, id); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", b.title = on ? `${name} is on your Trouble board. Take it off` : `Put ${name} on your Trouble board`); };
  paint(); return b;
}
/* At the end of a round: the missed ones can go to the Trouble board together. */
export function sendMissed(key, ids) {
  const left = ids.filter((id) => !G.trHas(key, id)); if (!left.length) return null;
  const b = Button(`Put ${left.length === 1 ? "it" : `these ${left.length}`} on your Trouble board`, () => { G.trAdd(key, left); b.replaceWith(el("p.bd-done", Icon("check"), "On your Trouble board")); }, { kind: "soft", icon: "trouble", small: true });
  return b;
}
