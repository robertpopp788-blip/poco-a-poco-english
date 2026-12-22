/* The small questions you meet while walking: the statues on Presidents' Walk.
   No drawing and no saving here. Everybody gets the same ones all day; tomorrow there are others.
   A question: { clue, help?, options: [...], right: "one of them", after: { head, text?, pic?, table? } }.  `geo` is content.get("geo"). */

/* The same row of numbers for the same words */
export function dice(seed) {
  let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = (h + 0x9e3779b9) | 0; let x = Math.imul(h ^ (h >>> 16), 2246822507); x = Math.imul(x ^ (x >>> 13), 3266489909); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
}
export const mixed = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const ordinal = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
export const portrait = (name) => "pics/" + name.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").trim().replace(/ +/g, "-") + ".jpg";

/* ---------- presidents: six statues a day, one from each stretch of history ---------- */
export function statues(geo, day) {
  const r = dice("walk" + day), list = geo.presidents, n = list.length, out = [], names = new Set();
  for (let i = 0; i < 6; i++) { let k; do k = Math.floor((i + r()) * n / 6); while (names.has(list[k][0])); names.add(list[k][0]); out.push(k); }
  return mixed(out, r);
}
/* The name is on the stone, so the question is about the one who stands there. */
export function about(geo, k, seed) {
  const list = geo.presidents, [name, years, , clue] = list[k], r = dice("about" + seed + k), near = [];
  for (let d = 1; near.length < 6; d++) for (const j of [k - d, k + d]) if (list[j] && list[j][0] !== name && !near.includes(list[j][3])) near.push(list[j][3]);
  return { clue: `I'm ${name}. Which one is about me?`, right: clue, options: mixed([clue, ...mixed(near, r).slice(0, 3)], r), after: { head: name, text: `${ordinal(k + 1)} president, ${years}`, pic: portrait(name) } };
}
