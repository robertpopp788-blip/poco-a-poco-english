/* The boards of Geography for the outside: what Today offers next, and what was played before. Reads the content that is loaded
   (app.content.now()), so it stays small and the maps and lists aren't needed for it. */
import app from "../../core/app.js";

const NAME = { us: "US capitals", eu: "Capitals of Europe", af: "Capitals of Africa" }, dash = (s) => s.replace(/-/g, "–");
const lvl = (bests, key) => ({ easy: bests[key] || null, hard: bests[key + ":hard"] || null });
/* Every board of every game, in an order that changes the game each time: [[{ id, set, mode, title, icon, pics, params, easy, hard }]]
   easy, hard: the best scores. id: what a first finish is paid under */
export function boards() {
  const S = app.S, G = app.side === "geo" && S && app.content.now(); if (!G) return [];
  const pb = S.pres?.best || {}, fb = S.flags?.bests || {}, game = [];
  game.push(G.PB_RANGES.map(([a, b]) => ({ id: `pres:${a}-${b}`, set: "presidents", mode: "find", title: `Presidents ${a}–${b}`, icon: "president", pics: G.PRES.slice(a - 1, a + 2).map(G.presPic), params: { set: "presidents", id: `${a}-${b}`, mode: "find" }, ...lvl(pb, `${a}-${b}`) })));
  for (const k of ["us", "eu", "af"]) {
    const R = G.CAPREG[k], z = G.capSize(R), N = R.list.length, b = S[R.store]?.bests || {};
    game.push(Array.from({ length: R.groups }, (_, g) => `${g * z + 1}-${Math.min((g + 1) * z, N)}`).flatMap((r, i) => ["map", "type"].map((m) => { const key = (m === "map" ? "map:" : "") + r; return { id: `caps${k}:${key}`, set: "caps", mode: m, title: `${NAME[k]} ${dash(r)}`, icon: m === "map" ? "map" : "pin", pics: [], params: { set: "caps", id: k, groups: [i + 1], mode: m }, ...lvl(b, key) }; })));
  }
  const flags = (g, title, icon) => ({ id: `flags:${g.key}:tap`, set: "flags", mode: "tap", title, icon, pics: g.list.slice(0, 3).map(G.flagPic), params: { set: "flags", id: g.key, mode: "tap" }, ...lvl(fb, g.key + ":tap") });
  game.push(G.FLAG_SETS.map((g) => flags(g, `Flags: ${g.name}`, "flag")));
  game.push(["lk1", "lk2"].filter((k) => G.LOOKS[k]).map((k, i) => flags({ key: k, list: G.LOOKS[k].list }, `Look-alikes ${i + 1}`, "twins")));
  return game;
}
/* The ones with a score, for a save from before the last boards were kept (boards/last.js). */
export const played = () => boards().flat().filter((x) => x.easy || x.hard).map((x) => ({ ...x, id: "old|" + x.id, at: Math.max(...[x.easy, x.hard].map((b) => (b?.at ? new Date(b.at + "T12:00").getTime() : 0))) }));

const SUB = { president: "A name comes up, you find his number.", map: "Press each capital and watch the map fill with colour.", pin: "One place at a time. Type its capital.", flag: "A country comes up, you find its flag.", twins: "The ones that are easy to mix up, side by side." };
const step = (x, hard, sub, more) => ({ kind: "board", id: x.id + (hard ? ":hard" : ""), icon: x.icon, title: x.title, titleEs: "", sub: (hard ? "Hard. " : "") + sub, go: ["board", { ...x.params, hard }], ...more });
/* The game with the least finished comes next, at the level the switch is on. */
export function fresh(hard) {
  const k = hard ? "hard" : "easy", all = boards().map((g) => ({ done: g.filter((x) => x[k]).length / g.length, open: g.find((x) => !x[k]) })).filter((g) => g.open).sort((a, b) => a.done - b.done)[0], x = all?.open;
  return x ? step(x, hard, SUB[x.icon], { carrots: app.payTag(x.id + (hard ? ":hard" : ""), false).n }) : null;
}
/* When everything has been won: the lowest best score. */
export function again(hard) {
  const k = hard ? "hard" : "easy", x = boards().flat().filter((x) => x[k]).sort((a, b) => a[k].pct - b[k].pct || b[k].secs - a[k].secs)[0];
  return x ? step(x, hard, `Your best is ${x[k].pct}%`, { again: true }) : null;
}
