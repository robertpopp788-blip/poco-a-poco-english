import { pressAction } from "../test_action.mjs";
// Life with friends (world/src/life/social.js) in two browsers, against the local mock in mock_realtime.mjs:
// moves, the friend card, high five, hug, holding hands, sitting together, catch, fireworks at night,
// photo mode with a group photo and the album, the guestbook and a letter, blocking, bad messages.
// Run from the repo root after bash world/src/build.sh js:
//   MP_DEPS=<folder with node_modules/ws and node_modules/puppeteer-core> node world/src/life/test_social.mjs
// Screenshots go to .private/life/social/ (or MP_SHOTS).
import { mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import { createRequire } from "node:module";
import { startMock } from "../mock_realtime.mjs";

const require = createRequire(process.env.MP_DEPS ? process.env.MP_DEPS.replace(/\/?$/, "/") : import.meta.url);
const puppeteer = require("puppeteer-core");
const out = process.env.MP_SHOTS || ".private/life/social";
const eco = () => ({ placed: [], wear: { player: {}, pet: {} }, coop: { eggs: [], chickens: [] }, land: { size: 1, house: { indoor: null, wall: null, floor: null } }, total: 0 });
// A and B are friends. C is a friend of A only, on the Geography side.
const A = { id: "aaaaaaaa-0000-4000-8000-000000000001", token: "tok-a", refresh: "ref-a", name: "Sunny", code: "AAAAAA", eco: eco() };
const B = { id: "bbbbbbbb-0000-4000-8000-000000000002", token: "tok-b", refresh: "ref-b", name: "Pebble", code: "BBBBBB", eco: eco() };
const C = { id: "cccccccc-0000-4000-8000-000000000003", token: "tok-c", refresh: "ref-c", name: "Clover", code: "CCCCCC", eco: eco() };
const mock = await startMock({ users: [A, B, C], friends: [[A.id, B.id], [A.id, C.id]], log: console.log });
const url = "http://127.0.0.1:" + mock.port;
const step = (s) => console.log("  ok  " + s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let browser;
try {
  await mkdir(out, { recursive: true });
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
  });
  async function person(user, who, side = "en") {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    page.setDefaultTimeout(75000);
    const errors = [];
    page.on("pageerror", (e) => { console.error(user.name, e); errors.push(e); });
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts/.test(m.text())) { console.error(user.name + ": " + m.text()); errors.push(m.text()); } });
    page.on("dialog", (d) => d.accept());
    await page.evaluateOnNewDocument((user, who) => {
      if (!localStorage.getItem("pocoapoco.session")) {
        localStorage.setItem("pocoapoco.test", "1");
        localStorage.setItem("pocoapoco.me", who);
        localStorage.setItem("pocoapoco.session", JSON.stringify({ access: user.token, refresh: user.refresh, exp: Date.now() + 3600e3, id: user.id, email: user.id + "@example.test" }));
      }
      navigator.serviceWorker.register = () => Promise.reject(new Error("Test"));
      window.__THREE_DEVTOOLS__ = new EventTarget();
      __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
        if (!detail.isWebGLRenderer) return;
        window.renderer = detail;
        const render = detail.render;
        detail.render = (scene, camera) => { window.scene = scene; window.camera = camera; detail.shadowMap.enabled = false; render.call(detail, scene, camera); };
      });
    }, user, who);
    await page.setViewport({ width: 1200, height: 800 });
    await page.goto(url + "/?time=12:00", { waitUntil: "domcontentloaded" }); // noon, whatever the clock says
    await page.waitForSelector(".side");
    await page.$eval(`.side[data-v="${side}"]`, (b) => b.click());
    if (await page.$("#nm")) {
      await page.$eval("#nm", (i, n) => { i.value = n; }, user.name);
      await page.$eval('[data-act="start"][data-l="1"]', (b) => b.click());
    }
    const wait = (fn, ...args) => page.waitForFunction(fn, { polling: 100 }, ...args);
    const ready = () => wait(() => window.__mp && window.__soc && window.renderer?.domElement.isConnected && !__isl.sailing && document.querySelector(".isl-cv") && !document.querySelector(".isle-changing"));
    const click = (sel) => page.$eval(sel, (b) => { if (b.disabled) throw Error("disabled " + b.textContent); b.click(); });
    const shot = (id) => page.screenshot({ path: `${out}/${id}.png` });
    const soc = (expr) => page.evaluate(expr);
    const one = { user, page, wait, ready, click, shot, soc, errors };
    (globalThis.__people ||= []).push(one);
    return one;
  }
  // Click a pill button on someone's screen by its text.
  const answer = (p, text) => p.page.evaluate((text) => {
    const b = [...document.querySelectorAll(".soc-pill button")].find((x) => x.textContent.includes(text));
    if (!b) throw Error("no button " + text + " in " + document.querySelector(".soc-pills")?.textContent);
    b.click();
  }, text);
  async function together() {
    await a.page.evaluate(() => POCO_APP.island({ home: true }));
    await a.ready();
    await b.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
    await b.wait(() => /Sunny/.test(document.querySelector(".fr-online")?.textContent));
    await b.click('.fr-online [data-act="join"]');
    await b.ready();
    await Promise.all([a, b].map((p) => p.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1 && __soc.friends.length === 1)));
    // B walks up from the dock to stand near A.
    const at = await a.page.evaluate(() => __isl.p);
    await b.page.evaluate((x, z) => __soc.ctx.goTo([x + 1.4, z + 0.6]), at[0], at[1]);
    await b.wait((x, z) => Math.hypot(__isl.p[0] - x - 1.4, __isl.p[1] - z - 0.6) < 0.4, at[0], at[1]);
    await sleep(800);
  }

  const a = await person(A, "girl");
  await a.page.waitForSelector(".eco-wallet [data-act=myIsland]");
  const b = await person(B, "boy");
  await b.page.waitForSelector(".eco-wallet [data-act=myIsland]");
  await Promise.all([a, b].map((p) => p.wait(() => window.POCO_RT?.connected())));
  // A has a mailbox on the lawn, for letters.
  await a.page.evaluate(() => { const e = POCO_APP.ECO(); e.placed = (e.placed || []).concat([{ uid: "mb1", id: "mailbox", x: -3.2, z: 2.6, rot: 0 }]); e.inv = e.inv || {}; POCO_APP.save(); });
  await together();
  step("A at home, B visits; both see each other and the social module is on");

  // ---------- the Moves button and panel ----------
  assert.ok(await a.page.$(".isle-tools .soc-open"), "Moves button on the bar");
  await a.click(".soc-open");
  await a.wait(() => !document.querySelector(".soc-panel").hidden);
  const moves = await a.page.$$eval(".soc-moves [data-move]", (bs) => bs.map((b) => b.dataset.move + ":" + b.innerText.replace(/\s+/g, " ")));
  assert.equal(moves.length, 14, moves.join(","));
  assert.ok(moves.includes("dance:Dance · Bailar") && moves.includes("high5:High five · Chócalas"), moves.join(","));
  assert.equal(await a.page.$eval(".soc-chips", (c) => c.textContent), "Pebble", "friends here listed");
  assert.match(await a.page.$eval(".soc-panel", (p) => p.textContent), /^[^\u{1F300}-\u{1FAFF}\u2600-\u27BF]*$/u, "no emoji in the panel");
  await a.shot("a-moves-panel");
  await a.click('.soc-moves [data-move="dance"]');
  await a.wait(() => __soc.mine === "dance" && document.querySelector(".soc-panel").hidden);
  await b.wait(() => __soc.friends[0].move === "dance" && __soc.fx > 0);
  await sleep(700);
  await b.shot("b-sees-a-dance");
  // Walking ends a move that keeps going, on both screens.
  await a.page.evaluate(() => __soc.ctx.goTo([__isl.p[0] + 2, __isl.p[1] + 1]));
  await a.wait(() => __soc.mine === null);
  await b.wait(() => __soc.friends[0].move === null);
  step("14 moves, bilingual, no emoji; A dances and B sees it with notes; walking stops it on both screens");
  for (const k of ["bow", "laugh", "cry", "clap", "cheer", "point", "shrug", "spin", "wave"]) {
    await b.page.evaluate((k) => __soc.play(k), k);
    await a.wait((k) => __soc.friends[0].move === k, k);
    if (k === "cry" || k === "cheer") { await sleep(500); await a.shot("a-sees-b-" + k); }
    await a.wait(() => __soc.friends[0].move === null);
  }
  await b.page.evaluate(() => __soc.play("sleep"));
  await a.wait(() => __soc.friends[0].move === "sleep");
  await sleep(1500);
  await a.shot("a-sees-b-sleep");
  await b.page.evaluate(() => __soc.play("sit"));
  await a.wait(() => __soc.friends[0].move === "sit");
  await b.page.evaluate(() => __soc.play("wave"));
  await a.wait(() => __soc.friends[0].move === "wave");
  step("bow, laugh, cry, clap, cheer, point, shrug, spin, wave play once; sleep and sit keep going until the next move");

  // ---------- tap a friend: the friend card ----------
  await sleep(2000);
  const spot = await a.page.evaluate((id) => {
    const o = scene.getObjectByName("friend_" + id), v = o.getWorldPosition(o.position.clone());
    v.y += 0.9; v.project(camera);
    const r = document.querySelector(".isl-cv").getBoundingClientRect();
    return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
  }, B.id);
  const under = await a.page.evaluate((x, y) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + "." + e.className + " " + (e.textContent || "").slice(0, 40) : "nothing"; }, spot[0], spot[1]);
  if (!/^CANVAS/.test(under)) console.log("  (under the tap: " + under + ")");
  await a.page.mouse.click(spot[0], spot[1]);
  await a.page.evaluate(pressAction);
  await a.wait(() => document.querySelector("dialog.life-card .soc-menu"));
  const acts = await a.page.$$eval(".soc-menu [data-action]", (bs) => bs.map((b) => b.dataset.action));
  assert.deepEqual(acts, ["follow", "hands", "hi5", "hug", "sit", "ball", "disc", "photo"], "no fireworks in the day");
  assert.equal(await a.page.$eval(".soc-menu .soc-name", (h) => h.textContent), "Pebble");
  await a.shot("a-friend-card");
  await a.click('.soc-menu [data-action="hi5"]');
  await b.wait(() => /Sunny wants a high five/.test(__soc.prompt));
  await b.shot("b-asked-high-five");
  await answer(b, "High five");
  await Promise.all([a.wait(() => __soc.mine === "high5"), b.wait(() => __soc.mine === "high5")]);
  await sleep(400);
  await a.shot("a-high-five");
  await Promise.all([a, b].map((p) => p.wait(() => __soc.mine === null)));
  step("tapping B's character opens the friend card; a high five asked and accepted plays on both");

  // ---------- hug: "not now", then yes ----------
  await b.page.evaluate((id) => __soc.ask(id, "hug"), A.id);
  await a.wait(() => /Pebble wants a hug/.test(__soc.prompt));
  await answer(a, "Not now");
  await b.wait(() => /said not now/.test(document.querySelector("#toast")?.textContent || ""));
  await b.page.evaluate((id) => __soc.ask(id, "hug"), A.id);
  await a.wait(() => /Pebble wants a hug/.test(__soc.prompt));
  await answer(a, "Hug");
  await Promise.all([a.wait(() => __soc.mine === "hug"), b.wait(() => __soc.mine === "hug")]);
  await a.wait((id) => __soc.friends.find((f) => f.id === id)?.move === "hug", B.id);
  await sleep(600);
  await b.shot("b-hug");
  await Promise.all([a, b].map((p) => p.wait(() => __soc.mine === null)));
  step("B asks for a hug: A says not now (B is told), then yes; both hug");

  // ---------- hold hands: B walks beside A ----------
  await a.page.evaluate((id) => __soc.ask(id, "hands"), B.id);
  await b.wait(() => /hold hands/.test(__soc.prompt));
  await answer(b, "Hold hands");
  await Promise.all([a.wait(() => __soc.hands?.lead === true), b.wait(() => __soc.hands?.lead === false)]);
  await a.page.evaluate(() => __soc.ctx.goTo([__isl.p[0] - 3, __isl.p[1] + 1.5]));
  await sleep(3500);
  const gap = await b.page.evaluate((id) => { const o = scene.getObjectByName("friend_" + id); return Math.hypot(o.position.x - __isl.p[0], o.position.z - __isl.p[1]); }, A.id);
  assert.ok(gap < 1.6, "B stays beside A: " + gap.toFixed(2));
  await Promise.all([a.wait(() => __soc.links === 1), b.wait(() => __soc.links === 1)]);
  await a.shot("a-hold-hands");
  await answer(b, "Let go");
  await Promise.all([a.wait(() => !__soc.hands && /let go/.test(document.querySelector("#toast")?.textContent || "")), b.wait(() => !__soc.hands)]);
  await a.wait(() => __soc.links === 0);
  step(`holding hands: B walks beside A (${gap.toFixed(2)} m), a ribbon joins them on both screens; letting go ends it for both`);

  // ---------- sit together: a bench pops up, both sit ----------
  await a.page.evaluate((id) => __soc.ask(id, "sit"), B.id);
  await b.wait(() => /sit together/.test(__soc.prompt));
  await answer(b, "Sit together");
  await Promise.all([a, b].map((p) => p.wait(() => __soc.benches === 1 && __soc.seat?.sat && __soc.mine === "sit")));
  await Promise.all([a, b].map((p) => p.wait(() => __soc.friends[0].move === "sit")));
  const seats = await Promise.all([a, b].map((p) => p.soc(() => __soc.seat)));
  assert.ok(Math.abs(Math.hypot(seats[0].x - seats[1].x, seats[0].z - seats[1].z) - 0.76) < 0.05, "side by side: " + JSON.stringify(seats));
  await sleep(500);
  await a.shot("a-sit-together");
  await b.shot("b-sit-together");
  await a.page.evaluate(() => __soc.ctx.goTo([__isl.p[0] + 1.5, __isl.p[1] + 2]));
  await Promise.all([a, b].map((p) => p.wait(() => __soc.benches === 0)));
  await a.wait(() => __soc.mine === null && !__soc.seat);
  step("sit together: a bench pops up, both walk there and sit side by side; when A stands up the bench goes away for both");
  await b.page.evaluate(() => __soc.ctx.goTo([__isl.p[0] + 1, __isl.p[1] + 1.2]));
  await sleep(1500);

  // ---------- catch ----------
  await a.page.evaluate((id) => __soc.ask(id, "ball"), B.id);
  await b.wait(() => /play catch/.test(__soc.prompt));
  await answer(b, "Play catch");
  await b.wait(() => __soc.friends[0].held);
  await a.wait(() => __soc.game?.holder === "me");
  await answer(a, "Throw");
  await b.wait(() => __soc.game?.holder === "me" && __soc.game.n === 1);
  await answer(b, "Throw");
  await sleep(300);
  await b.shot("b-catch-in-the-air");
  await a.wait(() => __soc.game?.holder === "me" && __soc.game.n === 2);
  await answer(a, "Stop");
  await b.wait(() => !__soc.game && /stopped playing/.test(document.querySelector("#toast")?.textContent || ""));
  await a.page.evaluate((id) => __soc.ask(id, "disc"), B.id);
  await answer(b, "Flying disc").catch(async () => { await b.wait(() => /flying disc/.test(__soc.prompt)); await answer(b, "Flying disc"); });
  await a.wait(() => __soc.game?.holder === "me");
  await answer(a, "Throw");
  await b.wait(() => __soc.game?.n === 1);
  await answer(b, "Stop");
  await a.wait(() => !__soc.game);
  const best = await a.page.evaluate(() => POCO_APP.S.life.social.stats.catchBest);
  assert.equal(best, 2, "best catch run saved");
  step("catch with a ball (two catches, counted, best saved) and with a flying disc; stopping ends it for both");

  // ---------- safety: blocked friends and bad messages ----------
  await a.wait(() => __soc.friends[0].move === null);
  await a.page.evaluate((id) => POCO_CHAT.block(id, true), B.id);
  assert.equal(await a.page.evaluate((id) => POCO_CHAT.blocked(id), B.id), true);
  await b.page.evaluate(() => __soc.play("cheer"));
  await sleep(1200);
  assert.equal(await a.soc(() => __soc.friends.find((f) => f.move)?.move || null), null, "blocked: no moves shown");
  await b.page.evaluate((id) => __soc.ask(id, "hug"), A.id);
  await sleep(800);
  assert.doesNotMatch(await a.soc(() => __soc.prompt), /Pebble/, "blocked: no questions");
  await a.page.evaluate((id) => POCO_CHAT.block(id, false), B.id);
  // A friend's app sending nonsense: unknown moves, HTML, numbers out of range, messages for someone else.
  await b.page.evaluate((a, c) => {
    const key = __mp.key;
    for (const d of [{ a: "act", k: "<img src=x onerror=alert(1)>", key }, { a: "ask", w: "hug", to: c, id: "x1", key }, { a: "fw", x: "1e9", z: 0, key },
      { a: "bench", id: "zz", x: 1e9, z: 0, r: 0, p: 1, key }, { a: "toss", k: "rock", to: a, key }, { a: "act", k: "dance", key: "elsewhere" }, "junk", null]) POCO_RT.send("soc", d);
  }, A.id, C.id);
  await sleep(1000);
  assert.deepEqual(await a.soc(() => [__soc.friends[0].move, __soc.benches, __soc.prompt, __soc.shows]), [null, 0, "", 0], "nothing happened");
  assert.equal(await a.page.$$eval("img[src=x]", (i) => i.length), 0);
  step("while A blocks B, B's moves and questions don't reach A; malformed or misaddressed messages do nothing");

  // ---------- photo mode: the phone's camera, filters, a group photo, the album ----------
  await a.page.$eval('[data-eco="camera"]', (b) => b.click());
  await a.wait(() => document.querySelector(".soc-cam") && document.querySelector(".isl").classList.contains("soc-photo"));
  assert.equal(await a.page.$eval(".isle-tools", (n) => getComputedStyle(n).visibility), "hidden", "the bar hides");
  const filters = await a.page.$$eval(".soc-cam-filters [data-filter]", (bs) => bs.map((b) => b.dataset.filter));
  assert.deepEqual(filters, ["natural", "cozy", "dream", "mono"], "home island looks");
  await a.click('.soc-cam-filters [data-filter="cozy"]');
  assert.match(await a.page.$eval(".isl-cv", (c) => c.style.filter), /sepia/);
  await a.click('.soc-cam-poses [data-pose="cheer"]');
  await b.wait(() => __soc.friends[0].move === "cheer");
  await a.shot("a-photo-mode");
  await a.click(".soc-cam [data-cam=frame]");
  await a.click(".soc-cam [data-cam=snap]");
  await a.wait(() => document.querySelector(".soc-cam-done img"));
  await a.shot("a-photo-taken");
  let album = await a.soc(() => POCO_APP.S.life.social.album.map((p) => ({ filter: p.filter, place: p.place, thumb: p.thumb.slice(0, 15), with: p.with })));
  assert.deepEqual(album, [{ filter: "cozy", place: "home", thumb: "data:image/jpeg", with: [] }]);
  assert.ok(await a.page.evaluate(async () => { const id = POCO_APP.S.life.social.album[0].id; const blob = await POCO_LIFE_SOCIAL.album.full(id); return blob instanceof Blob && blob.size > 5000; }), "full photo kept on the device");
  await a.page.$eval(".soc-cam-done .btn.alt", (b) => b.click());
  await a.click(".soc-cam [data-cam=group]");
  await b.wait(() => /taking a group photo/.test(__soc.prompt));
  await answer(b, "Pose");
  await a.wait(() => __soc.friends[0].move === "cheer");
  await a.wait(() => document.querySelector(".soc-cam-done img"), { timeout: 15000 });
  album = await a.soc(() => POCO_APP.S.life.social.album.map((p) => p.with));
  assert.deepEqual(album, [["Pebble"], []]);
  await a.shot("a-group-photo");
  await a.page.$eval(".soc-cam-done .btn:nth-child(2)", (b) => b.click()); // Album
  await a.wait(() => document.querySelectorAll(".soc-cam-album .soc-shots li").length === 2);
  await a.click(".soc-cam-album [data-photo]");
  await a.wait(() => document.querySelector(".soc-cam-album .soc-big")?.src.startsWith("blob:"));
  await a.shot("a-album");
  await a.page.$eval(".soc-cam-album .soc-close, .soc-cam-album .soc-back", (b) => b.click());
  await a.click(".soc-cam [data-cam=close]");
  await a.wait(() => !document.querySelector(".soc-cam") && !document.querySelector(".isl").classList.contains("soc-photo") && !__soc.ctx.paused);
  assert.equal(await a.page.$eval(".isl-cv", (c) => c.style.filter), "");
  step("photo mode from the phone's Camera: buttons hidden, island filters, a pose friends see, a framed photo and a group photo with B, both in the album (preview in S, full photo on the device)");

  // ---------- guestbook and a letter ----------
  await a.wait(() => __soc.stand);
  await b.wait(() => __soc.stand);
  await b.page.evaluate(() => __soc.guestbook());
  await b.wait(() => document.querySelector(".soc-book .soc-write input"));
  await b.page.type(".soc-book .soc-write input", "What a <b>lovely</b> island!");
  await b.page.keyboard.press("Enter");
  await b.wait(() => [...document.querySelectorAll(".soc-notes li")].some((l) => l.textContent.includes("What a <b>lovely</b> island!")));
  await b.shot("b-guestbook");
  await b.page.$eval("dialog.life-card", (d) => d.close());
  await b.page.evaluate(() => __soc.write("mail"));
  await b.page.type(".soc-book textarea", "Thanks for the high five. See you tomorrow!");
  await b.page.$eval(".soc-book textarea", (t) => t.form.querySelector("button").click());
  await b.wait(() => /Letter delivered/.test(document.querySelector("#toast")?.textContent || ""));
  await a.wait(() => __soc.unread === 1);
  assert.equal(await a.page.evaluate(()=>__soc.unread),1);
  await a.page.evaluate(() => __soc.guestbook());
  await a.wait(() => document.querySelector(".soc-notes li b")?.textContent === "Pebble");
  assert.equal(await a.page.$eval(".soc-notes li span", (s) => s.textContent), "What a <b>lovely</b> island!");
  await a.shot("a-guestbook");
  await a.page.$eval("dialog.life-card", (d) => d.close());
  await a.wait(() => !__isl.life.paused);
  // A taps the mailbox itself: home-decor's daily letter steps aside for the friend's letter.
  await a.page.evaluate(() => {
    const c = __isl.life, box = c.furniture.entries.find((e) => e.item?.id === "mailbox").root, cv = c.el.querySelector(".isl-cv");
    const p = box.localToWorld(box.position.clone().set(0, 0.85, 0)).project(c.camera), r = cv.getBoundingClientRect();
    for (const type of ["pointerdown", "pointerup"]) cv.dispatchEvent(new PointerEvent(type, { pointerId: 9, clientX: r.left + (p.x + 1) * r.width / 2, clientY: r.top + (1 - p.y) * r.height / 2 }));
  });
  await a.page.evaluate(pressAction);
  await a.wait(() => /See you tomorrow/.test(document.querySelector(".soc-notes")?.textContent || ""));
  assert.ok(!(await a.page.$(".village-letter")), "the friend's letter, not today's village letter");
  await a.wait(() => __soc.unread === 0);
  await a.page.$eval("dialog.life-card", (d) => d.close());
  assert.equal(mock.life.notes.filter((n) => n.kind === "mail" && !n.read).length, 0, "letters marked read");
  assert.deepEqual(mock.life.notes.map((n) => [n.kind, n.author, n.owner]), [["guest", B.id, A.id], ["mail", B.id, A.id]]);
  step("B signs A's guestbook and leaves a letter; A sees the letter on the mailbox, reads both (plain text); letters marked read");

  // ---------- fireworks at night ----------
  for (const p of [a, b]) await p.page.evaluate(() => history.replaceState(null, "", "/?time=22:00"));
  await together();
  await a.click(".soc-open");
  assert.equal(await a.page.$eval('.soc-panel [data-soc="fw"]', (b) => b.disabled), false, "fireworks open at night");
  await a.click('.soc-panel [data-soc="fw"]');
  await b.wait(() => __soc.shows > 0);
  await b.page.evaluate(() => __soc.launch());
  await Promise.all([a, b].map((p) => p.wait(() => /Fireworks together/.test(document.querySelector("#toast")?.textContent || ""))));
  await sleep(1700);
  await a.shot("a-fireworks-together");
  await sleep(600);
  await b.shot("b-fireworks-together");
  const stats = await a.soc(() => POCO_APP.S.life.social.stats);
  assert.ok(stats.fireworks >= 1 && stats.hi5 >= 1 && stats.hugs >= 1 && stats.photos === 2, JSON.stringify(stats));
  step("at night A and B set off fireworks a moment apart: both get the finale together; counts kept in S.life.social");

  // ---------- the Geography side: English labels only ----------
  const c = await person(C, "girl", "geo");
  await c.page.waitForSelector(".eco-wallet [data-act=myIsland]");
  await c.page.evaluate(() => POCO_APP.island({ home: true }));
  await c.wait(() => window.__soc && document.querySelector(".soc-open"));
  await c.click(".soc-open");
  assert.equal(await c.page.$eval('.soc-moves [data-move="dance"] span', (s) => s.textContent), "Dance");
  assert.equal(await c.page.$eval('.soc-more [data-soc="photo"] span', (s) => s.textContent), "Photo mode");
  step("on the Geography side the labels are English only");

  for (const p of [a, b, c]) assert.deepEqual(p.errors.map(String), [], p.user.name + " had no errors");
  console.log("broadcasts by event:", JSON.stringify(mock.stats.broadcasts));
  console.log("ALL SOCIAL CHECKS PASSED");
} catch (e) {
  console.error("FAILED:", e);
  for (const p of globalThis.__people || []) console.error(p.user.name, await p.page.evaluate(() => JSON.stringify({ mine: __soc?.mine, seat: __soc?.seat, benches: __soc?.benches, hands: __soc?.hands, game: __soc?.game, friends: __soc?.friends, p: __isl?.p, prompt: __soc?.prompt, paused: __soc?.ctx.paused, busy: __soc?.ctx.busy })).catch((x) => String(x)));
  process.exitCode = 1;
} finally {
  await browser?.close();
  await mock.close();
}
