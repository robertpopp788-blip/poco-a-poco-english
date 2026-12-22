/* The gradual opening of the island. A new player starts with lessons, the three islands, their own and their companion; the rest opens
   one thing at a time, at the end of a round, at most one a day. The table is systems.js, the only one.
   Nobody ever loses anything: the old game locked nothing, and what opened once stays open (S.next.open[id] = the day).
     unlocked("farm")   next() -> the next system to come      event "unlock" { system, name, nameEs, line, lineEs } when one opens */
import { state, save, isBlank, geoDays } from "./state.js";
import { today } from "./dates.js";
import { emit } from "./bus.js";

const A_DAY = 1;
export const SYSTEMS = [];
export const system = (o) => { SYSTEMS.push(o); };
const uses = (s, S) => { try { return !!s.used(S); } catch (e) { return false; } };
const earns = (s, S) => { try { return !!s.earned(S); } catch (e) { return false; } };
export const daysPlayed = (S = state.S) => new Set([S?.days, S?.es?.days, geoDays(S)].flatMap((x) => Object.keys(x || {}))).size;

/* A system that isn't in the table is never locked. */
export const unlocked = (id) => { const s = SYSTEMS.find((x) => x.id === id), S = state.S; return !s || !!(S && (S.next.open[id] || (S.next.from === "v90" && !s.needs) || uses(s, S))); };
/* Someone who comes from the old game has everything open from the start. */
export function adopt() {
  const S = state.S; if (!S || S.next.from) return;
  S.next.from = isBlank(S) ? "new" : "v90";
  if (S.next.from === "v90") for (const s of SYSTEMS) if (!s.needs || uses(s, S) || earns(s, S)) S.next.open[s.id] = today();
}
/* At the end of a round: notes what was used since, and opens at most one new thing a day. What she opened by using it is that day's. */
export function check() {
  const S = state.S; if (!S) return null;
  adopt();
  const open = S.next.open, t = today(), before = S.next.news;
  const news = before && before.day === t ? before : (S.next.news = { day: t, n: 0 });
  let changed = false;
  for (const s of SYSTEMS) if (!open[s.id] && unlocked(s.id)) { open[s.id] = t; changed = true; if (S.next.from !== "v90") news.n++; }
  const s = news.n < A_DAY ? SYSTEMS.find((x) => !open[x.id] && earns(x, S)) : null;
  if (s) { open[s.id] = t; news.n++; }
  if (s || changed) save();
  if (s) emit("unlock", { system: s.id, name: s.name, nameEs: s.nameEs, line: s.line, lineEs: s.lineEs });
  return s;
}
export const next = () => SYSTEMS.find((s) => !unlocked(s.id)) || null;
