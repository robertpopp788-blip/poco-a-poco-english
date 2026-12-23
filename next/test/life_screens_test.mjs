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
  await tap(".li-next .btn"); await sleep(900); check("the farm's button feeds the hungry first", await S(() => !app.life.round().some((j) => j.kind === "meal" && j.care))); for (let i = 0; i < 4 && !/Collect/.test(await S(() => document.querySelector(".li-next").innerText)); i++) { await tap(".li-next .btn"); await sleep(600); } await tap(".li-next .btn"); await sleep(900);
  check("then it collects everything", await S(() => app.S.eco.inv.freshegg || 0) > eggs && await S(() => app.life.round().length) < jobs);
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

/* ---------- Today and the cottage ---------- */
{
  const b = await island({}), { page } = b, S = (f, ...a) => page.evaluate(f, ...a), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  await b.go("home"); await sleep(1200);
  const l = await S(() => { const y = (e) => e?.getBoundingClientRect().top, c = document.querySelector(".td-first"), h = [...document.querySelectorAll(".today button, .today a")].find((x) => /harvest is ready/.test(x.textContent)); return { say: c?.innerText || "", care: y(c), harvest: y(h), start: y(document.querySelector("#next-step")), low: c?.getBoundingClientRect().bottom, h: innerHeight }; });
  check("Today: companions and taxes stand under Start, before the harvest", /companions/.test(l.say) && /taxes/.test(l.say) && l.care > l.start && l.care < l.harvest && l.low < l.h, JSON.stringify(l));
  await S(() => document.querySelector(".td-first button, button.td-first").click()); await sleep(500); check("and one press goes there", await S(() => app.current().name === "farm" && /Feed/.test(document.querySelector(".li-next")?.innerText || "")), await S(() => document.querySelector(".li-next")?.innerText));
  await S(() => { app.S.eco.pets.owned.forEach((p) => { p.through = app.today(); }); for (const p of Object.values(app.S.eco.farm.pens)) p.animals.forEach((a) => { a.hunger = 0; }); app.save(); app.go("home"); }); await sleep(900);
  if (await S(() => app.life.round().every((j) => !j.care || j.kind === "tax"))) { await S(() => document.querySelector(".td-first button, button.td-first").click()); await sleep(500); check("only the bill left: straight to it", await S(() => app.current().name === "taxes"), await S(() => app.current().name)); }
  await S(() => app.go("home", { place: "house" })); check("the cottage has a TV, a radio and a washstand", await page.waitForFunction(() => app.world.place === "house" && ["tv", "radio", "wash"].every((x) => app.world.thing("house:" + x)), { timeout: 60000 }).then(() => true, () => false));
  await S(() => app.world.thing("house:tv").run()); await sleep(900); const one = await S(() => document.querySelector(".li-tv h2")?.innerText); await S(() => [...document.querySelectorAll(".li-tv .btn")][0].click()); check("the TV has another show", one && await S(() => document.querySelector(".li-tv h2").innerText) !== one); { const w = await look(page); check("the TV is whole", !w.length, w.join("; ")); } await page.keyboard.press("Escape"); await sleep(500);
  await S(() => app.world.thing("house:radio").run()); await sleep(900); check("the radio plays the island's records", await S(() => /Island radio/.test(document.querySelector("dialog")?.innerText || ""))); await page.keyboard.press("Escape"); await sleep(500);
  await S(() => { app.S.eco.inv.desk = 1; app.S.eco.indoor = [{ uid: "d1", id: "desk", x: 2.2, z: -3.8, rot: 0 }]; app.save(); app.emit("island", { type: "place" }); }); await S(() => app.go("home", { place: "home" })); await page.waitForFunction(() => app.world.place === "home", { timeout: 60000 }).catch(() => 0); await S(() => app.go("home", { place: "house" })); await page.waitForFunction(() => app.world.place === "house" && app.world.thing("enjoy:d1"), { timeout: 60000 }).catch(() => 0);
  await S(() => app.world.thing("enjoy:d1").run()); await page.waitForSelector(".li-draw canvas", { timeout: 9000 }).catch(() => 0); await sleep(900);
  const r = await S(() => { const q = document.querySelector(".li-draw canvas")?.getBoundingClientRect(); return q && [q.x, q.y, q.width, q.height]; }); check("the desk opens to draw", !!r);
  if (r) { await page.mouse.move(r[0] + 60, r[1] + 60); await page.mouse.down(); await page.mouse.move(r[0] + 160, r[1] + 120, { steps: 6 }); await page.mouse.up(); check("a line is drawn, and taken back", await S(() => { const c = document.querySelector(".li-draw canvas"), ink = () => c.getContext("2d").getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 0), had = ink(); document.querySelector(".li-draw .row2 .btn").click(); return had && !ink(); })); const w = await look(page); check("the desk is whole", !w.length, w.join("; ")); }
  check("Today and the cottage: no errors", !real(b).length, real(b).slice(0, 3).join(" | ")); await b.done();
}

/* ---------- a new companion, the list on a phone, the savings list, and Today's line in time ---------- */
{
  const b = await island({ width: 360, height: 640 }), { page } = b, press = (t) => page.evaluate((t) => { const x = [...document.querySelectorAll("dialog[open] button, .screen:last-child button")].find((x) => !x.disabled && x.innerText.replace(/\s+/g, " ").includes(t)); x?.click(); return !!x; }, t);
  await b.go("pets"); const rows = await page.evaluate(() => [...document.querySelectorAll(".li-pet")].map((r) => { const w = r.querySelector("b, h3, .t") || r; return [r.scrollWidth - r.clientWidth, Math.round(w.getBoundingClientRect().width)]; })); check("the companions have room for their words at 360", rows.length > 2 && rows.every(([over]) => over <= 1), rows);
  const id = await page.evaluate(() => ISLAND_CATALOG.items.find((x) => x.meal && !app.S.eco.pets.owned.some((p) => p.id === x.id) && x.price < app.S.eco.carrots).id); await b.go("shop", { item: id }); await sleep(500); check("big numbers have their comma", await page.evaluate(() => { const t = document.querySelector(".screen:last-child").innerText + [...document.querySelectorAll(".screen:last-child [aria-label]")].map((x) => x.ariaLabel).join(" "); return !/\b\d{4,}\b/.test(t) && /\d,\d{3}/.test(t); }));
  await press("Buy"); await sleep(900); check("buying offers to meet them", await press("Meet your")); await page.waitForFunction((id) => app.world.place === "home" && app.world.actor("crew:" + id)?.model && app.world.engine?.near?.id === "chat:" + id, { timeout: 60000 }, id).catch(() => 0); await sleep(1600);
  const at = await page.evaluate((id) => { const E = app.world.engine, a = app.world.actor("crew:" + id), p = app.world.actor("pet"), q = a && E.project(a.position.x, a.position.y + 0.3, a.position.z), o = p && E.project(p.position.x, p.position.y + 0.3, p.position.z); return { x: q && q[0] / innerWidth, y: q && q[1] / innerHeight, off: q && o && Math.hypot(q[0] - o[0], q[1] - o[1]), near: E.near?.id }; }, id);
  check("the new companion is in the middle of the picture, with room, and is who the button is about", at.x > 0.2 && at.x < 0.8 && at.y > 0.15 && at.y < 0.8 && at.off > 40 && at.near === "chat:" + id, at);
  await b.go("shop"); await sleep(400); if ((await press("Change")) || (await press("Pick"))) { await sleep(700); const hit = await page.evaluate(() => { const p = document.querySelector("dialog[open] .panel-in"), out = []; for (const y of [0, 120, 260, 500]) { p.scrollTop = y; const r = p.closest("dialog").querySelector(".shut").getBoundingClientRect(), x = document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2); out.push(!!x[0].closest(".shut") && !x.slice(1).some((n) => n.tagName === "IMG" && !n.closest(".head") && x.indexOf(n) < x.findIndex((m) => m.closest(".head") || m.closest(".shut")))); } return out; }); check("the close button is always free in the list of things to save for", hit.every(Boolean), hit); } else check("the savings list opens", false);
  await page.evaluate(() => { document.querySelectorAll("dialog[open]").forEach((d) => d.close()); app.flush(); }); await sleep(700); await page.evaluateOnNewDocument(() => { window.said = []; const t = setInterval(() => { const n = document.querySelector("#next-step"); if (!n) return; said.push([!!globalThis.POCO_FARM && !!app.life, document.querySelector(".screen:last-child").innerText.includes("Waiting for you")]); if (app.life && said.length > 60) clearInterval(t); }, 50); });
  await page.reload({ waitUntil: "load" }); await page.waitForFunction(() => window.app?.life && said.length > 40, { timeout: 30000 }).catch(() => 0); const said = await page.evaluate(() => said); check("Today's line about the island is there with the first picture, before the rules", said[0] && !said[0][0] && said[0][1] && said.every((x) => x[1]), said.slice(0, 5)); check("a new companion: no errors", !real(b).length, real(b).slice(0, 3).join(" | ")); await b.done();
}

/* ---------- coming back ---------- */
{
  const b = await island({ kind: "away" }), { page } = b;
  check("days away are told", await page.evaluate(() => app.life.headline()?.id) === "back");
  // Who was lost is said goodbye to first (farewell_test.mjs has all of that); the card has the good news, what dried up and what to do
  await page.waitForFunction(() => app.current().name === "back" && document.querySelector(".li-hello"), { timeout: 40000 }).catch(() => 0); { const t = await page.evaluate(() => document.querySelector(".screen:last-child").innerText); check("the good news and what to do, not the dead again", /Ready for you/.test(t) && !/Clara|Mochi|Pebble|without food/.test(t), t); check("nobody says all was well", !/well looked after/i.test(t), t); }
  check("the coming-back card is whole", !(await look(page)).length, (await look(page)).join("; "));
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
  await S(() => { for (const p of app.S.eco.pets.owned) try { app.life.act.meal(p.id); } catch {} }); // the hungry come first
  await S(() => app.life.world.walkTo([1, 11])); await still(); await sleep(400);
  const eggs = await S(() => app.S.eco.inv.freshegg || 0); check("the button holds the next job", await S(() => app.life.world.state().action) === "life:next", await S(() => JSON.stringify(app.life.world.state())));
  await S(() => document.querySelector(".w-act").click()); await sleep(600); await still(); await sleep(700);
  check("it walks there and collects", await S(() => app.S.eco.inv.freshegg || 0) > eggs);
  /* decorating: from the shop or the bag, then one piece after another */
  const ready = () => page.waitForFunction(() => { const b = document.querySelector("#li-down"); return b && !b.disabled; }, { timeout: 60000 }), tray = (n) => page.evaluate((n) => document.querySelectorAll(".li-tray .btn")[n].click(), n), rowed = () => page.waitForSelector(".li-own", { timeout: 20000 }), owned = (id) => page.evaluate((id) => document.querySelector(`.li-own [data-id="${id}"]`)?.click(), id);
  let out = await S(() => app.S.eco.placed.length); await S(() => app.go("decorate", { id: "bench" })); await ready(); await tray(0); await S(() => document.querySelector("#li-down").click()); await page.waitForFunction(() => !document.querySelector("#li-down"), { timeout: 15000 }); await sleep(400);
  let p = await S(() => app.S.eco.placed.at(-1)); check("a bench is put down, turned, and looked at", await S(() => app.S.eco.placed.length) === out + 1 && p.id === "bench" && p.rot > 0.7 && !!(await page.$(".li-tray .btn.main")), JSON.stringify(p));
  await S(() => app.go("decorate", { place: "house" })); await rowed(); await sleep(1200); const px = (x, z) => S((x, z) => app.world.engine.project(x, 0, z), x, z);
  for (const [id, x, z] of [["bed", 3, 1.5], ["sofa", -2, 0]]) { await owned(id); await ready(); await sleep(900); await page.mouse.click(...await px(x, z)); await S(() => document.querySelector("#li-down").click()); await rowed(); await sleep(900); }
  let inn = await S(() => app.S.eco.indoor.map((p) => [p.id, p.x, p.z])); check("one piece after another, where she taps", JSON.stringify(inn) === '[["bed",3,1.5],["sofa",-2,0]]', JSON.stringify(inn));
  await page.mouse.click(...await px(-2, 0)); await ready(); await sleep(900); await page.mouse.click(...await px(3, 1.5)); await sleep(200);
  check("on the bed it is red and stays in the hand", await S(() => document.querySelector("#li-down").disabled)); { const said = await look(page); check("decorating fits its screen", !said.length, said.join("; ")); }
  await page.keyboard.press("Escape"); await rowed(); check("leaving it puts it back", JSON.stringify(await S(() => app.S.eco.indoor.map((p) => [p.id, p.x, p.z]))) === JSON.stringify(inn));
  await page.mouse.click(...await px(-2, 0)); await ready(); await tray(0); await rowed(); check("a tap picks it up, one button puts it away", await S(() => app.S.eco.indoor.length === 1 && app.S.eco.inv.sofa === 1));
  await S(() => app.go("home", { place: "home" }, { replace: true })); await page.waitForFunction(() => app.life.world.state().ready && app.life.world.state().place !== "house" && !!app.life.world.thing("life:next"), { timeout: 60000 }).catch(() => {}); await sleep(1500);
  await S(() => app.life.world.walkTo([2, 15.8])); await still(); await sleep(500); check("the end of the pier says Fish", /^Fish/.test(await S(() => document.querySelector(".w-act")?.innerText || "")), await S(() => document.querySelector(".w-act")?.innerText));
  const s = await S(() => app.world.engine.most()); check("the island stays light", s.draws < 60 && s.tris < 180000, JSON.stringify(s));
  check("in the world: no errors", !real(b).length, real(b).slice(0, 3).join(" | ")); await b.done();
}
finish();
