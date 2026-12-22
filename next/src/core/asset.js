/* Paths. asset("art/a1/apple.jpg") is a file of the repo root (drawings, flags, pics, voices, item icons);
   own("models/en.glb") is a file of next/ (new models, fonts, art), which stands at the root too after the switch (SWITCH.md). */
import { PREVIEW } from "./mode.js";
const page = typeof document === "undefined" ? "http://localhost/next/" : new URL(".", document.baseURI).href;
const HOME = new URL(/\/next\/$/.test(page) ? "../" : "./", page).href;
export const asset = (p) => (p ? new URL(p, HOME).href : "");
export const own = (p) => new URL(PREVIEW ? "next/" + p : p, HOME).href;
