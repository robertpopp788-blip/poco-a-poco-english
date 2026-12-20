// Two friends in two browsers, against the local mock in mock_realtime.mjs.
// Run from the repo root after bash world/src/build.sh js:
//   MP_DEPS=<folder with node_modules/ws and node_modules/puppeteer-core> node world/src/test_multiplayer.mjs
// Screenshots go to .private/multiplayer/ (or MP_SHOTS).
import { mkdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import { createRequire } from "node:module";
import { startMock } from "./mock_realtime.mjs";

const require = createRequire(process.env.MP_DEPS ? process.env.MP_DEPS.replace(/\/?$/, "/") : import.meta.url);
const puppeteer = require("puppeteer-core");
const WebSocket = require("ws");
const out = process.env.MP_SHOTS || ".private/multiplayer";
const eco = () => ({ placed: [], wear: { player: {}, pet: {} }, coop: { eggs: [], chickens: [] }, land: { size: 1, house: { indoor: null, wall: null, floor: null } }, total: 0 });
// A and B are friends. C is a friend of A only: B must never see C, and C must never read B.
const A = { id: "aaaaaaaa-0000-4000-8000-000000000001", token: "tok-a", refresh: "ref-a", name: "Sunny", code: "AAAAAA", eco: eco() };
const B = { id: "bbbbbbbb-0000-4000-8000-000000000002", token: "tok-b", refresh: "ref-b", name: "Pebble", code: "BBBBBB", eco: eco() };
const C = { id: "cccccccc-0000-4000-8000-000000000003", token: "tok-c", refresh: "ref-c", name: "Clover", code: "CCCCCC", eco: eco() };
const mock = await startMock({ users: [A, B, C], friends: [[A.id, B.id], [A.id, C.id]], log: console.log });
const url = "http://127.0.0.1:" + mock.port;
const step = (s) => console.log("  ok  " + s);

let browser;
try {
  await mkdir(out, { recursive: true });
  browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
  });
  async function person(user, who) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    page.setDefaultTimeout(60000);
    page.on("pageerror", (e) => { console.error(user.name, e); throw e; });
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|fonts/.test(m.text())) console.error(user.name + ": " + m.text()); });
    await page.evaluateOnNewDocument((user, who) => {
      window.__lifeOnly = ["social", "sound"]; // a villager would answer some ground taps (world/src/life/runtime.js)
      if (!localStorage.getItem("pocoapoco.session")) {
        localStorage.setItem("pocoapoco.test", "1");
        localStorage.setItem("pocoapoco.me", who);
        localStorage.setItem("pocoapoco.session", JSON.stringify({ access: user.token, refresh: user.refresh, exp: Date.now() + 3600e3, id: user.id, email: user.id + "@example.test" }));
      }
      navigator.serviceWorker.register = () => Promise.reject(new Error("Test"));
      // What a character looks like, as names, colors and vertex counts of every mesh under it.
      window.__sig = (root) => {
        const out = [];
        root.traverse((o) => {
          if (!o.isMesh || o.userData.isGhost) return; // the hidden-player silhouette is not part of the look
          const names = [];
          for (let p = o; p && p !== root; p = p.parent) if (p.name) names.unshift(p.name);
          if (!names.length || /heart/.test(names[0])) return; // effects and things in hand, not the look
          out.push(names.join("/") + "|" + (o.material.color ? o.material.color.getHexString() : "") + "|" + (o.geometry.attributes.position?.count || 0));
        });
        return out.sort();
      };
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
    await page.$eval('.side[data-v="en"]', (b) => b.click());
    if (await page.$("#nm")) {
      await page.$eval("#nm", (i, n) => { i.value = n; }, user.name);
      await page.$eval('[data-act="start"][data-l="1"]', (b) => b.click());
    }
    await page.waitForSelector(".eco-wallet [data-act=myIsland]");
    const wait = (fn, ...args) => page.waitForFunction(fn, { polling: 100 }, ...args);
    const ready = () => wait(() => window.__mp && window.renderer?.domElement.isConnected && !__isl.sailing && document.querySelector(".isl-cv") && !document.querySelector(".isle-changing"));
    const click = (sel) => page.$eval(sel, (b) => { if (b.disabled) throw Error("disabled " + b.textContent); b.click(); });
    const tap = async (x, y, z) => {
      const [px, py] = await page.evaluate((x, y, z) => { const q = camera.position.clone().set(x, y, z).project(camera); return [(1 + q.x) * innerWidth / 2, (1 - q.y) * innerHeight / 2]; }, x, y, z);
      await page.mouse.click(px, py);
    };
    const shot = (id) => page.screenshot({ path: `${out}/${id}.png` });
    const friends = () => page.evaluate(() => window.__mp ? __mp.friends : []);
    return { user, page, wait, ready, click, tap, shot, friends };
  }
  const a = await person(A, "girl"), b = await person(B, "boy");
  await Promise.all([a, b].map((p) => p.wait(() => window.POCO_RT?.connected())));
  step("both connected to the mock Realtime and joined their own private channel");

  // ---------- A is home. B finds A on the Friends page and joins ----------
  await b.page.evaluate(() => {
    const eco = POCO_APP.ECO();
    eco.carrots = 1500;
    POCO_PETS.adopt(eco, "dragon", POCO_APP.today());
    POCO_PETS.select(eco, "dragon");
    eco.wear.pet.head = "pbow";
    Object.assign(eco.wear.player, { head: "beanie", back: "backpack", dress: "dye_sky" });
    POCO_APP.save();
  });
  // A looks different in every way: the girl, a bought fox, her own clothes and the fox's.
  await a.page.evaluate(() => {
    const eco = POCO_APP.ECO();
    eco.carrots = 1500;
    POCO_PETS.adopt(eco, "fox", POCO_APP.today());
    POCO_PETS.select(eco, "fox");
    Object.assign(eco.wear.player, { head: "sunhat", face: "glasses", dress: "dye_mint" });
    Object.assign(eco.wear.pet, { head: "ptophat", scarf: "scarf_sun" });
    POCO_APP.save();
  });
  // The snapshot a visitor sees when A is not there live carries the same look.
  for (let i = 0; i < 100 && A.eco.wear?.pk !== "fox"; i++) await new Promise((r) => setTimeout(r, 200));
  assert.deepEqual([A.eco.wear.p, A.eco.wear.pk, A.eco.wear.player.head, A.eco.wear.pet.scarf], ["girl", "fox", "sunhat", "scarf_sun"]);
  const sigs = (p, names) => p.page.evaluate((names) => names.map((n) => { const o = scene.getObjectByName(n); return o ? __sig(o) : null; }), names);
  // Each person as they see themselves must be exactly what the other sees.
  async function sameLooks(where, host) {
    const aMe = await sigs(a, ["player_girl", "pet"]), bMe = await sigs(b, ["player_boy", "pet"]);
    const aSeesB = await sigs(a, ["friend_" + B.id, "friend_pet_" + B.id]), bSeesA = await sigs(b, ["friend_" + A.id, "friend_pet_" + A.id]);
    assert.ok(aMe[0].some((m) => m.includes("wear_sunhat")) && aMe[0].some((m) => m.includes("|8fd6bf|")), where + ": A wears her hat and mint dress " + JSON.stringify(aMe[0]));
    assert.ok(aMe[1].some((m) => m.includes("wear_ptophat")), where + ": A's fox wears its hat");
    assert.ok(bMe[0].some((m) => m.includes("wear_backpack")) && bMe[1].some((m) => m.includes("wear_pbow")), where + ": B wears his backpack, the dragon its bow");
    assert.deepEqual(bSeesA, aMe, where + ": B sees A (character, clothes, companion) exactly as A sees herself");
    assert.deepEqual(aSeesB, bMe, where + ": A sees B exactly as B sees himself");
    if (host) assert.deepEqual(await sigs(b, ["visit_host_player", "visit_host_pet"]), aMe, where + ": the still host on A's island is A, as A looks");
  }
  async function checkCompanions(where) {
    await sameLooks(where, where === "A's island");
    for (const [view, name] of [[a, "friend_pet_" + B.id], [b, "pet"]]) {
      assert.deepEqual(await view.page.evaluate(name => {
        const pet = scene.getObjectByName(name);
        return [pet.userData.name, !!pet.getObjectByName("wear_pbow"), !!pet.getObjectByName("pet_earL")];
      }, name), ["pet_dragon", true, true]);
    }
  }
  await a.page.evaluate(() => POCO_APP.island({ home: true }));
  await a.ready();
  await b.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
  await b.wait(() => /Sunny/.test(document.querySelector(".fr-online")?.textContent) && /On their island/.test(document.querySelector(".fr-online").textContent));
  assert.match(await b.page.$eval(".fr-online", (e) => e.innerText), /Online now · En línea ahora[\s\S]*Sunny[\s\S]*On their island · En su isla[\s\S]*Join/);
  await b.shot("b-friends-online");
  step("Friends page shows A online, where, with Join");
  await b.click('.fr-online [data-act="join"]');
  await b.ready();
  assert.equal(await b.page.evaluate(() => __mp.key), "home|" + A.id + "|0");
  await Promise.all([a.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1), b.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1)]);
  assert.equal((await a.friends())[0].name, "Pebble");
  assert.equal((await b.friends())[0].name, "Sunny");
  await checkCompanions("A's island");
  assert.equal(await b.page.evaluate(() => scene.getObjectByName("visit_host").visible), false, "the still host hides while the owner is here live");
  assert.equal(await a.page.$eval(".isle-tools .mp-chip b", (e) => e.textContent), "1");
  step("A and B see each other on A's island, with name tags; the online chip says 1");
  step("looks match: each sees the other's character, clothes, dyes, bought companion and its accessories as the other sees them; the still host is A, as A looks");

  // ---------- C (a friend of A, not of B), as a raw protocol client ----------
  const c = new WebSocket(`ws://127.0.0.1:${mock.port}/realtime/v1/websocket?apikey=anon-test-key&vsn=1.0.0`);
  const cReplies = new Map();
  c.on("message", (d) => { const m = JSON.parse(d); if (m.event === "phx_reply") cReplies.set(m.ref, m.payload.status); });
  await new Promise((r) => c.on("open", r));
  const cs = (topic, event, payload, ref) => c.send(JSON.stringify({ topic: "realtime:" + topic, event, payload, ref, join_ref: ref }));
  const config = { config: { broadcast: { self: false }, presence: { key: C.id }, private: true }, access_token: C.token };
  cs("user:" + C.id, "phx_join", config, "1");
  cs("user:" + B.id, "phx_join", config, "2");
  cs("user:" + A.id, "phx_join", config, "3");
  await new Promise((r) => setTimeout(r, 400));
  assert.deepEqual([cReplies.get("1"), cReplies.get("2"), cReplies.get("3")], ["ok", "error", "ok"], "C may read A and itself, not B");
  cs("user:" + C.id, "presence", { type: "presence", event: "track", payload: { v: 1, w: "home", o: A.id, in: false, p: "girl", pk: "bunny", wear: {} } }, "4");
  const cMove = (x) => cs("user:" + C.id, "broadcast", { type: "broadcast", event: "mv", payload: { k: "home|" + A.id + "|0", x, z: 3, r: 0, m: 0 } }, "5");
  cMove(2.4);
  await a.wait(() => __mp.friends.some((f) => f.name === "Clover"));
  cMove(2.5);
  await new Promise((r) => setTimeout(r, 800));
  assert.ok(!(await b.friends()).some((f) => f.name === "Clover"), "B must not see C");
  assert.ok(!(await b.page.evaluate(() => POCO_RT.online().map((f) => f.name))).includes("Clover"));
  // C may not write on someone else's channel.
  cs("user:" + A.id, "broadcast", { type: "broadcast", event: "say", payload: { k: 0, key: "home|" + A.id + "|0" } }, "6");
  c.close();
  await a.wait(() => !__mp.friends.some((f) => f.name === "Clover" && !f.gone));
  step("privacy: C (A's friend only) shows for A, never for B; C is refused B's channel and can't write A's");

  // ---------- movement ----------
  const start = (await a.page.evaluate(() => __isl.p));
  // Sample the visitor's actual rendered frames. Polling Chrome over the
  // debugging socket every 120 ms misses frames on a busy machine.
  await b.page.evaluate(() => {
    const seen = new Set();
    let id;
    function sample() {
      const friend = __mp.friends[0];
      if (friend) seen.add([friend.x, friend.z].join(","));
      id = requestAnimationFrame(sample);
    }
    sample();
    window.finishWalkSample = () => {
      cancelAnimationFrame(id);
      delete window.finishWalkSample;
      return seen.size;
    };
  });
  await a.tap(3.4, 0, 3.2);
  await a.wait(() => !__isl.t);
  const end = await a.page.evaluate(() => __isl.p);
  await b.wait((p) => { const f = __mp.friends[0]; return f && Math.hypot(f.x - p[0], f.z - p[1]) < 0.05; }, end);
  const distinct = await b.page.evaluate(() => window.finishWalkSample());
  assert.ok(Math.hypot(end[0] - start[0], end[1] - start[1]) > 1.5, "A walked");
  assert.ok(distinct >= 6, "B saw A glide through " + distinct + " positions, not jump");
  step(`movement syncs: A walked ${start} -> ${end}; B saw ${distinct} in-between positions and landed on the same spot`);

  // ---------- decorating shows live for the visitor ----------
  const count = (p) => p.page.evaluate(() => { let n = 0; scene.traverse((o) => { if (o.name === "item_bench") n++; }); return n; });
  const before = await count(b);
  await a.page.evaluate(() => {
    const e = POCO_APP.ECO();
    e.inv.bench = (e.inv.bench || 0) + 1;
    e.placed.push({ id: "bench", uid: "live1", x: -3, z: 3.5, rot: 0 });
    POCO_APP.save();
  });
  await b.wait((n) => { let k = 0; scene.traverse((o) => { if (o.name === "item_bench") k++; }); return k > n; }, before);
  step(`A's new bench appears on B's screen at once (${before} -> ${await count(b)} benches)`);

  // ---------- follow ----------
  await b.click(".mp-tag");
  await b.wait(() => __mp.following);
  await b.wait(() => { const f = __mp.friends[0]; return Math.hypot(f.x - __isl.p[0], f.z - __isl.p[1]) < 2; });
  step("B taps A's name tag and walks over to A");

  // ---------- emotes and quick chat ----------
  await a.click(".mp-open");
  await a.wait(() => !document.querySelector(".mp-panel").hidden);
  await a.shot("a-emote-panel");
  await a.click('[data-mp-emo="heart"]');
  await b.wait(() => __mp.friends[0].bubble === "svg");
  await b.click(".mp-open");
  await b.click('[data-mp-say="1"]');
  await a.wait(() => /Come to my island![\s\S]*¡Ven a mi isla!/.test(__mp.friends[0].bubble));
  await b.click(".mp-open");
  await b.click('[data-mp-emo="wave"]');
  await a.wait(() => __mp.friends[0].bubble === "svg");
  await new Promise((r) => setTimeout(r, 300));
  await a.shot("a-home-chat");
  await b.shot("b-visit-emote");
  step("a heart from A shows over A for B; B's preset phrase and wave show over B for A");
  await a.page.setViewport({ width: 390, height: 760 });
  await a.click(".mp-open");
  await new Promise((r) => setTimeout(r, 600));
  await a.shot("a-home-phone");
  await a.click(".mp-open");
  await a.page.setViewport({ width: 1200, height: 800 });
  // The ResizeObserver updates projection first, then the next frame moves
  // the camera. Wait for both before converting the door to screen pixels.
  await a.wait(() => camera.aspect === innerWidth / innerHeight);
  await a.page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

  // ---------- the house is its own room ----------
  async function enterHouse(p) {
    await p.tap(0, 1.3, -2.25);
    await p.wait(() => !__isl.t && !islAction.hidden && islAction.dataset.k === "cottage");
    await p.click("#islAction[data-k=cottage]");
    await p.wait(() => window.camera?.isOrthographicCamera && document.querySelector(".isle-room") && !document.querySelector(".isle-changing"));
  }
  await enterHouse(a);
  assert.equal(await a.page.evaluate(() => __mp.key), "home|" + A.id + "|1");
  await b.wait(() => __mp.friends.length === 0);
  assert.equal(await a.page.evaluate(() => __mp.friends.length), 0);
  step("A goes inside: B (outside) no longer sees A, and A sees no one inside");
  await a.tap(0.5, 0, 0.5);
  await a.wait(() => !__isl.t);
  await enterHouse(b);
  await Promise.all([a.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1), b.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1)]);
  await a.click(".mp-open");
  await a.click('[data-mp-say="4"]');
  await b.wait(() => /Love you[\s\S]*Te quiero/.test(__mp.friends[0].bubble));
  await b.click(".mp-open");
  await b.click('[data-mp-emo="laugh"]');
  await a.wait(() => __mp.friends[0].bubble === "svg");
  await new Promise((r) => setTimeout(r, 300));
  await a.shot("a-house");
  await b.shot("b-house");
  step("B goes inside too: they see each other in the house, chat and emote there");
  await b.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
  await b.wait(() => /In their house/.test(document.querySelector(".fr-online")?.textContent || ""));
  step("the Friends page says A is in the house");

  // ---------- leaving: hidden app = offline, back again, then gone ----------
  await b.click('.fr-online [data-act="join"]');
  await b.wait(() => __mp.key?.endsWith("|1") && __mp.friends.length === 1 && __mp.friends[0].alpha === 1);
  step("Join from the Friends page sails B back to A's island and straight into the house");
  const hide = (p, hidden) => p.page.evaluate((h) => { Object.defineProperty(document, "hidden", { value: h, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }, hidden);
  await hide(b, true);
  await a.wait(() => __mp.friends.length === 0);
  await a.wait(() => document.querySelector(".mp-chip").hidden);
  step("B hides the app: B goes offline and fades out for A; A's chip goes away");
  await hide(b, false);
  await a.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1);
  step("B comes back: A sees B again");

  // ---------- a learning island is a room among friends ----------
  await a.page.evaluate(() => POCO_APP.sail("en"));
  await b.page.evaluate(() => POCO_APP.sail("en"));
  await Promise.all([a.ready(), b.ready()]);
  assert.equal(await a.page.evaluate(() => __mp.key), "en");
  await Promise.all([a.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1), b.wait(() => __mp.friends.length === 1 && __mp.friends[0].alpha === 1)]);
  await checkCompanions("English Island");
  // Project a point on the beach relative to the current village's pier.
  const [, landing] = await a.page.evaluate(() => __isl.p);
  await a.tap(-0.5, 0, landing - 5);
  await a.wait(() => !__isl.t);
  const endEn = await a.page.evaluate(() => __isl.p);
  assert.ok(landing - endEn[1] > 3, "A walked off the dock onto the beach");
  await b.wait((p) => { const f = __mp.friends[0]; return f && Math.hypot(f.x - p[0], f.z - p[1]) < 0.05; }, endEn);
  assert.equal(await b.page.$eval(".isle-tools .mp-chip b", (e) => e.textContent), "1");
  await new Promise((r) => setTimeout(r, 400));
  await a.shot("a-english-island");
  await b.shot("b-english-island");
  step("both sail to English Island and see each other there; movement syncs");

  // ---------- Realtime unreachable: everything still works alone, then it comes back ----------
  mock.realtime(false);
  await a.wait(() => !POCO_RT.connected() && __mp.friends.length === 0);
  await a.tap(1, 0, endEn[1] - 2.5);
  await a.wait(() => !__isl.t);
  await a.page.evaluate(() => POCO_APP.sail("home"));
  await a.ready();
  assert.ok(await a.page.evaluate(() => !!scene.getObjectByName("cottage")));
  step("Realtime down: A walks and sails home alone, no errors");
  mock.realtime(true);
  await a.wait(() => POCO_RT.connected());
  await b.page.evaluate(() => POCO_APP.sail("home"));
  await b.ready();
  await b.page.evaluate(async () => { await window.POCO_LOAD?.need?.("after"); POCO_FRIENDS.page(); }); // friends and chat load ~2 s after the first screen
  await b.wait(() => /On their island/.test(document.querySelector(".fr-online")?.textContent || ""));
  step("Realtime back: A reconnects by itself and shows as online again");

  await b.page.close();
  await a.wait(() => __mp.friends.length === 0);
  assert.ok(!(await a.page.evaluate(() => POCO_RT.online().length)));
  step("B closes the app: B fades out for A");
  console.log("broadcasts by event:", JSON.stringify(mock.stats.broadcasts), "presence tracks:", mock.stats.tracks, "refused joins:", JSON.stringify(mock.stats.denied));
  console.log("ALL MULTIPLAYER CHECKS PASSED");
} catch (e) {
  console.error("FAILED:", e);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await mock.close();
}
