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
/* The same text as KEY, which only this game writes. v90 shares KEY and knows nothing of what was done since it was opened: when the two differ, it wrote there. */
const OWN = "pocoapoco.own", OWNER = "pocoapoco.owner", SESSION = "pocoapoco.session";
export const SIDES = { en: "English", geo: "Geography & History", es: "Spanish" };
export const SKILLS = ["grammar", "translate", "speaking"]; // the three daily lessons
export const ALL_SKILLS = ["vocab", "grammar", "reading", "speaking", "translate"]; // every skill a save has progress for
export const START_LOAD = { vocab: 3, grammar: 3, reading: 1, speaking: 2, translate: 1 }; // new items a lesson, at first

export const state = { S: null };
const get = (k) => localStorage.getItem(k), set = (k, v) => localStorage.setItem(k, v), del = (k) => localStorage.removeItem(k);

/* A name for this device, made up here; it says nothing about anybody. */
let dev = "";
export const device = () => { dev = dev || get("pocoapoco.device") || ""; if (!dev) set("pocoapoco.device", (dev = Math.random().toString(36).slice(2, 8))); return dev; };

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
/* Half an emoji (v90 cut names at 22 characters, wherever that was) stands in the text as \ud83d alone. The database can't read a save with one, so they go. */
const HALF = /\\\\|\\ud[89ab][0-9a-f]{2}\\ud[c-f][0-9a-f]{2}|\\ud[89a-f][0-9a-f]{2}/gi;
export const whole = (j) => (typeof j === "string" && /\\ud[89a-f]/i.test(j) ? j.replace(HALF, (m) => (m.length === 6 ? "" : m)) : j);
/* A name of n characters at most, never cut in the middle of one. */
export function cut(s, n) {
  const l = globalThis.Intl?.Segmenter ? [...new Intl.Segmenter().segment(String(s ?? ""))].map((x) => x.segment) : Array.from(String(s ?? "")); let out = "";
  for (const c of l) { if (out.length + c.length > n) break; if (!/^[\ud800-\udfff]$/.test(c)) out += c; }
  return out;
}
export const parse = (j) => { try { const o = JSON.parse(whole(j)); return parts(o) ? o : null; } catch (e) { return null; } };
/* The preview's one copy of the real progress, made the first time it opens. force: throw the preview's progress away and copy again. */
export function copyReal(force) {
  if (!PREVIEW || (!force && get("pocoapoco.copied"))) return false;
  const j = oldStorage.getItem(KEY);
  if (j && (force || !get(KEY))) { set(KEY, j); del(OWN); }
  [SIDE_KEY, ME_KEY].forEach((k) => { const v = oldStorage.getItem(k); if (v && (force || !get(k))) set(k, v); });
  set("pocoapoco.copied", new Date().toISOString());
  return !!j;
}
export function load() {
  copyReal();
  SIDE = SIDES[get(SIDE_KEY)] ? get(SIDE_KEY) : null; meDefault(SIDE);
  let j = get(KEY); const own = get(OWN);
  raw = j; before = []; full = false; foreign = false;
  if (own && own !== j) { // somebody else wrote here since: an old page of v90 that was still open, or v90 after going back to it
    let who = null; try { who = JSON.parse(get(SESSION))?.id || null; } catch (e) { /* nobody */ }
    const whose = get(OWNER) || null;
    if (!j || !parse(own) || (whose && who !== whose)) { // signed out there, or somebody else signed in: what was here waits for its owner
      if (parse(own)) aside("lost", own, whose);
      del(OWN); if (whose && who !== whose) who ? set(OWNER, who) : del(OWNER);
    }
    else { foreign = true; raw = j = own; } // this game's own progress goes on, and the first write brings the other one in (tabs.js)
  }
  const S = parse(j);
  if (j && !S) aside("broken", j); // unreadable: keep it aside rather than writing over it
  if (S && !PREVIEW && !get("pocoapoco.before-next") && aside("before-next", j)) set("pocoapoco.before-next", "1"); // the last save the old game wrote
  state.S = S && repair(S);
  if (S?.next.aside && !get("pocoapoco.damaged") && aside("damaged", j)) set("pocoapoco.damaged", "1"); // the text as it was, too
  return state.S;
}
/* raw: the text this page last read or wrote. If something else is there now, another tab wrote it: `meet` (tabs.js) brings the two together.
   full: the phone has no room. The game goes on from memory, says so ("save:failed", then "save:ok"), and the account still gets everything. */
let raw = null, before = [], full = false, meet = null, foreign = false; // before: the last few texts, newest first. Two tabs can write in the same moment, and what both grew from is one of these
/* visited: somebody else wrote here while this game was closed. The next flush() brings it in. */
export const visited = () => foreign, texts = () => [raw, ...before];
let left = null; // left(): another tab signed out, or somebody else in: this page is on its way out and writes nothing more (cloud.js)
export const leaving = (fn) => { left = fn; }, away = () => !!left?.();
export const isFull = () => full, pending = () => !!timer, meeting = (fn) => { meet = fn; };
function write() {
  const j = whole(JSON.stringify(state.S));
  let ok = set(KEY, j) !== false;
  if (!ok && get(OWN)) { del(OWN); ok = set(KEY, j) !== false; } // no room for both
  if (!ok) { if (get("pocoapoco.base")) { del("pocoapoco.base"); ok = set(KEY, j) !== false; } } // what the account had last (cloud.js) can be asked for again
  if (ok) { if (set(OWN, j) === false) del(OWN); if (raw !== null && raw !== j) before = [raw, ...before].slice(0, 4); raw = j; }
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
  if ((acted && !quiet) || !state.S.savedAt) {
    if (state.S.next.by !== state.S.savedAt) state.S.next.did = (state.S.next.did || 0) + 1; // v90 saved it last, and marks nothing: it may have done something on the island
    state.S.next.by = state.S.savedAt = Math.max(Date.now(), (state.S.savedAt || 0) + 1); // later than the copy it grew from, even if that phone's clock runs ahead
  }
  if (!timer) timer = setTimeout(flush, 250);
  emit("save", state.S);
}
export function flush() {
  if (!timer) { const t = get(KEY); if (!state.S || t === null || t === raw) return; } // nothing to say, but another tab's text lies there that this one hasn't taken over (it stood in a lesson): nothing is decided on old progress
  clearTimeout(timer); timer = 0;
  if (!state.S || left?.()) return;
  emit("before:write");
  const there = get(KEY);
  if (there !== null && there !== raw) { // raw is null for a page at the welcome screen: another one has started since
    const S = meet ? meet(texts(), there, state.S) : null;
    if (S) { swap(S); before = [there, ...before]; } else aside("tab", there);
  }
  foreign = false;
  write();
}
/* Other contents in the same object: whoever holds S (a lesson that is on) goes on with it. */
function swap(S) { const o = state.S; if (S === o) return; for (const k of Object.keys(o)) delete o[k]; Object.assign(o, repair(S)); emit("state", o); }
/* Another tab's newer text, when this one has nothing to say. */
export function adopt(j) { if (left?.()) return; const S = parse(j); if (!S || !state.S) return; clearTimeout(timer); timer = 0; swap(S); before = [raw, ...before].slice(0, 4); raw = j; if (get(KEY) === j && set(OWN, j) === false) del(OWN); } // a page that slept hears old news first: what is there by now may be newer
/* A text of another tab that this one's took the place of in the same moment. */
export function bring(j) { if (!state.S || left?.()) return; const S = meet?.(texts(), j, state.S); if (S) swap(S); before = [j, ...before].slice(0, 4); save({ quiet: true }); flush(); }
export function forget() { if (get(KEY) === null) del(OWN); clearTimeout(timer); timer = 0; state.S = null; raw = null; before = []; }
/* Take over another copy of the progress (the cloud's, a pasted backup). keep: don't count it as a new change. */
export function replace(S, { keep = false } = {}) {
  if (left?.()) return;
  const there = get(KEY); if (there !== null && there !== raw) aside("tab", there); // another tab wrote a moment ago
  state.S = S ? repair(S) : null;
  clearTimeout(timer); timer = 0;
  if (!S) { del(KEY); del(OWN); raw = null; before = []; } else { if (!keep) S.next.by = S.savedAt = Math.max(Date.now(), (S.savedAt || 0) + 1); write(); }
  if (S) emit("state", S); // no save (signed out): the welcome screen comes next, nobody has anything to draw
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (document.hidden) { flush(); acted = false; } });
  const hers = () => { acted = true; };
  for (const e of ["pointerdown", "keydown", "click", "input", "change"]) document.addEventListener(e, hers, { capture: true, passive: true });
  for (const e of ["answer", "round:end", "farewell"]) on(e, () => { hers(); save(); }); // spoken: a lesson can go on without a finger; a goodbye is watched to its end (life/farewell.js)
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
