/* Two people in two windows, through the fake server and the real realtime.js: Ana decorates while Leo stands on her island, and somebody who is
   blocked is gone everywhere, also when the block came from another phone. Build first. SHOTS=1 keeps pictures in next/shots/. ONLY=live | blocked */
import { browser, check, finish } from "./lib.mjs";
import { fakeCloud } from "./fake-cloud.mjs";
import { save } from "./story/shot.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), ANA = "ana@test.test", LEO = "leo@test.test";

/* What the account server keeps for friends: who they are, their islands, whom they blocked. */
const tableSet = {}, blocksOf = (e) => (tableSet[e] ||= new Set()), islands = {};
const c = await fakeCloud({ users: { [ANA]: { password: "secret2" }, [LEO]: { password: "secret2" } } }), A = c.id(ANA), B = c.id(LEO), other = (e) => (e === ANA ? { user_id: B, name: "Leo", sent_today: false } : { user_id: A, name: "Ana", sent_today: false });
Object.assign(c.more, { "/rest/v1/rpc/list_friends": (b, e) => [other(e)], "/rest/v1/life_notes": () => [], "/rest/v1/rpc/chat_unread": () => [], "/rest/v1/chat_reports": () => null,
  "/rest/v1/rpc/publish_island": (b, e) => { islands[c.id(e)] = { user_id: c.id(e), name: b.name, eco: b.eco, updated: new Date().toISOString() }; return "ABC" + (e === ANA ? "DEF" : "GHJ"); },
  "/rest/v1/islands": (b, e, m, u) => [islands[u.searchParams.get("user_id")?.slice(3)]].filter(Boolean),
  "/rest/v1/chat_blocks": (b, e, m, u) => { const s = blocksOf(e); if (m === "GET") return [...s].map((blocked_id) => ({ blocked_id })); if (m === "POST") s.add(b.blocked_id); else s.delete(u.searchParams.get("blocked_id").slice(3)); return null; } });
const things = [{ id: "bench", uid: "old1", x: 3, z: -1, rot: 0 }];
const hers = save((s) => { s.settings = { ...s.settings, name: "Ana" }; Object.assign(s.eco.inv, { bench: 3, fountain: 1, sofa: 1, wall_rose: 1 }); s.eco.land = { ...s.eco.land, size: 2 }; s.eco.placed = structuredClone(things); s.eco.indoor = []; s.eco.wall = null; }), his = save((s) => { s.settings = { ...s.settings, name: "Leo" }; });
c.set(ANA, hers, Date.now()); c.set(LEO, his, Date.now());
islands[A] = { user_id: A, name: "Ana", eco: { placed: [], land: { size: 2 }, wear: {}, coop: {} }, updated: new Date().toISOString() }; // what was published before she put the bench out

/* One Chrome, two people: the second window has a storage of its own. */
const one = await browser({ width: 1280, height: 800, keep: true }), ctx = await one.browser.createBrowserContext(), all = [];
async function person(page, email, S, me, [width, height]) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 }); all.push(page);
  if (!page.errors) { page.errors = []; page.outside = []; page.on("pageerror", (e) => page.errors.push(String(e.stack || e))); page.on("console", (m) => { if (m.type() === "error") page.errors.push(m.text() + " " + (m.location()?.url || "")); }); await page.setRequestInterception(true); page.on("request", (r) => { const u = r.url(); if (/^(data|blob):|^http:\/\/127\.0\.0\.1:/.test(u)) r.continue(); else { page.outside.push(u); r.abort(); } }); }
  await page.evaluateOnNewDocument((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); for (const k in s) localStorage.setItem(k, s[k]); }, { "pocoapoco.next.v1": JSON.stringify(S), "pocoapoco.next.side": "en", "pocoapoco.next.me": me, "pocoapoco.next.copied": "1" });
  const p = { page, until: (f, ...a) => page.waitForFunction(f, { timeout: 25000, polling: 100 }, ...a).then(() => true, () => false), go: (n, q) => page.evaluate(([n, q]) => { app.go(n, q); }, [n, q]), ev: (f, ...a) => page.evaluate(f, ...a), shot: async (n) => { if (process.env.SHOTS) await page.screenshot({ path: `next/shots/live-${n}.png` }); } };
  p.load = async () => { await page.goto(one.url + "?time=11:00&cloud=" + c.url, { waitUntil: "load" }); await p.until(() => window.app?.S && document.body.dataset.screen === "home"); };
  await p.load(); await p.ev((e) => app.cloud.signIn(e, "secret2"), email); return p;
}
const ana = await person(one.page, ANA, hers, "girl", [1280, 800]), leo = await person(await ctx.newPage(), LEO, his, "boy", [390, 844]);
const both = () => Promise.all([ana.until((id) => app.friendsHere?.().some((f) => f.id === id && f.actor?.model), B), leo.until((id) => app.friendsHere?.().some((f) => f.id === id && f.actor?.model), A)]).then((x) => x.every(Boolean));
const at = (uid) => leo.ev((u) => { const t = app.world.thing("enjoy:" + u); return t ? [t.at[0], t.at[2]].map((x) => +x.toFixed(2)) : null; }, uid), shown = (uid, x, z) => leo.until((u, x, z) => { const t = app.world.thing("enjoy:" + u); return t && (x === undefined || Math.hypot(t.at[0] - x, t.at[2] - z) < 0.02); }, uid, x, z), away = (uid) => leo.until((u) => !app.world.thing("enjoy:" + u), uid);
const isle = () => ana.ev(() => ({ placed: app.S.eco.placed, indoor: app.S.eco.indoor })), mine = (p) => p.ev(() => JSON.stringify([app.S.eco.placed, app.S.eco.indoor, app.S.eco.wall, app.S.eco.land, app.S.eco.inv]));

await ana.go("home", { place: "home" }); await ana.until(() => app.world.place === "home" && app.world.engine.live);
await leo.go("home", { place: "home", visit: A, name: "Ana" }); check("they see each other", await both());
check("he sees her island as it is now, not as it was published", await shown("old1", 3, -1), await at("old1"));

check("nobody stands inside anybody", await leo.ev(() => { const a = app.world.engine.player.at, b = app.friendsHere()[0].actor.at; return Math.hypot(a[0] - b[0], a[1] - b[1]); }) > 0.6);

if (!process.env.ONLY || process.env.ONLY === "live") {
  const own = await mine(leo); await leo.ev(() => { window.opened = 0; app.world.on("close", () => opened++); }); await wait(3500); await leo.shot("before");
  await ana.go("decorate", { id: "fountain" }); check("Ana puts the fountain out", await ana.until(() => document.querySelector("#li-down:not(:disabled)"))); await wait(500); await ana.ev(() => document.querySelector("#li-down").click()); await ana.until(() => app.S.eco.placed.length === 2);
  const f = (await isle()).placed.find((p) => p.id === "fountain"), t0 = Date.now(); check("Leo sees it at once, where she put it", f && await shown(f.uid, f.x, f.z), [f, f && await at(f.uid)]); check("within a second or two", Date.now() - t0 < 2500, Date.now() - t0); await wait(700); await leo.shot("fountain"); await ana.shot("ana");
  // He sits down on the bench; she moves it.
  await leo.ev(() => app.world.thing("enjoy:old1").run()); check("he sits on her bench", await leo.until(() => app.world.actor("player").model.anim?.held || app.world.thing("enjoy:old1").priority === 20));
  await ana.ev(() => { const p = app.S.eco.placed.find((x) => x.uid === "old1"); p.x = 4; p.z = 1; p.rot = 1; app.save(); app.emit("island", { type: "place", id: "bench" }); }); check("the bench moves", await shown("old1", 4, 1), await at("old1")); check("and he stands up", await leo.until(() => app.world.thing("enjoy:old1").priority !== 20)); await wait(700); await leo.shot("moved");
  await ana.go("decorate", { id: "fountain", uid: f.uid }); await ana.until(() => [...document.querySelectorAll(".li-tray button")].some((b) => /Put away/.test(b.textContent))); await ana.ev(() => [...document.querySelectorAll(".li-tray button")].find((b) => /Put away/.test(b.textContent)).click()); check("put away: gone for him too", await away(f.uid));
  check("the place was never opened again", await leo.ev(() => opened) === 0); check("they still stand there together", await both());
  // What nobody may send: rubbish from the owner, and orders from a guest.
  await ana.ev(() => POCO_RT.send("decor", { placed: [{ id: "<img>", uid: "x1", x: 1, z: 1 }, { id: "bench", uid: "x2", x: 1e9, z: 0 }, { id: "bench", uid: "x3", x: "2", z: 0 }, { id: "nothing_like_it", uid: "x4", x: 1, z: 1 }, null, 7, { id: "bench", uid: "ok1", x: -3, z: 0, rot: 1e9 }], wall: { a: 1 }, floor: "<b>", fields: "x", coop: { counts: { coop: 1e9 } }, land: { size: 99 } })); check("only what can be read is drawn", await shown("ok1", -3, 0) && await leo.ev(() => !["x1", "x2", "x3", "x4"].some((u) => app.world.thing("enjoy:" + u))));
  await ana.ev(() => { POCO_RT.send("decor", "x"); POCO_RT.send("decor", { placed: "x", indoor: 4 }); }); await wait(500); check("rubbish changes nothing", !!await at("ok1"));
  const was = await mine(ana); await leo.ev(() => POCO_RT.send("decor", { placed: [], indoor: [] })); await wait(600); check("a guest can't change her island", was === await mine(ana) && await ana.ev(() => !!app.world.thing("enjoy:old1")));
  await ana.ev(() => { app.S.eco.placed[0].x = 3.5; app.save(); app.emit("island", { type: "place" }); }); await shown("old1", 3.5, 1);
  // Into the cottage, both.
  await ana.ev(() => app.world.open("house")); await leo.ev(() => app.world.thing("visit:cottage").run()); check("both are in the cottage", await leo.until(() => app.world.place === "house") && await both()); await wait(2800);
  const paper = () => leo.ev(() => { let c = ""; app.world.engine.ctx.node("dyn_wall")?.traverse((m) => { if (m.isMesh) c ||= m.material.color.getHexString(); }); return c; }), plain = await paper(); await leo.shot("house-before");
  await ana.go("decorate", { place: "house" }); await ana.until(() => document.querySelector('[data-id="wall_rose"]')); await ana.ev(() => document.querySelector('[data-id="wall_rose"]').click()); await wait(1500); check("new wallpaper", await paper() !== plain, [plain, await paper()]);
  await ana.ev(() => document.querySelector('[data-id="sofa"]').click()); await ana.until(() => document.querySelector("#li-down:not(:disabled)")); await wait(500); await ana.ev(() => document.querySelector("#li-down").click()); await ana.until(() => app.S.eco.indoor.length === 1);
  const s = (await isle()).indoor[0]; check("and the sofa", s && await shown(s.uid, s.x, s.z), s); await wait(900); await leo.shot("house");
  check("nothing of his own changed", own === await mine(leo));
  check("the copy for later visits follows by itself", await (async () => { for (let i = 0; i < 60; i++) { if (islands[A].eco.land?.house?.wall === "wall_rose" && islands[A].eco.placed.length === 1 && islands[A].eco.land.house.indoor?.length === 1) return true; await wait(300); } return false; })(), islands[A].eco);
  await ana.ev(() => app.world.open("home", { at: "cottage" })); await leo.go("home", { place: "home", visit: A, name: "Ana" }); await leo.ev((id) => app.world.place === "home" || app.world.open("home", { visit: id }), A); check("outside together again", await both()); check("with everything where she left it", await shown("old1", 3.5, 1), await at("old1"));
}

if (!process.env.ONLY || process.env.ONLY === "blocked") {
  const seen = () => leo.ev((id) => ({ actor: !!app.world.actor("friend:" + id), pet: !!app.world.actor("friendpet:" + id), host: !!app.world.actor("host"), tag: document.querySelectorAll(".ftag").length, words: document.querySelector(".w-hud")?.innerText || "", toast: [...document.querySelectorAll(".toast")].map((x) => x.innerText).join("|"), panel: document.querySelector(".soc")?.innerText || "", thing: !!app.world.thing("friend:" + id), here: app.friendsHere().length }), A);
  const KEY = "pocoapoco.next.chat.blocked." + B, phone = (ids) => leo.ev((k, v) => { localStorage.setItem(k, v); }, KEY, JSON.stringify(ids)); // what core does when it has fetched the list
  const real = await leo.ev(() => Object.keys(localStorage).filter((k) => /blocked|next\.v1$/.test(k))); check("the key is where the list is kept", real.length > 0, real);
  await ana.go("home", { place: "home", walk: true }); await leo.go("home", { place: "home", visit: A, name: "Ana", walk: true }); await both();
  await ana.ev(() => POCO_RT.send("chat", { t: "Hello Leo", key: `home|${POCO_RT.me()}|0` })); check("he hears her", await leo.until(() => /Hello Leo/.test(document.querySelector(".w-hud")?.innerText || ""))); await leo.shot("bubble");
  const talk = async () => { await leo.ev(() => { if (!document.querySelector(".soc")) document.querySelector("#moves").click(); }); await wait(300); await leo.ev(() => [...document.querySelectorAll(".soc .tabs button")].find((b) => /^Say/.test(b.textContent))?.click()); await wait(300); }; await talk(); check("and can read it", /Hello Leo/.test((await seen()).panel)); await leo.shot("chat");
  // Another phone blocked her; core brings the list home while she stands there.
  await ana.ev(() => POCO_RT.send("chat", { t: "Are you there", key: `home|${POCO_RT.me()}|0` })); await leo.until(() => /Are you there/.test(document.querySelector(".w-hud")?.innerText || "")); await leo.ev(() => document.querySelectorAll(".toast").forEach((x) => x.remove())); await phone([A]); await wait(1600);
  let x = await seen(); check("gone from the world", !x.actor && !x.pet && !x.tag && !x.thing && !x.here && !x.host, x); check("her words too, in the bubble and in the list", !/Hello|there/.test(x.words + x.panel), x); check("without a word about it", !/left|se fue/.test(x.toast), x.toast); await leo.shot("blocked");
  await ana.ev(() => { const key = `home|${POCO_RT.me()}|0`; POCO_RT.send("chat", { t: "Boo", key }); POCO_RT.send("emo", { k: "wave", key }); POCO_RT.send("mv", { k: key, x: 0, z: 2, r: 0, m: 1 }); POCO_RT.send("soc", { a: "ask", w: "hug", to: "*", id: "abcdefgh", key }); POCO_RT.send("decor", { placed: [] }); }); await wait(1200);
  x = await seen(); check("nothing she sends arrives", !x.actor && !/Boo/.test(x.words + x.panel) && !await leo.ev(() => document.querySelector(".tog")), x); check("not even furniture", !!await at("old1"));
  // Unblocked, then blocked with the button in the chat.
  await phone([]); check("unblocked: she is there again", await both()); await talk(); await ana.ev(() => POCO_RT.send("chat", { t: "Silly words", key: `home|${POCO_RT.me()}|0` })); await leo.until(() => /Silly words/.test(document.querySelector(".soc")?.innerText || ""));
  await leo.ev(() => [...document.querySelectorAll(".soc-log li")].find((l) => /Silly/.test(l.innerText)).querySelector("button").click()); await leo.until(() => [...document.querySelectorAll("button")].some((b) => /Block and report/.test(b.textContent))); await leo.ev(() => [...document.querySelectorAll("button")].find((b) => /Block and report/.test(b.textContent)).click()); await leo.until((id) => !app.world.actor("friend:" + id), A); await wait(400);
  x = await seen(); check("blocked here: gone, and what she said", !x.actor && !/Silly/.test(x.words + x.panel), x); check("the account knows", blocksOf(LEO).has(A));
  // A new visit: the list is asked for first (app.cloud.blocks), so she is never there, not for a moment.
  await phone([]); await leo.load(); await leo.ev((k, id) => { window.tags = 0; new MutationObserver(() => { tags += document.querySelectorAll(".ftag").length + (app.world.actor?.("friend:" + id) ? 1 : 0); }).observe(document.body, { childList: true, subtree: true }); app.cloud.blocks = async () => { await new Promise((r) => setTimeout(r, 1500)); localStorage.setItem(k, JSON.stringify([id])); app.emit("blocked"); }; }, KEY, A);
  await leo.go("home", { place: "home", visit: A, name: "Ana", walk: true }); await leo.until(() => app.world.place === "home" && app.world.engine?.live); await wait(7000); x = await seen(); check("and no heart to send", await leo.ev(() => document.querySelector(".visit-b")?.hidden !== false)); check("blocked on another phone: never drawn", !x.actor && !x.host && await leo.ev(() => tags) === 0, [x, await leo.ev(() => tags)]); await leo.shot("never");
}

for (const [i, p] of all.entries()) { const err = p.errors.filter((e) => !/Failed to load resource|^WebSocket connection to 'ws:\/\/127/.test(e)); check(["Ana", "Leo"][i] + ": no errors", !err.length, err.slice(0, 5)); check(["Ana", "Leo"][i] + ": nothing left this machine", !p.outside.length, p.outside); }
await one.done(); await c.close(); finish();
