/* The presidents on the boards: find each one's number, or type them all in order or at random. */
import * as D from "./data.js";
import * as G from "./state.js";
import { shuffle } from "../boards/score.js";
import { esc, asset, say } from "../boards/deps.js";
import { report } from "./report.js";

export const presPeek = (p) => ({ img: D.presPic(p), kicker: `${D.ordinal(p.n)} president`, title: p.name, sub: `${p.yrs} · ${p.party}`, text: esc(p.clue), say: p.name });
const short = (p) => D.surname(p.name);
const front = (p) => `<b class="bd-num">${p.n}</b>`;
const open = (p, { tw, th }) => `<span class="bd-face"><img src="${asset(D.presPic(p))}" alt="" draggable="false">${tw >= 92 ? `<span class="cap">${esc(tw >= 140 ? p.name : short(p))}${th >= 150 ? `<small>${esc(p.yrs)}</small>` : ""}</span>` : ""}<b class="n">${p.n}</b></span>`;
// The faces are downloaded when a board opens, so each is there the moment it's needed
const pics = {}, preload = (list) => list.forEach((p) => { const u = asset(D.presPic(p)); if (!pics[u]) { const im = (pics[u] = new Image()); im.onerror = () => delete pics[u]; im.src = u; } });
const base = (list, hard) => ({
  kind: "pres", hard, front, open, peek: presPeek, alt: (p, won) => (won ? `${p.n}, ${p.name}` : `Number ${p.n}`),
  tile: { ratio: 0.8, minW: 44, minH: 48, tall: 1.3, roomy: 104 }
});
/* params: { from, to, mode: "find" | "order" | "random", hard } */
export function presGame({ from = 1, to = D.PRES.length, mode = "find", hard = false }, host, ctx) {
  const pool = D.PRES.filter((p) => p.n >= from && p.n <= to), range = `${from}-${to}`, full = pool.length === D.PRES.length, type = mode !== "find";
  const key = (mode === "find" ? range : (mode === "random" ? "rand" : "type") + (full ? "" : ":" + range)) + (hard ? ":hard" : "");
  preload(pool);
  const g = Object.assign(base(pool, hard), {
    mode: type ? "type" : "find", cells: pool, queue: mode === "order" ? pool.slice() : shuffle(pool), title: `Presidents ${from} to ${to}`, jumps: mode === "random",
    seen: (p, ok) => { G.presBoardRecord(p, ok); report.answer("pres", p.id, ok, { easy: !type }); },
    end: (out) => report.end({ game: "pres", key, title: type ? (mode === "random" ? "Random numbers" : "All in order") : full ? "Full board" : `Presidents ${from}–${to}`, bests: G.PS().best, canon: full || !type, out, host, ctx, params: { from, to, mode, hard } })
  });
  if (!type) return Object.assign(g, {
    ask: (p, { won }) => { const twin = pool.filter((x) => x.name === p.name).length > 1, again = twin && pool.some((x) => x.name === p.name && won.has(x)); return { label: "Where is", main: esc(p.name) + (twin ? ` <span class="also">${again ? "his other term" : "he served twice: either term"}</span>` : "") }; },
    // Cleveland and Trump have two numbers: either one is right, until it's taken
    same: (c, p, isOpen) => (c.name !== p.name ? false : isOpen ? `He's already at ${c.n}. Find his other term.` : true),
    named: (c) => `Not ${c.n}.`, keys: { type: "number", of: (p) => String(p.n) }, start: "Press his number."
  });
  return Object.assign(g, {
    ask: (p) => ({ label: hard ? "Hard: the names don't stay" : "Who was the", main: `${D.ordinal(p.n)} president` }), ph: "Type his name",
    judge: (v, p) => { const r = D.presNumbered(v, p); return { r, msg: r === "close" ? `Close enough: <b>${esc(p.name)}</b>` : r === "ok" && D.flat(v) !== D.flat(p.name) ? `Right! <b>${esc(p.name)}</b>` : "" }; },
    was: (p) => `The ${D.ordinal(p.n)} was <b>${esc(p.name)}</b>.`, say: () => {}, start: "His last name is enough. Press Enter to check.",
    voice: { match: (t, p) => D.presHeard(t, p, true), name: (p) => p.name, ask: "Say his name. You can also say “show me”.", on: !!G.PS().voice, set: (on) => { G.PS().voice = on; } }
  });
}
export { say };
