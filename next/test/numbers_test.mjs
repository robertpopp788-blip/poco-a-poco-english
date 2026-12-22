/* What an old player's numbers were, they still are: the same save opened in v90 and in the remake, on all three sides. Days in a row,
   the best run, days played, carrots, level, words learned, boards and games finished, medals, trophies, the museum.
   The Geography days are v90's: most of them only live in the dates of old scores and presidents (geoDays in geo.js). */
import { browser, check, finish } from "./lib.mjs";
import { oldSave, day } from "./old-save.mjs";
const t = new Date(), today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
const { page, url, done } = await browser({ keep: true, width: 1280, height: 800 });
const root = new URL("../", url).href, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const save = oldSave(today), d = (n) => day(today, n);
save.geo = { days: { [d(-1)]: 4 } }; save.pres.best["1-12"].at = d(-2); save.capsEu.bests["1-23"].at = d(-3); // three in a row, one of them written down
save.flags.bests["eu:one"].at = d(-20); save.flags.bests["eu:tap"].at = d(-19); save.pres.items.pr1.last = d(-18); save.caps.bests.map.at = d(-17); // and four in a row long ago
save.settings.islandEs = save.settings.islandGeo = save.settings.island = false; Object.assign(save.skills, { grammar: { ...save.skills.grammar, ptr: 60 }, translate: { ...save.skills.translate, ptr: 9 } });
await page.goto(root + "manifest.json"); await page.evaluate((s) => { localStorage.setItem("pocoapoco.v1", JSON.stringify(s)); localStorage.setItem("pocoapoco.me", "girl"); }, save);

const nums = (s) => (String(s).match(/\d+/g) || []).map(Number);
const old = async (side) => {
  await page.goto(root + "manifest.json"); await page.evaluate((s) => localStorage.setItem("pocoapoco.side", s), side);
  await page.goto(root, { waitUntil: "load" }); await page.waitForFunction(() => window.POCO_APP?.S && POCO_APP.view && window.POCO_SHOP && window.MEM && window.MISSIONS, { timeout: 20000 }); await wait(800);
  // A medal on every set there is, one to four in turn, so a set the remake doesn't know shows up as a missing medal
  await page.evaluate((on) => {
    const A = POCO_APP, m = A.S.mem; let i = 0; A.ECO(); MEM.statsCard();
    for (const k of MEM.catalog().decks) if (!k.key.includes(":world")) m.decks[k.key] = { side: A.side(), medal: 1 + (i++ % 4), wob: 0, checks: 2, tried: on, learned: on, last: on, next: "2099-01-01" };
    A.save();
  }, d(-9));
  return page.evaluate(async () => {
    const A = POCO_APP, el = document.createElement("div"), q = (s) => [...document.querySelectorAll(s)].map((x) => x.textContent.trim().replace(/\s+/g, " ")), o = {};
    A.lib.go("stats"); await new Promise((r) => setTimeout(r, 400)); o.view = A.view;
    o.row = q(".card.spread.center .score").map(Number); o.medals = q(".mem-medals.sm b").map(Number); o.keep = q(".mem-keep")[0];
    o.skills = [...document.querySelectorAll(".card .bar")].map((x) => x.closest(".card").textContent.replace(/\s+/g, " ").trim()); o.museum = q(".lf-trophy-card")[0]; o.scores = q("ul.list b").filter((x) => /%$/.test(x)).length;
    if (A.side() !== "geo") { POCO_UI.tab("learn"); A.home(); await new Promise((r) => setTimeout(r, 400)); o.learn = document.body.textContent.match(/(\d+) of (\d+) finished · now/)?.slice(1).map(Number); }
    o.grabs = window.__poco.carrots.upForGrabs();
    o.done = o.learn; o.carrots = A.S.eco.carrots; o.total = A.S.eco.total; return o;
  });
};
const now = async (side) => {
  await page.evaluate((s) => app.setSide(s), side); await page.waitForFunction((s) => document.body.dataset.screen === "home" && app.side === s && app.content.now(s), { timeout: 15000 }, side);
  return page.evaluate(async () => {
    const o = { row: [app.streak(), app.bestStreak(), Object.keys(app.days()).length], carrots: app.S.eco?.carrots, total: app.S.eco?.total }, decks = app.memory.decks(), m = app.S.mem.decks;
    const tr = await app.learnTrophies(); o.medals = [1, 2, 3, 4].map((l) => decks.filter((x) => (m[x.key]?.medal || 0) >= l).length).concat(tr.filter((x) => x.have).length); o.trophies = tr.length;
    o.keep = app.memory.plan().streak;
    o.skills = app.side === "geo" ? [] : ["grammar", "translate", "speaking"].map((k) => app.levelNow(k));
    app.go("me"); for (let i = 0; i < 50 && !document.querySelector(".screen:last-child .me-top p"); i++) await new Promise((r) => setTimeout(r, 60)); o.me = document.querySelector(".screen:last-child .me-top p")?.textContent;
    const wait = async (q, n = 1) => { for (let i = 0; i < 80 && document.querySelectorAll(".screen:last-child " + q).length < n; i++) await new Promise((r) => setTimeout(r, 60)); return [...document.querySelectorAll(".screen:last-child " + q)].map((x) => x.getAttribute("aria-label") || x.textContent); };
    app.go("museum"); o.museum = (await wait("section .num", 1)).map((x) => /^(\d+) of (\d+)$/.exec(x)).filter(Boolean).reduce((a, x) => [a[0] + +x[1], a[1] + +x[2]], [0, 0]);
    app.go("learn"); o.grabs = +(await wait(".ln-grabs b"))[0].replace(/\D/g, ""); { const mine = Object.values(app.content.now()?.boards || {}).flatMap((A) => A.all || [A]).filter((B) => B.mine); o.mine = { n: mine.length, pay: mine.reduce((n, B) => n + app.payTag(`wb:${B.key}:${B.n}`, false).n, 0) }; } // the boards v90 didn't have
    if (app.side !== "geo") { o.done = (o.shelves = await wait("[id^=shelf-]")).map((x) => /(\d+) of (\d+) bo/.exec(x)).filter(Boolean).reduce((a, x) => [a[0] + +x[1], a[1] + +x[2]], [0, 0]); }
    return o;
  });
};
const was = {};  for (const s of ["en", "geo", "es"]) was[s] = await old(s);
await page.goto(url, { waitUntil: "load" }); await page.waitForFunction(() => window.app?.idle, { timeout: 15000 }); await page.evaluate(() => app.needEco());
const is = {}; for (const s of ["en", "geo", "es"]) is[s] = await now(s);
if (process.env.LOUD) console.log(JSON.stringify([was, is]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), NAME = { en: "English", geo: "Geography", es: "Spanish" };
for (const s of ["en", "geo", "es"]) {
  const a = was[s], b = is[s], n = NAME[s];
  check(`${n}: days in a row, best, days played`, a.row.length === 3 && same(a.row, b.row), [a.row, b.row]);
  check(`${n}: medals of each level, trophies won`, a.medals.length === 5 && a.medals[3] > 0 && same(a.medals, b.medals), [a.medals, b.medals]);
  check(`${n}: carrots, now and in all`, a.carrots === 845 && a.carrots === b.carrots && a.total === b.total, [a.carrots, b.carrots, a.total, b.total]);
  check(`${n}: warm-ups kept up, days in a row`, nums(a.keep)[0] === b.keep, [a.keep, b.keep]);
  check(`${n}: finds given to the museum`, s === "geo" || same(nums(a.museum).slice(1, 3), b.museum), [a.museum, b.museum]);
  if (s !== "geo") check(`${n}: level, learned and strong of every lesson`, a.skills.length === 3 && a.skills.every((x, i) => x.includes(`${b.skills[i].level} Learned ${b.skills[i].learned}/${b.skills[i].of} `) && x.includes(`(long-term) ${b.skills[i].strong} `)), [a.skills, b.skills]);
  // The remake has Trouble boards for flags and presidents as well, one carrot a day each; this save has both
  check(`${n}: carrots still to earn`, a.grabs > 0 && a.grabs + (s === "geo" ? 2 : 0) === b.grabs - b.mine.pay, [a.grabs, b.grabs, b.mine]);
  if (s !== "geo") check(`${n}: boards finished`, a.done?.[0] > 0 && same(a.done, [b.done[0], b.done[1] - b.mine.n]), [a.done, b.done]);
}
check("the Geography days written down nowhere else are still there", same(is.geo.row, [3, 4, 7]), is.geo.row);
check("Me says them", /3 days in a row, best 4, 7 days played/.test(is.geo.me), is.geo.me);
check("nothing was written for it", Object.keys(await page.evaluate(() => app.S.geo.days)).length === 1);
await done(); finish();
