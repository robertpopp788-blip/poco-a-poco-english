/* The whole game joined, with the 3D island behind the screens: a new player and a made-up old rich save, on all three sides.
   SHOTS=dir keeps a picture of every step;  SIZE=390x844 | 1280x800 ...;  WHO=new | old */
import { mkdir } from "node:fs/promises";
import { browser, check, finish } from "./lib.mjs";
import { homeSave } from "./places/save.mjs";
const T = new Date().toISOString().slice(0, 10), dir = process.env.SHOTS, sizes = (process.env.SIZE || "390x844,1280x800").split(","), who = process.env.WHO || "new,old";
if (dir) await mkdir(dir, { recursive: true });
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
for (const size of sizes) for (const w of who.split(",")) {
  const [width, height] = size.split("x").map(Number), old = w === "old", tag = `${w}-${width}`;
  const S = old && { ...homeSave(T, { size: 4, farms: 10, things: "all", crew: 1 }) };
  const { page, done } = await browser({ width, height, storage: old ? { "pocoapoco.v1": S, "pocoapoco.side": "en" } : { "pocoapoco.other": "1" } });
  const shot = async (n) => { if (dir) await page.screenshot({ path: `${dir}/${tag}-${n}.png` }); };
  const at = (n) => page.waitForFunction((n) => document.body.dataset.screen === n && !document.body.classList.contains("busy"), { timeout: 10000 }, n).then(() => true, () => false);
  const tap = async (s) => { const ok = await page.waitForSelector(s, { visible: true, timeout: 8000 }).catch(() => null); if (!check(`${tag}: there is ${s}`, ok)) return shot("missing" + s.replace(/\W/g, "")); await page.$eval(s, (x) => x.click()); };
  const go = (...a) => page.evaluate((a) => app.go(...a), a);
  const fits = async (n) => { const bad = await page.evaluate(() => { const w = innerWidth, out = []; if (document.documentElement.scrollWidth > w) out.push("page " + document.documentElement.scrollWidth); for (const e of document.querySelectorAll("#screen button, #screen h1, #screen h2, .dock button")) { const r = e.getBoundingClientRect(); if (r.width && !e.closest(".pl-garland, .bd-scroll") && (r.right > w + 1 || r.left < -1)) { let p = e.parentElement, ok = false; for (; p; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX)) ok = true; if (!ok) out.push(e.id || e.textContent.slice(0, 20)); } } return out; }); check(`${tag}: ${n} fits`, !bad.length, bad); };
  if (!old) {
    check(`${tag}: welcome`, await at("welcome")); await nap(500); await shot("welcome");
  }
  for (const side of ["en", "geo", "es"]) {
    if (!old && side === "en") { await tap("#side-en"); await tap("#go-on"); await tap("#level-1"); }
    else if (side !== "en") { await page.evaluate((s) => app.setSide(s), side); if (!old && side === "es") { await at("welcome"); await nap(400); await shot("welcome-es"); await tap("#level-1"); } }
    check(`${tag}: ${side} home`, await at("home"));
    const ok = await page.waitForFunction((s) => document.querySelector(".scene")?.hidden && !!document.querySelector("canvas.w-cv"), { timeout: 60000 }, side).then(() => true, () => false);
    check(`${tag}: ${side} the 3D island stands behind Today`, ok); await nap(2500); await fits(side + " Today"); await shot(side + "-today");
    await page.click('[data-tab="island"]'); await nap(1800); await fits(side + " walking"); await shot(side + "-walk");
    const guide = { en: "guide_bunny", geo: "guide_parrot", es: "guide_ajo" }[side];
    check(`${tag}: ${side} the guide and the companion are there`, await page.waitForFunction((g) => app.world.actor(g)?.model && app.world.actor("pet")?.model && app.world.actor("player")?.model, { timeout: 15000 }, guide).then(() => true, () => false));
    await page.evaluate((g) => { const e = app.world.engine, s = e.spots.guide.at; e.player.place(e.nav.nearest(s[0] + 1, s[1] + 1.6, s)); e.rig.snap(e.player.walker); }, guide); await nap(1500); await shot(side + "-guide");
    const st = await page.evaluate(() => ({ ...app.world.engine.most(), people: app.world.engine.actors.size })); check(`${tag}: ${side} within the budget with people`, st.draws < 60 && st.tris < 180000, st); if (process.env.LOUD) console.log(tag, side, JSON.stringify(st));
    await page.evaluate((g) => void app.talk(g), guide); await page.waitForSelector(".tbar", { timeout: 8000 }).catch(() => {}); await nap(1100); check(`${tag}: ${side} the guide talks`, await page.$(".tbar .tline")); await shot(side + "-talk"); await page.keyboard.press("Escape"); await nap(400);
    if (side === "geo") { // what is asked on the island counts
      const n = () => page.evaluate(() => ({ mem: Object.keys(app.S.mem?.items || {}).length + JSON.stringify(app.S.mem?.items || {}).length, flag: app.S.life?.geoLearn?.flag?.day }));
      const was = await n(); await page.evaluate(() => void app.world.thing("geo:flagpole").run()); await page.waitForSelector(".tbar .tpick img", { timeout: 8000 }).catch(() => {}); await nap(900); await fits("the flag"); await shot("geo-flag"); await page.evaluate(() => document.querySelector(".tbar .tpick").click()); await nap(500); await page.keyboard.press("Escape"); await nap(1200);
      const now = await n(); check(`${tag}: the flag of the day counts`, now.flag === T && now.mem !== was.mem, [was, now]); await shot("geo-flag-up");
      await page.evaluate(() => void app.world.thing("geo:bust1").run()); await page.waitForSelector(".riddle-all button", { timeout: 8000 }).catch(() => {}); await nap(500); await shot("geo-statue"); await page.evaluate(() => document.querySelector(".riddle-all button").click()); await nap(400); check(`${tag}: a statue counts`, (await page.evaluate(() => { document.querySelector(".riddle-end .btn").click(); return new Promise((r) => setTimeout(() => r(JSON.stringify(app.S.mem.items).length), 900)); })) !== (now.mem - await page.evaluate(() => Object.keys(app.S.mem.items).length)));
    }
    if (old || side === "en") for (const p of ["villagers", "quests", "calendar", "album", "mailbox"]) { await go(p, {}); check(`${tag}: ${side} ${p} opens`, await at(p)); await nap(600); await fits(`${side} ${p}`); if (side === "en") await shot("p-" + p); }
    if (old) for (const [p, o, n = p] of [["shop", {}], ["shop", { id: { en: "hardware", geo: "maps", es: "panaderia" }[side] }, "village"], ["bag", {}], ["farm", {}], ["kitchen", {}], ["jobs", {}], ["museum", {}], ["trophies", {}], ["missions", {}], ["diary", {}]]) { await go(p, o); check(`${tag}: ${side} ${n} opens`, await at(p)); await nap(900); await fits(`${side} ${n}`); await shot(`${side}-l-${n}`); }
    await page.click('[data-tab="learn"]'); check(`${tag}: ${side} Learn`, await at("learn")); await nap(1200); await fits(side + " Learn"); await shot(side + "-learn");
    await page.click('[data-tab="me"]'); await at("me"); await nap(700); await fits(side + " Me"); await shot(side + "-me");
    await go("me", { tab: "sound" }); await nap(700); await fits(side + " sound"); await shot(side + "-sound");
    await go("home", {}); await at("home"); await nap(300); await tap("#next-step"); check(`${tag}: ${side} the next step opens`, await page.waitForFunction(() => document.querySelector(".pl-ex, .bd, .pl-stage"), { timeout: 10000 }).then(() => true, () => false)); await nap(1300); await shot(side + "-round");
    // Styles of one area once hid the question of another, after Learn had been open
    await page.evaluate((s) => app.go("board", s === "geo" ? { set: "presidents", id: "1-12", mode: "find" } : { set: "words", id: "a1" }, { replace: true }), side); await page.waitForSelector(".bd-t", { timeout: 9000 }).catch(() => {}); await nap(700);
    check(`${tag}: ${side} a board asks its question`, await page.evaluate(() => { const r = document.querySelector(".bd-who")?.getBoundingClientRect(); return r?.height > 20 && r.width > 30; })); await fits(side + " board"); await shot(side + "-board");
    await page.evaluate(() => app.reset("home")); await at("home"); await nap(300);
  }
  if (old) for (const p of ["home", "house"]) { await go("home", { place: p }); await nap(9000); await fits(p); await shot(p); }
  if (old) for (const [p, o] of [["fishing", {}], ["sea", {}], ["stove", { dish: "dish_elote" }]]) { await go(p, o); await nap(4000); await shot("g-" + p); await page.evaluate(() => app.reset("home")); await at("home"); }
  check(`${tag}: nothing left this machine`, !page.outside.length, page.outside); check(`${tag}: no errors`, !page.errors.length, page.errors.slice(0, 6));
  await done();
}
finish();
