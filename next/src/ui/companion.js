/* Who walks with her: the same creature on every page as in the world. Every picture is made from its 3D model:
     Companion({ mood: "happy" })  -> <img class="figure">   the one with her now, or { id: "fox" }     (art/people, node next/test/actors/portraits.mjs)
     the small ones of the shop, the farm and the diary are life's Pic(id)                              (art/items,  node next/art3d/things/pictures.mjs)
   START: who a side begins with. */
import app from "../core/app.js";
export const START = { en: "bunny", geo: "parrot", es: "ajo" };
const HERE = new Set("bunny parrot ajo kitten puppy fox panda penguin hamster frog duckling redpanda koala dragon unicorn cloudsheep starjelly mushroom".split(" "));
/* One this version doesn't know (a newer save) shows as the side's own guide. */
export const companion = () => { const id = app.look().pk; return HERE.has(id) ? id : START[app.side] || "bunny"; };
export const companionSrc = (id = companion(), mood = "") => app.own(`art/people/${id}${mood === "happy" ? "-happy" : ""}.webp`);
export function Companion({ id = companion(), mood = "" } = {}) {
  const i = new Image(256, 256); i.className = "figure"; i.style.height = "auto"; i.alt = ""; i.draggable = false;
  i.onerror = () => { i.onerror = null; i.src = companionSrc(START[app.side] || "bunny", mood); }; // one this version doesn't know
  i.src = companionSrc(id, mood); return i;
}
