/* How much new material a day holds. The day's own lessons bring theirs, as v90 did; after that two extra rounds may bring more, and from
   then on extra rounds are review: ten rounds in one evening used to leave forty things due the next day.
     take(skill, mode)          the questions of a round (progress.buildQueue, without new ones once the day is full)
     played(skill, mode, n)     a finished round, n of its questions new
     enough()                   true when the day is full: the end says so
   S.next.fresh = { d: day, n: extra rounds with something new, s: { words: 1 } the lessons without a daily one, once played } */
import { state, save } from "../../core/state.js";
import { today } from "../../core/dates.js";
import { SKILLS, buildQueue } from "../../core/progress.js";

export const EXTRA = 2;
const now = () => { const f = state.S?.next?.fresh; return f && f.d === today() ? { ...f, n: f.n || 0, s: f.s || {} } : { d: today(), n: 0, s: {} }; };
const extra = (skill, mode) => mode === "extra" || (mode === "normal" && !SKILLS.includes(skill) && !!now().s?.[skill]);
export const enough = () => now().n >= EXTRA;
/** May the next round of this skill bring something new? */
export const mayBeNew = (skill, mode = "normal") => !extra(skill, mode) || !enough();
export function take(skill, mode) {
  const q = buildQueue(skill, mode); if (mayBeNew(skill, mode)) return q;
  const old = q.filter((x) => !x.isNew); return old.length ? old : buildQueue(skill, "practice");
}
export function played(skill, mode, fresh) {
  const f = now(), was = extra(skill, mode); f.s = { ...f.s, ...(SKILLS.includes(skill) ? {} : { [skill]: 1 }) }; if (was && fresh) f.n++;
  (state.S.next = state.S.next || {}).fresh = f; save(); return f.n;
}
