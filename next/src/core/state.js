/* The save. S has exactly v90's shape (app.js): everything the remake adds lives under S.next, so an old version, another device or
   the cloud copy can always read it. Never rename, delete or reuse a field.
     localStorage pocoapoco.v1    S as JSON                 (pocoapoco.next.v1 in the preview, see guard.js)
     localStorage pocoapoco.side  "en" | "geo" | "es"       per phone, not in the account
     localStorage pocoapoco.me    "girl" | "boy"            per phone */
import { PREVIEW } from "./mode.js";
import { oldStorage } from "./guard.js";
import { emit, on } from "./bus.js";
import { today, addDays, pad } from "./dates.js";
import { mend } from "./mend.js";
import { keep as aside } from "./copies.js";

export const KEY = "pocoapoco.v1", SIDE_KEY = "pocoapoco.side", ME_KEY = "pocoapoco.me";
export const SIDES = { en: "English", geo: "Geography & History", es: "Spanish" };
export const SKILLS = ["grammar", "translate", "speaking"]; // the three daily lessons
export const ALL_SKILLS = ["vocab", "grammar", "reading", "speaking", "translate"]; // every skill a save has progress for
export const START_LOAD = { vocab: 3, grammar: 3, reading: 1, speaking: 2, translate: 1 }; // new items a lesson, at first

export const state = { S: null };
const get = (k) => localStorage.getItem(k), set = (k, v) => localStorage.setItem(k, v), del = (k) => localStorage.removeItem(k);

/* ---------- side and character ---------- */
let SIDE = null;
export const side = () => SIDE;
export const me = () => (get(ME_KEY) === "boy" ? "boy" : "girl");
export function setMe(v) { set(ME_KEY, v === "boy" ? "boy" : "girl"); emit("me", me()); }
// The first side ever picked sets the character: English gives the girl. It can be changed in settings.
const meDefault = (v) => { if (v && !get(ME_KEY)) set(ME_KEY, v === "en" ? "girl" : "boy"); };
export function storeSide(v) {
  SIDE = SIDES[v] ? v : null;
  if (SIDE) set(SIDE_KEY, SIDE); else del(SIDE_KEY);
  meDefault(SIDE);
}
/* How I look, everywhere: my island, the copy friends visit, live presence. */
export function look() {
  const e = state.S?.eco || {}, w = e.wear || {};
  return { p: me(), pk: e.pets?.active || e.pets?.starter || { geo: "parrot", es: "ajo" }[SIDE] || "bunny", wear: { player: { ...(w.player || {}) }, pet: { ...(w.pet || {}) } } };
}

/* ---------- making and repairing a save ---------- */
export const hoursEvery = (n, from, to) => { const a = []; for (let h = from || 9; h <= (to || 21); h += n) a.push(pad(h) + ":00"); return a; };
export const firstIdx = (content, skill, lvl) => { const i = (content?.[skill] || []).findIndex((x) => x.lvl >= lvl); return i < 0 ? 0 : i; };
const skill0 = (content, k, lvl) => ({ ptr: firstIdx(content, k, lvl), load: START_LOAD[k], good: 0, hist: [] });
/* One language side's progress: the English side's is S itself, the Spanish side's is S.es. */
export function newProg(lvl, content) {
  const p = { started: today(), level: lvl, skills: {}, days: {}, sorted: {}, para: {} };
  ALL_SKILLS.forEach((k) => (p.skills[k] = skill0(content, k, lvl)));
  return p;
}
export const newState = (name, lvl, content) => Object.assign(newProg(lvl, content), { v: 1, settings: { name: name || "", es: true, sound: true, every: 3, times: hoursEvery(3) }, items: {} });
/* A side's progress has every part, each measured with its own side's lessons (so call it once they're loaded). */
export function fixProg(p, content) {
  if (!p || !content) return;
  ["skills", "days", "sorted", "para"].forEach((k) => (p[k] = p[k] || {}));
  ALL_SKILLS.forEach((k) => { p.skills[k] = p.skills[k] ? Object.assign(p.skills[k], { ...skill0(content, k, p.level || 1), ...p.skills[k] }) : skill0(content, k, p.level || 1); });
}
/* What any save needs before the first screen, whatever version wrote it. */
export function repair(S) {
  try { mend(S); } catch (e) { console.error("mend", e); } // damaged parts are put aside, never thrown away
  if (!S.settings || typeof S.settings !== "object") S.settings = { name: "", es: true, sound: true };
  if (!S.settings.every) { S.settings.every = 3; S.settings.times = hoursEvery(3); } // older saves had three fixed times
  if (!Array.isArray(S.settings.times)) S.settings.times = hoursEvery(S.settings.every, S.settings.from, S.settings.to);
  S.items = S.items || {}; S.days = S.days || {}; S.skills = S.skills || {};
  const n = S.next = S.next && typeof S.next === "object" ? S.next : {};
  n.v = n.v || 1; n.open = n.open || {}; // systems opened so far (unlock.js)
  return S;
}
const parts = (o) => (o && typeof o === "object" && !Array.isArray(o) ? ["skills", "items", "days", "eco", "es", "pres", "mem", "settings"].filter((k) => o[k]).length : 0);
/* A save, also a damaged one: what is wrong in it is mended when it is taken over. */
export const isSave = (o) => parts(o) >= 2;
/* Nothing practised yet on any side. */
export const isBlank = (x) => ![x.items, x.days, x.sorted, x.para, (x.pres || {}).items, (x.pres || {}).best, ...["flags", "caps", "capsEu", "capsAf", "a1", "a2", "b1", "b2", "c1", "c2"].map((k) => (x[k] || {}).bests)].some((o) => o && Object.keys(o).length)
  && !(x.flags || {}).best && (!x.es || isBlank(x.es));
/* The open side's progress. */
export const P = () => (SIDE === "es" ? state.S?.es : state.S);

/* ---------- reading and writing ---------- */
export const parse = (j) => { try { const o = JSON.parse(j); return parts(o) ? o : null; } catch (e) { return null; } };
/* The preview's one copy of the real progress, made the first time it opens. force: throw the preview's progress away and copy again. */
export function copyReal(force) {
  if (!PREVIEW || (!force && get("pocoapoco.copied"))) return false;
  const j = oldStorage.getItem(KEY);
  if (j && (force || !get(KEY))) set(KEY, j);
  [SIDE_KEY, ME_KEY].forEach((k) => { const v = oldStorage.getItem(k); if (v && (force || !get(k))) set(k, v); });
  set("pocoapoco.copied", new Date().toISOString());
  return !!j;
}
export function load() {
  copyReal();
  SIDE = SIDES[get(SIDE_KEY)] ? get(SIDE_KEY) : null; meDefault(SIDE);
  const j = get(KEY), S = parse(j);
  raw = j; before = []; full = false;
  if (j && !S) aside("broken", j); // unreadable: keep it aside rather than writing over it
  if (S && !PREVIEW && !get("pocoapoco.before-next") && aside("before-next", j)) set("pocoapoco.before-next", "1"); // the last save the old game wrote
  state.S = S && repair(S);
  if (S?.next.aside && !get("pocoapoco.damaged") && aside("damaged", j)) set("pocoapoco.damaged", "1"); // the text as it was, too
  return state.S;
}
/* raw: the text this page last read or wrote. If something else is there now, another tab wrote it: `meet` (tabs.js) brings the two together.
   full: the phone has no room. The game goes on from memory, says so ("save:failed", then "save:ok"), and the account still gets everything. */
let raw = null, before = [], full = false, meet = null; // before: the last few texts, newest first. Two tabs can write in the same moment, and what both grew from is one of these
export const isFull = () => full, pending = () => !!timer, meeting = (fn) => { meet = fn; };
function write() {
  const j = JSON.stringify(state.S);
  let ok = set(KEY, j) !== false;
  if (!ok) { if (get("pocoapoco.base")) { del("pocoapoco.base"); ok = set(KEY, j) !== false; } } // what the account had last (cloud.js) can be asked for again
  if (ok) { if (raw !== null && raw !== j) before = [raw, ...before].slice(0, 4); raw = j; }
  if (ok === full) { full = !ok; emit(ok ? "save:ok" : "save:failed"); }
  return ok;
}
let timer = 0, acted = typeof document === "undefined"; // acted: she has touched, typed or answered something since the page opened or came back to the front
/* Say that S changed. It's written a moment later, all changes at once; flush() writes now.
   savedAt says that this copy went on since the account last saw it, so it only moves for what the player does: an old copy that is only opened must
   never look newer than what another phone saved. This is the one place that decides it. Until she has touched something nothing moves it, whoever
   saves. After that, what the game notes by itself (missed days on the farm, today's favours, an event it told) says so: save({ quiet: true }). It is
   kept here and sent along with her next change. Whatever could be hers is never quiet. */
export function save({ quiet = false } = {}) {
  if (!state.S) return;
  if ((acted && !quiet) || !state.S.savedAt) state.S.next.by = state.S.savedAt = Math.max(Date.now(), (state.S.savedAt || 0) + 1); // later than the copy it grew from, even if that phone's clock runs ahead
  if (!timer) timer = setTimeout(flush, 250);
  emit("save", state.S);
}
export function flush() {
  if (!timer) return;
  clearTimeout(timer); timer = 0;
  if (!state.S) return;
  emit("before:write");
  const there = get(KEY);
  if (raw !== null && there !== null && there !== raw) {
    const S = meet ? meet([raw, ...before], there, state.S) : null;
    if (S) swap(S); else aside("tab", there);
  }
  write();
}
/* Other contents in the same object: whoever holds S (a lesson that is on) goes on with it. */
function swap(S) { const o = state.S; if (S === o) return; for (const k of Object.keys(o)) delete o[k]; Object.assign(o, repair(S)); emit("state", o); }
/* Another tab's newer text, when this one has nothing to say. */
export function adopt(j) { const S = parse(j); if (!S || !state.S) return; clearTimeout(timer); timer = 0; swap(S); before = [raw, ...before].slice(0, 4); raw = j; }
export function forget() { clearTimeout(timer); timer = 0; state.S = null; raw = null; before = []; }
/* Take over another copy of the progress (the cloud's, a pasted backup). keep: don't count it as a new change. */
export function replace(S, { keep = false } = {}) {
  state.S = S ? repair(S) : null;
  clearTimeout(timer); timer = 0;
  if (!S) { del(KEY); raw = null; before = []; } else { if (!keep) S.next.by = S.savedAt = Math.max(Date.now(), (S.savedAt || 0) + 1); write(); }
  if (S) emit("state", S); // no save (signed out): the welcome screen comes next, nobody has anything to draw
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (document.hidden) { flush(); acted = false; } });
  const hers = () => { acted = true; };
  for (const e of ["pointerdown", "keydown", "click", "input", "change"]) document.addEventListener(e, hers, { capture: true, passive: true });
  for (const e of ["answer", "round:end"]) on(e, () => { hers(); save(); }); // spoken: a lesson can go on without a finger
  addEventListener("pagehide", flush);
}

/* ---------- days in a row ---------- */
/* Days with a finished Geography round. Rounds older than S.geo.days are recovered from the dates saved with their scores, as in v90. */
export function geoDays(S = state.S) {
  const s = S || {}, d = { ...(s.geo || {}).days }, add = (k) => { if (k) d[k] = d[k] || 1; };
  Object.values((s.pres || {}).items || {}).forEach((x) => add(x?.last));
  [s.pres?.best, s.flags?.bests, s.caps?.bests, s.capsEu?.bests, s.capsAf?.bests].forEach((b) => Object.values(b || {}).forEach((x) => add(x?.at)));
  return d;
}
export function streak(days = P()?.days) {
  days = days || {};
  let n = 0, d = today();
  if (!days[d]) d = addDays(d, -1);
  while (days[d]) { n++; d = addDays(d, -1); }
  return n;
}
export function bestStreak(days = P()?.days) {
  let best = 0, run = 0, prev = null;
  Object.keys(days || {}).sort().forEach((k) => { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; });
  return best;
}
