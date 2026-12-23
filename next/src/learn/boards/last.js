/* The boards played last on this side, newest first, each ready to start with one press.

     lastBoards(3)  -> [{ id, set, mode, title, titleEs, way, wayEs, icon, pics, wide, hard, best, done, at, go }]
        title "Europe", titleEs                 way  "Find the flag", wayEs: how it was played        icon  the way's icon
        pics  up to three pictures (urls), [] when the board has none; wide: true for flags (show them whole, never cropped)
        hard  the level it will start at: the switch of its kind (level.js)       best  level.js's { pct, label, hard } at that level, or null
        half  left half way: { done, total }, else null. These come first, and go on where they were
        at    when it was played (ms)            go    app.go(...x.go) plays it again
   Kept in S.next.boards[side], from the first tile won. A save that has none yet starts from the dates of its best scores. */
import app from "../../core/app.js";
import * as pr from "../../core/progress.js";
import { bestLabel, isHard, oneLevel } from "./level.js";
import { way } from "./ways.js";
import { played } from "../geo/steps.js";
import { halves, nameOf, params as goOn } from "./half.js";
const KEEP = 8;

/* o = { set, mode, title, titleEs, pics: [path], params, bests, key }     key: the name of its best score without ":hard" */
export function remember(o) {
  const n = (app.S.next = app.S.next || {}), all = (n.boards = n.boards || {}), id = nameOf(o);
  const { hard, only, resume, ...params } = o.params, pct = (k) => (o.bests[k] ? { pct: o.bests[k].pct, secs: o.bests[k].secs } : null);
  const x = { id, set: o.set, mode: o.mode, title: o.title, titleEs: o.titleEs || "", pics: (o.pics || []).filter(Boolean).slice(0, 3), params: { ...params, set: o.set, mode: o.mode }, easy: pct(o.key), hard: pct(o.key + ":hard"), at: Date.now() };
  all[app.side] = [x, ...(all[app.side] || []).filter((y) => y.id !== id)].slice(0, KEEP); app.save();
}
const show = (x) => {
  const flat = oneLevel(x.set, x.mode), hard = !flat && (x.half ? x.half.hard : isHard(x.set)), b = hard ? x.hard : x.easy, w = way(x.set, x.mode);
  return { id: x.id, set: x.set, mode: x.mode, title: x.title, titleEs: x.titleEs, way: w.title, wayEs: w.titleEs, icon: w.icon, pics: x.pics.map(app.asset), wide: x.set === "flags", hard, best: b ? { ...b, hard: flat ? null : hard, label: bestLabel(b.pct, flat ? null : hard) } : null, done: !!(x.easy || x.hard), at: x.at, half: x.half ? { done: x.half.done, total: x.half.total } : null, go: x.half ? ["board", goOn(x.half)] : ["board", { ...x.params, hard }] };
};
export function lastBoards(n = 3) {
  if (!app.S) return [];
  // The ones left half way come first, to go on with
  const all = app.S.next?.boards?.[app.side] || [], open = halves().map((h) => ({ ...(all.find((x) => h.name.replace(/\|hard$/, "") === x.id) || {}), ...h.x, id: h.name.replace(/\|hard$/, ""), at: h.at, half: h }));
  const mine = [...open, ...all.filter((x) => !open.some((y) => y.id === x.id))], out = mine.slice(0, n);
  if (out.length < n) { let old = []; try { old = app.side === "geo" ? played() : words(); } catch (e) { console.error("last boards", e); } old.sort((a, b) => b.at - a.at).forEach((x) => { if (out.length < n && !out.some((y) => y.set === x.set && y.mode === x.mode && y.title === x.title)) out.push(x); }); }
  return out.map(show);
}
const time = (d) => (d ? new Date(d + "T12:00").getTime() : 0);
/* Word boards with a score from before this list was kept */
function words() {
  if (!app.content.now()) return [];
  const es = app.side === "es", out = [];
  for (const B of pr.allBoards()) {
    const bests = (app.P()?.[pr.boardId(B)] || {}).bests; if (!bests) continue;
    for (const mode of ["tap", "one"]) {
      const easy = bests[pr.boardKey(B, false, mode)] || null, hard = bests[pr.boardKey(B, true, mode)] || null; if (!easy && !hard) continue;
      out.push({ id: `old|${pr.boardThing(B)}|${mode}`, set: "words", mode, ...boardName(B), pics: boardPics(B), params: { set: "words", id: es ? pr.boardId(B) : B.key, n: B.n || 1, mode }, easy, hard, at: Math.max(time(easy?.at), time(hard?.at)) });
    }
  }
  return out;
}
/* "B1 Work": the level and what the board is about */
export function boardName(B) {
  const K = B.key.toUpperCase(), first = /drawings|dibujos/i.test(String(B.about || "")) || !(B.theme || B.n);
  return { title: `${K} ${first ? "First words" : String(B.about || "").split(" · ")[0]}`, titleEs: first ? `${K} Primeras palabras` : B.aboutEs ? `${K} ${B.aboutEs}` : "" };
}
export const boardPics = (B) => (B.plain ? [] : B.pics || B.list.filter((w) => w.pic).slice(0, 3).map((w) => w.pic));
