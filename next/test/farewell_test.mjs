/* Saying goodbye to who was lost (life/farewell.js, life/screens/farewell.js): who gets it and once only, on both devices, and that nothing
   skips it and nothing gets stuck on it. The first half has no page. */
import { browser, check, finish, load } from "./lib.mjs";
import { island, lifeSave, NOW } from "./life-save.mjs";
import { fakeCloud } from "./fake-cloud.mjs";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), cp = (x) => JSON.parse(JSON.stringify(x));

/* ---------- who, and once ---------- */
{
  const real = globalThis.Date, { mods: [app, care, F, A, C, g] } = await load(["src/core/app.js", "src/core/care.js", "src/life/farewell.js", "src/life/actions.js", "src/life/catchup.js", "test/life-game.mjs"]), G = g.game, a = app.default;
  Object.defineProperty(a, "S", { get: () => G.S, configurable: true }); a.today = () => globalThis.POCO_APP.today(); a.save = () => {};
  const back = () => { const r = C.report(G.S.eco); if (r) F.queue(C.mourn(r)); return r; }, days = (n) => { G.to(n); return back(); };
  G.start(); for (const x of ["kitten", "hutch", "rabbit", "rabbit"]) A.buy(x); C.report(G.S.eco);
  let r = days(1); check("nothing lost: nobody waits", !F.waiting().length && !r); r = days(5);
  const w = F.waiting(); check("companions and animals of one absence wait together", w.length === 3 && w.filter((x) => x.pet).length === 1 && w.every((x) => x.pet || x.name), w);
  check("Welcome back doesn't name them again, and doesn't say all was well", r.mourned === 3 && !r.animals.length && !r.companions.length && !r.quiet && !r.bare, r); check("with what would help", !!r.tip);
  const left = cp(G.S); F.seen(w); check("seen to the end: nobody waits any more", !F.waiting().length && !G.S.next.life.farewell.wait && Object.keys(G.S.next.life.farewell.seen).length === 3, G.S.next.life.farewell);
  { const was = Object.getOwnPropertyDescriptor(a, "cloud"), c = { status: "busy" }; let n = 0; a.on("farewell", () => n++); Object.defineProperty(a, "cloud", { get: () => c, configurable: true });
    const say = (s) => { c.status = s; a.emit("cloud", { status: s }); }; F.seen(w); check("a save on its way: the account hears of it right after that one", n === 0 && (say("busy"), n === 0) && (say("saved"), n === 1) && (say("busy"), say("saved"), n === 1), n); F.seen(w); check("up to date: at once", n === 2); c.status = "waiting"; F.seen(w); say("busy"); say("saved"); check("no connection: with her next change", n === 2);
    c.status = "busy"; F.seen(w); say("out"); say("saved"); check("signed out meanwhile: not at all", n === 2, n); was ? Object.defineProperty(a, "cloud", was) : delete a.cloud; }
  F.queue(w); check("nor when the same loss is worked out again (the other device, a reload)", !F.waiting().length);
  // two devices: the other one worked out the same loss and hasn't shown it yet
  const there = cp(left); care.keepsakes(there, cp(G.S)); const kept = G.S; G.start(); Object.assign(G.S, there); check("seen on one device is seen on the other", !F.waiting().length, there.next.life.farewell);
  const fedThere = cp(left); fedThere.eco.pets.owned.push({ id: "kitten", through: g.D(5) }); G.start(); Object.assign(G.S, fedThere); check("who lives after all (fed on the other phone) isn't said goodbye to", F.waiting().length === 2 && !F.waiting().some((x) => x.pet), F.waiting());
  G.start(); Object.assign(G.S, cp(left)); F.queue([{ pet: "kitten", through: g.D(-2) }]); F.seen(F.waiting()); F.queue([{ pet: "kitten", through: g.D(1) }]); check("the same kitten, fed a day longer elsewhere: still once", !F.waiting().length);
  F.queue([{ pet: "kitten", through: g.D(20) }]); check("another kitten, weeks later, gets one of her own", F.waiting().length === 1); void kept;
  G.start(); A.buy("kitten"); C.report(G.S.eco); G.to(1); C.report(G.S.eco); A.meal("bunny"); G.to(2); C.report(G.S.eco); r = days(3); check("lost after a day or two with nothing else to tell: a goodbye, and only a tip after it", F.waiting().length === 1 && (r.bare || !!r.tip), r);
  G.start(); check("lost before there were goodbyes: none", !F.waiting().length); globalThis.Date = real;
}

/* ---------- the scene ---------- */
const errs = (p) => p.errors.filter((x) => !/models\/|ERR_FAILED|Failed to load resource/.test(x));
const up = (p, ms = 40000) => p.waitForFunction(() => document.querySelector(".li-bye"), { timeout: ms, polling: 50 }).then(() => true, () => false), on = (p) => p.waitForFunction(() => document.querySelector(".li-bye.words"), { timeout: 20000, polling: 50 }).then(() => true, () => false);
const gone = (p) => p.waitForFunction(() => !document.querySelector(".li-bye") && !document.body.classList.contains("busy"), { timeout: 22000, polling: 50 }).then(() => true, () => false), saved = (p) => p.evaluate(() => cp(app.S.next.life?.farewell || {})); const helpers = (p) => p.evaluate(() => { window.cp = (x) => JSON.parse(JSON.stringify(x)); });
const one = async () => { const S = await lifeSave("away"), e = S.eco; for (const p of e.pets.owned) if (p.id !== "kitten") p.through = "2026-12-24"; for (const k in e.farm.pens) { e.farm.pens[k].stock = 90; e.farm.pens[k].animals.forEach((a) => (a.hunger = 0)); } e.jobs.workers = []; return S; };

{ // many losses, everything she could press, a reload in the middle
  const b = await island({ kind: "away" }), { page: p } = b; check("it comes by itself when the game opens after a loss", await up(p)); await helpers(p); await on(p);
  if (await p.evaluate(() => !!document.querySelector(".li-bye.real"))) check("from the first picture on: eyes closed, no smile, heads down, hats off, everybody turned to the flowers", await p.evaluate(() => { const E = app.world.engine, l = [...E.actors.values()].filter((a) => a.id === "player" || a.id.startsWith("bye:")), b = E.player.model.anim.b; return l.length > 1 && b[12].scale.y < 0.01 && Math.abs(b[14].rotation.z) > 3 && l.every((a) => a.model.anim.b[2].rotation.x > 0.1); }));
  const text = await p.evaluate(() => document.querySelector(".bye-line").innerText); check("one line with every name, and its Spanish", /^Goodbye, .+ and .+\./.test(text) && /Adiós, .+ y .+\./.test(text) && ["Clara", "Pinta", "Nube", "Mochi", "Clover", "Pebble", "Kitten", "Fox", "Panda"].every((n) => text.includes(n)), text);
  for (const k of ["Escape", "Enter", "Space", "Tab", "ArrowUp", "KeyW", "Backspace"]) await p.keyboard.press(k); await p.mouse.click(195, 400); await p.mouse.click(30, 40); await p.mouse.click(195, 820);
  await p.evaluate(() => { app.back(); history.back(); }); await sleep(500); check("no key, no tap and no way back ends it", await p.evaluate(() => app.current().name === "farewell" && !!document.querySelector(".li-bye.words") && !document.querySelector("dialog[open]")), await p.evaluate(() => app.current()));
  check("there is nothing to press", await p.evaluate(() => ![...document.querySelectorAll("button, a, input")].some((x) => { const r = x.getBoundingClientRect(); return r.width && getComputedStyle(x).visibility !== "hidden" && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("button, a, input") === x; })));
  check("the names fit", await p.evaluate(() => { const r = document.querySelector(".bye-line").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth; }));
  check("closed on the way, nothing is written down", !(await saved(p)).seen && (await saved(p)).wait.length === 9); await p.evaluate(() => app.flush?.()); await p.reload({ waitUntil: "load" }); check("and it comes again", await up(p)); await helpers(p); await on(p);
  // while it plays, the phone's clock jumps
  const t0 = Date.now(); await p.evaluate(() => { const R = Date; window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + 6 * 36e5); } static now() { return R.now() + 6 * 36e5; } }; }); check("it ends by itself", await gone(p)); const long = Date.now() - t0; check("after about ten seconds, whatever the clock says", long > 7000 && long < 16000, long);
  check("then comes Welcome back, without the dead", await p.waitForFunction(() => app.current().name === "back" && document.querySelector(".li-hello"), { timeout: 8000 }).then(() => p.evaluate(() => !/\bgone\b|without food|Clara|Mochi|kitten/i.test(document.querySelector(".screen:last-child").innerText)), () => false), await p.evaluate(() => app.current()));
  const s = await saved(p); check("seen to its end, it is kept", !s.wait && Object.keys(s.seen).length === 9, s); check("the island is as before", await p.evaluate(() => { const E = app.world.engine; return !app.world.flat && (!E?.live || (![...E.actors.keys()].some((k) => k.startsWith("bye:")) && !E.frozen && E.player.model.anim.b[14].rotation.z === 0)); }));
  await p.evaluate(() => { app.back(); }); await p.waitForFunction(() => app.current().name === "home", { timeout: 8000 }).catch(() => 0); await sleep(1500); check("Today stays Today", await p.evaluate(() => app.current().name === "home")); await p.evaluate(() => app.flush?.()); await p.reload({ waitUntil: "load" }); await p.waitForFunction(() => window.app?.life, { timeout: 20000 }); await sleep(2500); check("and it never comes again", await p.evaluate(() => app.current().name === "home" && !document.querySelector(".li-bye")));
  check("many: no errors", !errs(p).length, errs(p).slice(0, 3).join(" | ")); await b.done();
}
{ // one loss, in a lesson when it is worked out, and no 3D
  const S = await one(), b = await island({ save: S, width: 360, height: 640 }), { page: p } = b; await up(p); await helpers(p); await on(p);
  check("one loss: one name", /^Goodbye, Kitten\.\s+Adiós, Gatito\.$/.test((await p.evaluate(() => document.querySelector(".bye-line").innerText)).trim()));
  await p.evaluate(() => { app.world.flat = true; app.emit("world:flat", {}); }); await sleep(300); check("3D gives up on the way: the drawn one goes on", await p.evaluate(() => !!document.querySelector(".li-bye.drawn .bye-bed text") && document.querySelector(".bye-bed text").textContent === "Kitten")); check("and ends", await gone(p) && !(await saved(p)).wait); check("one: no errors", !errs(p).length, errs(p).slice(0, 3).join(" | ")); await b.done();
}
{ // 3D that never arrives
  const S = await one(), b = await island({ save: S, keepWaiting: true, width: 1280, height: 800 }), { page: p } = b; await up(p); await helpers(p); await gone(p);
  await p.evaluate(() => { app.world.close(); app.world.open = () => new Promise(() => {}); app.S.next.life.farewell = { wait: [{ id: 77, born: "2026-12-01", name: "Nube", kind: "sheep" }, { id: 78, born: "2026-12-01", name: "Canela", kind: "cow" }] }; delete app.S.next.life.back; app.go("home", {}, { replace: true }); });
  const t0 = Date.now(); check("the island never loads: the scene is drawn", await up(p, 8000) && await p.waitForFunction(() => document.querySelector(".li-bye.drawn"), { timeout: 12000 }).then(() => true, () => false)); const till = Date.now() - t0; check("after a few seconds", till < 9000, till); await on(p); check("Goodbye, Nube and Canela.", /^Goodbye, Nube and Canela\.\s+Adiós, Nube y Canela\.$/.test((await p.evaluate(() => document.querySelector(".bye-line").innerText)).trim()));
  await p.keyboard.press("Escape"); await p.evaluate(() => history.back()); await sleep(300); check("drawn, it can't be skipped either", await p.evaluate(() => app.current().name === "farewell")); check("it lets her go on to Today", await gone(p) && await p.evaluate(() => app.current().name === "home"));
  // a loss while she is in a lesson, or out on an island, waits for Today
  await p.evaluate(() => { app.S.next.life.farewell.wait = [{ id: 79, born: "2026-12-01", name: "Luna", kind: "cow" }]; app.go("flags"); }); await p.waitForFunction(() => app.current().name !== "home", { timeout: 8000 }).catch(() => 0); await p.evaluate(() => app.emit("day")); await sleep(1200); check("not in the middle of something else", await p.evaluate(() => app.current().name !== "farewell"), await p.evaluate(() => app.current()));
  await p.evaluate(() => app.go("home", { walk: true })); await sleep(900); check("nor while she walks", await p.evaluate(() => app.current().name === "home")); await p.evaluate(() => app.go("back")); check("News of the island: the goodbye comes first", await up(p, 6000)); check("late 3D: no errors", !errs(p).length, errs(p).slice(0, 3).join(" | ")); await b.done();
}
{ // less motion
  const b = await island({ save: await one(), keepWaiting: true }), { page: p } = b; await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]); await up(p); await helpers(p); await gone(p);
  await p.evaluate(() => { app.S.next.life.farewell = { wait: [{ id: 77, born: "2026-12-01", name: "Nube", kind: "sheep" }] }; delete app.S.next.life.back; app.go("home", {}, { replace: true }); }); await up(p); await on(p); const cam = () => p.evaluate(() => app.world.engine?.rig.cam.position.toArray().map((v) => +v.toFixed(3)).join()), t0 = Date.now(), a = await cam(); await sleep(4000); const z = await cam(); await gone(p); const long = Date.now() - t0;
  check("less motion: the picture stands still", a === z, [a, z]); check("and takes as long", long > 7500 && long < 16000, long); check("less motion: no errors", !errs(p).length, errs(p).slice(0, 3).join(" | ")); await b.done();
}
{ // a sheet left open before it, a page to go forward to, and every way out pressed again and again
  const b = await island({ save: await one(), keepWaiting: true, width: 360, height: 740 }), { page: p } = b; await up(p); await helpers(p); await gone(p); await p.evaluate(() => { app.S.next.life.back = null; app.go("home", {}, { replace: true }); }); await sleep(900);
  const at = () => p.evaluate(() => ({ page: app.current().name, open: document.querySelectorAll("dialog[open]").length, screens: document.querySelectorAll(".screen:not([data-leaving])").length, bye: !!document.querySelector(".li-bye") })), lose = (id) => p.evaluate((id) => { app.S.next.life.farewell.wait = [{ id, born: "2026-12-01", name: "Luna", kind: "cow" }]; delete app.S.next.life.back; }, id), tap = (x) => p.evaluate((x) => document.querySelector(x).click(), x);
  for (const how of ["with Back", "by hand", "after another page"]) {
    const N = (x) => `a sheet closed ${how}: ${x}`; await lose(100 + how.length); await p.waitForSelector(".hud-streak"); await tap(".hud-streak"); await sleep(250); await p.evaluate(() => app.emit("screen", {})); await sleep(1300); let n = await at(); check(N("the goodbye waits for it"), n.page === "home" && n.open === 1, n);
    if (how === "with Back") await p.evaluate(() => history.back()); else await tap("dialog[open] .shut"); if (how === "after another page") { await p.evaluate(() => app.go("shop")); await sleep(700); await p.evaluate(() => history.back()); }
    check(N("then it comes"), await up(p, 9000) && await on(p), await at());
    for (const press of ["back", "forward", "Escape", "back", "back", "forward", "forward", "own", "Escape", "back"]) { if (press === "Escape") await p.keyboard.press("Escape"); else await p.evaluate((x) => (x === "own" ? app.back() : history[x]()), press); await sleep(press === "own" ? 350 : 170); }
    await sleep(1000); n = await at(); check(N("Back, Forward and Escape don't skip it"), n.page === "farewell" && n.bye && !n.open && n.screens === 1, n); check(N("it ends, and Today is there"), await gone(p) && await p.waitForFunction(() => app.current().name === "home", { timeout: 6000 }).then(() => true, () => false), await at());
    await sleep(700); n = await at(); check(N("alone and open"), n.page === "home" && !n.open && n.screens === 1 && await p.evaluate(() => { const x = document.querySelector(".hud-streak").getBoundingClientRect(); return !!document.elementFromPoint(x.x + x.width / 2, x.y + x.height / 2)?.closest(".hud-streak"); }), n);
    await p.evaluate(() => app.go("learn")); await sleep(500); await p.evaluate(() => history.back()); await sleep(500); n = await at(); check(N("and the way back is as always"), n.page === "home" && !n.bye, n);
  }
  check("left open: no errors", !errs(p).length, errs(p).slice(0, 3).join(" | ")); await b.done();
}
{ // two phones, one account: seen on the first, without a single tap, it isn't shown on the second
  const ME = "me@test.test", c = await fakeCloud({ users: { [ME]: { password: "secret1" } } }), S = await lifeSave("away"), clock = (p) => p.evaluateOnNewDocument((t) => { const R = Date, d = new R(t).getTime() - R.now(); window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + d); } static now() { return R.now() + d; } }; }, NOW);
  S.savedAt = Date.parse(NOW) - 5 * 864e5; S.next.by = S.savedAt; c.set(ME, S, S.savedAt); const open = async (storage) => { const b = await browser({ keep: true, storage }); await clock(b.page); await b.page.goto(b.url + "?cloud=" + c.url, { waitUntil: "load" }); await b.page.waitForFunction(() => document.body.classList.contains("ready")); return b; };
  const a = await open({ "pocoapoco.next.side": "en" }); await a.page.evaluate(() => app.cloud.signIn("me@test.test", "secret1")); check("signing in: the goodbye comes", await up(a.page)); await helpers(a.page); await on(a.page); await a.page.evaluate(() => app.flush());
  const phone = await a.page.evaluate(() => ({ ...localStorage })); await gone(a.page); let kept = null; for (let i = 0; i < 80 && !(kept = JSON.parse(c.row(ME).json).next.life?.farewell?.seen); i++) await sleep(150); check("the account hears of it at once", Object.keys(kept || {}).length === 9, kept); check("first phone: no errors", !errs(a.page).length, errs(a.page).slice(0, 2).join(" | ")); await a.done();
  check("(the second phone still has it waiting)", JSON.parse(phone["pocoapoco.next.v1"]).next.life.farewell.wait.length === 9); const b = await open(phone); await b.page.waitForFunction(() => window.app?.life && app.cloud.status === "saved", { timeout: 20000 }).catch(() => 0); await sleep(3000); await helpers(b.page);
  check("the second phone doesn't show it again", await b.page.evaluate(() => !document.querySelector(".li-bye") && app.current().name === "home") && Object.keys((await saved(b.page)).seen || {}).length === 9, [await b.page.evaluate(() => [app.current(), app.cloud.status]), await saved(b.page)]); check("second phone: no errors", !errs(b.page).length, errs(b.page).slice(0, 2).join(" | ")); await b.done(); await c.close?.();
}
finish();
