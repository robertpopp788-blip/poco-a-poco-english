/* The gradual opening of the island. A new player starts with lessons, the island and their companion; the rest opens one thing at a
   time, by days played and by what they've done, so there is never more than one new thing to understand. Nobody ever loses anything:
   what a save has already used is open, and what opened once stays open (S.next.open[id] = the day it opened).
     unlocked("farm")   next() -> the next system to open and what it takes      event "unlock" { system, name, nameEs, line } when one opens */
import { state, save } from "./state.js";
import { today } from "./dates.js";
import { emit } from "./bus.js";

/* Filled in and explained in the table below. */
const any = (o) => !!o && Object.keys(o).length > 0;
export const daysPlayed = (S = state.S) => new Set([S, S?.es, S?.geo].flatMap((x) => Object.keys(x?.days || {}))).size;
export const SYSTEMS = [];
export function system(o) { SYSTEMS.push(o); }
export const unlocked = (id) => { const s = SYSTEMS.find((x) => x.id === id); if (!s || !state.S) return !s; return !!state.S.next.open[id] || s.used(state.S) || s.earned(state.S); };
/* Opens what is due: everything already used at once and in silence, and at most one new thing a call. */
export function check({ silent = false } = {}) {
  const S = state.S; if (!S) return null;
  let opened = null, n = 0;
  for (const s of SYSTEMS) {
    if (S.next.open[s.id]) continue;
    if (s.used(S)) { S.next.open[s.id] = today(); n++; } else if (!opened && s.earned(S)) { S.next.open[s.id] = today(); n++; opened = s; }
  }
  if (n) save();
  if (opened && !silent) emit("unlock", { system: opened.id, name: opened.name, nameEs: opened.nameEs, line: opened.line, lineEs: opened.lineEs });
  return opened;
}
export const next = () => SYSTEMS.find((s) => !unlocked(s.id)) || null;
export { any };
