/* A made-up island a few months in: animals, fields, crew, dishes, finds. Played with the real rules on life-game's clock, so it is
   the same every time. Day 7 is Monday 2026-12-21; the browser helpers below stop the page's clock there. */
import { load, browser } from "./lib.mjs";
import { oldSave } from "./old-save.mjs";
export const TODAY = "2026-12-21", NOW = "2026-12-21T17:30:00";
let kept;
/* kind: "rich" | "away" (last visit 5 days ago) | "new" (40 carrots, nothing else) */
export async function lifeSave(kind = "rich") {
  const S = oldSave(TODAY); S.next = { ...(S.next || {}) };
  if (kind === "new") { S.eco = { carrots: 62, total: 62 }; S.life = {}; S.mission = {}; return S; }
  if (!kept) {
    const real = Date, { mods: [g, A] } = await load(["test/life-game.mjs", "src/life/actions.js"]), G = g.game, inv = { rod: 1, shovel: 1, watering_can_big: 1, bench: 3, lantern: 2, sunflower: 2, sunhat: 1, bow: 1, dye_mint: 1, pbow: 1, scarf_sky: 1, bed: 1, table: 1, rug: 1, stove: 1, sofa: 1, cafe_cookie: 2, treat_crunchy: 1, spice_canela: 2, spice_piloncillo: 2 };
    G.start({ carrots: 9000, total: 11240, inv, land: { size: 3 }, fish: { goby: 6, sardine: 4, minnow: 3, clownfish: 2, puffer: 1, angel: 1 } });
    const all = (key, crops) => crops.forEach((c, i) => A.plant(`${key}:${i}`, c));
    for (const id of ["kitten", "fox", "panda", "coop", "egg", "egg", "sheeppen", "sheep", "sheep", "barn", "cow"]) A.buy(id);
    G.S.eco.coop.eggs = []; const pen = G.S.eco.farm.pens.coop; for (const n of ["Clara", "Pinta", "Nube"]) pen.animals.push({ id: "c" + n, name: n, kind: "white", born: "2026-12-14", hunger: 0 });
    for (let i = 0; i < 6; i++) A.buyFeed();
    for (const f of ["garden", "orchard", "milpa", "pond"]) A.openField(f); for (let i = 0; i < 3; i++) A.addPlot("garden"); A.sprinkler("orchard", 3);
    for (const p of ["coop", "sheeppen", "barn"]) A.feed(p);
    A.hire("kitten", "farmhand"); A.hire("fox", "fisher"); A.hire("panda", "cook"); A.buildBunks(); A.buildTavern();
    const day = { 0: () => { all("garden", ["tomato", "tomato", "lettuce", "pumpkin"]); all("orchard", ["apple", "orange"]); all("milpa", ["corn", "beans", "squash"]); all("pond", ["tilapia", "tilapia"]); } };
    for (let d = 0; d <= 6; d++) {
      G.to(d); day[d]?.(); const s = G.S;
      for (const p of ["coop", "sheeppen", "barn"]) { A.collect(p); A.feed(p); }
      A.meal("bunny"); A.meal("kitten"); A.meal("fox"); A.meal("panda");
      for (const f of ["garden", "orchard", "milpa", "pond"]) { const max = 8; for (let i = 0; i < max; i++) { try { A.pick(`${f}:${i}`); if (d < 6) A.plant(`${f}:${i}`, A.seedFor(`${f}:${i}`)); } catch { break; } } if (!(d === 6 && f === "milpa")) A.waterField(f); }
      if (d === 5) for (const x of ["dish_salsa", "dish_elote"]) A.cook(x);
      if (d === 3) kept = JSON.parse(JSON.stringify(s));
    }
    lifeSave.away = kept; kept = JSON.parse(JSON.stringify(G.S)); globalThis.Date = real;
  }
  const from = JSON.parse(JSON.stringify(kind === "away" ? lifeSave.away : kept));
  S.eco = { ...from.eco, wear: { player: { head: "sunhat", dress: "dye_mint" }, pet: { scarf: "scarf_sky" } } }; S.next = { ...S.next, ...from.next };
  S.eco.placed = [["coop", 5, 9.6], ["sheeppen", -3.2, 11.4], ["barn", 6.4, 1.6, 5.8], ["bench", -2.6, 6.8, 0.4], ["lantern", -1.4, 7.4], ["flowerbed", 8.2, 6.4], ["cherry", 9.6, 8.4]].filter(([id]) => S.eco.inv[id]).map(([id, x, z, rot = 0], i) => ({ id, uid: "out" + i, x, z, rot }));
  const last = kind === "away" ? S.eco.farm.date : "2026-12-20"; S.eco.day = { date: last, earned: 70, runs: {}, paid: {} };
  if (kind === "away") for (const p of [S, S.es, S.geo]) for (const d of Object.keys(p.days)) if (d > last) delete p.days[d]; S.eco.week = undefined; delete S.eco.week;
  S.eco.offshore = { records: { }, stars: 4, trips: 0, date: "2026-12-20", released: 2 };
  Object.assign(S.life.collect, { bag: { "beach:conch": 1, "beach:olive": 2, "fossil:trex_skull": 1 }, found: { ...S.life.collect.found }, donated: { ...S.life.collect.donated } });
  return S;
}
/* Open the game on that save with the clock stopped at NOW (it still ticks). o: browser() options + { kind, side } */
export async function island({ kind = "rich", side = "en", save, ...o } = {}) {
  const S = save || await lifeSave(kind), b = await browser({ ...o, keep: true, storage: { "pocoapoco.next.v1": JSON.stringify(S), "pocoapoco.next.side": side } });
  await b.page.evaluateOnNewDocument((t) => { const R = Date, d = new R(t).getTime() - R.now(); window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + d); } static now() { return R.now() + d; } }; }, NOW);
  await b.page.goto(b.url, { waitUntil: "load" });
  await b.page.waitForFunction(() => window.app?.S && app.current, { timeout: 15000 });
  await b.page.evaluate(() => app.needEco());
  b.go = async (n, p) => { await b.page.evaluate((n, p) => app.go(n, p), n, p); await b.page.waitForFunction((n) => document.body.dataset.screen === n && !document.body.classList.contains("busy"), { timeout: 8000 }, n); await new Promise((r) => setTimeout(r, 600)); };
  return b;
}
