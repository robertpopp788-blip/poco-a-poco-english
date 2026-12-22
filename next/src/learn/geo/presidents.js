/* The presidents on the boards: find each one's number, or type them all in order or at random. */
import * as D from "./data.js";
import * as G from "./state.js";
import { shuffle } from "../boards/score.js";
import { app, esc, asset, seen } from "../boards/deps.js";
import { board } from "../boards/board.js";
import { play } from "../boards/play.js";
import { finish, go } from "./report.js";

export const presPeek = (p) => ({ img: D.presPic(p), kicker: `${D.ordinal(p.n)} president`, title: p.name, sub: p.yrs + (p.party === "None" ? "" : ` · ${p.party}`), text: esc(p.clue), say: p.name });
const short = (p) => D.surname(p.name);
const front = (p) => `<b class="bd-num">${p.n}</b>`;
const face = (p, { tw, th }) => `<span class="bd-face"><img src="${asset(D.presPic(p))}" alt="" draggable="false">${tw >= 92 ? `<span class="cap">${esc(tw >= 140 ? p.name : short(p))}${th >= 150 ? `<small>${esc(p.yrs)}</small>` : ""}</span>` : ""}<b class="n">${p.n}</b></span>`;
// The faces are downloaded when a board opens, so each is there the moment it's needed
const pics = {}, preload = (list) => list.forEach((p) => { const u = asset(D.presPic(p)); if (!pics[u]) { const im = (pics[u] = new Image()); im.onerror = () => delete pics[u]; im.src = u; } });
const base = (list, hard) => ({
  kind: "pres", hard, cells: list, front, open: face, peek: presPeek, alt: (p, won) => (won ? `${p.n}, ${p.name}` : `Number ${p.n}`),
  tone: (p) => (list.length > 12 ? 1 + Math.min(3, Math.floor((p.n - 1) / 12)) : 0), // each dozen its own shade of paper
  tile: { ratio: 0.8, minW: 44, minH: 48, tall: 1.3, roomy: 104 }
});
/* The next range not finished yet, else all 47, else typing them. */
function onward(range) {
  const best = G.PS().best, i = D.RANGES.findIndex(([a, b]) => `${a}-${b}` === range), all = `1-${D.PRES.length}`;
  const to = (id, label, more) => ({ title: label, go: () => go({ set: "presidents", id, ...more }) });
  if (range === all) return best.type ? null : to(all, "Now type them all", { mode: "order" });
  const n = D.RANGES[i + 1] || D.RANGES.find(([a, b]) => !best[`${a}-${b}`]);
  return n && !best[n.join("-")] ? to(n.join("-"), `Next: ${n[0]} to ${n[1]}`) : best[all] ? null : to(all, `All ${D.PRES.length}`);
}

/* params: { id: "1-12", mode: "find" | "order" | "random", hard, only: [ids] } */
export function open(params) {
  const mode = params.mode || "find", hard = !!params.hard, all = `1-${D.PRES.length}`, range = params.id || all, [from, to] = range.split("-").map(Number), type = mode !== "find";
  const only = params.only && new Set(params.only), list = D.PRES.filter((p) => p.n >= from && p.n <= to), pool = only ? list.filter((p) => only.has(p.id)) : list, full = range === all;
  const key = (type ? (mode === "random" ? "rand" : "type") + (full ? "" : ":" + range) : range) + (hard ? ":hard" : "");
  const title = only ? "Presidents to practise" : type ? (mode === "random" ? "Presidents, any order" : "Presidents, in order") : full ? "All the presidents" : `Presidents ${from} to ${to}`, missed = new Set();
  preload(pool);
  const g = Object.assign(base(only && !type ? list : pool, hard), {
    mode: type ? "type" : "find", queue: mode === "order" ? pool.slice() : shuffle(pool), title, jumps: mode === "random", id: (p) => p.id,
    seen: (p, ok) => { if (!ok) missed.add(p); G.presBoardRecord(p, ok); seen("pres", p.id, { ok, easy: !type }); }
  });
  Object.assign(g, type ? {
    ask: (p) => ({ label: hard ? "Hard: the names don't stay" : "Who was the", main: `${D.ordinal(p.n)} president` }), ph: "Type his name",
    judge: (v, p) => { const r = D.presNumbered(v, p); return { r, msg: r === "close" ? `Close enough: <b>${esc(p.name)}</b>` : r === "ok" && D.flat(v) !== D.flat(p.name) ? `Right! <b>${esc(p.name)}</b>` : "" }; },
    was: (p) => `The ${D.ordinal(p.n)} was <b>${esc(p.name)}</b>.`, start: "His last name is enough. Press Enter to check.",
    voice: { match: (v, p) => D.presHeard(v, p, true), name: (p) => p.name, ask: "Say his name. You can also say “show me”.", on: !!G.PS().voice, set: (on) => { G.PS().voice = on; app.save(); } }
  } : {
    ask: (p, { won }) => { const same = g.cells.filter((x) => x.name === p.name), again = same.some((x) => won.has(x)); return { label: "Where is", main: esc(p.name) + (same.length > 1 ? ` <span class="also">${again ? "his other term" : "he served twice: either term"}</span>` : "") }; },
    // Cleveland and Trump have two numbers: either one is right, until it's taken
    same: (c, p, isOpen) => (c.name !== p.name ? false : isOpen ? `He's already at ${c.n}. Find his other term.` : true),
    named: (c) => `Not ${c.n}.`, keys: { type: "number", of: (p) => String(p.n) }, start: "Press his number."
  });
  return play({ id: "pres:" + key, title, total: pool.length, view: board(g), finish: finish({
    game: "pres", key, bests: G.PS().best, thing: "pres:" + key, real: !only, again: () => go(params),
    missed: () => [...missed].map((p) => ({ id: p.id, text: `${p.n}. ${p.name}`, sub: `${p.yrs} · ${p.clue}`, say: p.name })), practise: (ids) => go({ ...params, only: ids }),
    next: only ? { title: "The whole board", go: () => go({ ...params, only: undefined }) } : onward(range)
  }) });
}
