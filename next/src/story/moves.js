/* What she can do with her body. play("wave"): her companion joins in, friends here see it. sit and sleep last until she walks. */
import app from "../core/app.js";
import world from "../world/index.js";
import { stat } from "./album.js";

/* id (as v90 sends it to friends), English, Spanish, what the companion does */
export const MOVES = [["wave", "Wave", "Saludar", "wave"], ["dance", "Dance", "Bailar", "dance"], ["cheer", "Cheer", "Festejar", "cheer"], ["clap", "Clap", "Aplaudir", "hop"], ["laugh", "Laugh", "Reír", "hop"], ["bow", "Bow", "Reverencia", "bow"],
  ["spin", "Spin", "Girar", "spin"], ["point", "Point", "Señalar", ""], ["shrug", "Shrug", "Quién sabe", ""], ["cry", "Cry", "Llorar", "pat"], ["sit", "Sit", "Sentarse", "sit"], ["sleep", "Sleep", "Dormir", "sleep"]];
export const TWO = ["high5", "hug"], LASTS = new Set(["sit", "sleep"]), KNOWN = new Set([...MOVES.map((m) => m[0]), ...TWO]);
const shown = new Set(); export const onMove = (fn) => { shown.add(fn); return () => shown.delete(fn); };

/** Any actor does a move. h: how high the seat is. */
export function act(a, id, { h = 0 } = {}) {
  const m = a?.model; if (!m || !KNOWN.has(id)) return false;
  if (LASTS.has(id)) { m.hold(id, { h }); a.held = id; } else { rest(a); if (!app.calm() || id !== "spin") m.play(id); }
  return true;
}
export function rest(a) { if (a?.held) { a.held = null; a.model?.hold(null); } }
export function play(id) {
  const p = world.actor("player"); if (!p || !act(p, id)) return false;
  world.engine.wake(); watch();
  const pet = world.actor("pet"), too = MOVES.find((m) => m[0] === id)?.[3]; // a beat later
  if (pet && too) setTimeout(() => { if (world.actor("pet") !== pet || pet.moving) return; LASTS.has(too) ? p.held && act(pet, too) : pet.model?.play(too); }, 280);
  stat("moves"); shown.forEach((f) => f(id)); return true;
}
/* She gets up when she walks. */
let on = null;
function watch() {
  const e = world.engine; if (on === e.root) return; on = e.root;
  const look = () => {
    if (e.root !== on) return void e.frameSubs.delete(look);
    const p = world.actor("player"), pet = world.actor("pet"); if (!p?.held) { if (pet?.held) rest(pet); return; }
    if (p.moving) { rest(p); rest(pet); shown.forEach((f) => f("stop")); }
  };
  e.frameSubs.add(look);
}
