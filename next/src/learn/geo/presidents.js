/* The presidents on the boards: find each one's number, or type them all in order or at random. */
import * as D from "./data.js";
import * as G from "./state.js";
import { shuffle, pick } from "../boards/score.js";
import { app, esc, asset, say, seen } from "../boards/deps.js";
import { board } from "../boards/board.js";
import { solo } from "../boards/solo.js";
import { play } from "../boards/play.js";
import { finish, go } from "./report.js";
import { sendMissed } from "./flagit.js";
import { ALL, keyOf } from "./keys.js";
import { byThrees, introduce, isNew } from "../boards/meet.js";

export const presPeek = (p) => ({ img: D.presPic(p), kicker: `${D.ordinal(p.n)} president`, title: p.name, sub: p.yrs + (p.party === "None" ? "" : ` · ${p.party}`), text: esc(p.clue), say: p.name });
const short = (p) => D.shortName(p);
/* What a wrong name really is: "That's Richard Nixon, the 37th." */
const and = (a) => a.join(" and the ");
const real = (v) => { const who = D.presWho(v), nm = [...new Set(who.map((p) => p.name))]; return who.length ? { html: `That's ${nm.map((x) => `<b>${esc(x)}</b>, the ${and(who.filter((p) => p.name === x).map((p) => D.ordinal(p.n)))}`).join(", or ")}.` } : null; };
const front = (p) => `<b class="bd-num">${p.n}</b>`;
const face = (p, { tw, th }) => `<span class="bd-face"><img src="${asset(D.presPic(p))}" alt="" draggable="false">${tw >= 92 ? `<span class="cap">${esc(tw >= 140 ? p.name : short(p))}${th >= 150 ? `<small>${esc(p.yrs)}</small>` : ""}</span>` : ""}<b class="n">${p.n}</b></span>`;
// The faces are downloaded when a board opens, so each is there the moment it's needed
const pics = {}, preload = (list) => list.forEach((p) => { const u = asset(D.presPic(p)); if (!pics[u]) { const im = (pics[u] = new Image()); im.onerror = () => delete pics[u]; im.src = u; } });
const base = (list, hard) => ({
  kind: "pres", hard, cells: list, front, open: face, peek: presPeek, alt: (p, won) => (won ? `${p.n}, ${p.name}` : `Number ${p.n}`),
  tone: (p) => (list.length > 12 ? 1 + Math.min(3, Math.floor((p.n - 1) / 12)) : 0), // each dozen its own shade of paper
  tile: { ratio: 0.8, minW: 44, minH: 48, tall: 1.3, roomy: 104, read: 96 }
});
/* What comes after this one, played the same way at the same level: the next range not finished yet, all of them, then another way. */
function onward(range, mode, hard) {
  const best = G.PS().best, all = ALL(), rs = D.RANGES.map((r) => r.join("-")), left = (id, m = mode) => !best[keyOf(id, m, hard)];
  const to = (id, title, m = mode) => ({ title, go: () => go({ set: "presidents", id, mode: m, hard }) });
  if (range !== all) { const i = rs.indexOf(range), n = [...rs.slice(i + 1), ...rs.slice(0, i)].find((r) => left(r)); if (n) return to(n, `Next: ${n.replace("-", " to ")}`); if (left(all)) return to(all, `All ${D.PRES.length}`); }
  return mode === "find" && left(all, "order") ? to(all, "Now type them all", "order") : mode === "order" && left(all, "random") ? to(all, "Now in any order", "random") : null;
}

/* params: { id: "1-12", mode: "find" | "order" | "random" | "practice", hard, only: [ids] } */
export function open(params) {
  if (params.mode === "practice") return practice(params);
  const mode = params.mode || "find", hard = !!params.hard, all = ALL(), range = params.id || all, [from, to] = range.split("-").map(Number), type = mode !== "find";
  const only = params.only && new Set(params.only), list = D.PRES.filter((p) => p.n >= from && p.n <= to), pool = only ? list.filter((p) => only.has(p.id)) : list, full = range === all;
  const key = keyOf(range, mode, hard);
  const title = only ? "Presidents to practice" : type ? (mode === "random" ? "Presidents, any order" : "Presidents, in order") : full ? "All the presidents" : `Presidents ${from} to ${to}`, missed = new Set();
  preload(pool);
  const last = only ? null : { set: "presidents", mode, title: full ? "All the presidents" : `Presidents ${from}–${to}`, pics: list.slice(0, 3).map(D.presPic), params: { id: range }, bests: G.PS().best, key: key.replace(":hard", "") };
  // A first board goes in order, three at a time, each three met before they are asked
  const newcomer = !only && isNew("presidents"), queue = mode === "order" ? pool.slice() : newcomer && !type ? byThrees(pool, shuffle) : shuffle(pool);
  const meet = newcomer ? introduce(queue, presPeek, { kind: "presidents", order: pool }) : null;
  const g = Object.assign(base(only && !type ? list : pool, hard), {
    mode: type ? "type" : "find", queue, meet, real, title, jumps: mode === "random", id: (p) => p.id,
    seen: (p, ok) => { if (!ok) missed.add(p); G.presBoardRecord(p, ok); seen("pres", p.id, { ok, easy: !type }); }
  });
  Object.assign(g, type ? {
    ask: (p) => ({ label: "Who was the", main: `${D.ordinal(p.n)} president` }), ph: "Type his name",
    judge: (v, p) => { const r = D.presNumbered(v, p); return { r, msg: r === "close" ? `Close enough: <b>${esc(p.name)}</b>` : r === "ok" && D.flat(v) !== D.flat(p.name) ? `Right! <b>${esc(p.name)}</b>` : "" }; },
    was: (p) => `The ${D.ordinal(p.n)} was <b>${esc(p.name)}</b>.`, start: "His last name is enough. Press Enter to check.",
    voice: { match: (v, p) => D.presHeard(v, p, true), name: (p) => p.name, ask: "Say his name. You can also say “show me”.", on: !!G.PS().voice, set: (on) => { G.PS().voice = on; app.save(); } }
  } : {
    ask: (p, { won }) => { const same = g.cells.filter((x) => x.name === p.name), again = same.some((x) => won.has(x)); return { label: "Where is", main: esc(p.name) + (same.length > 1 ? ` <span class="also">${again ? "his other term" : "he served twice: either term"}</span>` : "") }; },
    // Cleveland and Trump have two numbers: either one is right, until it's taken
    same: (c, p, isOpen) => (c.name !== p.name ? false : isOpen ? `He's already at ${c.n}. Find his other term.` : true),
    named: (c, have) => (have ? `${c.n} is <b>${esc(c.name)}</b>.` : `Not ${c.n}.`), keys: { type: "number", of: (p) => String(p.n) }, start: "Press his number."
  });
  return play({ id: "pres:" + key, title, total: pool.length, hard, last, items: pool, idOf: (p) => p.id, missed, resume: params.resume, view: board(g), finish: finish({
    hard, last,
    game: "pres", key, bests: G.PS().best, thing: "pres:" + key, real: !only, again: () => go(params),
    missed: () => [...missed].map((p) => ({ id: p.id, text: `${p.n}. ${p.name}`, sub: `${p.yrs} · ${p.clue}`, say: p.name })), practise: (ids) => go({ ...params, only: ids }), notes: () => [sendMissed("pres", [...missed].map((p) => p.id))],
    next: only ? { title: "The whole board", go: () => go({ ...params, only: undefined }) } : onward(range, mode, hard)
  }) });
}

/* Learning them bit by bit: what is due today and up to three new ones, one at a time and in order. Once each has been right a couple
   of times the rounds are shuffled, and ask for the number or the years as well. */
function practice(params) {
  const mixed = !G.presOrdered(), st = G.PS().items, missed = new Set();
  const items = G.presPractice(shuffle).map((q) => ({ ...q, ask: mixed && st[q.p.id]?.box > 3 ? pick(["number", "name", "years"]) : "name" }));
  preload(items.map((q) => q.p));
  // The new ones are met first: his face, his number and one thing to remember
  const fresh = items.filter((q) => q.isNew), meet = fresh.length ? introduce(items, (q) => presPeek(q.p), { items: fresh, size: G.PRES_NEW }) : null;
  const img = (p) => `<img src="${asset(D.presPic(p))}" alt="">`, choices = (p) => shuffle([p.yrs, ...shuffle(D.PRES.filter((x) => x.yrs !== p.yrs).map((x) => x.yrs)).slice(0, 3)]).map((y) => ({ text: y, ok: y === p.yrs }));
  return play({ id: "pres:practice", title: "Presidents, bit by bit", total: items.length, view: solo({
    kind: "pres", items, meet, gap: 3, wait: [2000, 4600], id: (q) => q.p.id, ph: "Type the answer", start: "His last name is enough.",
    ask: (q) => (q.ask === "years" ? { label: "When was he in office?", main: esc(q.p.name) } : q.ask === "number" ? { label: "What number president?", main: esc(q.p.name) } : { label: q.isNew ? "You just met him. Who was the" : "Who was the", main: `${D.ordinal(q.p.n)} president` }),
    choices: (q) => (q.ask === "years" ? choices(q.p) : null),
    judge: (v, { p, ask }) => { if (ask === "number") { const m = v.match(/\d+/); return { r: !m ? "empty" : +m[0] === p.n ? "ok" : "no" }; } const r = D.presNumbered(v, p); return { r, msg: r === "close" ? `Close enough: <b>${esc(p.name)}</b>` : "" }; },
    real: (v, q) => { if (q.ask === "name") return real(v); const x = D.PRES[+(v.match(/\d+/) || [])[0] - 1]; return x ? { html: `The ${D.ordinal(x.n)} was <b>${esc(x.name)}</b>.` } : null; },
    hint: (q, n) => (q.ask === "name" ? [`It starts with “${D.surname(q.p.name).slice(0, n)}”.`] : null),
    answer: ({ p }) => ({ art: img(p), main: esc(p.name), sub: `<b>${p.n}</b> · ${esc(p.yrs)}<br>${esc(p.clue)}`, flip: true }), say: (q) => say(q.p.name),
    seen: (q, ok, e) => { if (e?.seen) return; if (!ok) missed.add(q.p); G.presRecord(q.p, ok, !!q.practice); seen("pres", q.p.id, { ok, easy: q.ask === "years" }); },
    voice: { match: (v, q) => (q.ask === "name" ? D.presHeard(v, q.p, true) : { end: (v.match(/\d+/) || [])[0] == q.p.n ? 1 : 0, wrong: [] }), name: (q) => q.p.name, ask: "Say his name. You can also say “show me”.", on: !!G.PS().voice, set: (on) => { G.PS().voice = on; app.save(); } }
  }), finish: finish({
    game: "pres", key: "practice", bests: {}, thing: "pres:practice", real: false, again: () => go(params), line: `${Object.keys(st).length} of ${D.PRES.length} presidents started`,
    missed: () => [...missed].map((p) => ({ id: p.id, text: `${p.n}. ${p.name}`, sub: `${p.yrs} · ${p.clue}`, say: p.name })), next: { title: "Another round", go: () => go(params) }
  }) });
}
