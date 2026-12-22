/* Nobody goes hungry because of a fault of ours. If the farm couldn't be loaded or shown on a day (or its rules broke), that day does not
   count as unfed: every animal is as hungry the next morning as it was, nothing dies or dries because of it, and a companion's days without
   a meal stop for it. All else goes on (eggs, growth, wages). The rules themselves are v90's and stay untouched: this wraps their daily step.
     S.next.life.faults = { "2026-12-20": { load, show, rules, eaten } }      written by register.js, which is always there
     excuse(root)   once, when the rules are loaded */
import { addD, diff } from "./rules/dates.js";
const faults = (root) => { const f = root.POCO_APP?.S?.next?.life?.faults; return f && typeof f === "object" ? f : {}; };
const ours = (root, day) => { const f = faults(root)[day]; return !!f && ["load", "show", "rules"].some((k) => f[k]); };

/* Goes through the missed days one at a time, and puts right what a day of ours did. */
function daily(root, sync, from, hold) {
  return (e, date, ...more) => {
    const start = from(e); if (!start || date <= start || diff(start, date) > 400 || !Object.keys(faults(root)).some((d) => d >= start && d < date && ours(root, d))) return sync(e, date, ...more);
    let out = false;
    for (let d = start; d < date; d = addD(d, 1)) { const right = ours(root, d) ? hold(e) : null; out = sync(e, addD(d, 1), ...more) || out; right?.(); }
    return out;
  };
}
/* The animals: as hungry as before (one who had eaten wants breakfast), and whoever that day would have taken is still there. */
function pens(e) {
  const was = Object.entries(e.farm.pens || {}).map(([id, p]) => [id, p.animals.map((a) => ({ a, h: a.hunger }))]), lost = e.farm.losses?.length || 0, told = e.diary?.length || 0;
  return () => {
    let back = 0;
    for (const [id, list] of was) { const p = e.farm.pens[id]; if (!p) continue; for (const { a, h } of list) { if (!p.animals.includes(a)) back++; a.hunger = Math.min(a.hunger, Math.max(1, h)); } p.animals = list.map((x) => x.a); }
    if (!back) return;
    e.farm.losses.length = lost; e.diary.length = Math.min(e.diary.length, told);
    if (e.coop) { e.coop.chickens = (e.farm.pens.coop?.animals || []).map(({ color, born }) => ({ color, born })); e.coop.counts = Object.fromEntries(Object.entries(e.farm.pens).map(([id, p]) => [id, p.animals.length])); }
  };
}
/* The plants: no thirstier than before. */
function fields(e) {
  const was = Object.values(e.crops.farms || {}).flatMap((f) => f.plots).filter(Boolean).map((p) => [p, p.dry || 0, !!p.dead]);
  return () => { for (const [p, dry, dead] of was) if (p.dry > dry) { p.dry = dry; if (!dead) delete p.dead; } };
}
/* The companions: a day of ours moves the last meal on by one, once. */
function meals(root, e, date) {
  let moved = false;
  for (const [day, f] of Object.entries(faults(root)).sort()) {
    if (day >= date || !ours(root, day)) { if (diff(day, date) > 60) delete faults(root)[day]; continue; }
    if (!f.eaten) { f.eaten = 1; moved = true; for (const p of e.pets?.owned || []) if (p.through < day) p.through = addD(p.through, 1); }
    if (diff(day, date) > 60) delete faults(root)[day];
  }
  return moved;
}
export function excuse(root) {
  const F = root.POCO_FARM, C = root.POCO_CROPS, J = root.POCO_JOBS, P = root.POCO_PETS, noted = (f) => (...a) => { try { return f(...a); } catch (x) { root.app?.emit?.("life:fault", { kind: "rules" }); throw x; } };
  const animals = daily(root, F.sync, (e) => e.farm?.date, pens), of = (e) => e.crops?.date, eat = P.sync;
  F.sync = noted(animals); C.core.sync = daily(root, C.core.sync, of, fields); C.sync = noted(daily(root, C.sync, of, fields)); J.sync = noted(J.sync);
  P.sync = noted((e, date, side) => { const moved = meals(root, e, date); return eat(e, date, side) || moved; });
}
