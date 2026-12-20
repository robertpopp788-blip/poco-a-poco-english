// Chat between two friends in two browsers, against the local mock in mock_realtime.mjs.
// Run from the repo root after bash world/src/build.sh js:
//   MP_DEPS=<folder with node_modules/ws and node_modules/puppeteer-core> node world/src/test_chat.mjs
// Screenshots go to .private/chat/ (or MP_SHOTS).
import { mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import { createRequire } from "node:module";
import { startMock } from "./mock_realtime.mjs";

const require = createRequire(process.env.MP_DEPS ? process.env.MP_DEPS.replace(/\/?$/, "/") : import.meta.url);
const puppeteer = require("puppeteer-core");
const WebSocket = require("ws");
const out = process.env.MP_SHOTS || ".private/chat";
const eco = () => ({ placed: [], wear: { player: {}, pet: {} }, coop: { eggs: [], chickens: [] }, land: { size: 1, house: { indoor: null, wall: null, floor: null } }, total: 0 });
// A and B are friends. C is a friend of A only.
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
    page.on("pageerror", (e) => { console.error(user.name, e); throw e; });
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts/.test(m.text())) console.error(user.name + ": " + m.text()); });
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
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".side");
    await page.$eval(`.side[data-v="${side}"]`, (b) => b.click());
    if (await page.$("#nm")) {
      await page.$eval("#nm", (i, n) => { i.value = n; }, user.name);
      await page.$eval('[data-act="start"][data-l="1"]', (b) => b.click());
    }
    const wait = (fn, ...args) => page.waitForFunction(fn, { polling: 100 }, ...args);
    const ready = () => wait(() => window.__mp && window.renderer?.domElement.isConnected && !__isl.sailing && document.querySelector(".isl-cv") && !document.querySelector(".isle-changing"));
    const click = (sel) => page.$eval(sel, (b) => { if (b.disabled) throw Error("disabled " + b.textContent); b.click(); });
    const shot = (id) => page.screenshot({ path: `${out}/${id}.png` });
    const friends = () => page.evaluate(() => window.__mp ? __mp.friends : []);
    const badge = () => page.evaluate(() => { const b = document.querySelector(".ch-open .ch-badge"); return b && !b.hidden ? b.textContent : ""; });
    const log = () => page.evaluate(() => [...document.querySelectorAll(".ch-log .ch-line")].map((l) => l.innerText.replace(/\s+/g, " ")));
    return { user, page, wait, ready, click, shot, friends, badge, log };
  }
  const a = await person(A, "girl");
  await a.page.waitForSelector(".eco-wallet [data-act=myIsland]");
  const b = await person(B, "boy");
  await b.page.waitForSelector(".eco-wallet [data-act=myIsland]");
  await Promise.all([a, b].map((p) => p.wait(() => window.POCO_RT?.connected() && POCO_RT.inboxLive())));
  step("both connected, each on their own channel and their own private inbox");

  // ---------- C may not read anyone else's inbox, or anyone's messages ----------
  const c = new WebSocket(`ws://127.0.0.1:${mock.port}/realtime/v1/websocket?apikey=anon-test-key&vsn=1.0.0`);
  const cReplies = new Map();
  c.on("message", (d) => { const m = JSON.parse(d); if (m.event === "phx_reply") cReplies.set(m.ref, m.payload.status); });
  await new Promise((r) => c.on("open", r));
  const cs = (topic, event, payload, ref) => c.send(JSON.stringify({ topic: "realtime:" + topic, event, payload, ref, join_ref: ref }));
  const config = { config: { broadcast: { self: false }, presence: { key: C.id, enabled: false }, private: true }, access_token: C.token };
  cs("inbox:" + C.id, "phx_join", config, "1"); cs("inbox:" + B.id, "phx_join", config, "2"); cs("inbox:" + A.id, "phx_join", config, "3");
  await sleep(400);
  assert.deepEqual([cReplies.get("1"), cReplies.get("2"), cReplies.get("3")], ["ok", "error", "error"], "C reads only its own inbox");
  cs("inbox:" + C.id, "broadcast", { type: "broadcast", event: "dm", payload: { id: 99, sender: A.id, receiver: C.id, body: "forged" } }, "4");
  c.close();
  step("C can join only its own inbox (not A's or B's)");

  // ---------- A at home, B joins from the Friends page ----------
  await a.page.evaluate(() => POCO_APP.island({ home: true }));
  await a.ready();
  await b.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
  await b.wait(() => /Sunny/.test(document.querySelector(".fr-online")?.textContent));
  assert.match(await b.page.$eval(".fr-chat", (e) => e.innerText), /Messages · Mensajes/);
  await b.click('.fr-online [data-act="join"]');
  await b.ready();
  await Promise.all([a.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1), b.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1)]);
  assert.ok(await a.page.$(".isle-tools [data-eco=chat]"), "Chat button on A's island bar");
  assert.ok(await b.page.$(".isle-tools [data-eco=chat]"), "Chat button on B's bar while visiting");
  const phone = async p => {
    await p.page.click(".phone-peek");
    await p.wait(() => islandPhone.open && !islandPhone.getAnimations().length);
  };
  await a.page.setViewport({ width: 390, height: 844 });
  await a.shot("a-home-390");
  await phone(a);
  assert.match(await a.page.$eval(".isle-tools [data-eco=chat]", (e) => e.innerText), /Chat\s*Platicar/);
  assert.ok(await a.page.$$eval(".phone-app", buttons => buttons.every(b => {
    const box = b.getBoundingClientRect();
    return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight && b.scrollWidth <= b.clientWidth + 1;
  })));
  await a.page.click("[data-eco=friends]");
  await a.wait(() => document.querySelector(".phone-friends .fr-chat"));
  await a.shot("a-phone-friends");
  assert.ok(await a.page.$eval(".phone-friends", el => el.scrollWidth <= el.clientWidth + 1), "friend rows fit the phone");
  await a.page.click(".phone-back");
  await a.page.click(".ch-open");
  await a.wait(() => !document.querySelector(".ch-panel").hidden);
  await a.page.keyboard.press("Escape");
  await a.wait(() => !islandPhone.open);
  await a.page.click(".mp-open");
  await a.wait(() => !document.querySelector(".mp-panel").hidden && document.querySelector(".ch-panel").hidden);
  await a.page.keyboard.press("Escape");
  await a.wait(() => !islandPhone.open);
  await a.page.setViewport({ width: 1200, height: 800 });
  step("Friends, Chat and Wave all fit and open separately on a phone");
  await phone(a);
  // ---------- A types on the keyboard: no walking, Enter sends, bubble and log ----------
  await a.click(".isle-tools [data-eco=chat]");
  await a.wait(() => !document.querySelector(".ch-panel").hidden && document.activeElement === document.querySelector(".ch-say input"));
  const before = await a.page.evaluate(() => __isl.p);
  await a.page.keyboard.type("Hello <b>Pebble</b> wasd ok");
  await a.page.keyboard.press("Enter");
  await sleep(300);
  const after = await a.page.evaluate(() => __isl.p);
  assert.deepEqual(after, before, "typing w, a, s, d in the box must not walk");
  assert.equal(await a.page.$eval(".ch-say input", (i) => i.value), "");
  assert.equal(await a.page.evaluate(() => document.querySelector(".mp-layer > .mp-bub").textContent), "Hello <b>Pebble</b> wasd ok");
  await b.wait(() => __mp.friends[0].bubble === "Hello <b>Pebble</b> wasd ok");
  assert.equal(await b.page.evaluate(() => document.querySelectorAll(".mp-layer b, .ch-log p b").length), 0, "the text is never HTML");
  await b.wait(() => document.querySelector(".ch-open .ch-badge:not([hidden])")?.textContent === "1");
  step("A types and presses Enter: no walking, bubble over A on both screens (as plain text); B's Chat badge says 1");
  await sleep(200);
  await a.shot("a-chat-open");
  await b.shot("b-bubble-badge");
  await phone(b);
  await b.click(".isle-tools [data-eco=chat]");
  await b.wait(() => !document.querySelector(".ch-panel").hidden);
  assert.equal(await b.badge(), "");
  assert.match((await b.log())[0], /Sunny.*Hello <b>Pebble<\/b> wasd ok/);
  assert.match(await b.page.$eval(".ch-who", (e) => e.textContent), /1 here/);
  await b.page.type(".ch-say input", "Hi Sunny!");
  await b.page.keyboard.press("Enter");
  await a.wait(() => __mp.friends[0].bubble === "Hi Sunny!");
  await a.wait(() => [...document.querySelectorAll(".ch-log .ch-line")].some((l) => /Pebble/.test(l.innerText) && /Hi Sunny!/.test(l.innerText)));
  assert.equal(await a.badge(), "", "A's panel is open, so nothing unread");
  await sleep(300);
  await b.shot("b-chat-log");
  await a.shot("a-reply");
  step("B opens the panel (badge clears, the log has Sunny's line) and replies; A sees the bubble and the line");

  // ---------- empty, too long, too fast ----------
  const chats = () => mock.stats.broadcasts.chat || 0;
  let sentNow = chats();
  await a.page.$eval(".ch-say input", (i) => { i.value = "    "; });
  await a.page.keyboard.press("Enter");
  await a.page.$eval(".ch-say input", (i) => { i.value = "x".repeat(300); i.form.requestSubmit(); });
  await sleep(300);
  assert.equal(chats(), sentNow, "empty and 300-character messages are not sent");
  assert.equal(await a.page.$eval(".ch-say input", (i) => i.maxLength), 280);
  await a.page.$eval(".ch-say input", (i) => { i.value = ""; });
  // A burst must be in one task, even when rendering slows browser round trips.
  await a.page.$eval(".ch-say input", inp => {
    for (let i = 0; i < 3; i++) { inp.value = "fast " + i; inp.form.requestSubmit(); }
  });
  await sleep(300);
  assert.equal(chats(), sentNow + 1, "three in a row: only the first goes out");
  step("empty and over-long messages are refused, and sending too fast is slowed down");

  // ---------- report and block on the island ----------
  await sleep(800);
  await b.page.type(".ch-say input", "a rude thing");
  await b.page.keyboard.press("Enter");
  await a.wait(() => [...document.querySelectorAll(".ch-log .ch-line")].some((l) => /a rude thing/.test(l.innerText)));
  await a.page.evaluate(() => [...document.querySelectorAll(".ch-log .ch-line")].find((l) => /a rude thing/.test(l.innerText)).querySelector(".ch-flag").click());
  await a.wait(() => document.querySelector(".ch-ask"));
  await sleep(150);
  await a.shot("a-report-choices");
  await a.page.evaluate(() => document.querySelector(".ch-ask button").click());
  await a.wait(() => ![...document.querySelectorAll(".ch-log .ch-line")].some((l) => /a rude thing/.test(l.innerText)));
  await sleep(300);
  assert.equal(mock.chat.reports.length, 1);
  assert.deepEqual([mock.chat.reports[0].reported, mock.chat.reports[0].body, mock.chat.reports[0].place], [B.id, "a rude thing", "home"]);
  step("A reports B's line: it disappears and a copy goes to the reports table");
  await a.page.evaluate(() => [...document.querySelectorAll(".ch-log .ch-line:not(.me)")].find((l) => /Pebble/.test(l.innerText)).querySelector(".ch-flag").click());
  await a.page.evaluate(() => document.querySelectorAll(".ch-ask button")[1].click());
  await a.wait(() => POCO_CHAT.blocked("bbbbbbbb-0000-4000-8000-000000000002"));
  await sleep(300);
  assert.ok(mock.chat.blocks.has(A.id + "|" + B.id), "the block reaches the server");
  assert.ok(!(await a.page.evaluate(() => [...document.querySelectorAll(".ch-log .ch-line:not(.me)")].some((l) => /Pebble/.test(l.innerText)))), "B's lines are hidden");
  await b.page.type(".ch-say input", "can you hear me");
  await b.page.keyboard.press("Enter");
  await sleep(1200);
  assert.notEqual((await a.friends())[0].bubble, "can you hear me", "no bubble from a blocked friend");
  assert.ok(!(await a.log()).some((l) => /can you hear me/.test(l)));
  const refused = await b.page.evaluate(async (id) => { try { await POCO_CLOUD.chat.send(id, "let me in"); return "sent"; } catch (e) { return e.status; } }, A.id);
  assert.equal(refused, 403, "a blocked friend can't send a private message");
  await a.page.evaluate((id) => POCO_CHAT.block(id, false), B.id);
  await sleep(300);
  assert.ok(!mock.chat.blocks.has(A.id + "|" + B.id));
  step("A blocks B: B's bubbles and lines are hidden, the server refuses B's messages; unblocking undoes it");

  // ---------- private messages: B writes from the Messages page, A gets it live on the island ----------
  await a.click(".ch-x");
  await b.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
  await b.wait(() => document.querySelector(".fr-chat"));
  await b.click(".fr-chat");
  await b.wait(() => document.querySelector(".ch-page .ch-empty") && /Say hi/.test(document.querySelector(".ch-hist").textContent));
  assert.equal(await b.page.$eval(".ch-name", (e) => e.textContent), "Sunny");
  await b.page.type(".ch-form input", "Private hello <script>x</script>");
  await b.page.keyboard.press("Enter");
  await b.wait(() => [...document.querySelectorAll(".ch-msg.me:not(.pending)")].some((m) => /Private hello/.test(m.textContent)));
  await a.wait(() => document.querySelector(".ch-open .ch-badge:not([hidden])")?.textContent === "1" && document.querySelector(".phone-peek.unread"));
  await phone(a);
  await a.click(".isle-tools [data-eco=chat]");
  await a.wait(() => document.querySelector(".ch-line.dm"));
  assert.match(await a.page.$eval(".ch-line.dm", (e) => e.innerText.replace(/\s+/g, " ")), /Pebble private .*Private hello <script>x<\/script>.*Open messages/);
  await sleep(200);
  await a.shot("a-dm-in-log");
  step("B sends a private message; it reaches A live on the island: badge 1 and a 'private' line in the log");
  await a.page.evaluate(() => document.querySelector(".ch-line.dm .ch-go").click());
  await a.wait(() => document.querySelector(".ch-page") && /Private hello/.test(document.querySelector(".ch-hist").textContent));
  await sleep(700);
  assert.equal(mock.chat.messages.filter((m) => m.receiver === A.id && !m.read).length, 0, "opening the conversation marks it read");
  assert.equal(await a.page.evaluate(() => POCO_CHAT.unread()), 0);
  await a.page.type(".ch-form input", "Got it, thanks");
  await a.page.keyboard.press("Enter");
  await b.wait(() => [...document.querySelectorAll(".ch-msg.them")].some((m) => /Got it, thanks/.test(m.textContent)));
  await sleep(200);
  await a.shot("a-messages");
  await b.shot("b-messages");
  await b.page.setViewport({ width: 390, height: 760 }); // isMobile would reload the page
  await sleep(400);
  await b.shot("b-messages-phone");
  await b.page.setViewport({ width: 1200, height: 800 });
  step("'Open messages' shows the conversation and marks it read; A's reply appears live on B's open page");

  // ---------- report a private message ----------
  await a.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
  await b.page.type(".ch-form input", "something mean");
  await b.page.keyboard.press("Enter");
  await a.wait(() => document.querySelector('.fr-chat .ch-count:not([hidden])')?.textContent === "1");
  await sleep(150);
  await a.shot("a-friends-unread");
  await a.click(".fr-chat");
  await a.wait(() => /something mean/.test(document.querySelector(".ch-hist")?.textContent || ""));
  await a.page.evaluate(() => [...document.querySelectorAll(".ch-msg.them")].find((m) => /something mean/.test(m.textContent)).querySelector(".ch-report").click());
  await a.wait(() => !/something mean/.test(document.querySelector(".ch-hist").textContent));
  await sleep(300);
  const flagged = mock.chat.messages.find((m) => m.body === "something mean");
  assert.ok(flagged.reported && mock.chat.reports.some((r) => r.message === flagged.id), "flagged on the server");
  await a.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
  await a.wait(() => document.querySelector(".fr-chat"));
  await a.click(".fr-chat");
  await a.wait(() => /Got it/.test(document.querySelector(".ch-hist")?.textContent || ""));
  assert.ok(!/something mean/.test(await a.page.$eval(".ch-hist", (e) => e.textContent)), "stays hidden after reloading");
  step("the Friends page shows 1 new; reporting a private message hides it for good and flags it");

  // ---------- offline delivery and the poll fallback ----------
  await b.page.close();
  await a.page.type(".ch-form input", "Are you there?");
  await a.page.keyboard.press("Enter");
  await a.wait(() => [...document.querySelectorAll(".ch-msg.me:not(.pending)")].some((m) => /Are you there/.test(m.textContent)));
  const b2 = await person(B, "boy");
  await b2.page.waitForSelector(".eco-wallet [data-act=myIsland]");
  await b2.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
  await b2.wait(() => document.querySelector('.fr-chat .ch-count:not([hidden])')?.textContent === "1");
  await b2.click(".fr-chat");
  await b2.wait(() => /Are you there\?/.test(document.querySelector(".ch-hist")?.textContent || ""));
  step("a message sent while B was away waits for B: 1 new on the Friends page, there in the history");
  mock.realtime(false);
  await b2.wait(() => !POCO_RT.inboxLive());
  const t0 = Date.now();
  await a.page.evaluate(async (id) => { await POCO_CLOUD.chat.send(id, "sent while Realtime is down"); }, B.id);
  await b2.wait(() => /sent while Realtime is down/.test(document.querySelector(".ch-hist").textContent));
  step(`Realtime down: the open conversation still gets new messages by polling (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  mock.realtime(true);
  await Promise.all([a, b2].map((p) => p.wait(() => POCO_RT.inboxLive())));

  // ---------- rate limit, and the server's other rules ----------
  const codes = await a.page.evaluate(async (id) => {
    const out = [];
    for (let i = 0; i < 20; i++) { try { await POCO_CLOUD.chat.send(id, "n" + i); out.push(200); } catch (e) { out.push(e.status); } }
    return out;
  }, B.id);
  assert.ok(codes.includes(429), "the server stops a burst at 20 a minute: " + codes.join(","));
  await a.page.type(".ch-form input", "one more");
  await a.page.keyboard.press("Enter");
  await a.wait(() => /Slow down/.test(document.querySelector("#toast").textContent));
  assert.equal(await a.page.$eval(".ch-form input", (i) => i.value), "one more", "the words come back to the box");
  const cRead = await fetch(`${url}/rest/v1/messages?select=*&or=(and(sender.eq.${A.id},receiver.eq.${B.id}),and(sender.eq.${B.id},receiver.eq.${A.id}))`, { headers: { apikey: "anon-test-key", Authorization: "Bearer " + C.token } }).then((r) => r.json());
  assert.deepEqual(cRead, [], "C can't read A and B's messages");
  const cSend = await fetch(`${url}/rest/v1/rpc/send_message`, { method: "POST", headers: { apikey: "anon-test-key", Authorization: "Bearer " + C.token, "Content-Type": "application/json" }, body: JSON.stringify({ to: B.id, body: "hi" }) });
  assert.equal(cSend.status, 403, "C can't message B (not friends)");
  step("21st message in a minute refused with a friendly note (text kept); C can't read or message B");

  // ---------- geo side: English labels only ----------
  await b2.page.evaluate(() => __poco.side("geo"));
  await b2.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
  await b2.wait(() => document.querySelector(".fr-chat"));
  assert.equal(await b2.page.$eval(".fr-chat span", (e) => e.textContent), "Messages");
  step("on the Geography side the labels are English only");

  // ---------- phone: the island bar still fits, the panel opens over it ----------
  await a.page.setViewport({ width: 390, height: 800 });
  await a.page.evaluate(() => POCO_APP.island({ home: true }));
  await a.ready();
  await a.wait(() => document.querySelector(".isle-tools [data-eco=chat]"));
  await sleep(600);
  await phone(a);
  const fit = await a.page.evaluate(() => { const r = document.querySelector(".isle-tools [data-eco=chat]").getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; });
  assert.ok(fit, "the Chat button is on screen on a phone");
  await a.shot("a-island-phone");
  await a.click(".ch-open");
  await a.wait(() => document.querySelector(".ch-panel:not([hidden])"));
  await sleep(400);
  assert.ok(await a.page.$$eval(".ch-line", lines => lines.every(line => line.scrollHeight <= line.clientHeight + 1)),
    "chat rows make room for the full message and any actions");
  await a.shot("a-island-phone-panel");
  step("on a phone the Chat button fits in the island bar and the panel opens");
  await a.page.evaluate(() => POCO_APP.island());
  await a.wait(() => document.querySelector(".isle-tools .ch-open") && document.querySelector("[data-map-open]"));
  await phone(a);
  await a.page.click(".ch-open");
  await a.page.click(".phone-back");
  await a.page.click("[data-map-open]");
  await a.wait(() => document.querySelector("dialog[open] .village-map:not([hidden])") && document.querySelector(".ch-panel").hidden);
  await a.page.click(".phone-back");
  await a.shot("a-village-390");
  await a.page.setViewport({width: 1200, height: 800});
  await a.wait(() => document.querySelector(".phone-grid [data-eco=missions]"));
  step("village map shares the phone with Chat and Missions");
  console.log("live private messages delivered:", mock.stats.dms, "island lines:", mock.stats.broadcasts.chat, "reports:", mock.chat.reports.length);
  console.log("ALL CHAT CHECKS PASSED");
} catch (e) {
  console.error("FAILED:", e);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await mock.close();
}
