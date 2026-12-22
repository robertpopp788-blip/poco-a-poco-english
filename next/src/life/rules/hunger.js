/* Companion meals: a through-date per pet. Ported as is from world/src/hunger.js (dates are local YYYY-MM-DD keys). */
import { root } from "./links.js";
const day = key => Date.parse(key + "T00:00:00Z") / 86400000;
const add = (key, days) => new Date((day(key) + days) * 86400000).toISOString().slice(0, 10);
function status(through, today, canStarve = true) {
  const delta = day(today) - day(through);
  const missed = Math.max(0, delta);
  const dead = canStarve && missed >= 3;
  return { missed, reserve: Math.max(0, -delta), warning: missed >= 2 && !dead, dead };
}
globalThis.POCO_HUNGER = { add, status };
export { add, status };
root.POCO_HUNGER = { add, status };
