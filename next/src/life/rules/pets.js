/* Companions: meals, bowls, adopting, choosing who follows. Ported as is from world/pets.js. The free starter never starves. */
import { root } from "./links.js";
import "./hunger.js";
import "./catalog.js";
const ISLAND_CATALOG = root.ISLAND_CATALOG;
const { add, status } = root.POCO_HUNGER;
const starters = [
  { id: "bunny", en: "Bunny", es: "Conejito", meal: 3 },
  { id: "parrot", en: "Parrot", es: "Loro", meal: 3 },
  { id: "ajo", en: "Axolotl", es: "Ajolote", meal: 3 }
];
const types = new Map([...starters, ...ISLAND_CATALOG.items.filter(it => it.meal)].map(it => [it.id, it]));
const find = (eco, id) => eco.pets.owned.find(p => p.id === id);
// Starter species are never sold. A saved starter keeps its protection across side changes.
const isStarter = pet => starters.some(s => s.id === pet.id);
const mood = (pet, today) => status(pet.through, today, !isStarter(pet));
const starterRequest = bi => bi("I’m hungry. Carrots when you can?", "Tengo hambre. ¿Me das zanahorias cuando puedas?");
const capacity = eco => eco.inv.bigbowl ? 7 : eco.inv.bowl ? 3 : 0;

// A through-date includes today and all prepaid meals. Never charge the wallet on load.
function sync(eco, today, side) {
  const starter = side === "geo" ? "parrot" : side === "es" ? "ajo" : "bunny";
  const pets = eco.pets ||= { starter, owned: [], active: null };
  let changed = false;
  for (const pet of pets.owned.slice()) {
    if (!mood(pet, today).dead) continue;
    const { en, es } = types.get(pet.id);
    pets.owned.splice(pets.owned.indexOf(pet), 1);
    eco.diary.push({ id: "memorial", date: add(pet.through, 3), pet: pet.id,
      en: "Our " + en.toLowerCase() + " passed away. We’ll remember our walks together.",
      es: "Nuestro compañero (" + es.toLowerCase() + ") falleció. Recordaremos nuestros paseos." });
    eco.inv.memorial = (eco.inv.memorial || 0) + 1;
    pets.stones = (pets.stones || 0) + 1;
    changed = true;
  }
  if (!pets.owned.length) pets.owned.push({ id: pets.starter, through: today });
  if (!find(eco, pets.active)) {
    pets.active = pets.owned[0].id;
    changed = true;
  }
  return changed;
}
function adopt(eco, id, today) {
  const type = types.get(id);
  if (!type?.price || find(eco, id) || eco.carrots < type.price) return false;
  eco.carrots -= type.price;
  eco.pets.owned.push({ id, through: today });
  return true;
}
function select(eco, id) {
  if (!find(eco, id)) return false;
  eco.pets.active = id;
  return true;
}
// One meal either feeds a hungry companion now or adds one future day.
function feed(eco, id, today, meals = 1) {
  const pet = find(eco, id);
  if (!pet || !Number.isInteger(meals) || meals < 1) return false;
  const { missed, reserve, dead } = mood(pet, today);
  const type = types.get(id), cost = type.meal * meals;
  if (dead || eco.carrots < cost || meals > capacity(eco) - reserve + (missed ? 1 : 0)) return false;
  eco.carrots -= cost;
  pet.through = add(missed ? today : pet.through, meals - (missed ? 1 : 0));
  if (pet.lastMeal !== today) {
    pet.lastMeal = today;
    eco.diary.push({ id, pet: id, date: today,
      en: missed ? "You brought me crunchy carrots. I feel like playing again!" : "You filled my bowl. I counted every carrot!",
      es: missed ? "¡Me trajiste zanahorias crujientes! Ya quiero jugar otra vez." : "Llenaste mi tazón. ¡Conté cada zanahoria!" });
  }
  return true;
}
function warning(eco, today, bi) {
  // The shared alert should show an urgent last-day warning before a starter's reminder.
  let remindStarter = false;
  for (const pet of eco.pets.owned) {
    if (!mood(pet, today).warning) continue;
    if (isStarter(pet)) { remindStarter = true; continue; }
    const { en, es } = types.get(pet.id);
    return bi("Your " + en.toLowerCase() + " is hungry!", "¡Tu " + es.toLowerCase() + " tiene hambre!");
  }
  return remindStarter ? starterRequest(bi) : "";
}
export const pets = { sync, adopt, select, feed, capacity, mood, types, find, warning, isStarter, starterRequest };
root.POCO_PETS = pets;
export default pets;
