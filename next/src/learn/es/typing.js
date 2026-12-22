/* A typed answer with the Spanish letters a laptop or an English keyboard doesn't have.
   A key replaces the plain letter just before it ("esta" + á = "está"), so an accent can be put right without deleting. */
import { el } from "../../ui/index.js";
import { deaccent } from "./check.js";

export const LETTERS = ["á", "é", "í", "ó", "ú", "ñ"];

export function insertLetter(value, at, letter) {
  const upper = at === 0 || /[A-ZÁÉÍÓÚÑ]/.test(value[at - 1] || ""), prev = value[at - 1] || "";
  const c = upper && deaccent(prev) === deaccent(letter) && prev !== prev.toLowerCase() ? letter.toUpperCase() : letter;
  const swap = prev && prev.toLowerCase() !== letter && deaccent(prev) === deaccent(letter) && !/[áéíóúñ]/i.test(prev);
  return swap ? [value.slice(0, at - 1) + c + value.slice(at), at] : [value.slice(0, at) + c + value.slice(at), at + 1];
}

/** letters(input): the row of keys for an input or a textarea. The keyboard stays up. */
export function letters(input, list = LETTERS) {
  const press = (c) => {
    if (input.readOnly || input.disabled) return;
    const [v, at] = insertLetter(input.value, input.selectionStart ?? input.value.length, c);
    input.value = v; input.setSelectionRange(at, at); input.dispatchEvent(new Event("input", { bubbles: true })); input.focus({ preventScroll: true });
  };
  return el("div.es-letters", { role: "group", "aria-label": "Spanish letters" }, list.map((c) => el("button.press.es-letter", { type: "button", lang: "es", "aria-label": c, tabIndex: -1, onpointerdown: (e) => e.preventDefault(), onclick: () => press(c) }, c)));
}
