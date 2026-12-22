/* Moving around: back, Escape, the browser's back, asking before leaving a round, reload, a side switched, small and large screens. */
import { browser, check, finish } from "./lib.mjs";
import { oldSave } from "./old-save.mjs";
const T = new Date().toISOString().slice(0, 10), { page, done } = await browser({ width: 360, height: 740, storage: { "pocoapoco.v1": oldSave(T), "pocoapoco.side": "en" } });
const at = (name) => page.waitForFunction((n) => document.body.dataset.screen === n && !document.body.classList.contains("busy") && document.querySelectorAll(".screen").length === 1, { timeout: 8000 }, name).then(() => true, () => false);
check("home first", await at("home"));
await page.evaluate(() => { app.screen("t1", { load: async () => ({ default: (el, p, ctx) => { el.textContent = "one " + p.n; window.log = []; ctx.on("ping", () => log.push(p.n)); ctx.signal.addEventListener("abort", () => log.push("gone")); return () => log.push("clean"); } }) }); app.screen("t2", { load: async () => ({ default: (el, p, ctx) => { el.textContent = "two"; window.stay = true; ctx.onBack(() => window.stay); } }), full: true }); });
await page.evaluate(() => app.go("t1", { n: 1 })); await at("t1"); await page.evaluate(() => { app.emit("ping"); }); await page.evaluate(() => app.go("t2")); await at("t2"); await page.evaluate(() => app.emit("ping"));
check("a closed screen hears nothing more and cleans up", await page.evaluate(() => log.join() === "1,gone,clean"), await page.evaluate(() => log));
check("a full screen covers the world", await page.evaluate(() => getComputedStyle(document.getElementById("world")).visibility === "hidden"));
await page.keyboard.press("Escape"); await new Promise((r) => setTimeout(r, 300)); check("a screen can stay", await at("t2"));
await page.goBack().catch(() => {}); await new Promise((r) => setTimeout(r, 300)); check("also against the phone's back", await at("t2"));
await page.evaluate(() => { window.stay = false; }); await page.goBack().catch(() => {}); check("then back works, with its params", await at("t1") && await page.evaluate(() => document.querySelector(".screen").textContent === "one 1"));
await page.keyboard.press("Escape"); check("Escape goes home", await at("home"));
await page.evaluate(() => app.go("nothing-here")); check("an unknown screen says so", await at("nothing-here") && await page.evaluate(() => /isn't built/.test(document.body.textContent))); await page.evaluate(() => app.back()); await at("home");
await page.evaluate(() => { app.go("learn"); app.go("me"); }); check("two at once: the last one wins", await at("me")); await page.evaluate(() => app.back()); await page.evaluate(() => app.back()); check("and back finds the way", await at("home"));
await page.evaluate(() => app.back()); await new Promise((r) => setTimeout(r, 250)); check("back on the island stays there", await at("home"));
await page.evaluate(() => app.setSide("geo")); check("another side", await at("home") && await page.evaluate(() => document.body.dataset.side === "geo" && app.content.now().PRES.length > 40)); await page.reload({ waitUntil: "load" }); check("and it stays after a reload", await at("home") && await page.evaluate(() => app.side === "geo"));
/* Escape on the island, whatever page came before it */
const nap = (ms) => new Promise((r) => setTimeout(r, ms)), here = () => page.evaluate(() => { const c = app.current(); return [c.name, c.params.walk ? "walk" : "", c.params.place || "", app.side, document.body.dataset.side, app.world.place].join(" "); });
const settled = (place) => page.waitForFunction((p) => app.world.place === p && app.world.state().ready, { timeout: 30000 }, place).then(() => true, () => false);
await page.evaluate(() => app.go("learn")); await at("learn"); await page.evaluate(() => app.go("home", { walk: true })); await at("home"); check("Geography's island", await settled("geo"));
await page.keyboard.press("Escape"); await nap(400); check("Escape on the island stays on the island", await here() === "home walk  geo geo geo", await here());
await page.waitForSelector("#moves:not([hidden])", { timeout: 15000 }); await page.evaluate(() => document.getElementById("moves").click()); await page.waitForSelector(".soc"); await page.evaluate(() => document.querySelector(".screen").focus());
await page.keyboard.press("Escape"); await nap(100); check("but closes what is open there", await page.evaluate(() => !document.querySelector(".soc")) && await here() === "home walk  geo geo geo", await here());
await page.evaluate(() => app.back()); check("Back still goes back", await at("learn"));

/* The side, the look and the place agree */
const chip = () => page.evaluate(() => document.querySelector(".screen:last-child #next-step")?.textContent || "");
await page.evaluate(() => app.go("home", { walk: true, place: "es" })); check("going to the Spanish island opens the Spanish side", await settled("es") && await at("home") && await here() === "home walk es es es es", await here());
check("with its own next step", !/President|Flag|Capital/.test(await chip()) && (await chip()).length > 3, await chip());
await page.evaluate(() => app.go("me")); await at("me"); await page.evaluate(() => app.setSide("geo")); await at("home"); await settled("geo"); check("switched in Me", await here() === "home   geo geo geo", await here());
await page.evaluate(() => app.back()); await nap(400); check("Back doesn't lead to the other side's island", await here() === "home   geo geo geo", await here());
await page.goForward().catch(() => {}); await nap(600); check("nor does the browser's forward", await here() === "home   geo geo geo", await here());
await page.evaluate(() => { app.go("home", { walk: true, place: "home" }); }); check("my island belongs to every side", await settled("home") && /geo geo home$/.test(await here()), await here());
await page.evaluate(() => app.setSide("en")); await at("home"); check("and from there to English", await settled("en") && await here() === "home   en en en", await here());
await page.reload({ waitUntil: "load" }); await at("home"); check("the same after a reload", await settled("en") && await here() === "home   en en en", await here());

check("nothing wider than the screen at 360", await page.evaluate(() => document.documentElement.scrollWidth <= 360)); check("no errors", !page.errors.length, page.errors);
await done(); finish();
