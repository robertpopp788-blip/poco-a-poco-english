/* Boards and maps left half way: S.next.half = { [side]: { [name]: kept }, done: [id] }, so they wait on the device like the rest of her progress. From the first
   tile won until it is finished, or started over; the newest few, for two weeks. Rounds of only some items (missed ones, the Trouble board,
   bit by bit) are short and different every time: they aren't kept.
     name   the board, the way it is played and its level: easy and hard are two boards
     kept   { id: made up when the board was begun, x: what last.js shows of it, params, hard, total, q: [[id, tries, bad, seen]] what is still to come, in order,
              won: [[id, first try]], cells, packs: where the tiles were, best: the longest streak, marks: the garland, slip, secs: played so far, at }
     done   the ids of those that were finished or started over, the newest: another device that still has one lets it go (core/merge.js), however far it
            went on with it. Two devices with the same one: the farther one stays. core/mend.js throws out what is damaged or far too big
   Fair: the tries of a question that was missed are kept, the clock goes on from where it was, and only the end of a round pays (report.js). */
import app from "../../core/app.js";
const KEEP = 6, DAYS = 14, DONE = 60;

export const nameOf = (o) => [o.set, o.params.id || "", o.params.n || "", (o.params.groups || []).join("+"), o.mode].join("|");
export const halfName = (last, hard) => nameOf(last) + (hard ? "|hard" : "");
const list = (x) => Array.isArray(x), over = (id) => { const d = app.S?.next?.half?.done; return !!id && list(d) && d.includes(id); };
export const newId = () => Math.random().toString(36).slice(2, 10);
/* Whole, and still to be trusted */
const sound = (h) => !!h && typeof h === "object" && list(h.q) && list(h.won) && h.won.length > 0 && h.q.length + h.won.length === h.total && h.q.every(list) && h.won.every(list) && [h.cells, h.packs, h.marks].every((x) => x == null || list(x)) && !!h.x?.title && list(h.x.pics) && !!h.params && !over(h.id) && Date.now() - h.at < DAYS * 864e5;
const shelf = (make, k = app.side) => { const S = app.S; if (!S) return {}; const n = (S.next = S.next || {}); if (!n.half || typeof n.half !== "object") { if (!make) return {}; n.half = {}; } if (!n.half[k] || typeof n.half[k] !== "object") { if (!make) return {}; n.half[k] = {}; } return n.half[k]; };
/* What the lists show of it, and how it opens again */
export const brief = (o) => { const { only, resume, hard, ...params } = o.params; return { x: { set: o.set, mode: o.mode, title: o.title, titleEs: o.titleEs || "", pics: (o.pics || []).filter(Boolean).slice(0, 3) }, params }; };

export const half = (name) => { const h = shelf()[name]; return sound(h) ? h : null; };
/* Newest first: [{ name, ...kept, done }] */
export const halves = () => Object.entries(shelf()).filter(([, h]) => sound(h)).map(([name, h]) => ({ name, ...h, done: h.won.length })).sort((a, b) => b.at - a.at);
export const params = (h) => ({ ...h.params, set: h.x.set, mode: h.x.mode, hard: h.hard, resume: true });
export function keep(name, h, side) { // side: where it was opened; the player may be on the way to another one
  if (!app.S || over(h.id)) return; const s = shelf(true, side); s[name] = { ...h, at: Date.now() }; // over: finished on another device while it lay open here
  Object.keys(s).sort((a, b) => (s[b]?.at || 0) - (s[a]?.at || 0)).forEach((k, i) => { if (i >= KEEP || !sound(s[k])) delete s[k]; });
  app.save();
}
/* Finished, or started over. id: also when nothing of it is kept here any more */
export function drop(name, id) {
  if (!app.S) return; const s = shelf(), ids = [s[name]?.id, id].filter((x) => x && !over(x)); if (!s[name] && !ids.length) return;
  shelf(true); const h = app.S.next.half; h.done = [...(list(h.done) ? h.done : []), ...new Set(ids)].slice(-DONE); delete s[name]; app.save();
}
