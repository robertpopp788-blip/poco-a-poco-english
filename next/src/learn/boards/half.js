/* Boards and maps left half way: S.next.half[side] = { [name]: kept }, so they wait on the device like the rest of her progress. From the first
   tile won until it is finished, or started over; the newest few, for two weeks. Rounds of only some items (missed ones, the Trouble board,
   bit by bit) are short and different every time: they aren't kept.
     name   the board, the way it is played and its level: easy and hard are two boards
     kept   { x: what last.js shows of it, params, hard, total, q: [[id, tries, bad, seen]] what is still to come, in order,
              won: [[id, first try]], cells, packs: where the tiles were, best: the longest streak, marks: the garland, slip, secs: played so far, at }
   Fair: the tries of a question that was missed are kept, the clock goes on from where it was, and only the end of a round pays (report.js). */
import app from "../../core/app.js";
const KEEP = 6, DAYS = 14;

export const nameOf = (o) => [o.set, o.params.id || "", o.params.n || "", (o.params.groups || []).join("+"), o.mode].join("|");
export const halfName = (last, hard) => nameOf(last) + (hard ? "|hard" : "");
const list = (x) => Array.isArray(x);
/* Whole, and still to be trusted */
const sound = (h) => !!h && typeof h === "object" && list(h.q) && list(h.won) && h.won.length > 0 && h.q.length + h.won.length === h.total && h.q.every(list) && h.won.every(list) && !!h.x?.title && !!h.params && Date.now() - h.at < DAYS * 864e5;
const shelf = (make, k = app.side) => { const S = app.S; if (!S) return {}; const n = (S.next = S.next || {}); if (!n.half || typeof n.half !== "object") { if (!make) return {}; n.half = {}; } if (!n.half[k] || typeof n.half[k] !== "object") { if (!make) return {}; n.half[k] = {}; } return n.half[k]; };
/* What the lists show of it, and how it opens again */
export const brief = (o) => { const { only, resume, hard, ...params } = o.params; return { x: { set: o.set, mode: o.mode, title: o.title, titleEs: o.titleEs || "", pics: (o.pics || []).filter(Boolean).slice(0, 3) }, params }; };

export const half = (name) => { const h = shelf()[name]; return sound(h) ? h : null; };
/* Newest first: [{ name, ...kept, done }] */
export const halves = () => Object.entries(shelf()).filter(([, h]) => sound(h)).map(([name, h]) => ({ name, ...h, done: h.won.length })).sort((a, b) => b.at - a.at);
export const params = (h) => ({ ...h.params, set: h.x.set, mode: h.x.mode, hard: h.hard, resume: true });
export function keep(name, h, side) { // side: where it was opened; the player may be on the way to another one
  if (!app.S) return; const s = shelf(true, side); s[name] = { ...h, at: Date.now() };
  Object.keys(s).sort((a, b) => (s[b]?.at || 0) - (s[a]?.at || 0)).forEach((k, i) => { if (i >= KEEP || !sound(s[k])) delete s[k]; });
  app.save();
}
export function drop(name) { const s = shelf(); if (s[name]) { delete s[name]; app.save(); } }
