/* The island's economy: S.eco and the carrots. One personal island per account, shared by the three sides.
   The rules are v90's and must not change (area 10 presents them). eco() is always safe to call: it fills in what an older save is
   missing and, once the rule modules are loaded (needEco()), settles the days since the last visit: workers, animals, crops, companions. */
import { state, side, save } from "./state.js";
import { today } from "./dates.js";
import { on, emit } from "./bus.js";
import { mendIds } from "./mend.js";
import { projection } from "./prints.js";

const W = globalThis;
let rules = null, changed = false, held = false, settled = false; // held: a change waiting until the cloud copy has been compared
export const needEco = () => (rules = rules || import("./packs/rules.js").then(() => { if (state.S) (settled ? settle() : eco()); emit("eco:ready"); }).catch((e) => { rules = null; throw e; }));
/* At the start nobody needs the rules yet, and the island is on its way over the same line: they come right after it (or after a few seconds). Whoever needs them sooner calls needEco. */
let early = null;
export const soonEco = () => (rules ? needEco() : (early = early || new Promise((ok) => { setTimeout(ok, 6000); ["world", "eco:ready"].forEach((e) => on(e, ok)); })).then(needEco));
export const ecoReady = () => !!W.POCO_FARM;

export function eco() {
  const S = state.S, e = S.eco = S.eco || {};
  e.carrots = e.carrots || 0; e.total = e.total || 0; e.inv = e.inv || {}; e.placed = e.placed || []; e.diary = e.diary || []; e.fish = e.fish || {};
  if (!e.indoor && W.ISLAND_CATALOG?.starter) {
    e.indoor = W.ISLAND_CATALOG.starter.map((item) => ({ ...item }));
    for (const item of e.indoor) e.inv[item.id] = (e.inv[item.id] || 0) + 1;
  }
  e.wall ??= null; e.floor ??= null;
  e.wear = e.wear || { player: {}, pet: {} }; e.coop = e.coop || {}; e.coop.eggs = e.coop.eggs || []; e.coop.chickens = e.coop.chickens || []; e.land = e.land || {};
  if (!e.land.size) {
    e.land.size = e.land.islet || e.inv.islet ? 4 : 1;
    delete e.land.islet; delete e.inv.islet; // v64's islet became land size 4
    for (const p of e.placed) delete p.w;
  }
  if (!e.day || e.day.date !== today()) e.day = { date: today(), earned: 0, runs: {}, paid: {} };
  e.day.paid = e.day.paid || {}; e.day.runs = e.day.runs || {};
  if (!ecoReady()) return e;
  if (seen !== S) { seen = S; lived = {}; mendIds(S, W); } // what this version doesn't know is put aside first (mend.js)
  const t = today(), fresh = lived.farm !== t; if (fresh) note();
  if (live("jobs", e, t, () => W.POCO_JOBS?.sync(e, t))) changed = true; // first: workers act on each missed day, stepping the farm and fields
  if (live("farm", e, t, () => W.POCO_FARM.sync(e, t))) changed = true;
  if (live("crops", e, t, () => W.POCO_CROPS?.sync(e, t))) changed = true;
  if (live("pets", e, t, () => W.POCO_PETS?.sync(e, t, side()))) { if (settled) save({ quiet: true }); else held = true; } // don't look newer than the cloud before comparing
  if (fresh) print = projection(S); // what the days did by themselves isn't something she did
  return e;
}
/* One part of the missed days. If it fails, the island is exactly as it was before it, and that part rests until the next visit: nothing
   is paid, lost or eaten twice, and everything else goes on. */
let seen = null, lived = {}, print = null;
function live(name, e, t, step) {
  if (lived[name] === "broken") return false;
  const was = lived[name] === t ? null : JSON.stringify(e);
  try { const r = step(); lived[name] = t; return r; } catch (err) {
    console.error("island days: " + name, err); lived[name] = "broken";
    if (was) { for (const k of Object.keys(e)) delete e[k]; Object.assign(e, JSON.parse(was)); }
    return false;
  }
}
/* S.next.did counts how often somebody did something on the island (prints.js). Two copies of the progress that both went on need to know (merge.js). */
let whose = null;
export function note() {
  const S = state.S; if (!S) return; if (whose !== S) { whose = S; print = null; }
  const now = projection(S); if (print !== null && now !== print) S.next.did = (S.next.did || 0) + 1;
  print = now;
}
on("state", () => { print = null; note(); }); on("before:write", note);
/* Called once the cloud copy has been compared (or there is none): write what the missed days changed. */
export function settle() { settled = true; if (state.S?.eco) { eco(); if (changed || held) { changed = held = false; save({ quiet: true }); } } }

/* ---------- carrots ----------
   New work pays well and is never capped: the first finish ever of a word board or of a Geography game, group and mode pays 30-40 (by
   accuracy), and a lesson with new items pays 20-32 plus 3 a new item (up to 8). Anything already finished (a board or game again, a
   review or practice round) pays 1 carrot, once a day per thing. A thing is the side + the board, game or lesson skill. */
export const FIRST_MAX = 40;
const clamp = (x) => Math.max(0, Math.min(1, x));
export const firstPay = (acc) => 30 + Math.round(10 * clamp(acc));
export const lessonPay = (acc, nNew) => 20 + Math.round(12 * clamp(acc)) + 3 * Math.min(8, nNew);
const paidKey = (thing) => side() + ":" + thing;
export const paidToday = (thing) => !!eco().day.paid[paidKey(thing)];
/* Every payment has a name, so that two copies of the progress never add up to one paid twice (merge.js). S.next.pays = [[name, carrots, day, key], ...] */
export function named(name, n, key) {
  const x = state.S?.next; if (!x || !(n > 0)) return;
  x.pays = (x.pays || []).filter((y) => y[0] !== name).concat([key ? [name, n, today(), key] : [name, n, today()]]).slice(-300);
}
on("trophies", ({ list }) => (list || []).forEach((x) => named(`trophy|${side()}|${x.id}`, x.pay)));
on("goal", (x) => { if (x.type === "claim") named(`goal|${side()}|${today()}|${x.id}`, x.n); });
/* how: "first" (first finish ever), "new" (a lesson with nNew new items) or "again" (done before: 1 a day).
   -> { amount, why: "first" | "new" | "again" | "done", total, hatched }, and emits "carrots" */
export function pay(thing, how, acc = 1, nNew = 0) {
  const e = eco(), { day } = e, key = paidKey(thing);
  let amount = 0, why = how;
  if (how === "first") amount = firstPay(acc);
  else if (how === "new") amount = lessonPay(acc, nNew);
  else if (!day.paid[key]) amount = 1;
  else why = "done";
  if (how === "again") day.paid[key] = 1;
  day.runs[key] = (day.runs[key] || 0) + 1;
  named(how === "first" ? `first|${key}` : how === "new" ? `new|${today()}|${key}|${day.runs[key]}` : `again|${today()}|${key}`, amount, key);
  day.earned += amount; e.carrots += amount; e.total += amount;
  let hatched = false; try { hatched = !!(ecoReady() && e.farm && W.POCO_FARM.hatch(e)); } catch (err) { console.error("hatch", err); } // whatever happens there, the round is paid
  save();
  const out = { amount, why, thing, total: e.carrots, hatched };
  emit("carrots", { n: amount, ...out });
  return out;
}
/* A lesson pays for new material when it brought any; a review or practice round is practice. */
export const payLesson = (skill, acc, mode, nNew) => pay("lesson:" + skill, mode !== "practice" && nNew > 0 ? "new" : "again", acc, nNew);
/* What the tag on a button says before playing: { n: 40, isNew: true } | { n: 1 } | { n: 0 } (today's carrot is in). canon: false = a mix, never "first" */
export const payTag = (thing, done, canon) => (!done && canon !== false ? { n: FIRST_MAX, isNew: true } : { n: paidToday(thing) ? 0 : 1, isNew: false });
