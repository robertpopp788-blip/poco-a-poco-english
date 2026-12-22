/* A typed answer with the Spanish letters a laptop or an English keyboard doesn't have.
   A key replaces the plain letter just before it ("esta" + á = "está"), so an accent can be put right without deleting. */
import { el, Button } from "../../ui/index.js";
import { deaccent, accentMarks } from "./check.js";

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
  return el("div.es-letters", { role: "group", ariaLabel: "Spanish letters" }, list.map((c) => el("button.press.es-letter", { type: "button", lang: "es", tabIndex: -1, onpointerdown: (e) => e.preventDefault(), onclick: () => press(c) }, c)));
}

/** answerBox({ lang, placeholder, onAnswer(value), label, go }): an input, its letters on Spanish answers, and the button. Enter answers.
    .input  .miss()  .right()  .clear()  .lock() */
export function answerBox({ lang = "es", placeholder = "", onAnswer, label = "Your answer", go = "Check", caps = "off", area }) {
  const input = el(area ? "textarea.input" : "input.input", { lang, placeholder, ariaLabel: label, autocomplete: "off", autocapitalize: caps, spellcheck: false, enterKeyHint: "go", ...(area ? { rows: 3 } : { type: "text" }) });
  input.setAttribute("autocorrect", "off");
  const send = () => { if (!input.readOnly) onAnswer(input.value); };
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.stopPropagation(); send(); } });
  const button = Button({ label: go, kind: "main", wide: true, onClick: () => { send(); if (!input.readOnly) input.focus({ preventScroll: true }); } });
  const box = el("div.es-answer", input, lang === "es" && letters(input), button);
  const clear = () => { input.classList.remove("wrong", "right", "es-shake"); input.removeAttribute("aria-invalid"); };
  input.addEventListener("input", () => { if (!input.readOnly) clear(); });
  Object.assign(box, {
    input, button, clear,
    miss() { clear(); void input.offsetWidth; input.classList.add("wrong", "es-shake"); input.setAttribute("aria-invalid", "true"); input.select(); },
    right() { clear(); input.classList.add("right"); },
    lock() { input.readOnly = true; button.hidden = true; const l = box.querySelector(".es-letters"); if (l) l.hidden = true; }
  });
  return box;
}

/** The right spelling with the letter you missed lit up: "está". */
export const accentWord = (typed, answers) => el("b.es-accent", { lang: "es" }, accentMarks(typed, answers).map(([c, missed]) => (missed ? el("mark", c) : c)));
