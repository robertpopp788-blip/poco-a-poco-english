/* Learn's shelves (screens/shelves.js): every board, level, game and mode is there with v90's keys, and the search finds them. */
import { load, check, finish } from "./lib.mjs";
const S = { v: 1, level: 1, skills: {}, items: {}, days: {}, sorted: {}, para: {}, settings: { name: "", es: true }, b2: { bests: { "2:tap": { pct: 71, secs: 9 }, "2:one:hard": { pct: 100, secs: 9 } } }, es: { level: 1, skills: {}, days: {}, sorted: {}, para: {}, "a1-4": { bests: { one: { pct: 60, secs: 9 } } } },
  pres: { items: {}, best: { "13-24:hard": { pct: 90, secs: 9 }, type: { pct: 50, secs: 9 } } }, flags: { bests: { "eu:one": { pct: 70, secs: 9 } } }, caps: { bests: { map: { pct: 80, secs: 9 }, "1-10": { pct: 99, secs: 9 } } }, eco: { carrots: 0, day: null } };
const { mods: [app0, sh, pr, St], close } = await load(["src/core/app.js", "src/screens/shelves.js", "src/core/progress.js", "src/core/state.js"], { storage: { "pocoapoco.next.v1": S, "pocoapoco.next.side": "en", "pocoapoco.next.copied": "1" } });
const app = app0.default, start = async (s) => { St.storeSide(s); await app.content.load(s); };
St.load();
if (!app.S) { check("the save is there", false); } else {
  await start("en");
  const en = sh.shelves("en"), b2 = en.find((x) => x.id === "b2").items();
  check("six levels, easiest first", en.map((x) => x.short).join() === "A1,A2,B1,B2,C1,C2", en.map((x) => x.short));
  check("every English board is on a shelf", en.reduce((n, x) => n + x.items().length, 0) === pr.allBoards().length);
  check("a board knows its own scores", b2[1].done && b2[1].modes[0].best.pct === 71 && b2[1].modes[1].bestHard.pct === 100 && !b2[0].done && !b2[2].done);
  check("titles are one language, the Spanish apart", b2[1].title === "Work" && b2[1].titleEs === "Trabajo" && en.every((x) => x.items().every((i) => !/ · /.test(i.title + i.titleEs))));
  check("the way there", JSON.stringify(b2[1].modes[1].go(true)) === '["board",{"set":"words","id":"b2","n":2,"mode":"one","hard":true}]', b2[1].modes[1].go(true));
  check("a new board pays, an old one hardly", b2[2].pay.n === 40 && b2[1].pay.n === 1);
  const hit = (q, l) => sh.search(q, l).map((x) => x.item.title);
  check("search: a theme, a level, a word, accents or not", hit("travel", en).includes("Travel and city") && sh.search("b2", en)[0].shelf.id === "b2" && hit("SALARY", en).includes("Work") && hit("prestamo", en).length >= 1 && !hit("zzzz", en).length, hit("travel", en));
  await start("geo");
  const geo = sh.shelves("geo"), find = (id) => geo.find((x) => x.id === id).items();
  check("six games", geo.map((x) => x.id).join() === "presidents,us,eu,af,flags,looks");
  check("presidents: four boards, the full one, in order, random", find("presidents").map((x) => x.id).join() === "pres:1-12,pres:13-24,pres:25-36,pres:37-47,pres:1-47,pres:type,pres:rand", find("presidents").map((x) => x.id));
  check("presidents: scores", find("presidents")[1].modes[0].bestHard.pct === 90 && find("presidents")[5].done && !find("presidents")[0].done);
  check("capitals: 5, 2 and 3 groups and all of them, map and typing", [6, 3, 4].join() === ["us", "eu", "af"].map((k) => find(k).length).join() && find("us").at(-1).modes[0].best.pct === 80 && find("us")[0].modes[1].best.pct === 99);
  check("flags: eight sets, three ways, look-alikes one more", find("flags").length === 8 && find("flags")[0].modes.length === 3 && find("looks").length === 3 && find("looks")[0].modes.at(-1).id === "see");
  check("easy and hard are paid apart in Geography", find("presidents")[1].modes[0].pay(true).n === 1 && find("presidents")[1].modes[0].pay(false).n === 40);
  check("search: a president, a state, a country", hit("lincoln", geo)[0].replace(/\u2060/g, "") === "13–24" && hit("texas", geo).length === 2 && hit("cote divoire", geo).length + hit("cote", geo).length >= 1);
  /* one switch for easy and hard, and how a board stands each way */
  const p2 = find("presidents")[1], eu = find("flags").find((x) => x.id === "flags:eu");
  check("a hard best is a hard best, and the easy carrots still show", sh.standing(p2, true).best.pct === 90 && !sh.standing(p2, true).open && !sh.standing(p2, false).best && sh.standing(p2, false).open === 40);
  check("one flag at a time is the same both ways", sh.standing(eu, true).best?.pct === 70 && sh.standing(eu, false).best?.pct === 70);
  delete app.S.next.learn; app.S.flags.hard = true; check("the switch starts from what the old game had", sh.hardNow() === true); sh.setHard(false); check("and is kept in one place", sh.hardNow() === false && app.S.next.learn.hard === false && app.S.flags.hard === true); delete app.S.flags.hard;
  check("each game says what easy and hard mean for it", find("us")[0].level[1][0] === "No hints" && /again/.test(p2.level[1][0]));
  app.S.pres.best["1-12"] = { pct: 88, secs: 30, at: "2026-03-02" }; app.S.flags.bests["am:tap:hard"] = { pct: 95, secs: 30, at: "2026-03-05" };
  const l = sh.lastPlayed(2); check("the boards played last, newest first, ready to start", l.length === 2 && l[0].go[1].set === "flags" && l[0].go[1].hard === true && l[0].best.pct === 95 && l[1].go[1].id === "1-12" && !l[1].hard && /^Presidents/.test(l[1].title), l);
  await start("es");
  const es = sh.shelves("es"), a1 = es[0].items();
  check("Spanish: ten boards a level, each with its own record", es.length === 6 && a1.length === 10 && a1[3].done && a1[3].modes[1].best.pct === 60 && !a1[0].done && a1[3].modes[0].go()[1].id === "a1-4", a1.map((x) => x.title));
  check("Spanish: titles in English", a1[1].title === "Food and drink");
  await start("geo");
  sh.addShelf({ side: "geo", id: "rivers", order: 5, title: "Rivers", items: () => [] }); sh.addShelf({ side: "geo", id: "flags", order: 30, title: "New flags", items: () => [] });
  const after = sh.shelves("geo"); check("an area can add a shelf or take one over", after[0].id === "rivers" && after.filter((x) => x.id === "flags").length === 1 && after.find((x) => x.id === "flags").title === "New flags");
}
close(); finish();
