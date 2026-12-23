/* The screens (area 2): the first minute, Today, Learn, Me, with a pretend account. Checks on all sides at 360 wide and on a laptop that
   nothing is cut, no text is under 15 px, nothing you press is under 44 px, and no label says the same thing in two languages on one line. */
import { browser, clock, load, check, finish } from "./lib.mjs";

/* ---------- the rules, without a page ---------- */
{
  const { mods: [people, settings, overseer], close } = await load(["src/screens/people.js", "src/screens/settings.js", "src/screens/overseer.js"], { globals: { document: { addEventListener() {}, body: { append() {}, style: { setProperty() {} } }, createElement: () => stub(), querySelector: () => null, getElementById: () => stub(), documentElement: {}, baseURI: "http://localhost/next/" }, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, Node: class {} } }).catch((e) => { console.log("node part skipped: " + e.message); return { mods: [], close() {} }; });
  function stub() { return new Proxy(function () {}, { get: (o, k) => (k === Symbol.toPrimitive ? () => "" : k === "classList" ? { add() {} } : k === "children" ? [] : stub()), set: () => true, apply: () => stub() }); }
  if (people) {
    const A = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222";
    check("a message is trimmed and kept on one line", people.clean("  hi\n there ").text === "hi there");
    check("an empty and a long message are refused", people.clean(" ‮ ").why === "empty" && people.clean("x".repeat(281)).why === "long");
    check("only a real message is shown", people.incoming({ id: 3, sender: A, receiver: B, body: "hey" }, B).mine === false && !people.incoming({ id: 0, sender: A, receiver: B, body: "x" }, B) && !people.incoming({ id: 1, sender: "x", receiver: B, body: "x" }, B));
    const at = (loc) => people.whereabouts(loc, B, [{ user_id: B, name: "Leo" }, { user_id: "c", name: "Mar" }], A), said = [{ w: "es" }, { w: "home", o: B }, { w: "home", o: A, in: true }, { w: "home", o: "c" }, { w: "home", o: "x" }, null].map((l) => at(l).text + (at(l).go ? "" : " -")).join("|");
    check("where a friend is", said === "On Spanish Island|On their island|In your house|On Mar’s island|Visiting a friend -|Here now -", said);
    const cal = settings.ics(["09:00", "12:30"], "es", "https://example.com/", new Date("2026-12-21T10:00"));
    check("the calendar file has every time, each day, with an alarm", (cal.match(/BEGIN:VEVENT/g) || []).length === 2 && /DTSTART:20261221T123000/.test(cal) && /RRULE:FREQ=DAILY/.test(cal) && /BEGIN:VALARM/.test(cal));
    check("the overseer's lines are v90's", overseer.summary({ items: { v1: { box: 3 }, v2: { box: 1 }, ev1: { box: 2 } }, days: { "2026-12-01": { grammar: 1 } }, es: { days: {} }, eco: { carrots: 5, total: 9 } }).map((x) => x.name + ":" + x.text).join("|") === "English:0 in a row, 1 day, 1 word known|Island:5 carrots, 9 earned in all, 0 things placed");
    check("nothing saved, nothing shown", overseer.summary(null).length === 0);
  }
  close();
}

const day = (n) => { const d = new Date(Date.now() - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const DAYS = Object.fromEntries([1, 2, 3, 4].map((n) => [day(n), { grammar: { c: 1, n: 1 } }]));
const SAVE = JSON.stringify({ v: 1, started: day(9), level: 1, skills: {}, days: DAYS, sorted: {}, para: {}, settings: { name: "Ana", es: true, sound: true, every: 3, times: ["09:00"] }, items: {}, eco: { carrots: 1284, total: 2000, inv: {} }, a1: { bests: { tap: { pct: 88, secs: 70 } } },
  es: { started: day(9), level: 2, skills: {}, days: DAYS, sorted: {}, para: {} }, geo: { days: { [day(1)]: 1 } }, pres: { items: {}, best: { "1-12": { pct: 100, secs: 50, at: day(1) } } } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tools = (page) => ({
  tap: async (sel) => { await page.waitForSelector(sel, { timeout: 8000 }); await page.$eval(sel, (x) => x.click()); },
  at: (name) => page.waitForFunction((n) => document.body.dataset.screen === n && !document.body.classList.contains("busy") && document.querySelectorAll(".screen").length === 1, { timeout: 8000 }, name).then(() => true, () => false),
  text: () => page.evaluate(() => document.querySelector(".screen:last-child").innerText)
});
/* What a careful eye would catch. */
const look = (page) => page.evaluate(() => {
  const out = [], W = innerWidth, open = document.querySelector("dialog[open]");
  for (const e of (open || document).querySelectorAll(open ? "*" : "#screen *, .dock *")) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.closest("svg, .scene, .sr, [aria-hidden=true]") || e.offsetParent === null && getComputedStyle(e).position !== "fixed") continue;
    const cs = getComputedStyle(e), own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).map((n) => n.data).join(" ");
    if (r.right > W + 1 || r.left < -1) out.push(`outside: ${e.className} ${e.textContent.slice(0, 20)}`);
    if (own && parseFloat(cs.fontSize) < 14.9 && !e.closest(".dot")) out.push(`small text ${cs.fontSize}: ${own.slice(0, 20)}`);
    if (/ · /.test(own)) out.push(`two in one line: ${own.slice(0, 40)}`);
    if (/^(BUTTON|SELECT|SUMMARY)$/.test(e.tagName) && (r.height < 43.5 || r.width < 43.5)) out.push(`hard to tap ${Math.round(r.width)}x${Math.round(r.height)}: ${(e.textContent || e.ariaLabel || "").slice(0, 20)}`);
    if (own && e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== "visible" && e.tagName !== "SELECT") out.push(`cut: ${own.slice(0, 30)}`);
  }
  return [...new Set(out)].slice(0, 6);
});

/* ---------- someone new, on a phone ---------- */
{
  const { page, done } = await browser({ width: 390, height: 844, storage: { "pocoapoco.other": "1" } }), { tap, at, text } = tools(page);
  await at("welcome"); check("three islands to choose from", await page.$$eval(".wl-door", (x) => x.length) === 3); check("the title is clean", !(await look(page)).length, await look(page));
  await tap("#side-en"); await page.waitForSelector("#name"); await page.type("#name", "Lucía"); await tap("#me-boy"); check("the name step is clean", !(await look(page)).length, await look(page));
  await tap("#go-on"); await tap("#level-2"); check("two steps to the island", await at("home"));
  check("name, character and level are kept", await page.evaluate(() => app.S.settings.name === "Lucía" && app.me === "boy" && app.S.level === 2));
  check("Today greets by name and says what's next", /Lucía/.test(await text()) && /Lesson 1 of 3/.test(await text()));
  await tap("#next-step"); check("one tap starts the lesson", await page.waitForFunction(() => document.body.classList.contains("full"), { timeout: 8000 }).then(() => true, () => false));
  check("no errors for someone new", !page.errors.length, page.errors); check("nothing left this machine", !page.outside.length, page.outside);
  await done();
}

/* ---------- someone who plays, on the narrowest phone and a laptop ---------- */
for (const [width, height] of [[360, 640], [1280, 800]]) {
  const phone = width < 900, S = (n) => `${n} (${width})`;
  const { page, done } = await browser({ width, height, storage: { "pocoapoco.next.v1": SAVE, "pocoapoco.next.side": "en", "pocoapoco.next.copied": "1" } }), { tap, at, text } = tools(page);
  await at("home"); await page.waitForSelector(".td-path");
  for (const side of ["en", "geo", "es"]) {
    if (side !== "en") { await page.evaluate((s) => app.setSide(s), side); await at("home"); }
    for (const [name, params] of [["home", {}], ["home", { walk: true }], ["learn", {}], ["me", {}], ...["you", "friends", "account", "learning", "sound", "reminders", "more"].map((tab) => ["me", { tab }])]) {
      await page.evaluate((n, p) => app.go(n, p), name, params); await at(name); await sleep(280);
      const bad = await look(page); check(S(`${side} ${name} ${params.tab || (params.walk ? "walking" : "")}`), !bad.length, bad);
    }
    if (!phone) for (const n of ["home", "learn"]) {
      await page.evaluate((n) => app.go(n), n); await at(n); await page.waitForSelector(n === "home" ? ".today" : ".page"); await sleep(280);
      const w = await page.evaluate(() => { const e = document.querySelector("#screen > :last-child .panel > .eave"); return [e.offsetWidth, parseFloat(getComputedStyle(e).getPropertyValue("--eave-u"))]; }); check(S(`${side} ${n}: the awning ends on a whole piece`), w[0] % w[1] === 0, w);
    }
    if (side !== "en") check(S(`${side} has no Spanish help lines`), !(await page.$(".screen .help")));
  }
  await page.evaluate(() => app.setSide("en")); await at("home");
  // something new opened: the first line under Today until she goes there
  await page.evaluate(() => { app.emit("unlock", { system: "shop", name: "Shop" }); }); await sleep(100);
  check(S("something new is announced under Today"), await page.$eval(".td-notes .row", (x) => /New: Shop/.test(x.innerText)) && !(await look(page)).length, await look(page));
  if (process.env.SHOT) await page.screenshot({ path: `shots/new-${width}.png` });
  await tap(".td-notes .row"); check(S("a tap leads there"), await at("shop")); await page.evaluate(() => app.go("home")); await at("home"); check(S("and then the line is gone"), !(await page.evaluate(() => /New: Shop/.test(document.body.innerText))));
  // the island is Today's neighbor: its buttons wait, and the way to her own island is always there
  check(S("the island's buttons wait while Today is open"), await page.evaluate(() => { const b = document.body.appendChild(Object.assign(document.createElement("button"), { className: "soc-b" })), v = getComputedStyle(b).visibility; b.remove(); return v === "hidden"; }));
  // what floats on the island waits while a page is open, and the world is told
  const floats = () => page.evaluate(async () => { await new Promise((r) => setTimeout(r, 120)); const h = document.body.appendChild(Object.assign(document.createElement("div"), { className: "w-hud", innerHTML: '<b class="w-name">x</b>' })), v = getComputedStyle(h.firstChild).visibility; h.remove(); return v; });
  await page.evaluate(() => { window.__cov = []; app.on("covered", (x) => __cov.push(x.on + " " + x.all)); }); check(S("names and hands of the island wait under Today"), await floats() === "hidden");
  await page.evaluate(() => app.go("learn")); await at("learn"); check(S("and under Learn"), await floats() === "hidden");
  await page.evaluate(() => app.go("home", { walk: true })); await at("home"); check(S("and are back on a walk"), await floats() === "visible");
  await page.evaluate(() => app.go("home")); await at("home"); await page.waitForSelector(".today"); await floats();
  check(S("the world hears when it is covered"), (await page.evaluate(() => __cov.join())) === (phone ? "true true,false false,true false" : "false false,true false"), await page.evaluate(() => __cov));
  check(S("My island is one tap away on Today"), !!(await page.$("#my-island"))); await tap("#my-island"); await page.waitForFunction(() => app.current().params?.place === "home"); await sleep(300); check(S("and from there the way back"), !!(await page.$("#main-island")) && !(await page.$("#my-island")));
  await tap("#menu"); await page.waitForSelector("dialog .sys"); check(S("My island is in the island's menu"), await page.$eval("dialog .sys", (x) => /My island/.test(x.innerText)) && !(await look(page)).length, await look(page)); await page.keyboard.press("Escape"); await sleep(200);
  await page.evaluate(() => app.go("home", { place: "home", visit: "22222222-2222-4222-8222-222222222222", name: "Leo" })); await page.waitForSelector(".hud-top.visit"); await sleep(400); check(S("a visit is about them: no lesson, no carrots, a way home"), /Leo’s island/.test(await text()) && !(await page.$("#next-step, #carrots, .hud-streak, #menu")) && !!(await page.$("#go-home")) && !(await look(page)).length, await look(page));
  await page.evaluate(() => app.go("home", { place: "en" })); await sleep(200); await page.evaluate(() => app.go("home")); await at("home"); await page.waitForSelector(".today");
  // the dock
  check(S("the dock shows where you are"), await page.$eval(".dock [aria-current=page]", (x) => x.dataset.tab) === "today");
  await tap("[data-tab=learn]"); check(S("the dock opens Learn"), await at("learn")); await tap("[data-tab=me]"); await at("me"); await page.evaluate(() => app.back()); check(S("Back goes from a tab to Today"), await at("home"));
  // Learn: find a board by a word inside it, choose hard, play
  await tap("[data-tab=learn]"); await at("learn"); await page.waitForSelector(".ln-card");
  await page.type("#find", "kitchen"); await sleep(150); check(S("the search finds a board by a word in it"), (await page.$$(".ln-card")).length >= 1, await text());
  await page.$eval("#find", (x) => { x.value = ""; x.dispatchEvent(new Event("input")); }); await tap("#shelf-b2"); check(S("every level opens, with all its boards"), (await page.$$(".ln-card")).length === 11);
  check(S("the level is remembered"), await page.evaluate(() => app.S.wbLevel === "b2"));
  await page.focus("#shelf-c1"); await page.keyboard.press("Enter"); await sleep(200); check(S("the keyboard stays on the level it opened"), await page.evaluate(() => document.activeElement?.id === "shelf-c1")); await tap("#shelf-b2"); await sleep(100);
  await tap(".ln-card:nth-child(3)"); await page.waitForSelector("dialog .ln-open"); check(S("a board's sheet is clean"), !(await look(page)).length, await look(page));
  check(S("Enter would start it"), await page.evaluate(() => document.activeElement?.id === "play"));
  await page.evaluate(() => [...document.querySelectorAll("dialog .pick button")][1].click()); check(S("hard is remembered for this kind of board"), await page.evaluate(() => app.S.next.learn.levels["words:en"] === true));
  const asked = await page.evaluate(() => { const real = app.go; return new Promise((ok) => { app.go = (...a) => { app.go = real; ok(a); }; document.querySelector("#play").click(); }); });
  check(S("play opens that board, the hard way"), asked[0] === "board" && asked[1].id === "b2" && asked[1].n === 3 && asked[1].mode === "tap" && asked[1].hard === true, asked);
  await page.evaluate(() => { document.querySelector("dialog")?.close(); app.go("learn"); }); await sleep(300); check(S("the page behind follows the same switch"), await page.$eval(".ln-head .pick [aria-pressed=true]", (x) => x.textContent === "Hard"));
  await page.evaluate(() => app.setSide("geo")); await at("home"); await page.waitForSelector("[data-again]");
  if (!phone) check(S("Today fits: nothing to scroll"), await page.$eval(".today > .panel-in", (x) => x.scrollHeight <= x.clientHeight + 1));
  const once = await page.evaluate(() => { const real = app.go; return new Promise((ok) => { app.go = (...a) => { app.go = real; ok(a); }; document.querySelector("[data-again]").click(); }); }); check(S("the last board plays again with one tap"), once[0] === "board" && once[1].set === "presidents" && once[1].id === "1-12", once);
  await tap("#all-flags"); check(S("each game's own page is one tap from Today"), await at("geo")); await page.evaluate(() => app.go("home")); await at("home");
  await page.evaluate(() => app.go("learn", { shelf: "flags" })); await at("learn"); await page.waitForSelector(".ln-card");
  check(S("Geography has its six games and eleven sets of flags"), (await page.$$(".ln-game")).length === 6 && (await page.$$(".ln-card")).length === 11);
  check(S("the atlas has its door once it exists"), !(await page.$("#atlas")) === !(await page.evaluate(() => app.hasScreen("geo"))));
  await page.type("#find", "iceland"); await sleep(150); check(S("a country is found in capitals and flags"), (await page.$$(".ln-card")).length === 4);
  await page.evaluate(() => { app.S.next.learn.levels = { flags: true }; app.go("learn", { shelf: "presidents" }); }); await sleep(400); const easy = await page.$eval(".ln-head .pick [aria-pressed=true]", (x) => x.textContent); await tap("#shelf-flags"); await sleep(100);
  check(S("easy and hard are remembered for each kind of game"), easy === "Easy" && (await page.$eval(".ln-head .pick [aria-pressed=true]", (x) => x.textContent)) === "Hard"); await tap(".ln-card"); await page.waitForSelector("dialog #play");
  const way = await page.evaluate(() => { const real = app.go; return new Promise((ok) => { app.go = (...a) => { app.go = real; ok(a); }; document.querySelector("#play").click(); }); });
  check(S("and Play opens it that way"), way[1].set === "flags" && way[1].hard === true, way); await tap("#shelf-eu"); await sleep(100); check(S("groups of capitals are called by their countries"), /Albania to/.test(await page.$eval(".ln-card b", (x) => x.innerText)), await page.$eval(".ln-card", (x) => x.innerText));
  await page.evaluate(() => app.setSide("en")); await at("home");
  // Me
  await page.evaluate(() => app.go("me", { tab: "learning" })); await at("me"); await page.waitForSelector(".toggle input");
  check(S(phone ? "a phone shows the pane alone" : "a laptop shows the list and the pane"), await page.evaluate((p) => { const shown = (s) => document.querySelector(s).offsetParent !== null; return shown(".me-pane") && shown(".me-nav") === !p; }, phone));
  await page.$eval(".toggle input", (x) => x.click()); await sleep(300); check(S("Spanish help goes away everywhere"), !(await page.$(".screen .help")) && await page.evaluate(() => app.S.settings.es === false)); await page.evaluate(() => { app.S.settings.es = true; });
  // after the switch the preview's part is gone: never the word "false" in its place
  const words = await page.evaluate(async () => { app.PREVIEW = false; const out = []; for (const tab of ["more", "learning", "sound", "reminders", "you", "friends", "account"]) { await app.go("me", { tab }); await new Promise((r) => setTimeout(r, 250)); out.push(document.querySelector(".screen:last-child .me-pane").innerText); } app.PREVIEW = true; return out.join("\n"); });
  await page.evaluate(() => app.go("copies")); await at("copies"); await sleep(200); check(S("her other progress belongs to Me, and is clean"), await page.$eval(".dock [aria-current=page]", (x) => x.dataset.tab) === "me" && !(await look(page)).length, await look(page));
  check(S("no stray words from the code on Me"), /Backup/.test(words) && !/\b(false|null|undefined|NaN|object Object)\b/.test(words), words.match(/.{0,30}\b(false|null|undefined|NaN)\b.{0,30}/)?.[0]);
  await page.evaluate(() => app.go("me", { tab: "you" })); await at("me"); await sleep(150); await page.waitForSelector(".me-pane .input"); await page.$eval(".me-pane .input", (x) => { x.value = " Eva "; x.dispatchEvent(new Event("change")); }); check(S("a new name is saved and shown"), await page.evaluate(() => app.S.settings.name === "Eva" && /Eva/.test(document.querySelector(".screen:last-child .me-nav h1").textContent)));
  // with an account (a pretend one)
  await page.evaluate(() => {
    const A = "11111111-1111-4111-8111-111111111111", B = "22222222-2222-4222-8222-222222222222", now = Date.now(); window.__sent = [];
    const fake = { on: true, readOnly: false, status: "saved", admin: true, user: () => ({ id: A, email: "ana@example.com" }), live: async () => ({ on: false }), signOut: async () => { window.__out = 1; }, api: async () => ({ push: { supported: () => true, isOn: async () => false }, admin: { list: async () => [{ email: "ana@example.com", updated: now, created: now, progress: JSON.stringify(app.S) }] },
      isl: { publish: async () => "ABC234", friends: async () => [{ user_id: B, name: "Leo <b>" }], inbox: async () => [{ id: 1, from_id: B, kind: "heart" }], send: async (...a) => { window.__sent.push(a); return true; }, open: async () => ({ id: 1 }), addFriend: async () => { throw Object.assign(new Error("no"), { status: 404 }); } },
      chat: { unread: async () => [{ sender: B, n: 2 }], read: async () => {}, send: async (to, body) => { window.__sent.push([to, body]); return { id: 9, body, created: new Date().toISOString() }; }, history: async () => [{ id: 1, sender: B, receiver: A, body: "Hi <img src=x>", created: new Date().toISOString() }], block: async () => {}, report: async () => {} } }) };
    Object.defineProperties(app.cloud, Object.fromEntries(Object.entries(fake).map(([k, v]) => [k, { value: v, configurable: true, writable: true }])));
  });
  await page.evaluate(() => app.go("friends")); await page.waitForSelector(".fr-one"); check(S("friends, a gift and my code"), /Leo <b>/.test(await text()) && /ABC234/.test(await text()) && /sent you a heart/.test(await text())); check(S("friends are clean"), !(await look(page)).length, await look(page));
  check(S("messages and gifts are counted on Me"), await page.$eval("[data-tab=me] .dot", (x) => x.textContent) === "3");
  await page.evaluate(() => [...document.querySelectorAll(".fr-one .btn")].find((b) => /new/.test(b.textContent)).click()); await at("chat"); await page.waitForSelector(".ch-m"); check(S("a message is text, never code"), !(await page.$(".ch-m img")));
  await page.type(".ch-form input", "On my way"); await tap(".ch-form .btn"); await page.waitForFunction(() => document.querySelectorAll(".ch-m.mine").length === 1); check(S("a message is sent"), await page.evaluate(() => __sent.at(-1)[1] === "On my way")); check(S("chat is clean"), !(await look(page)).length, await look(page));
  await page.evaluate(() => [...document.querySelectorAll(".me-pane .btn")].find((b) => /^Block/.test(b.innerText)).click()); await page.waitForSelector("dialog .btn.main"); await page.$eval("dialog .btn.main", (x) => x.click()); await at("friends"); await page.waitForSelector(".fr-shut"); await sleep(200);
  check(S("whoever she blocks is on no list, and doesn't count on Me"), !(await page.$(".fr-one")) && !/heart/.test(await text()) && !(await page.$("[data-tab=me] .dot")) && /1 blocked/.test(await text()), await text());
  await page.$eval(".fr-shut summary", (x) => x.click()); await sleep(100); check(S("the way back is at the foot"), /Leo/.test(await page.$eval(".fr-shut", (x) => x.innerText)) && !(await look(page)).length, await look(page));
  await page.$eval(".fr-shut .btn", (x) => x.click()); await page.waitForSelector(".fr-one"); check(S("and then Leo is back"), !(await page.$(".fr-shut")));
  await page.evaluate(() => app.go("overseer")); await page.waitForSelector(".ov"); check(S("the overseer sees the accounts"), /ana@example.com/.test(await text())); check(S("the overseer is clean"), !(await look(page)).length, await look(page));
  await page.evaluate(() => app.go("account")); await page.waitForSelector(".me-pane .btn.soft"); check(S("the account says it is saved"), /ana@example.com/.test(await text()) && /Saved to your account/.test(await text()));
  await page.evaluate(() => [...document.querySelectorAll(".me-pane .btn")].find((b) => /Sign out/.test(b.textContent)).click()); await page.waitForSelector("dialog .acts"); await page.evaluate(() => document.querySelector("dialog .btn.main").click()); check(S("signing out asks first"), await page.waitForFunction(() => window.__out === 1, { timeout: 5000 }).then(() => true, () => false));
  // in a lesson the dock is out of the keyboard's way too
  await page.evaluate(() => app.go("home")); await at("home"); await tap("#next-step"); await page.waitForFunction(() => document.body.classList.contains("full")); await sleep(1000);
  check(S("in a lesson the dock can't be reached with Tab"), await page.$eval(".dock", (x) => getComputedStyle(x).visibility) === "hidden");
  check(S("no errors"), !page.errors.length, page.errors); check(S("nothing left this machine"), !page.outside.length, page.outside);
  await done();
}

/* ---------- the day's lessons in a row, what comes back, one message at a time ---------- */
for (const [width, height, calm] of [[360, 640, false], [1280, 800, true]]) {
  const phone = width < 900, S = (n) => `${n} (${width})`, { page, done } = await browser({ width, height, storage: { "pocoapoco.next.v1": SAVE, "pocoapoco.next.side": "en", "pocoapoco.next.copied": "1" } }), { tap, at, text } = tools(page);
  if (calm) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  const run = (f, ...a) => page.evaluate(f, ...a), seen = (sel) => page.$eval(sel, (x) => { const r = x.getBoundingClientRect(), b = document.querySelector(".dock").getBoundingClientRect(), low = innerWidth < 900 ? b.top : innerHeight, m = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.height > 0 && r.top >= 0 && r.bottom <= low + 1 && x.contains(m); });
  await at("home"); await page.waitForSelector("#all-now");
  // forty sentences are due: both pages say what a round asks
  await run(async () => { const c = await app.content.load("en"); c.grammar.slice(0, 44).forEach((it) => { app.S.items[it.id] = { box: 2, due: app.addDays(app.today(), -2), seen: 3 }; }); app.save(); app.emit("state"); }); await sleep(200);
  const here = (await page.$eval(".td-l", (x) => x.innerText)).match(/(\d+) to review/)?.[1];
  await run(() => app.go("learn")); await at("learn"); await page.waitForSelector("#lesson-grammar"); const there = (await page.$eval("#lesson-grammar", (x) => x.innerText)).match(/(\d+) to review/)?.[1];
  check(S("Today and Learn say the same number to review"), here === there && +here > 0 && +here < 12, [here, there]);
  if (phone) check("every tool of Learn is on the page, nothing to push sideways", await page.$eval(".ln-extra", (x) => x.scrollWidth <= x.clientWidth + 1 && x.children.length >= 4 && [...x.children].every((b) => b.getBoundingClientRect().right <= innerWidth && b.getBoundingClientRect().left >= 0)));
  // when the next check is
  await run(() => app.setSide("geo")); await at("home");
  const next = await run(() => { app.memory.plan(); const d = app.today(); app.S.mem.decks["geo:pres:1-12"] = { tried: app.addDays(d, -5), learned: app.addDays(d, -5), last: app.addDays(d, -5), next: app.addDays(d, 2), medal: 1 }; return app.memory.plan().upcoming.map((x) => [x.deck.key, x.next]); }); await run(() => app.go("learn")); await at("learn"); await page.waitForSelector("#checks", { timeout: 4000 }).catch(() => {});
  const line = await page.$eval("#checks", (x) => x.innerText).catch(() => ""); check(S("Learn says when the next check is"), /Next check/.test(line) && /Presidents 1.{1,3}12/.test(line) && /(today|tomorrow|in \d+ days|now)/i.test(line), [line, next]);
  await run(() => app.setSide("en")); await at("home"); await page.waitForSelector("#all-now");
  // coming back after days away: right under Start, above the dock
  await run(() => { app.S.next.life = { ...app.S.next.life, back: { from: app.addDays(app.today(), -9), days: 9, quiet: true } }; app.emit("state"); }); await page.waitForSelector(".td-first .row"); await sleep(200);
  check(S("the way to Welcome back is in sight"), /Welcome back/.test(await page.$eval(".td-first", (x) => x.innerText)) && await seen(".td-first .row"));
  await run(() => { delete app.S.next.life.back; app.emit("state"); }); await sleep(100);
  // an extra round left half way: the day stays done
  await run(() => { const d = app.today(); app.S.days[d] = { grammar: { c: 5, n: 5 }, translate: { c: 1, n: 1 }, speaking: { c: 3, n: 3 } }; app.S.next.round = { en: { kind: "lesson", id: "lesson:grammar", title: "Grammar", params: { skill: "grammar", mode: "extra" }, day: d, items: [{ id: "x" }], marks: [], done: 4, total: 7 } }; app.emit("state"); }); await sleep(200);
  check(S("done stays done: an extra round left half way is only an offer"), /Today’s lessons are done/.test(await text()) && !/to go/.test(await text()) && /Go on/.test(await page.$eval("#next-step", (x) => x.innerText)), await text());
  check(S("and nothing is left to do in a row"), !(await page.$("#all-now")));
  await run(async () => { await app.needEco(); app.life.goals(); app.S.mission.en.d.list = [{ id: "lessons", ev: "lesson", goal: 3, pay: 15, n: 3, done: app.today(), got: true }, { id: "fish", ev: "fish", goal: 1, pay: 15, n: 0 }]; app.emit("state"); }); await sleep(200);
  if (await run(() => app.unlocked("missions"))) check(S("the goals of the day: one small line, the next by its name"), (await page.$$(".td-goals")).length === 1 && /Catch a fish/.test(await page.$eval(".td-goals", (x) => x.innerText)) && (await page.$$(".td-goals i.on")).length === 1 && !(await look(page)).length, await look(page));
  await run(() => app.go("home", { walk: true })); await sleep(300); check(S("the island says the same"), !/to go/.test(await page.$eval("#next-step", (x) => x.innerText)) && /Another round/.test(await page.$eval("#next-step", (x) => x.innerText)));
  await run(() => { app.S.next.round.en.params.mode = "normal"; delete app.S.days[app.today()].grammar; app.go("home"); }); await sleep(300); check(S("one of the day's three left half way still says how much is left"), /Grammar: 3 to go/.test(await text())); await run(() => { delete app.S.next.round; });
  // my things: the daily ones first
  await run(() => app.go("home", { walk: true })); await tap("#menu"); await page.waitForSelector("dialog .sys-day"); check(S("My things: the few of every day first, the rest under their names"), await run(() => { const l = [...document.querySelectorAll(".sys-day button")].map((b) => b.id.slice(4)); return l.length <= 4 && l.every((x) => ["farm", "missions", "bag", "shop"].includes(x)) && document.querySelectorAll(".sys-all section").length >= 2; }) && !(await look(page)).length, await look(page));
  // one message at a time
  const said = () => run(() => [...document.querySelectorAll(".toast:not(.gone)")].map((x) => x.innerText));
  await run(() => { app.toast("Trophy: one", { news: true }); app.toast("Trophy: two", { news: true }); }); await sleep(700); check(S("news waits while a sheet is open"), !(await said()).length, await said());
  await run(() => document.querySelector("dialog[open]").close()); await sleep(700); check(S("then one at a time"), (await said()).join() === "Trophy: one", await said());
  await run(() => app.toast("Copied")); check(S("an answer to a tap comes at once, alone"), (await said()).join() === "Copied", await said());
  await run(() => { window.__full = document.body.classList.contains("full"); document.body.classList.add("full"); }); await sleep(3900); check(S("nothing over a round or its score"), !(await said()).length, await said());
  await run(() => document.body.classList.remove("full")); await sleep(700); check(S("it comes when the round is over"), /^Trophy/.test((await said()).join()) && (await said()).length === 1, await said());
  await sleep(1300); const was = (await said())[0]; await run(() => app.go("learn")); await at("learn"); check(S("read, it doesn't linger over the next page"), !!was && !(await said()).includes(was), await said());
  check(S("no errors in a row"), !page.errors.length, page.errors); await done();
}

/* ---------- after the switch: the same game without PREVIEW ---------- */
for (const side of ["en", "geo", "es"]) {
  const { page, done } = await browser({ width: 390, height: 844, storage: { "pocoapoco.next.v1": SAVE, "pocoapoco.next.side": side, "pocoapoco.next.copied": "1" } }), { at } = tools(page); await at("home");
  const odd = await page.evaluate(async () => {
    app.PREVIEW = false; await app.needEco(); const out = [], see = async (name, params) => { if (!app.hasScreen(name)) return; await app.go(name, params); await new Promise((r) => setTimeout(r, 350)); const x = document.body.innerText.match(/.{0,40}\b(false|null|undefined|NaN)\b.{0,30}|.{0,30}\[object.{0,20}/); if (x) out.push(name + " " + JSON.stringify(params || {}) + ": " + x[0]); };
    for (const tab of ["", "you", "friends", "account", "learning", "sound", "reminders", "more", "list", "which", "full"]) await see("me", tab ? { tab } : {});
    for (const n of ["home", "learn", "progress", "farm", "fields", "shop", "kitchen", "bag", "wardrobe", "pets", "jobs", "taxes", "museum", "trophies", "diary", "missions", "back", "villagers", "quests", "calendar", "album", "words", "mywords", "reviews", "trouble", "mailbox"]) await see(n);
    if (app.side === "geo") for (const game of ["pres", "caps", "flags", "looks", "best"]) await see("geo", { game }); return out;
  });
  check(`no page prints a word of the code after the switch (${side})`, !odd.length, odd); check(`and none breaks (${side})`, !page.errors.length, page.errors.slice(0, 2)); await done();
}

/* ---------- someone who set their browser to bigger text (22 instead of 16) ---------- */
for (const [width, height] of [[390, 844], [1280, 800]]) {
  const { page, url, done } = await browser({ width, height, keep: true, storage: { "pocoapoco.next.v1": SAVE, "pocoapoco.next.side": "en", "pocoapoco.next.copied": "1" } }), { at } = tools(page), S = (n) => `${n} (${width}, big text)`;
  const cdp = await page.createCDPSession(); await cdp.send("Page.setFontSizes", { fontSizes: { standard: 22, fixed: 18 } }); await page.goto(url, { waitUntil: "load" });
  await at("home"); await page.waitForSelector(".td-path");
  check(S("the text follows the browser"), await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".today p, .today b")).fontSize) >= 20));
  for (const [name, params] of [["home", {}], ["home", { walk: true }], ["learn", {}], ["me", {}], ["me", { tab: "friends" }], ["me", { tab: "learning" }]]) {
    await page.evaluate((n, p) => app.go(n, p), name, params); await at(name); await sleep(300); const bad = await look(page); check(S(`${name} ${params.tab || (params.walk ? "walking" : "")}`), !bad.length, bad);
  }
  await done();
}
/* ---------- a phone turned sideways, and a line under Start that comes later ---------- */
{
  const { island, lifeSave, NOW } = await import("./life-save.mjs"), storage = { "pocoapoco.next.v1": JSON.stringify(await lifeSave("rich")), "pocoapoco.next.side": "en" }; // that save on its own day: some days later its companions would have gone hungry, and the goodbye comes first
  for (const [width, height] of [[844, 390], [667, 375]]) {
    const { page, done } = await island({ width, height }), { at } = tools(page); await at("home"); await page.waitForSelector("#next-step"); await page.evaluate(() => app.needEco()); await sleep(500);
    const r = await page.evaluate(() => { const b = document.getElementById("next-step").getBoundingClientRect(), d = document.querySelector(".dock").getBoundingClientRect(); return { top: b.top, bottom: b.bottom, dock: d.top, tall: Math.min(...[...document.querySelectorAll(".dock > button")].map((x) => x.offsetHeight)) }; });
    check(`${width}x${height}: Start is in sight`, r.top > 0 && r.bottom < r.dock && r.tall >= 44, r); const bad = await look(page); check(`${width}x${height}: Today, nothing cut`, !bad.length, bad);
    for (const side of ["en", "geo", "es"]) { // a note stands over the island, never over the column
      if (side !== "en") { await page.evaluate((s) => app.setSide(s), side); await at("home"); await page.waitForSelector(".today #next-step"); await sleep(600); }
      await page.evaluate(() => app.toast("Las Posadas: a whole evening of songs, candles and piñatas", { icon: "calendar" })); await page.waitForSelector(".toast"); await sleep(350);
      const n = await page.evaluate(() => { const c = document.querySelector(".today").getBoundingClientRect().right, l = [...document.querySelectorAll(".toast")].map((x) => x.getBoundingClientRect()); return { column: c, left: Math.min(...l.map((r) => r.left)), right: Math.max(...l.map((r) => r.right)), n: l.length }; });
      check(`${width}x${height} ${side}: a note leaves the column alone`, n.n > 0 && n.left >= n.column && n.right <= width, n); await page.screenshot({ path: `shots/note-${side}-${width}.png` });
    }
    await done();
  }
  const { page, url, done } = await browser({ width: 390, height: 844, storage, keep: true }); await clock(page, NOW);
  await page.evaluateOnNewDocument(() => { window.GAPS = []; const see = () => { const a = document.getElementById("next-step"), b = document.querySelector(".td-path"); if (a && b) { const g = Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().top); if (window.GAPS.at(-1) !== g) window.GAPS.push(g); } requestAnimationFrame(see); }; requestAnimationFrame(see); });
  for (const time of ["the first time", "the next time"]) {
    await page.goto(url, { waitUntil: "load" }); await page.waitForFunction(() => /Waiting for you/.test(document.querySelector(".td-first")?.innerText || ""), { timeout: 20000 }); await sleep(400);
    const g = await page.evaluate(() => window.GAPS); check(`the lessons don't move when "Waiting for you" comes, ${time}`, Math.max(...g) - Math.min(...g) <= 4, g);
  }
  await done();
}
finish();
