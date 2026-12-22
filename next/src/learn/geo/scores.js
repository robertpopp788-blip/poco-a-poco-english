/* Every best score of Geography, in one place. No DOM.

     await app.content.load("geo")
     scoreBoard()   -> [{ id, title, icon, hue, done, all, full, sets: [{ id, title, sub, mix, ways: [way] }] }]
        a game: presidents, us, eu, af, flags, looks.   done of all: ways with a score, easy and hard counted apart (mixes aren't counted)
        full: how many of them are 100%                 mix: a mix of groups or regions the player put together
        way = { mode, title, icon, easy, hard, levels, go(hard) }     easy, hard: { pct, secs, at } or null
              levels: false when there is only one level (one flag at a time: its score is in easy)
     bestScores()   -> the same scores as one list, the best first: [{ game, gameTitle, set, title, way, icon, hard: true | false | null, pct, secs, at, label, go }]
        label "Best, hard: 92%" (boards/level.js)       go: app.go(...x.go) plays it at that level */
import app from "../../core/app.js";
import * as D from "./data.js";
import * as G from "./state.js";
import { WAYS } from "../boards/ways.js";
import { bestLabel, oneLevel } from "../boards/level.js";
import { keyOf } from "./keys.js";

const dash = (s) => s.replace(/-/g, "–"), last = (l) => l[l.length - 1];
const way = (set, mode, bests, key, params, levels = true) => ({ mode, title: WAYS[set][mode][0], icon: WAYS[set][mode][2], easy: bests[key] || null, hard: (levels && bests[key + ":hard"]) || null, levels, go: (hard) => ["board", { set, ...params, mode, hard: !!(hard && levels) }] });

function presidents() {
  const b = G.PS().best, all = `1-${D.PRES.length}`;
  const sets = D.RANGES.map(([x, y]) => `${x}-${y}`).concat(all).map((r) => {
    const [x, y] = r.split("-").map(Number); return { id: r, title: r === all ? "All of them" : dash(r), sub: r === all ? `${D.PRES.length} presidents` : `${D.surname(D.PRES[x - 1].name)} to ${D.surname(D.PRES[y - 1].name)}`, ways: ["find", "order", "random"].map((m) => way("presidents", m, b, keyOf(r, m), { id: r })) };
  });
  return { id: "presidents", title: "Presidents", icon: "president", hue: 2, sets };
}
function capitals(R, i) {
  const b = G.CS(R).bests, all = G.capSel(R, D.capAll(R)), set = (gs, mix) => { const s = G.capSel(R, gs); return { id: s.key, title: s.all ? "All of them" : gs.map((g) => dash(D.capRange(R, g))).join(" + "), sub: s.all || mix ? `${s.list.length} capitals` : `${s.list[0].st} to ${last(s.list).st}`, mix, ways: [way("caps", "map", b, G.mapKey(s), { id: R.k, groups: s.gs }), way("caps", "type", b, s.key, { id: R.k, groups: s.gs })] }; };
  const mixes = new Set(Object.keys(b).map((k) => k.replace(/^map:|:hard$/g, "")).filter((k) => k.includes("+")));
  return { id: R.k, title: { us: "Capitals of the US", eu: "Capitals of Europe", af: "Capitals of Africa" }[R.k], icon: "pin", hue: 3 + i, sets: [
    ...D.capAll(R).map((g) => set([g])), ...(R.groups > 1 ? [set(all.gs)] : []),
    ...[...mixes].map((k) => D.capAll(R).filter((g) => k.split("+").includes(D.capRange(R, g)))).filter((gs) => gs.length > 1 && gs.length < R.groups).map((gs) => set(gs, true))] };
}
function flags(looks) {
  const b = G.FS().bests, set = (g, mix) => ({ id: g.key, title: g.name, sub: `${g.list.length} flags`, mix, ways: ["tap", "one", "type"].map((m) => way("flags", m, b, `${g.key}:${m}`, { id: g.key }, !oneLevel("flags", m))) });
  if (looks) return { id: "looks", title: "Look-alikes", icon: "twins", hue: 1, sets: Object.values(D.LOOKS).map((g) => set(g)) };
  const own = [...D.SETS, ...["af", "as", D.flagKey(D.SETS)].map(D.flagGroup)], keys = own.map((g) => g.key);
  const mixes = [...new Set(Object.keys(b).map((k) => k.split(":")[0]))].filter((k) => k.includes("+") && !keys.includes(k));
  return { id: "flags", title: "Flags", icon: "flag", hue: 6, sets: [...own.map((g) => set(g)), ...mixes.map((k) => set(D.flagGroup(k), true))] };
}
export function scoreBoard() {
  G.bind(app); if (!D.ready() || !app.S) return [];
  return [presidents(), ...Object.values(D.REGIONS).map(capitals), flags(), flags(true)].map((g) => {
    const ways = g.sets.filter((s) => !s.mix).flatMap((s) => s.ways), got = ways.flatMap((w) => [w.easy, w.hard]).filter(Boolean);
    return { ...g, done: got.length, all: ways.reduce((n, w) => n + (w.levels ? 2 : 1), 0), full: got.filter((x) => x.pct === 100).length };
  });
}
export const bestScores = () => scoreBoard().flatMap((g) => g.sets.flatMap((s) => s.ways.flatMap((w) => [w.easy && [w.easy, w.levels ? false : null], w.hard && [w.hard, true]].filter(Boolean).map(([x, hard]) => ({
  game: g.id, gameTitle: g.title, set: s.id, title: s.title, way: w.title, icon: w.icon, hard, pct: x.pct, secs: x.secs, at: x.at, label: bestLabel(x.pct, hard).main, go: w.go(hard)
}))))).sort((a, b) => b.pct - a.pct || (b.at || "").localeCompare(a.at || ""));
