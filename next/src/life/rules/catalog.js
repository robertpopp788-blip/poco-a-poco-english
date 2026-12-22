/* The catalog of everything on the islands. The list itself stays in world/catalog.js (one source for both versions);
   this adds the museum's keepsakes, as life/collect-decor.js does. The village shops add their goods in shops.js. */
import "../../../../world/catalog.js";
import { root } from "./links.js";

const C = globalThis.ISLAND_CATALOG;
root.ISLAND_CATALOG = C;
const KEEPSAKES = [
  ["shell_lamp", "Seashell lamp", "Lámpara de conchas", .49],
  ["fossil_bust", "Dinosaur skull bust", "Busto de cráneo de dinosaurio", .55],
  ["fish_tank", "Little aquarium", "Acuario chiquito", .74],
  ["ship_wheel", "Ship's wheel", "Timón de barco", .68],
  ["museum_bench", "Museum bench", "Banca de museo", .97],
  ["owl_statue", "Owl statue", "Estatua de búho", .56]
];
export function addKeepsakes() {
  for (const [key, en, es, r] of KEEPSAKES) {
    const id = "life_" + key;
    if (C.items.some((it) => it.id === id)) continue;
    const it = { id, en, es, r, cat: "museum", anim: "museum", max: 1 };
    if (key === "museum_bench") Object.assign(it, { use: "sit", seat: .49 });
    C.items.push(it);
  }
}
export const items = C.items;
export const cats = C.cats;
export const farms = C.farms;
export const offshore = C.offshore;
const byId = new Map();
export const item = (id) => {
  if (byId.size !== C.items.length) { byId.clear(); C.items.forEach((it) => byId.set(it.id, it)); }
  return byId.get(id) || null;
};
export default C;
