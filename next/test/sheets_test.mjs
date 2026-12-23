/* Back and what is open over a page: the topmost closes first, only then the page changes, and nothing outlives its page. By hand where it went
   wrong once, then every button of every screen is pressed, and Back after each sheet that opens. */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { check, finish } from "./lib.mjs";
import { NEXT } from "../build.mjs";
import { island } from "./life-save.mjs";
const nap = (ms) => new Promise((r) => setTimeout(r, ms));

/* A dialog that isn't opened by the kit would know nothing of Back */
const files = readdirSync(path.join(NEXT, "src"), { recursive: true }).filter((f) => f.endsWith(".js")), own = files.filter((f) => /\.showModal\(/.test(readFileSync(path.join(NEXT, "src", f), "utf8")));
check("every dialog opens through the kit", own.length === 1 && /^ui.index\.js$/.test(own[0]), own);

/* The limit of a scene is the pile's own, whatever is asked for and whoever forgets to end it */
{
  const real = globalThis.setTimeout; let ms = 0, run = null, ended = 0; globalThis.setTimeout = (f, n) => { run = f; ms = n; };
  const L = await import("../src/core/layers.js"); L.layer(() => ended++, { hold: 9e9 }); globalThis.setTimeout = real;
  check("a scene has a limit", ms === 15000 && L.holding() && L.closeTop() && L.layers() === 1); run(); check("and is over then", ended === 1 && !L.holding() && !L.layers() && !L.closeTop());
}

const hands = (b) => {
  const { page } = b, h = {
    now: () => page.evaluate(() => { const c = app.current(); return { page: c.name + JSON.stringify(c.params), open: document.querySelectorAll("dialog[open]").length, left: document.querySelectorAll("dialog").length, screens: document.querySelectorAll(".screen:not([data-leaving])").length }; }),
    back: async (ms = 260) => { await page.evaluate(() => history.back()); await nap(ms); }, fwd: async () => { await page.evaluate(() => history.forward()); await nap(400); },
    tap: async (sel) => { await page.waitForSelector(sel, { timeout: 9000 }); await page.evaluate((s) => document.querySelector(s).click(), sel); await nap(160); },
    at: (name) => page.waitForFunction((n) => document.body.dataset.screen === n && !document.body.classList.contains("busy") && document.querySelectorAll(".screen").length === 1, { timeout: 9000 }, name).then(() => true, () => false),
    is: async (what, name, open) => { const ok = await h.at(name); await nap(80); const n = await h.now(); return check(what, ok && n.open === open && n.left === open && n.screens === 1, n); }
  };
  return h;
};

/* ---------- on a phone ---------- */
{
  const b = await island({ width: 360, height: 740 }), { page } = b, { now, back, fwd, tap, is } = hands(b);
  await is("Today", "home", 0); await tap(".hud-streak"); await is("the days, on the very first page", "home", 1);
  await back(); await is("Back closes them and stays in the game", "home", 0);
  await tap(".hud-streak"); await tap("dialog[open] .shut"); await is("closed by hand", "home", 0); await tap(".hud-streak"); await back(); await is("and again with Back", "home", 0);
  await b.go("home", { walk: true }); await tap("#menu"); await is("My things over the island", "home", 1);
  await back(); await is("Back: the island, nothing over it", "home", 0); check("still walking", /walk/.test((await now()).page));
  await fwd(); await is("Forward opens nothing by itself", "home", 0); await back(); check("one Back is one step, whatever was closed before", !/walk/.test((await now()).page), await now());
  await b.go("home", { walk: true }); await tap("#menu"); await tap("#sys-shop"); await is("a tile leads on and takes the sheet with it", "shop", 0); await back(); await is("Back from there: the island", "home", 0); check("walking again", /walk/.test((await now()).page), await now());

  await b.go("shop", { cat: "farm" }); await tap(".li-grid > *"); await is("a thing in the shop", "shop", 1); await back(); await is("Back: the shop, no Buy button left", "shop", 0);
  await tap(".li-grid > *"); await page.keyboard.press("Escape"); await nap(200); await is("Escape: the same", "shop", 0);
  await tap(".li-grid > *"); await page.evaluate(() => { history.back(); history.back(); }); await nap(700); await is("Back twice, fast: the sheet and then the page", "home", 0);
  await fwd(); await is("Forward: the shop without a sheet", "shop", 0);
  await tap(".li-grid > *"); await page.evaluate(() => app.go("learn")); await is("another page takes the sheet away", "learn", 0); await back(); await is("and Back is the shop", "shop", 0);
  await tap(".li-grid > *"); await page.evaluate(() => app.back()); await nap(250); await is("the game's own Back closes it too", "shop", 0); await page.evaluate(() => app.back()); await nap(400); await is("and then leaves", "home", 0);

  await b.go("jobs"); await tap(".li-pet"); await is("a companion's job", "jobs", 1);
  await page.evaluate(() => [...document.querySelectorAll("dialog[open] button")].find((x) => /End the job/.test(x.textContent)).click()); await nap(200); await is("and a question over it", "jobs", 2);
  await back(); await is("Back closes the question", "jobs", 1); await back(); await is("then the sheet", "jobs", 0); await back(); check("then the page", !/jobs/.test((await now()).page), await now());

  /* a lesson asks first: its question is over the page as well */
  await b.go("learn"); await page.evaluate(() => app.go("lesson", { skill: "grammar", mode: "normal" })); await page.waitForFunction(() => document.body.classList.contains("full") && document.querySelector(".screen button")); await nap(700);
  for (let i = 0; i < 6; i++) { // an answer, whatever is asked
    if (await page.$(".screen input:not(:disabled)")) await page.type(".screen input:not(:disabled)", "is");
    await page.evaluate(() => [...document.querySelectorAll(".stage-body .choice, .stage-body .word, .screen .btn.main")].filter((e) => !e.disabled && e.offsetParent).slice(0, 1).concat([...document.querySelectorAll(".screen .btn.main:not(:disabled)")].slice(0, 1)).forEach((e) => e.click())); await nap(250);
  }
  await back(400); const asked = await now(); check("Back in a lesson asks", asked.open === 1 && asked.screens === 1, asked);
  await back(400); const stay = await now(); check("Back again: she stays", stay.open === 0 && stay.page === asked.page, stay);
  await back(400); await page.evaluate(() => [...document.querySelectorAll("dialog[open] button")].at(-1).click()); await is("Leave leaves", "learn", 0);
  await page.reload({ waitUntil: "load" }); await is("after a reload", "home", 0); await tap(".hud-streak"); await back(); await is("the same", "home", 0);
  check("no errors", !page.errors.length, page.errors.slice(0, 3)); await b.done();
}

/* ---------- on a laptop: leave a lesson, Forward, Learn, a board, Back ---------- */
{
  const b = await island({ side: "es", width: 1280, height: 800 }), { page } = b, { back, fwd, tap, is, at } = hands(b);
  await at("home"); await page.evaluate(() => app.go("lesson", { skill: "grammar", mode: "normal" })); await page.waitForFunction(() => document.body.classList.contains("full")); await nap(600); await page.evaluate(() => app.back()); await is("left the lesson", "home", 0);
  await fwd(); await nap(500); await page.evaluate(() => app.go("learn")); await at("learn"); await nap(500);
  const board = await page.evaluate(() => { const x = [...document.querySelectorAll(".screen button")].find((e) => /First words/.test(e.textContent)); x?.click(); return !!x; }); await nap(250);
  check("there is First words", board); await is("its sheet", "learn", 1); await back(400); await is("Back: Learn, nothing over it", "learn", 0);
  check("no errors", !page.errors.length, page.errors.slice(0, 3)); await b.done();
}

/* ---------- a scene nobody can leave, and that can't keep anybody ---------- */
{
  const b = await island({ width: 390, height: 844 }), { page } = b, { back, at, now, tap } = hands(b), on = () => page.evaluate(() => !!document.querySelector(".scene-over"));
  await at("home"); await tap(".hud-streak"); await page.evaluate(() => { window.gone = 0; const n = document.createElement("p"); n.textContent = "Goodbye"; app.scene(n, { ms: 2600 }).then(() => { window.gone++; }); }); await nap(100);
  const a = await now(); check("a scene takes what was open away", a.open === 0 && await on(), a);
  await back(); await back(); await page.keyboard.press("Escape"); await page.keyboard.press("Enter"); await page.mouse.click(60, 800); await page.mouse.click(150, 820); await page.evaluate(() => app.back()); await nap(200);
  const c = await now(); check("Back, Escape, keys and taps wait", c.page === a.page && await on(), c);
  await nap(2300); check("it ends by itself", !await on() && await page.evaluate(() => window.gone === 1 && ![...document.body.children].some((x) => x.inert)));
  await b.go("learn"); await back(400); check("and Back works again", await at("home"));
  await page.evaluate(() => { app.scene(document.createElement("p"), { ms: 9000 }); setTimeout(() => app.go("me"), 200); }); await nap(120); check("a second scene", await on()); check("another page ends it", await at("me") && !await on());
  check("no errors", !page.errors.length, page.errors.slice(0, 3)); await b.done();
}

/* ---------- every sheet there is ---------- */
const life = [["farm"], ["shop"], ["shop", { cat: "farm" }], ["shop", { cat: "wear" }], ["kitchen"], ["bag"], ["wardrobe"], ["pets"], ["jobs"], ["taxes"], ["museum"], ["trophies"], ["diary"], ["missions"]];
const all = { en: [["home"], ["home", { walk: true }], ["learn"], ["trouble"], ["reviews"], ["progress"], ["me", { tab: "learning" }], ["me", { tab: "more" }], ["mailbox"], ["villagers"], ["album"], ["quests"], ["calendar"], ["friends"], ...life], es: [["home"], ["learn"], ["trouble"], ["me", { tab: "learning" }]], geo: [["home"], ["learn"], ["geo"], ["trouble"]] };
const found = new Set();
for (const side of Object.keys(all)) {
  const b = await island({ side, width: 390, height: 844 }), { page } = b, h = hands(b), wrong = [];
  for (const [name, params = {}] of all[side]) {
    if (!await page.evaluate((n) => app.hasScreen(n), name)) { check(`${side}: there is a page ${name}`, false); continue; }
    try { await b.go(name, params); } catch (e) { check(`${side}: ${name} opens`, false, String(e).slice(0, 80)); continue; }
    const key = JSON.stringify(params), home = `${name}${key}`, n = await page.evaluate(() => document.querySelectorAll(".screen button").length), kinds = new Map();
    for (let i = 0; i < n; i++) {
      if ((await h.now()).page !== home) { try { await b.go(name, params); } catch { break; } }
      // two of each kind are enough: a shop has forty tiles
      const was = await page.evaluate((i) => { const x = document.querySelectorAll(".screen button")[i]; return x && !x.disabled && x.offsetParent && !x.closest(".hud-next, .pick") && x.id !== "next-step" && !/^(Back|Close|Leave)$/.test(x.ariaLabel) ? `${x.className}|${x.parentElement.className}` : ""; }, i);
      if (!was || (kinds.get(was) || 0) >= 2) continue; kinds.set(was, (kinds.get(was) || 0) + 1);
      await page.evaluate((i) => document.querySelectorAll(".screen button")[i].click(), i); await nap(110); await page.waitForFunction(() => !document.body.classList.contains("busy"), { timeout: 5000 }).catch(() => {});
      let s = await h.now(); if (!s.open) continue; const there = s.page;
      const title = await page.evaluate(() => [...document.querySelectorAll("dialog[open]")].at(-1).querySelector("h2, p")?.textContent.slice(0, 40)); found.add(`${name}: ${title}`);
      for (let k = s.open; k > 0; k--) { await h.back(120); s = await h.now(); if (s.open !== k - 1 || s.page !== there) wrong.push(`${home} "${title}" ${JSON.stringify(s)}`); }
    }
  }
  check(`${side}: Back closes every sheet and the page stays`, !wrong.length, wrong.slice(0, 6)); check(`${side}: no errors`, !page.errors.length, page.errors.slice(0, 3)); await b.done();
}
console.log(`   ${found.size} sheets`); if (process.env.LOUD) console.log([...found].join("\n"));
check("it found them", found.size >= 34, [...found]);
finish();
