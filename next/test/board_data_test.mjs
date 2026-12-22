/* What the boards tell the other screens: the shared level and its words (boards/level.js), the last boards (boards/last.js), every best
   score of Geography (geo/scores.js), and the next step at the level that is on (geo/steps.js). No browser. */
import { load, check, finish } from "./lib.mjs";
const at = "2026-12-01", S = { v: 1, level: 1, skills: {}, items: {}, days: {}, sorted: {}, para: {}, settings: { name: "", es: true }, b2: { bests: { "2:tap": { pct: 71, secs: 9, at: "2026-12-03" } } },
  pres: { items: {}, hard: true, best: { "13-24:hard": { pct: 90, secs: 9, at }, type: { pct: 50, secs: 9, at }, "rand:1-12": { pct: 60, secs: 9, at } } },
  flags: { bests: { "eu:one": { pct: 70, secs: 9, at }, "eu:tap": { pct: 98, secs: 9, at: "2026-12-05" }, "eu+oc:tap": { pct: 80, secs: 9, at } } }, caps: { bests: { map: { pct: 80, secs: 9, at }, "1-10": { pct: 99, secs: 9, at }, "map:1-10+21-30:hard": { pct: 100, secs: 9, at } } }, eco: { carrots: 0, day: "", paid: {} } };
const { mods: [app0, level, last, scores, steps, St, sh], close } = await load(["src/core/app.js", "src/learn/boards/level.js", "src/learn/boards/last.js", "src/learn/geo/scores.js", "src/learn/geo/steps.js", "src/core/state.js", "src/screens/shelves.js"], { storage: { "pocoapoco.next.v1": S, "pocoapoco.next.side": "geo", "pocoapoco.next.copied": "1" } });
const app = app0.default; St.load(); St.storeSide("geo"); await app.content.load("geo");

/* the level */
check("every kind starts on easy, also after a hard board in v90", !level.isHard() && ["presidents", "us", "eu", "flags", "looks", "words"].every((k) => !level.isHard(k)));
app.S.next = { ...app.S.next, learn: { hard: true } }; check("the old switch for everything is forgotten", !level.isHard("flags"));
level.setHard(true, "us"); check("hard is remembered for that kind alone", level.isHard("af") && !level.isHard("flags") && !level.isHard("presidents") && !level.isHard());
level.setHard(false, "eu"); level.setHard(true, "looks"); check("look-alikes are flags", level.isHard("flags") && !level.isHard("caps")); level.setHard(false);
check("capitals: easy means hints", /hint/i.test(level.levelText("caps")[0].sub.main) && /three tries, no hints/i.test(level.levelText("us")[1].sub.main));
check("flags and faces: easy means they stay", /stay/.test(level.levelText("looks")[0].sub.main) && /stay/.test(level.levelText("pres")[0].sub.main) && /close/.test(level.levelText("flags")[1].sub.main));
const find = (id) => sh.shelves("geo").flatMap((x) => x.items()).find((x) => x.id === id);
{ const [tap, one] = find("flags:eu").modes; level.setHard(true);
  check("a best score says its level", level.bestShown(tap, false).label.main === "Best, easy: 98%" && level.bestShown(tap, true) === null);
  check("one flag at a time has one level", level.bestShown(one, true).label.main === "Best: 70%" && level.bestShown(one, true).hard === null);
  check("the best of a card", level.topShown(find("flags:eu").modes).label.main === "Best, easy: 98%" && level.topShown(find("pres:13-24").modes).label.main === "Best, hard: 90%"); level.setHard(false); }

/* every best score */
{ const all = scores.bestScores(), g = scores.scoreBoard(), pick = (game, set, mode) => g.find((x) => x.id === game).sets.find((x) => x.id === set).ways.find((x) => x.mode === mode);
  check("every score is there once, the best first", all.length === 9 && all[0].pct === 100 && all.at(-1).pct === 50, all.map((x) => [x.game, x.set, x.way, x.pct]));
  check("six games", g.map((x) => x.id).join() === "presidents,us,eu,af,flags,looks");
  check("where they belong", pick("presidents", "13-24", "find").hard.pct === 90 && pick("presidents", "1-47", "order").easy.pct === 50 && pick("presidents", "1-12", "random").easy.pct === 60 && pick("us", "1-50", "map").easy.pct === 80 && pick("us", "1-10", "type").easy.pct === 99 && pick("flags", "eu", "one").easy.pct === 70);
  const mixes = g.flatMap((x) => x.sets.filter((s) => s.mix)); check("mixes are kept, and not counted", mixes.length === 2 && g.find((x) => x.id === "us").done === 2 && g.find((x) => x.id === "us").all === 24, mixes.map((x) => x.id));
  check("each one starts its board", JSON.stringify(all[0].go) === '["board",{"set":"caps","id":"us","groups":[1,3],"mode":"map","hard":true}]' && all[0].label === "Best, hard: 100%", all[0]); }

/* the last boards */
{ const old = last.lastBoards(3); check("before any is kept: the last scores", old.length === 3 && old[0].title === "Flags: Europe" && old[0].best.pct === 98 && old[0].pics.length === 3, old);
  last.remember({ set: "caps", mode: "type", title: "Capitals of Africa 1–18", params: { id: "af", groups: [1], hard: true, only: null }, bests: {}, key: "1-18" });
  last.remember({ set: "flags", mode: "tap", title: "Flags: Oceania", pics: ["flags/au.png"], params: { id: "oc" }, bests: { "oc:tap": { pct: 92, secs: 40 } }, key: "oc:tap" });
  const l = last.lastBoards(3); check("newest first, then older scores", l.map((x) => x.title).join() === "Flags: Oceania,Capitals of Africa 1–18,Flags: Europe", l.map((x) => x.title));
  check("one press starts it", JSON.stringify(l[1].go) === '["board",{"id":"af","groups":[1],"set":"caps","mode":"type","hard":false}]' && l[0].best.label.main === "Best, easy: 92%" && l[0].way === "Find the flag" && l[0].wide && /flags\/au\.png$/.test(l[0].pics[0]), l[0]);
  level.setHard(true, "flags"); const h = last.lastBoards(1)[0]; check("at the level that is on", h.hard && h.go[1].hard === true && h.best === null); level.setHard(false);
  for (let i = 0; i < 12; i++) last.remember({ set: "flags", mode: "tap", title: "f" + i, params: { id: "f" + i }, bests: {}, key: "x" }); last.remember({ set: "flags", mode: "tap", title: "f9", params: { id: "f9" }, bests: {}, key: "x" });
  check("a short list, each board once", app.S.next.boards.geo.length === 8 && app.S.next.boards.geo[0].title === "f9" && app.S.next.boards.geo.filter((x) => x.title === "f9").length === 1); }
St.storeSide("en"); await app.content.load("en"); { const l = last.lastBoards(3); check("each side its own, words from their old scores", l.length === 1 && l[0].title === "B2 Work" && /Trabajo/.test(l[0].titleEs) && l[0].go[1].n === 2 && l[0].best.pct === 71, l); }
St.storeSide("geo");

/* what comes next */
{ const e = steps.fresh(() => false), h = steps.fresh(() => true); check("the next step is at the level that is on", e.go[1].hard === false && h.go[1].hard === true && h.id.endsWith(":hard") && !/:hard/.test(e.id), [e, h]);
  check("again: the lowest score of that level", steps.again(() => false).sub.includes("%") && steps.again(() => true).go[1].id === "13-24"); }
close(); finish();
