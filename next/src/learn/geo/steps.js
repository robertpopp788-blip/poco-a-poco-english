/* The boards of Geography for the outside: what Today offers next, and what was played before. Reads the content that is loaded
   (app.content.now()), so it stays small and the maps and lists aren't needed for it. */
import app from "../../core/app.js";

const lvl = (bests, key) => ({ easy: bests[key] || null, hard: bests[key + ":hard"] || null });
/* Every board of every game, in an order that changes the game each time: [[{ id, set, mode, title, icon, pics, params, easy, hard }]]
   easy, hard: the best scores. id: what a first finish is paid under */
export function boards() {
  const S = app.S, G = app.side === "geo" && S && app.content.now(); if (!G) return [];
  const pb = S.pres?.best || {}, fb = S.flags?.bests || {}, game = [];
  game.push(G.PB_RANGES.map(([a, b]) => ({ id: `pres:${a}-${b}`, set: "presidents", mode: "find", title: `Presidents ${a}–${b}`, icon: "president", pics: G.PRES.slice(a - 1, a + 2).map(G.presPic), params: { set: "presidents", id: `${a}-${b}`, mode: "find" }, ...lvl(pb, `${a}-${b}`) })));
  for (const k of ["us", "eu", "af"]) {
    const R = G.CAPREG[k], z = G.capSize(R), N = R.list.length, called = (i) => { const l = R.list.slice(i * z, i * z + z), nm = (c) => c.name || c.st; return `${nm(l[0])} to ${nm(l[l.length - 1])}`; }, b = S[R.store]?.bests || {};
    game.push(Array.from({ length: R.groups }, (_, g) => `${g * z + 1}-${Math.min((g + 1) * z, N)}`).flatMap((r, i) => ["map", "type"].map((m) => { const key = (m === "map" ? "map:" : "") + r; return { id: `caps${k}:${key}`, set: "caps", mode: m, title: called(i), icon: m === "map" ? "map" : "pin", pics: [], params: { set: "caps", id: k, groups: [i + 1], mode: m }, ...lvl(b, key) }; })));
  }
  const flags = (g, title, icon) => ({ id: `flags:${g.key}:tap`, set: "flags", mode: "tap", title, icon, pics: g.list.slice(0, 3).map(G.flagPic), params: { set: "flags", id: g.key, mode: "tap" }, ...lvl(fb, g.key + ":tap") });
  game.push(G.FLAG_SETS.map((g) => flags(g, `Flags: ${g.name}`, "flag")));
  game.push(["lk1", "lk2"].filter((k) => G.LOOKS[k]).map((k, i) => flags({ key: k, list: G.LOOKS[k].list }, `Look-alikes ${i + 1}`, "twins")));
  return game;
}
/* The ones with a score, for a save from before the last boards were kept (boards/last.js). */
export const played = () => boards().flat().filter((x) => x.easy || x.hard).map((x) => ({ ...x, id: "old|" + x.id, at: Math.max(...[x.easy, x.hard].map((b) => (b?.at ? new Date(b.at + "T12:00").getTime() : 0))) }));

const SUB = { president: "A name comes up, you find his number.", map: "Press each capital and watch the map fill with color.", pin: "One place at a time. Type its capital.", flag: "A country comes up, you find its flag.", twins: "The ones that are easy to mix up, side by side." };
const step = (x, hard, sub, more) => ({ kind: "board", id: x.id + (hard ? ":hard" : ""), icon: x.icon, title: x.title, titleEs: "", sub: (hard ? "Hard. " : "") + sub, go: ["board", { ...x.params, hard }], ...more });
/* The game with the least finished comes next, at the level of its kind. isHard(set) -> true | false */
const at = (x, isHard) => (isHard(x.set) ? "hard" : "easy");
export function fresh(isHard) {
  const all = boards().map((g) => { const k = at(g[0], isHard); return { hard: k === "hard", done: g.filter((x) => x[k]).length / g.length, open: g.find((x) => !x[k]) }; }).filter((g) => g.open).sort((a, b) => a.done - b.done)[0], x = all?.open, hard = !!all?.hard;
  return x ? step(x, hard, SUB[x.icon], { carrots: app.payTag(x.id + (hard ? ":hard" : ""), false).n }) : null;
}
/* When everything has been won: the lowest best score. */
export function again(isHard) {
  const x = boards().flat().map((x) => ({ x, b: x[at(x, isHard)] })).filter((y) => y.b).sort((a, b) => a.b.pct - b.b.pct || b.b.secs - a.b.secs)[0];
  return x ? step(x.x, isHard(x.x.set), `Your best is ${x.b.pct}%`, { again: true }) : null;
}
