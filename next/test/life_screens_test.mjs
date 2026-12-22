/* Island life in the browser: every screen on every side at 360 wide (nothing cut, nothing too small to read or press, one main button),
   then a day on the island by hand: the farm's one button, planting, buying, cooking, clothes, taxes, coming back, putting a bench out and
   doing the round out in the world. A made-up save, a stopped clock, no account. */
import { check, finish } from "./lib.mjs";
import { island } from "./life-save.mjs";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SCREENS = [["farm"], ["shop"], ["shop", { id: "cafe" }], ["shop", { cat: "farm" }], ["kitchen"], ["bag"], ["wardrobe"], ["pets"], ["jobs"], ["taxes"], ["museum"], ["trophies"], ["diary"], ["missions"], ["fishing"], ["sea"], ["stove", { dish: "dish_corn_tortillas" }]];
const real = (b) => b.page.errors.filter((x) => !/models\/\w+\.glb/.test(x)); // islands that aren't built yet show the grey box
const look = (page) => page.evaluate(() => {
  const root = document.querySelector(".screen:last-child"), out = [], seen = (n) => { const r = n.getBoundingClientRect(), s = getComputedStyle(n); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && +s.opacity > 0; };
  if (document.documentElement.scrollWidth > innerWidth || [...root.querySelectorAll(".panel-in")].some((x) => x.scrollWidth > x.clientWidth + 1)) out.push("too wide");
  for (const n of root.querySelectorAll("button,a,input,[role=button]")) { const r = n.getBoundingClientRect(); if (seen(n) && !n.disabled && (r.height < 43.5 || r.width < 43.5)) out.push(`small target ${Math.round(r.width)}x${Math.round(r.height)} "${n.innerText || n.getAttribute("aria-label")}"`); if (!(n.innerText || n.getAttribute("aria-label") || n.title || "").trim()) out.push("no name " + n.className); }
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) { const p = n.parentElement; if (!n.data.trim() || !seen(p) || p.closest("svg")) continue; const px = parseFloat(getComputedStyle(p).fontSize); if (px < 14.9) out.push(`small text ${px} "${n.data.slice(0, 30)}"`); if (/\bundefined\b|\bnull\b|NaN|\[object/.test(n.data)) out.push("odd text " + n.data.slice(0, 40)); if (/ · /.test(n.data) && /[áéíóúñ¡¿]/.test(n.data)) out.push("two languages " + n.data.slice(0, 40)); }
  const main = [...root.querySelectorAll(".btn.main")].filter(seen); if (main.length > 1) out.push("two main buttons: " + main.map((x) => x.innerText).join(" / "));
  return [...new Set(out)].slice(0, 6);
});

/* ---------- every screen ---------- */
for (const side of ["en", "es", "geo"]) {
  const b = await island({ side, width: 360, height: 740 });
  for (const [name, params] of SCREENS) {
    await b.page.evaluate(() => { document.querySelectorAll("dialog").forEach((d) => d.close()); app.reset(); });
    let said = []; try { await b.go(name, params || {}); await sleep(120); said = await look(b.page); } catch (e) { said = [String(e).slice(0, 90)]; }
    check(`${side}: ${name} ${params ? Object.values(params)[0] : ""}`, !said.length, said.join("; "));
  }
  check(side + ": no errors", !real(b).length, real(b).slice(0, 3).join(" | ")); await b.done();
}

/* ---------- a day, by hand ---------- */
{
  const b = await island({ width: 390, height: 844 }), { page } = b, S = (f) => page.evaluate(f), tap = (sel) => page.$eval(sel, (x) => x.click());
  const text = (t) => page.evaluate((t) => { const n = [...document.querySelectorAll("dialog[open] button, .screen:last-child button")].find((x) => !x.disabled && x.innerText.replace(/\s+/g, " ").includes(t)); n?.click(); return !!n; }, t);
  await b.go("farm");
  const jobs = await S(() => app.life.round().length), eggs = await S(() => app.S.eco.inv.freshegg || 0);
  await tap(".li-next .btn"); await sleep(900);
  check("the farm's button collects everything", await S(() => app.S.eco.inv.freshegg || 0) > eggs && await S(() => app.life.round().length) < jobs);
  for (let i = 0; i < 24 && await S(() => app.life.round().some((j) => j.kind !== "tax")); i++) { if (await page.$(".li-next .btn:not([disabled])")) await tap(".li-next .btn"); await sleep(420); if (await S(() => app.current().name !== "farm")) break; }
  check("pressing it to the end leaves nothing hungry, thirsty or ripe", await S(() => !app.life.round().some((j) => ["collect", "feed", "meal", "pick", "water"].includes(j.kind))), await S(() => app.life.round().map((j) => j.id + j.kind).join()));

  await b.go("shop", { item: "lantern" }); await page.waitForSelector("dialog[open]"); const had = await S(() => [app.S.eco.carrots, app.S.eco.inv.lantern]);
  await text("Buy"); await sleep(300);
  check("buying takes the price and gives the thing", await S(() => [app.S.eco.carrots, app.S.eco.inv.lantern]).then(([c, n]) => c === had[0] - 35 && n === had[1] + 1));
  await S(() => document.querySelectorAll("dialog").forEach((d) => d.close()));

  await b.go("wardrobe"); const hat = await S(() => app.S.eco.wear.player.head); await tap('[data-id="sunhat"]'); await sleep(200);
  check("clothes go on and off with a tap", await S(() => app.S.eco.wear.player.head) !== hat);
  await b.go("taxes"); const due = await S(() => app.S.eco.carrots); await text("Pay"); await sleep(400);
  check("taxes are paid once", await S(() => app.S.eco.carrots) < due && !(await S(() => app.life.round().some((j) => j.kind === "tax"))));
  await b.go("museum"); await text("Give all"); await sleep(500); check("the museum takes the finds", await S(() => Object.keys(app.S.life.collect.donated).length) > 1);

  /* The keyboard reaches everything on the farm, with a visible ring. */
  await b.go("farm"); let ring = 0; for (let i = 0; i < 8; i++) { await page.keyboard.press("Tab"); ring += await S(() => { const s = getComputedStyle(document.activeElement); return document.activeElement !== document.body && s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2 ? 1 : 0; }); }
  check("the keyboard shows where it is", ring >= 7, ring + " of 8");
  await S(() => { app.life.goals(); app.S.mission.en.w.days = []; app.S.mission.en.d.list = [{ id: "lessons", ev: "lesson", goal: 2, pay: 15, n: 0 }, { id: "ace", ev: "ace", goal: 1, pay: 20, n: 0 }]; app.emit("round:end", { kind: "lesson", id: "lesson:grammar", pct: 80 }); app.emit("round:end", { kind: "check", pct: 100 }); app.emit("round:end", { kind: "board", id: "x", pct: 95 }); }); await sleep(300);
  check("a finished lesson and a good board count for goals", await S(() => { const m = app.S.mission.en; return m.w.days.length === 1 && m.d.list[0].n === 1 && !!m.d.list[1].done; }), await S(() => JSON.stringify(app.S.mission.en)));
  check("a day: no errors", !real(b).length, real(b).slice(0, 3).join(" | ")); await b.done();
}

/* ---------- coming back ---------- */
{
  const b = await island({ kind: "away" }), { page } = b;
  check("days away are told", await page.evaluate(() => app.life.headline()?.id) === "back");
  await b.go("back"); check("the coming-back card is whole", !(await look(page)).length, (await look(page)).join("; "));
  await page.$eval(".li-next .btn.main", (x) => x.click()); await sleep(500);
  check("it leads to the one thing to do, and is told once", await page.evaluate(() => app.current().name === "farm" && app.life.headline()?.id !== "back"));
  check("coming back: no errors", !real(b).length, real(b).slice(0, 3).join(" | ")); await b.done();
}
/* ---------- the first days ---------- */
{
  const b = await island({ kind: "new", width: 360, height: 740 });
  for (const n of ["farm", "shop", "bag", "pets", "missions"]) { await b.go(n); const said = await look(b.page); check("new: " + n, !said.length, said.join("; ")); }
  check("new: no errors", !real(b).length, real(b).slice(0, 3).join(" | ")); await b.done();
}

/* ---------- out in the world ---------- */
{
  const b = await island({}), { page } = b, S = (f, ...a) => page.evaluate(f, ...a), still = () => page.waitForFunction(() => !app.life.world.state().moving, { timeout: 30000 }).catch(() => {});
  await b.go("home", { place: "home" }); await page.waitForFunction(() => app.life.world.state().ready && app.life.world.thing("life:next"), { timeout: 60000 }); await sleep(1500);
  await S(() => app.life.act.meal(app.S.eco.pets.active)); // or the one beside her asks first
  await S(() => app.life.world.walkTo([1, 11])); await still(); await sleep(400);
  const eggs = await S(() => app.S.eco.inv.freshegg || 0); check("the button holds the next job", await S(() => app.life.world.state().action) === "life:next", await S(() => JSON.stringify(app.life.world.state())));
  await S(() => document.querySelector(".w-act").click()); await sleep(600); await still(); await sleep(700);
  check("it walks there and collects", await S(() => app.S.eco.inv.freshegg || 0) > eggs);
  await S(() => app.go("decorate", { id: "bench" })); await page.waitForSelector(".li-arrbar .btn.main", { timeout: 15000 });
  await S(() => app.life.world.walkTo([-1, 9])); await still(); await sleep(500); let n = 0;
  while (n++ < 6 && await page.$(".li-arrbar .btn.main[disabled]")) { await S((n) => app.life.world.walkTo([[3, 11], [-6, 11], [0, 12], [-1, 7], [2, 8], [-5, 3]][n - 1]), n); await still(); await sleep(400); }
  const out = await S(() => app.S.eco.placed.length); await S(() => { document.querySelector(".li-arrbar .btn").click(); document.querySelector(".li-arrbar .btn.main").click(); }); await sleep(600);
  const p = await S(() => app.S.eco.placed.at(-1)); check("a bench is put where she stands, turned", await S(() => app.S.eco.placed.length) === out + 1 && p.id === "bench" && p.rot > 0.7, JSON.stringify(p));
  const s = await S(() => app.life.world.state().stats); check("the island stays light", s.draws < 60 && s.tris < 180000, JSON.stringify(s));
  check("in the world: no errors", !real(b).length, real(b).slice(0, 3).join(" | ")); await b.done();
}
finish();
