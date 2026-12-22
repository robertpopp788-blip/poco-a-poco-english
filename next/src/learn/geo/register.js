/* Area 4: Geography: presidents, flags, look-alikes, capitals and maps. The Trouble board's own page is area 5's. */
import app from "../../core/app.js";
app.screen("geo", { load: () => import("./atlas.js") }); // { game: "pres" | "caps" | "flags" | "looks", region?, groups?, group?, set? }

/* Every board of every game in its easy way, in an order that changes the game each time: { id, title, icon, best, go } */
function boards() {
  const S = app.S, G = app.side === "geo" && S && app.content.now(); if (!G) return [];
  const pb = S.pres?.best || {}, fb = S.flags?.bests || {}, game = [];
  game.push(G.PB_RANGES.map(([a, b]) => ({ id: `pres:${a}-${b}`, title: `Presidents ${a} to ${b}`, icon: "president", best: pb[`${a}-${b}`], go: ["board", { set: "presidents", id: `${a}-${b}`, mode: "find" }] })));
  for (const k of ["us", "eu", "af"]) {
    const R = G.CAPREG[k], z = G.capSize(R), N = R.list.length, b = S[R.store]?.bests || {}, name = { us: "US capitals", eu: "Capitals of Europe", af: "Capitals of Africa" }[k];
    game.push(Array.from({ length: R.groups }, (_, g) => `${g * z + 1}-${Math.min((g + 1) * z, N)}`).flatMap((r, i) => ["map", "type"].map((m) => { const key = (m === "map" ? "map:" : "") + r; return { id: `caps${k}:${key}`, title: `${name} ${i + 1}${m === "map" ? ", on the map" : ""}`, icon: m === "map" ? "map" : "pin", best: b[key], go: ["board", { set: k, id: r, mode: m }] }; })));
  }
  game.push(G.FLAG_SETS.map((f) => ({ id: `flags:${f.key}:tap`, title: `Flags: ${f.name}`, icon: "flag", best: fb[f.key + ":tap"], go: ["board", { set: "flags", id: f.key, mode: "tap" }] })));
  game.push(["lk1", "lk2"].filter((k) => G.LOOKS[k]).map((k, i) => ({ id: `flags:${k}:tap`, title: `Look-alikes ${i + 1}`, icon: "twins", best: fb[k + ":tap"], go: ["board", { set: "looks", id: k, mode: "tap" }] })));
  return game;
}
const SUB = { president: "A name comes up, you find his number.", map: "Press each capital and watch the map fill with colour.", pin: "One place at a time. Type or say its capital.", flag: "A country comes up, you find its flag.", twins: "The ones that are easy to mix up, side by side." };
/* The game with the least finished comes next; when everything has been won, the lowest best score. */
app.addStep(20, () => {
  const all = boards().map((g) => ({ done: g.filter((x) => x.best).length / g.length, open: g.find((x) => !x.best) })).filter((g) => g.open).sort((a, b) => a.done - b.done)[0], x = all?.open;
  return x ? { kind: "board", id: x.id, icon: x.icon, title: x.title, titleEs: "", sub: SUB[x.icon], carrots: app.payTag(x.id, false).n, go: x.go } : null;
});
app.addStep(40, () => {
  const x = boards().flat().sort((a, b) => a.best.pct - b.best.pct || b.best.secs - a.best.secs)[0];
  return x ? { kind: "board", id: x.id, icon: x.icon, title: x.title, titleEs: "", sub: `Your best is ${x.best.pct}%`, again: true, go: x.go } : null;
});
