/* The islands' people in a real browser: walking up and talking, a favor, moves and photos, two pretend friends, what's on, the four pages.
   Build first. SHOTS=1 keeps pictures in next/shots/. */
import { check, finish } from "./lib.mjs";
import { open, save } from "./story/shot.mjs"; import { CLEAR } from "./story/clear.js";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* Somebody who began today. */
const fresh = (change) => save((S) => { S.started = new Date().toLocaleDateString("sv"); S.days = {}; if (S.es) S.es.days = {}; change?.(S); });
/* What is said in the world right now, and whether it lies over her. */
const words = () => { const e = app.world.engine, p = e.player, say = [...document.querySelectorAll(".w-say:not(.off)")].filter((n) => getComputedStyle(n).visibility !== "hidden").map((n) => { const r = n.getBoundingClientRect(); return { t: n.innerText, l: r.left, r: r.right, u: r.top, d: r.bottom }; });
  const up = e.project(p.at[0], p.walker.y + 1.25, p.at[1]), dn = e.project(p.at[0], p.walker.y, p.at[1]), w = (dn[1] - up[1]) * .3; return { n: say.length, t: say.map((x) => x.t).join(" || "), over: say.some((x) => x.l < up[0] + w && x.r > up[0] - w && x.u < dn[1] && x.d > up[1]), out: say.some((x) => x.l < 0 || x.r > innerWidth || x.u < 0 || x.d > innerHeight) }; };
/* Cut off, too small to read or too small to hit, inside one box. */
const flaws = (sel) => { const out = [], W = innerWidth, H = innerHeight, root = document.querySelector(sel); if (!root) return ["no " + sel];
  const see = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width && r.height && s.visibility !== "hidden" && !e.closest("[hidden]"); };
  root.querySelectorAll("button, input").forEach((b) => { if (!see(b)) return; const r = b.getBoundingClientRect(), row = b.closest(".cam-row, .soc-g"); if (!row && (r.left < -1 || r.right > W + 1)) out.push("cut off: " + (b.textContent || b.ariaLabel)); if (r.height < 43.5 || r.width < 43.5) out.push(`small: ${b.textContent || b.ariaLabel} ${Math.round(r.width)}x${Math.round(r.height)}`); });
  root.querySelectorAll("*").forEach((e) => { if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && see(e) && !e.closest("svg") && parseFloat(getComputedStyle(e).fontSize) < 14.9) out.push(`tiny text ${getComputedStyle(e).fontSize}: ${e.textContent.slice(0, 30)}`); });
  if (getComputedStyle(root).position === "fixed" && root.getBoundingClientRect().bottom > H + 1) out.push("below the screen"); return [...new Set(out)]; };
async function start(q, size, S = save()) {
  const b = await open(q, size, S), p = b.page; await p.waitForFunction(() => window.app?.world?.engine?.live && app.world.actor("pet")?.model, { timeout: 40000 });
  await p.evaluate(() => { window.place = (at) => { const E = app.world.engine, s = E.where(at), n = E.nav.nearest(s[0] + .3, s[1] + 1.2, s); E.player.place(n); E.rig.snap(E.player.walker); }; });
  return { ...b, p, shot: async (n) => { if (process.env.SHOTS) await p.screenshot({ path: `next/shots/people-${n}.png` }); }, clean: async (name) => { check(name + ": no errors", !p.errors.length, p.errors); check(name + ": nothing left this machine", !p.outside.length, p.outside); await b.done(); } };
}

if (!process.env.ONLY || process.env.ONLY === "1") { /* a small phone: the guide, a villager with a favor, wrong and right, the pages */
  const d = await start("side=en&time=11:00&me=girl", "360x640"), { p } = d;
  await wait(2500); check("the guide is there", await p.evaluate(() => !!app.world.actor("guide_bunny")?.model)); check("few people at once", await p.evaluate(() => [...app.world.engine.actors.keys()].length <= 11), await p.evaluate(() => [...app.world.engine.actors.keys()]));
  await p.evaluate(() => place("guide_bunny")); await p.waitForFunction(() => /Clover/.test(document.querySelector(".w-act, .act, [data-act]")?.textContent || [...document.querySelectorAll("button")].find((b) => /Talk/.test(b.textContent))?.textContent || ""), { timeout: 8000 });
  await p.evaluate(() => [...document.querySelectorAll("button")].find((b) => /Talk/.test(b.textContent)).click()); await p.waitForSelector(".tbar"); await wait(900);
  let f = await p.evaluate(flaws, ".tbar"); check("the talk bar is whole on a small phone", !f.length, f); await d.shot("talk"); check("she is met", await p.evaluate(() => !!app.S.life.npc.people.guide_bunny.met));
  for (let i = 0; i < 14 && await p.$(".tbar:not([inert])"); i++) { if (i > 7) { await p.keyboard.press("Escape"); await wait(300); continue; } await p.keyboard.press(await p.$(".tbar .tnext") ? "Enter" : "1"); await wait(250); const g = await p.evaluate(flaws, ".tbar"); if (await p.$(".tbar:not([inert])")) check("every step fits", !g.length, g); }
  check("the talk is over and she can walk", await p.evaluate(() => !document.body.classList.contains("talking") && !app.world.engine.frozen));
  const q = await p.evaluate(() => { const l = app.S.life.quests.sides.en.list; return l.find((x) => !x.done)?.npc; }); check("somebody has a favor", !!q);
  await p.evaluate(async (id) => { app.talk(id); }, q); await p.waitForSelector(".tbar"); let asked = 0;
  for (let i = 0; i < 24; i++) {
    const s = await p.evaluate(() => { const b = document.querySelector(".tbar:not([inert])"); if (!b) return "gone"; const m = [...b.querySelectorAll(".tpick.main")].find((x) => /help|favor/i.test(x.textContent)); if (document.querySelector(".treward")) return "paid"; if (m) { m.click(); return "favor"; } const n = b.querySelector(".tnext"); if (n) { n.click(); return "next"; } const o = [...b.querySelectorAll(".tpick:not(:disabled)")]; (o[1] || o[0])?.click(); return b.matches(".quiz") ? "answer" : "pick"; });
    if (s === "answer") { asked++; const g = await p.evaluate(flaws, ".tbar"); check("a favor's question fits", !g.length, g); if (asked === 1) await d.shot("favor"); } if (s === "paid" || s === "gone") break; await wait(300);
  }
  check("the favor is done and written down", asked > 0 && await p.evaluate((id) => app.S.life.quests.sides.en.list.some((x) => x.npc === id && x.done) && app.S.life.quests.count.en === 8, q)); await d.shot("reward"); await p.keyboard.press("Escape"); await wait(400);
  for (const [n, params] of [["villagers", {}], ["villagers", { id: "en-dash" }], ["quests", {}], ["calendar", {}], ["album", {}]]) { await p.evaluate(([n, q]) => app.go(n, q), [n, params]); await p.waitForFunction((n) => document.body.dataset.screen === n, { timeout: 8000 }, n); await wait(500); const g = await p.evaluate(flaws, "#screen"); check(`${n} fits a small phone`, !g.length, g); check(n + " doesn't scroll sideways", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); await d.shot(n + (params.id ? "-one" : "")); }
  await d.clean("phone");
}
if (!process.env.ONLY || process.env.ONLY === "2") { /* friends, at night, on a laptop */
  const d = await start("side=en&time=20:30&me=girl&friends=1", "1280x800"), { p } = d;
  await p.waitForFunction(() => app.friendsHere?.().length === 2 && app.friendsHere().every((f) => f.actor?.model), { timeout: 15000 }); check("two friends are here", true);
  const panel = async (tab) => { await p.evaluate(() => { if (!document.querySelector(".soc")) document.querySelector("#moves").click(); }); await wait(250); if (tab) await p.evaluate((t) => [...document.querySelectorAll(".soc .tabs button")].find((x) => x.textContent.startsWith(t)).click(), tab); await wait(200); };
  const press = (t) => p.evaluate((t) => { const b = [...document.querySelectorAll(".soc button, .tog button")].find((x) => x.textContent.startsWith(t)); b?.click(); return !!b; }, t);
  await panel("Moves"); let f = await p.evaluate(flaws, ".soc"); check("the moves fit", !f.length, f); check("she dances", await press("Dance")); await panel("Say"); f = await p.evaluate(flaws, ".soc"); check("the phrases fit", !f.length, f);
  await p.evaluate(() => document.querySelector(".soc-face").click()); await wait(300); await d.shot("say");
  const stat = (k) => p.evaluate((k) => app.S.life.social?.stats?.[k] || 0, k);
  for (const [name, k] of [["High five", "hi5"], ["Hug", "hugs"]]) { const was = await stat(k); await panel("Together"); f = await p.evaluate(flaws, ".soc"); check("together fits", !f.length, f); check(name + " can be asked", await press(name)); await wait(2150); await d.shot(k); check(name + " happened", await stat(k) === was + 1); await wait(1800); }
  await panel("Together"); await press("Sit"); await wait(2600); await d.shot("sit"); check("they sit together", await p.evaluate(() => app.world.actor("player").held === "sit")); await p.evaluate(() => app.world.walkTo([app.world.engine.player.at[0], app.world.engine.player.at[1] + 1.5])); await wait(1500); check("and she gets up to walk", await p.evaluate(() => !app.world.actor("player").held));
  await panel("Together"); await press("Hold hands"); await wait(2400); await d.shot("hands"); check("hand in hand", /Hand in hand/.test(await p.evaluate(() => document.querySelector(".tog")?.textContent || ""))); await press("Let go"); await wait(500);
  await panel("Together"); await press("Flying disc"); await wait(1800); check("her throw", await press("Throw")); await wait(500); await d.shot("disc"); await wait(4200); check("it came back", /Your throw/.test(await p.evaluate(() => document.querySelector(".tog")?.textContent || ""))); await press("Stop"); await wait(400);
  await panel("Moves"); check("fireworks at night", await press("Fireworks")); await wait(1700); await d.shot("fireworks"); await wait(1500);
  await panel("Together"); await press("Photo of everybody"); await p.waitForSelector(".cam"); await wait(1800); f = await p.evaluate(flaws, ".cam"); check("photo mode fits", !f.length, f); await d.shot("photo-mode");
  await p.evaluate(() => document.querySelector(".cam-shot").click()); await p.waitForSelector(".cam-done img", { timeout: 9000 }); await wait(400); check("the photo is in the album, with their names", await p.evaluate(() => app.S.life.social.album.length === 1 && app.S.life.social.album[0].with.length === 2), await p.evaluate(() => app.S.life.social.album[0]?.with)); await d.shot("photo");
  await d.clean("friends");
}
if (!process.env.ONLY || process.env.ONLY === "3") { /* what is on, and Spanish */
  const d = await start("side=es&time=20:00&me=boy&date=2026-11-01", "390x844"), { p } = d;
  await p.waitForFunction(() => app.world.engine.fixed.length && [...app.world.engine.nav.extra.keys()].includes("party"), { timeout: 20000 }); check("the ofrenda stands on the plaza", true); await wait(800); await p.evaluate(() => place("fountain")); await wait(1500); await d.shot("muertos");
  check("the way to every shop is free", await p.evaluate(() => { const E = app.world.engine, s = E.spots; return ["panaderia", "floreria", "boutique", "mercado", "grammar", "reading", "speaking", "boards", "church"].filter((n) => { const p = E.nav.path(s.dock.at, s[n].at), e = p?.at(-1), q = Array.isArray(e) ? e : e && [e.x, e.z]; return !q || Math.hypot(q[0] - s[n].at[0], q[1] - s[n].at[1]) > .8; }); }).then((x) => !x.length || (console.log(x), false)));
  const n = await p.evaluate(() => { return app.world.engine.most(); }); check("within the budget", n.draws < 60 && n.tris < 180000, n); console.log("view", JSON.stringify(n));
  await p.evaluate(() => { app.talk("guide_ajo"); }); await p.waitForSelector(".tbar"); await wait(700); const line = await p.evaluate(() => document.querySelector(".tline").textContent); check("no unfilled words", !/[{}]|undefined/.test(line), line); await d.shot("es-talk"); await d.clean("spanish");
}
if (!process.env.ONLY || process.env.ONLY === "4") { /* the mailbox: notes from friends through the fake server, hers and a friend's */
  const { fakeCloud } = await import("./fake-cloud.mjs"), { browser } = await import("./lib.mjs"), LEO = "22222222-2222-4222-8222-222222222222", ME = "you@test.test", S = save(); S.life.npc.mail.push({ from: "en-dash", date: "2026-12-20", en: "Dear friend, hello!", es: "¡Hola!", read: false });
  const c = await fakeCloud({ users: { [ME]: { password: "secret2" } } }); c.set(ME, S, Date.now()); let my = ""; const notes = [], calls = [];
  Object.assign(c.more, { "/rest/v1/rpc/list_friends": () => [{ user_id: LEO, name: "Leo", sent_today: false }], "/rest/v1/chat_blocks": () => null, "/rest/v1/chat_reports": () => null,
    "/rest/v1/life_notes": (b, e, m, url) => { calls.push(m); if (m === "POST") { const n = { id: notes.length + 1, author: my, created: new Date().toISOString(), read: false, ...b }; notes.push(n); return [n]; } if (m === "DELETE") { notes.splice(notes.findIndex((n) => url.includes("id=eq." + n.id)), 1); return null; } if (m === "PATCH") { notes.forEach((n) => { n.read = true; }); return null; } const u = decodeURIComponent(url); return notes.filter((n) => u.includes("owner=eq." + n.owner) && u.includes("kind=eq." + n.kind)).reverse(); } });
  const { page: p, url, done } = await browser({ width: 390, height: 844, keep: true, storage: { "pocoapoco.next.v1": S, "pocoapoco.next.side": "en", "pocoapoco.next.me": "girl", "pocoapoco.next.copied": "1" } });
  await p.goto(url + "?time=11:00&cloud=" + c.url, { waitUntil: "load" }); await p.waitForFunction(() => window.app?.S && document.body.dataset.screen === "home", { timeout: 20000 });
  await p.evaluate(async () => { await app.cloud.signIn("you@test.test", "secret2"); }); my = await p.evaluate(() => app.cloud.user().id); notes.push({ id: 90, owner: my, author: LEO, kind: "mail", body: "See you <b>tomorrow</b>", created: new Date().toISOString(), read: false }, { id: 91, owner: my, author: LEO, kind: "guest", body: "Nice garden!", created: new Date().toISOString(), read: false });
  const says = (x) => p.waitForFunction((x) => document.querySelector("#screen")?.innerText.includes(x), { timeout: 8000 }, x).then(() => true, () => false), tab = (t) => p.evaluate((t) => [...document.querySelectorAll("#screen .tabs button")].find((b) => b.textContent.startsWith(t)).click(), t);
  await p.evaluate(() => app.go("mailbox")); check("a friend's letter, as text and not as markup", await says("See you <b>tomorrow</b>") && await says("Leo")); check("a neighbor's letter too", await says("Dash")); let f = await p.evaluate(flaws, "#screen"); check("the mailbox fits", !f.length, f); if (process.env.SHOTS) await p.screenshot({ path: "next/shots/people-mailbox.png" });
  await wait(300); check("then it counts as read", notes[0].read); await tab("Guestbook"); check("the guestbook", await says("Nice garden!"));
  await p.evaluate((LEO) => app.go("mailbox", { owner: LEO, name: "Leo" }), LEO); check("Leo's mailbox", await says("Leo's mailbox")); await p.waitForSelector(".pen textarea"); await p.type(".pen textarea", "I was here!"); f = await p.evaluate(flaws, "#screen"); check("signing fits", !f.length, f); await p.evaluate(() => document.querySelector(".pen button").click()); check("signed", await says("I was here!") && notes.some((n) => n.owner === LEO && n.kind === "guest" && n.body === "I was here!")); if (process.env.SHOTS) await p.screenshot({ path: "next/shots/people-guestbook.png" });
  const err = p.errors.filter((e) => !/Failed to load resource|^WebSocket connection to 'ws:\/\/127/.test(e)); check("mailbox: no errors", !err.length, err); check("mailbox: nothing left this machine", !p.outside.length, p.outside); await done(); await c.close();
}
if (!process.env.ONLY || process.env.ONLY === "5") { /* after a panel closes the action button is back above the dock; the boat wins; the very first walk */
  const d = await start("side=en&time=08:30&me=girl&friends=1", "390x844", save((S) => { ((S.next ||= {}).story ||= {}).first = 1; })), { p } = d;
  const under = () => p.evaluate(() => { const b = document.querySelector(".w-act"), r = b.getBoundingClientRect(), on = b.dataset.on === "1", hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { bottom: app.world.engine.rig.inset.bottom, on, free: on && !!hit?.closest(".w-act") }; });
  await p.waitForFunction(() => app.world.actor("guide_bunny")?.model, { timeout: 20000 }); await p.evaluate(() => place("guide_bunny")); await wait(2200); const was = await under(); check("the action button can be tapped", was.free && was.bottom > 40, was);
  const back = async (what) => { await wait(1300); const n = await under(); check(`after ${what} the action button is above the dock again`, n.free && n.bottom === was.bottom, n); };
  await p.evaluate(() => { app.talk("guide_bunny"); }); await p.waitForSelector(".tbar"); await wait(700); check("the talk moves the picture up", (await under()).bottom > was.bottom); for (let i = 0; i < 12 && await p.$(".tbar:not([inert])"); i++) { await p.keyboard.press("Escape"); await wait(350); } await back("a talk"); await d.shot("after-talk");
  await p.evaluate(() => document.querySelector("#moves").click()); await wait(600); check("so do the moves", (await under()).bottom > was.bottom); await p.evaluate(() => document.querySelector("#moves").click()); await back("the moves");
  await p.evaluate(() => document.querySelector("#moves").click()); await wait(400); await p.evaluate(() => document.querySelector("#photo").click()); if (await p.waitForSelector(".cam", { timeout: 6000 }).catch(() => null)) { await wait(800); await p.keyboard.press("Escape"); await p.waitForFunction(() => !document.querySelector(".cam"), { timeout: 6000 }).catch(() => {}); await back("the camera"); } else check("the camera opens", false);
  await p.evaluate(() => { const E = app.world.engine, s = E.spots.boat.at, n = E.nav.nearest(s[0] - .4, s[1], s); E.player.place(n); E.rig.snap(E.player.walker); }); await wait(7000); const st = await p.evaluate(() => app.world.state().action); check("at the boat it says Sail, whoever stands around", st === "en:sail", st); await d.shot("boat");
  const over = await p.evaluate(() => { const box = (e) => e.getBoundingClientRect(), tags = [...document.querySelectorAll(".ftag")].filter((e) => getComputedStyle(e).visibility !== "hidden" && box(e).width).map(box), busy = [...document.querySelectorAll(".w-act[data-on='1'], .w-say")].map(box); return tags.flatMap((a) => busy.filter((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)).length; }); check("no name on top of the button or somebody's words", !over, over); await d.clean("panels");
  for (const [side, id, name, size] of [["en", "guide_bunny", "Clover", "390x844"], ["es", "guide_ajo", "Lirio", "360x640"]]) {
    const f = await start(`side=${side}&time=11:00&me=girl`, size, fresh()), q = f.p, says = () => q.evaluate(() => document.querySelector(".w-hud")?.innerText || "");
    check(`${name} comes over on the first walk and says how`, await q.waitForFunction((n) => (document.querySelector(".w-hud")?.innerText || "").includes(n), { timeout: 30000 }, side === "es" ? "Soy Lirio" : "I'm Clover").then(() => true, () => false), await says());
    const at = await q.evaluate((id) => { const E = app.world.engine, a = E.actors.get(id).at, b = E.player.at; return Math.hypot(a[0] - b[0], a[1] - b[1]); }, id); check(`${name} is beside her`, at < 2.6, at); check("one goal has the pin", await q.evaluate(() => !!app.world.engine.goal)); await f.shot("first-" + side);
    check("nothing is written before she walks", await q.evaluate(() => !app.S.next?.story?.first)); await q.evaluate(() => { const E = app.world.engine, [x, z] = E.player.at; app.world.walkTo([x * .5, z - 6]); }); check("after a few steps it is", await q.waitForFunction(() => app.S.next?.story?.first === 1, { timeout: 20000 }).then(() => true, () => false));
    await wait(400); check("and the words go at her first step", !/Soy Lirio|I'm Clover/.test(await says())); await q.evaluate(async () => { await app.go("learn"); await new Promise((r) => setTimeout(r, 900)); await app.go("home", { walk: true }); }); await wait(4500); check("never again", !/Soy Lirio|I'm Clover/.test(await says()) && await q.evaluate(() => !app.world.engine.goal)); await f.clean("first walk " + side);
  }
  { // a tap is enough for the words to go; somebody who has been here for weeks isn't told how to walk
    const f = await start("side=en&time=11:00&me=girl", "390x844", fresh()), q = f.p; await q.waitForFunction(() => /I'm Clover/.test(document.querySelector(".w-hud")?.innerText || ""), { timeout: 30000 }); await q.mouse.click(120, 94); await wait(500); check("any tap ends the first words", !/I'm Clover/.test(await q.evaluate(() => document.querySelector(".w-hud").innerText))); await f.clean("a tap");
    const o = await start("side=en&time=11:00&me=girl", "390x844"); let said = false; for (let i = 0; i < 16; i++) { said ||= /I'm Clover/.test(await o.p.evaluate(() => document.querySelector(".w-hud").innerText)); await wait(500); } check("an old player never hears how to walk", !said); await o.clean("an old player");
  }
}
if (!process.env.ONLY || process.env.ONLY === "9") { /* one voice at a time, never over her; the moves leave everybody in the picture */
  for (const [side, size] of [["geo", "390x844"], ["es", "360x640"]]) {
    const d = await start(`side=${side}&time=11:00&me=girl`, size), { p } = d; let most = 0, over = 0, heard = 0, out = 0;
    const listen = async (ms) => { for (const end = Date.now() + ms; Date.now() < end; await wait(150)) { const w = await p.evaluate(words); most = Math.max(most, w.n); over += w.over; out += w.out; heard += w.n; } };
    await p.evaluate(() => { const W = app.world; W.say("pet", { main: "Which path today? You pick a long one, please, and walk slowly." }); }); await listen(700);
    await p.evaluate(() => { const W = app.world, g = [...W.engine.actors.keys()].find((k) => /^guide/.test(k)); W.say(g, { main: "These words stay until somebody walks away with them." }, { ms: Infinity }); W.say("pet", { main: "Me first!" }, { wait: true }); W.say("player", { main: "And me." }, { wait: true }); }); await listen(4200);
    await p.evaluate(() => { const E = app.world.engine, a = E.actors.get("pet"), [x, z] = E.player.at; a.walker.place(x + .3, z + .9); app.world.say("pet", { main: "I stand right in front of you now, with a lot to say about it." }); }); await listen(1500);
    check(side + ": somebody was heard", heard > 10, heard); check(side + ": one bubble at a time", most === 1, most); check(side + ": never over her", !over, over); check(side + ": always whole", !out, out); await d.shot("words-" + side); await d.clean("words " + side);
  }
  for (const size of ["390x844", "360x640"]) {
    const d = await start("side=en&time=20:30&me=girl&friends=1", size), { p } = d; await p.waitForFunction(() => app.friendsHere?.().length === 2 && app.friendsHere().every((f) => f.actor?.model), { timeout: 15000 }); await wait(1500); await p.evaluate(() => document.querySelector("#moves").click());
    for (const tab of ["Moves", "Say", "Together"]) {
      await p.evaluate((t) => [...document.querySelectorAll(".soc .tabs button")].find((x) => x.textContent.startsWith(t)).click(), tab); await wait(1300); const f = await p.evaluate(flaws, ".soc"); check(`${size}: ${tab} fits`, !f.length, f);
      const hid = await p.evaluate(() => { const e = app.world.engine, top = document.querySelector(".soc").getBoundingClientRect().top; return ["player", ...app.friendsHere().map((x) => x.actor.id)].filter((id) => { const a = app.world.actor(id), q = e.project(a.position.x, a.position.y, a.position.z); return q[1] > top || q[1] < 60; }); }); check(`${size}: she and her friends are above ${tab}`, !hid.length, hid);
      check(`${size}: ${tab} leaves half of the picture`, await p.evaluate(() => document.querySelector(".soc").getBoundingClientRect().top > innerHeight * .46), await p.evaluate(() => document.querySelector(".soc").getBoundingClientRect().top)); await d.shot(`moves-${tab}-${size}`);
      if (tab === "Say") { check("faces are line drawings of a pose, not yellow smileys", await p.evaluate(() => document.querySelectorAll(".soc-face svg").length === 4 && ![...document.querySelectorAll(".soc-face svg")].some((x) => /#f|yellow/i.test(x.outerHTML)))); }
    }
    await d.clean("moves " + size);
  }
}
if (!process.env.ONLY || process.env.ONLY === "6") { /* on Leo's island, through the fake server */
  const { fakeCloud } = await import("./fake-cloud.mjs"), { browser } = await import("./lib.mjs"), LEO = "22222222-2222-4222-8222-222222222222", ME = "you@test.test", S = save((s) => { s.eco.inv.bench = 2; s.eco.inv.sunflower_cut = 4; for (const id of ["cafe_cookie", "watering_can_big", "shovel", "treat_crunchy", "spice_canela", "spice_comino"]) s.eco.inv[id] = 1; });
  const theirs = save(), eco = { ...theirs.eco, land: { size: 2 }, wear: { player: { hat: "beanie" }, pet: {}, p: "boy", pk: "fox" }, placed: [{ id: "bench", uid: "leo1", x: 3, z: -1, rot: 0 }] }, sent = [];
  const c = await fakeCloud({ users: { [ME]: { password: "secret2" } } }); c.set(ME, S, Date.now());
  Object.assign(c.more, { "/rest/v1/rpc/list_friends": () => [{ user_id: LEO, name: "Leo", sent_today: false }], "/rest/v1/chat_blocks": () => null, "/rest/v1/life_notes": () => [], "/rest/v1/islands": () => [{ user_id: LEO, name: "Leo", eco, updated: new Date().toISOString() }], "/rest/v1/rpc/send_gift": (b) => { sent.push(b); return true; } });
  const { page: p, url, done } = await browser({ width: 360, height: 640, keep: true, storage: { "pocoapoco.next.v1": S, "pocoapoco.next.side": "en", "pocoapoco.next.me": "girl", "pocoapoco.next.copied": "1" } }), shot = async (n) => { if (process.env.SHOTS) await p.screenshot({ path: `next/shots/people-${n}.png` }); };
  const until = (f, ...a) => p.waitForFunction(f, { timeout: 25000 }, ...a).then(() => true, () => false), text = (sel) => p.evaluate((s) => document.querySelector(s)?.innerText || "", sel), mine = () => p.evaluate(() => JSON.stringify([app.S.eco.placed, app.S.eco.land]));
  await p.goto(url + "?time=11:00&cloud=" + c.url, { waitUntil: "load" }); await until(() => window.app?.S && document.body.dataset.screen === "home"); await p.evaluate(async () => { await app.cloud.signIn("you@test.test", "secret2"); }); const own = await mine();
  await p.evaluate((LEO) => app.go("home", { place: "home", visit: LEO, name: "Leo" }), LEO); check("Leo comes to say hello", await until(() => app.world.actor("host")?.model && /Welcome/.test(document.querySelector(".w-hud")?.innerText || "")), await text(".w-hud"));
  check("a sign stands where she arrives", await p.evaluate(() => [...app.world.engine.nav.extra.keys()].includes("visit:sign"))); check("Leo's bench is there", await p.evaluate(() => app.world.engine.stats && JSON.stringify([...(app.world.things?.keys?.() || [])]).includes("leo1") || !!app.world.thing("enjoy:leo1"))); await wait(500); await shot("visit");
  const f1 = await p.evaluate(() => { const b = document.querySelector(".visit-b"), r = b?.getBoundingClientRect(); return b && { h: r.height, in: r.left >= 0 && r.right <= innerWidth, size: parseFloat(getComputedStyle(b).fontSize) }; }); check("the heart button is big enough", f1?.h >= 44 && f1.in && f1.size >= 14.9, f1);
  await p.evaluate(() => document.querySelector(".visit-b").click()); check("the heart is sent once", await until(() => /Heart sent/.test(document.body.innerText)) && sent.length === 1 && (sent[0].p_kind || sent[0].kind) === "heart", sent); await wait(3200); check("then the button goes", !await p.$(".visit-b"));
  check("a present can be given", await p.evaluate(() => { const g = app.world.thing("visit:host"); g?.run(); return !!g; }) && await until(() => document.querySelector(".gv img")?.complete)); await wait(900);
  const g = await p.evaluate(() => { const l = [...document.querySelectorAll(".gv-i")], img = l.map((x) => x.querySelector("img")); return { n: l.length, pictures: img.filter((i) => i.naturalWidth > 0).length, small: l.filter((x) => { const r = x.getBoundingClientRect(); return r.width < 44 || r.height < 44 || r.right > innerWidth; }).length, tiny: l.filter((x) => parseFloat(getComputedStyle(x.querySelector("span")).fontSize) < 14.9).length, off: [...document.querySelectorAll("dialog button, .sheet button")].some((b) => /Send it/.test(b.textContent) && b.disabled) }; });
  check("every gift has its picture and name", g.n > 1 && g.pictures === g.n && !g.small && !g.tiny, g); check("nothing goes before she picks", g.off); await shot("gifts");
  await p.evaluate(() => document.querySelector(".gv-i input").click()); await wait(200); await p.evaluate(() => [...document.querySelectorAll("button")].find((b) => /Send it/.test(b.textContent)).click()); check("the present is on its way", await until(() => /Gift sent/.test(document.body.innerText)) && sent.length === 2, sent); await wait(700);
  await p.evaluate(() => app.world.thing("visit:cottage").run()); check("into Leo's cottage", await until(() => app.world.place === "house" && app.world.actor("host")?.model)); await wait(3500); check("things to do inside", await p.evaluate(() => !!app.world.thing("visit:book"))); await shot("visit-in");
  await p.evaluate(() => app.go("home", { place: "home" })); check("home again: her own island, no host, no heart", await until(() => app.world.place === "home" && !app.world.actor("host") && !document.querySelector(".visit-b")) && !await p.evaluate(() => !!app.world.thing("enjoy:leo1"))); check("nothing of hers changed", own === await mine());
  const err = p.errors.filter((e) => !/Failed to load resource|^WebSocket connection to 'ws:\/\/127/.test(e)); check("visit: no errors", !err.length, err); check("visit: nothing left this machine", !p.outside.length, p.outside); await done(); await c.close();
}
if (!process.env.ONLY || process.env.ONLY === "7") { /* two on a ride, with the pretend friends: a friend takes her second seat, she takes theirs, on every island */
  const NUBE = "friend:00000000-0000-4000-8000-000000000001", KIWI = "friend:00000000-0000-4000-8000-000000000002", first = (S) => { ((S.next ||= {}).story ||= {}).first = 1; };
  const at = (a, b) => { const A = app.world.actor(a)?.group.position, B = app.world.actor(b)?.group.position; return A && B ? A.distanceTo(B) : 99; };
  for (const [side, kinds] of [["en", ["carousel", "zipline"]], ["es", ["trajinera"]], ["geo", ["balloon", "kayak"]]]) {
    const d = await start(`side=${side}&time=11:00&me=girl&friends=1`, "390x844", save(first)), { p } = d, until = (f, ...a) => p.waitForFunction(f, { timeout: 30000 }, ...a).then(() => true, () => false);
    await until(() => app.friendsHere?.().length === 2 && app.friendsHere().every((f) => f.actor?.model)); await until((ids) => ids.every((id) => app.world.thing(id)), kinds.map((k) => `${side}:${k}`)); await until(() => !app.world.engine.spec?.later || app.world.engine.spots.start);
    for (const k of kinds) {
      await p.evaluate((id) => { app.world.thing(id).run(); }, `${side}:${k}`); check(`${k}: she is on it`, await until(() => document.body.classList.contains("on-trip")));
      check(`${k}: Nube sits beside her`, await until((id) => { const A = app.world.actor("player").group.position, B = app.world.actor(id)?.group.position; return document.body.classList.contains("on-trip") && B && A.distanceTo(B) < 2.4 && app.world.actor("pet").hidden; }, NUBE), await p.evaluate(at, "player", NUBE)); await d.shot("ride-" + k);
      if (k !== "zipline") await p.evaluate(() => document.querySelector(".trip button")?.click()); check(`${k}: and she is off again`, await until(() => !document.body.classList.contains("on-trip") && !app.world.engine.frozen && !app.world.actor("pet").hidden)); await wait(700);
    }
    const k = kinds[0]; await p.evaluate((k, id) => { const [n] = app.world.pretend.friends, [x, z] = app.world.engine.spots[k].at, w = app.world.actor(id).walker; n.busy = true; w.place(...app.world.engine.nav.nearest(x + 7, z + 7), 0); app.world.pretend.ride(k, 22); }, k, NUBE); // Nube, who strolls about, stays out of the way: the button is for whoever is nearest
    await p.evaluate((s) => { place(s); }, k === "trajinera" ? "trajinera" : k);
    check(`${k}: "Ride along" while Kiwi is on it`, await until((id) => app.world.state().action === "along:" + id, KIWI.slice(7)), await p.evaluate(() => app.world.state().action)); await p.evaluate(() => document.querySelector(".w-act").click());
    check(`${k}: beside Kiwi`, await until((id) => { const A = app.world.actor("player").group.position, B = app.world.actor(id)?.group.position; return document.body.classList.contains("on-trip") && B && A.distanceTo(B) < 3.6 && A.y > .2 && /Kiwi/.test(document.querySelector(".trip")?.innerText || ""); }, KIWI)); await d.shot("along-" + k);
    check(`${k}: when Kiwi's ride is over, so is hers`, await until(() => !document.body.classList.contains("on-trip") && !app.world.engine.frozen && !app.world.actor("player").posed)); check(`${k}: the companion is back`, await p.evaluate(() => !app.world.actor("pet").hidden));
    if (side === "en") {
      await p.evaluate(() => { window.off = app.world.pretend.ride("bike", 0); }); check("Kiwi has a bike", await until((id) => app.world.actor(id).group.children.length > 1, KIWI)); await p.evaluate((id) => { app.world.thing("along:" + id).run(); }, KIWI.slice(7));
      check("she sits behind Kiwi", await until((id) => document.body.classList.contains("on-trip") && app.world.actor("player").posed === "sit" && Math.hypot(...app.world.actor("player").at.map((v, i) => v - app.world.actor(id).at[i])) < .8, KIWI)); await wait(600); await d.shot("along-bike"); await p.evaluate(() => off());
      check("the bike goes, and both walk", await until((id) => !document.body.classList.contains("on-trip") && app.world.actor(id).group.children.length === 1 && !app.world.actor("player").posed, KIWI)); await p.evaluate(() => { app.world.pretend.ride("swing", 6); }); await wait(1200); check("the swing has one seat: nothing to join", await p.evaluate((id) => !app.world.thing("along:" + id)?.when(), KIWI.slice(7)));
    }
    await d.clean("rides " + side);
  }
}
if (!process.env.ONLY || process.env.ONLY === "8") { /* the December tree on her own island keeps out of the way of her things */
  for (const size of [1, 2, 3, 4]) {
    const d = await start("side=en&time=11:00&date=2026-12-20&me=girl", "390x844", save((S) => { S.eco.land = { ...S.eco.land, size }; ((S.next ||= {}).story ||= {}).first = 1; })), { p } = d, until = (f, ...a) => p.waitForFunction(f, { timeout: 30000 }, ...a).then(() => true, () => false);
    await p.evaluate(() => app.go("home", { walk: true, place: "home" })); check(`land ${size}: the tree is up`, await until(() => app.world.place === "home" && app.world.engine?.live && [...app.world.engine.nav.extra.keys()].includes("party"))); await wait(1500);
    const tree = () => p.evaluate(() => { const b = app.world.engine.nav.extra.get("party")?.[0]; return b && [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2]; }), a = await tree(), far = Math.hypot(...a); if (size > 1) check(`land ${size}: outside the round for her things`, far > [0, 5.2, 6.8, 8.4, 10][size] + 1, a); await d.shot("tree-" + size);
    if (size === 1) { // no room outside: it steps aside
      await p.evaluate(() => app.go("decorate")); check("while she arranges, the ground under it is free", await until(() => ![...app.world.engine.nav.extra.keys()].includes("party") || !app.world.engine.nav.extra.get("party"))); check("so v90's place by the path is too", await p.evaluate(() => app.world.engine.nav.free(3, .5, .5)));
      await p.evaluate(([x, z]) => { app.eco().placed.push({ id: "bench", uid: "t1", x, z, rot: 0 }); app.emit("island", { type: "place", id: "bench" }); return app.go("home", { walk: true, place: "home" }); }, a);
      check("a bench where the tree was: the tree moves", await until(([x, z]) => { const b = app.world.engine?.nav.extra.get("party")?.[0]; return b && Math.hypot((b.x0 + b.x1) / 2 - x, (b.z0 + b.z1) / 2 - z) > 1.5; }, a), await tree()); await wait(800); await d.shot("tree-aside");
    }
    await d.clean("tree " + size);
  }
}
if (!process.env.ONLY || process.env.ONLY === "10") { /* the one who walks with her is the same creature on the island, on Today, in a lesson and on Farm */
  for (const [side, pet] of [["en", "bunny"], ["geo", "parrot"], ["es", "ajo"], ["en", "unicorn"]]) {
    const d = await start(`side=${side}&time=11:00&me=girl`, "390x844", save((S) => { const day = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv"); S.eco.pets = { starter: { en: "bunny", geo: "parrot", es: "ajo" }[side], owned: [...new Set([pet, "kitten"])].map((id, i) => ({ id, through: day(i ? 3 : -1), lastMeal: day(-1) })), active: pet, stones: 0 }; })), { p } = d, src = () => p.evaluate(() => [...document.querySelectorAll("img, image")].filter((i) => i.getClientRects().length).map((i) => i.currentSrc || i.src || i.href?.baseVal || "").map((x) => /art\/(people|items)\/([a-z_]+?)(-happy)?\.webp/.exec(x)?.[2]).filter((x) => /^(bunny|parrot|ajo|unicorn|girl|boy)$/.test(x)));
    check(`${side}, ${pet}: she walks with it`, await p.evaluate(() => app.look().pk) === pet, await p.evaluate(() => app.look().pk));
    for (const [n, q] of [["home", {}], ["farm", {}]]) { await p.evaluate(([n, q]) => app.go(n, q), [n, q]); await wait(1200); const l = await src(); check(`${side}, ${pet}: ${n} shows ${pet} and nobody else`, n === "home" ? l.includes(pet) && l.every((x) => [pet, "girl", "boy"].includes(x)) : l.includes(pet), l); }
    await d.clean(`${side} ${pet}`);
  }
}
if (!process.env.ONLY || process.env.ONLY === "12") { /* one to a seat, whatever the day; sitting, the head turns to her and the camera sees the face */
  const d = await start("side=en&time=11:00&me=girl", "390x844"), { p } = d; await p.evaluate(CLEAR); await wait(1500);
  for (const [a, c, spot] of [["en-pearl", "en-oak", "bench_a"], ["en-oak", "en-pearl", "bench_b"]]) {
    const r = await p.evaluate(async ([a, c, spot]) => { const F = await app.world.folk(); F.put(a, spot); F.put(c, spot); await new Promise((r) => setTimeout(r, 1500)); const E = app.world.engine, [x, y] = [a, c].map((k) => E.actors.get(k)); return { far: Math.hypot(x.at[0] - y.at[0], x.at[1] - y.at[1]), sits: [x.held, y.held] }; }, [a, c, spot]);
    check(`${spot}: the second one doesn't sit in the first one's lap`, r.far > .9 && r.sits[0] === "sit" && r.sits[1] !== "sit", r);
    for (const s of [1, -1]) { const t = await p.evaluate(async ([a, s]) => { const E = app.world.engine, w = (n) => new Promise((r) => setTimeout(r, n)), x = E.actors.get(a), q = x.heading + s; E.player.place(E.nav.nearest(x.at[0] + Math.sin(q) * 1.5, x.at[1] + Math.cos(q) * 1.5, x.at)); E.rig.snap(E.player.walker); await w(200); app.talk(a); await w(1800); return { ...facing(a), hid: covered([a, "player"]) }; }, [a, s]);
      check(`${a} on ${spot}, she stands ${s > 0 ? "left" : "right"}: they look at each other and the face is seen`, t.sits && t.them < 8 && t.her < 8 && t.face < 72 && !t.behind && !t.hid.length, t); if (s > 0) await d.shot("sits-" + a); await p.keyboard.press("Escape"); await wait(500); }
  }
  await d.clean("seats");
}
if (!process.env.ONLY || process.env.ONLY === "11") { /* the browser's Back closes a talk, and nothing but the talk */
  for (const [size, how] of [["390x844", "a tap"], ["1280x800", "Favors"]]) {
    const d = await start("side=en&time=11:00&me=girl&today=1", size), { p } = d, where = () => p.evaluate(() => ({ screen: document.body.dataset.screen, walk: !!app.current().params.walk, talk: !!document.querySelector(".tbar:not([inert])"), held: !!app.world.engine?.rig.held, frozen: !!app.world.engine?.frozen }));
    const id = "guide_bunny", begin = async () => { await p.evaluate((i) => place(i), id); await wait(900); const b = await p.evaluateHandle(() => [...document.querySelectorAll("button")].find((b) => /Talk/.test(b.textContent) && b.checkVisibility())); await b.asElement().click(); await p.waitForSelector(".tbar:not([inert])"); await wait(900); };
    if (how === "Favors") { await p.evaluate(() => app.go("quests")); await wait(700); }
    await p.evaluate(() => app.go("home", { walk: true })); await p.waitForFunction((i) => !!app.world.actor(i)?.model, { timeout: 20000 }, id); await wait(1500);
    for (const round of [1, 2]) { await begin(); const a = await where(); await p.evaluate(() => history.back()); await wait(900); const z = await where(); check(`${size}, by ${how}, ${round}: Back closes the talk and she is still on the island, free to walk`, a.talk && z.screen === "home" && z.walk && !z.talk && !z.held && !z.frozen, { a, z }); }
    await begin(); await p.keyboard.press("Escape"); await wait(500); const e = await where(); check(size + ": Escape does the same", e.walk && !e.talk && !e.held, e);
    for (const [name, sel, open] of [["the drawer with the moves", ".soc", ["#moves"]], ["photo mode", ".cam", ["#moves", "#photo"]]]) {
      for (const x of open) { await p.click(x); await wait(400); } await p.waitForSelector(sel, { timeout: 8000 }); await wait(500); await p.evaluate(() => history.back()); await wait(700); const m = await where(); check(`${size}: Back closes ${name} first`, m.walk && !(await p.$(sel)), m); }
    await p.evaluate(() => history.back()); await wait(1200); const l = await where(); check(size + ": the next Back leaves, one step", how === "Favors" ? l.screen === "quests" : l.screen === "home" && !l.walk, l);
    await d.clean("back " + size);
  }
}
finish();
