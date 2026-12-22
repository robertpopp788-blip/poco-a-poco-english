/* Where the picture of a thing is: the game's own, drawn from its own model (art/items), or the village shops' goods (art/life). Light, so the
   screens of other areas can use it too:  el("img", { src: src("cafe_cookie") }) */
import app from "../core/app.js";
import { PICTURES } from "./pictures.js";
const find = (id) => (globalThis.ISLAND_CATALOG?.items || []).find((x) => x.id === id);
export const src = (id) => (PICTURES.has(id) ? app.own(`art/items/${id}.webp`) : id === "sea_meal" || find(id)?.life === "shops" ? app.own(`art/life/${id}.webp`) : app.asset(`art/items/${id}.png`));
