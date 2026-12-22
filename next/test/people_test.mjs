/* The islands' people in a real browser: walking up and talking, a favor, moves and photos, two pretend friends, what's on, the four pages.
   Build first. SHOTS=1 keeps pictures in next/shots/. */
import { check, finish } from "./lib.mjs";
import { open, save } from "./story/shot.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* Cut off, too small to read or too small to hit, inside one box. */
const flaws = (sel) => { const out = [], W = innerWidth, H = innerHeight, root = document.querySelector(sel); if (!root) return ["no " + sel];
  const see = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width && r.height && s.visibility !== "hidden" && !e.closest("[hidden]"); };
  root.querySelectorAll("button, input").forEach((b) => { if (!see(b)) return; const r = b.getBoundingClientRect(), row = b.closest(".cam-row"); if (!row && (r.left < -1 || r.right > W + 1)) out.push("cut off: " + (b.textContent || b.ariaLabel)); if (r.height < 43.5 || r.width < 43.5) out.push(`small: ${b.textContent || b.ariaLabel} ${Math.round(r.width)}x${Math.round(r.height)}`); });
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
  const n = await p.evaluate(() => { return { ...app.world.engine.stats }; }); check("within the budget", n.draws < 60 && n.tris < 180000, n); console.log("view", JSON.stringify(n));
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
finish();
