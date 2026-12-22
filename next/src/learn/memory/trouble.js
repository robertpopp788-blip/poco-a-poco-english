/* The Trouble board: the ones you keep missing, on their own. v90's rules and saved shape (geo.js "TROUBLE BOARDS"):
     S.trouble[key] = { ids: ["Alabama", ...], run: { Alabama: 2 } }   run = right on the first try, in a row, on this board
   GRAD right in a row and an item may graduate; it leaves only when the learner takes it off. A round is practice: 1 carrot a day,
   never a best score. v90 had boards for capitals; presidents, flags and both word sides use the same shape under new keys. */
export const GRAD = 3;
const box = (S, key) => ((S && S.trouble) || {})[key] || {};
const rec = (S, key) => { const t = (S.trouble = S.trouble || {}), x = (t[key] = t[key] || {}); x.ids = x.ids || []; x.run = x.run || {}; return x; };

export const ids = (S, key) => (box(S, key).ids || []).slice();
export const has = (S, key, id) => (box(S, key).ids || []).includes(id);
export const run = (S, key, id) => (box(S, key).run || {})[id] || 0;
export const ready = (S, key) => ids(S, key).filter((id) => run(S, key, id) >= GRAD);
export function add(S, key, list) {
  const x = rec(S, key), fresh = list.filter((id, i) => !x.ids.includes(id) && list.indexOf(id) === i);
  fresh.forEach((id) => { x.ids.push(id); x.run[id] = 0; });
  if (!x.ids.length) delete S.trouble[key];
  return fresh.length;
}
export function remove(S, key, list) {
  const x = rec(S, key), had = x.ids.length;
  x.ids = x.ids.filter((id) => !list.includes(id));
  list.forEach((id) => delete x.run[id]);
  const n = had - x.ids.length;
  if (!x.ids.length) delete S.trouble[key];
  return n;
}
/** One first-try answer in a trouble round. Only items on the board count. Returns the run. */
export function seen(S, key, id, ok) {
  if (!has(S, key, id)) return 0;
  const x = rec(S, key);
  return (x.run[id] = ok ? (x.run[id] || 0) + 1 : 0);
}

/* Which board a memory item belongs to, and back. Capitals keep v90's ids (the state or country's name). */
const CAPS = { "cu:": "caps:us", "ce:": "caps:eu", "ca:": "caps:af" };
export const boardOf = (memId) => {
  const k = CAPS[memId.slice(0, 3)];
  if (k) return [k, memId.slice(3)];
  if (memId.startsWith("we:")) return ["words:en", memId];
  if (memId.startsWith("ws:")) return ["words:es", memId];
  if (memId.startsWith("f:")) return ["flags", memId.slice(2)];
  return ["pres", memId];
};
const PRE = { "caps:us": "cu:", "caps:eu": "ce:", "caps:af": "ca:", flags: "f:" };
export const memIdOf = (key, id) => (PRE[key] || "") + id;
export const BOARDS = { en: ["words:en"], es: ["words:es"], geo: ["caps:us", "caps:eu", "caps:af", "flags", "pres"] };
export const isTrouble = (S, memId) => { const [k, id] = boardOf(memId); return has(S, k, id); };
