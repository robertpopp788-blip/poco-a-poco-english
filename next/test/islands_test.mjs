/* node next/test/islands_test.mjs   Geography, the Spanish island and the sea: the questions, every spot and door, a ride, the trip by Ecocat. SHOTS=dir keeps pictures. */
import { execFileSync } from "node:child_process";
import { browser, check, finish, load } from "./lib.mjs";
import { build } from "./world/serve.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

{ // ---------- the questions, a year of them ----------
  const { mods: [Q, content], close } = await load(["src/world/places/questions.js", "src/core/content.js"]);
  const geo = await content.default.load("geo"), days = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10));
  const fair = (q) => q.options.length === 4 && new Set(q.options).size === 4 && q.options.includes(q.right) && !!q.clue && !!q.after.head;
  const walks = days.map((d) => Q.statues(geo, d)); check("six different presidents a day", walks.every((w) => new Set(w.map((k) => geo.presidents[k][0])).size === 6));
  check("everybody gets a statue sometime", new Set(walks.flat()).size === geo.presidents.length, new Set(walks.flat()).size);
  check("statues are fair questions", geo.presidents.every((p, k) => { const q = Q.president(geo, k, "x"); return fair(q) && q.right === p[0]; })); check("a clue never names the president", geo.presidents.every((p) => !p[3].includes(p[0])));
  check("lotería: every card in turn, one answer only", days.slice(0, 40).every((d) => { const r = Q.CARDS.map((_, i) => Q.riddle(d, i)); return r.every(fair) && new Set(r.map((q) => q.right)).size === Q.CARDS.length && !r.some((q) => q.right === "La luna" && q.options.includes("La estrella")); }));
  close();
}
await build();
const small = await browser({ width: 390, height: 844, keep: true }), { page } = small, shot = async (n) => process.env.SHOTS && (await wait(1100), 1) && page.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
const open = async (q) => { await page.goto(small.url + "test/world/?" + q, { waitUntil: "load" }); await page.waitForFunction("window.ready", { timeout: 40000 }); await page.waitForFunction("world.engine.place && [...world.engine.boxes.keys()].some(k => /bust1|elote/.test(k))", { timeout: 20000 }).catch(() => {}); };
const quiet = () => page.waitForFunction("!document.querySelector('.trip, .trip-veil')", { timeout: 6000 }).then(() => true, () => false);

for (const [place, doors] of [["geo", { pres: ["geo", { game: "pres" }], flags: ["geo", { game: "flags" }], maps: ["geo", { game: "caps", region: "us" }], looks: ["geo", { game: "looks", set: "lk1" }] }], ["es", { grammar: ["lesson", { skill: "grammar" }], reading: ["lesson", { skill: "translate" }], speaking: ["lesson", { skill: "speaking" }], boards: ["boards", { set: "es" }] }]]) {
  await open(`place=${place}&time=12:00`);
  const bad = await page.evaluate(() => {
    const e = world.engine, from = e.spots.dock.at, out = [];
    for (const [k, s] of Object.entries(e.spots)) { const way = e.nav.path(from, s.at); const end = way?.at(-1); if (!end || Math.hypot(end[0] - s.at[0], end[1] - s.at[1]) > 0.8) out.push(k); } return out;
  });
  check(`${place}: every spot can be walked to`, !bad.length, bad);
  const s = await page.evaluate(() => { world.engine.tick(performance.now()); return world.state().stats; }); check(`${place}: draws and triangles within budget`, s.draws < 60 && s.tris < 180000, s);
  const things = await page.evaluate((p) => [...world.engine.shell.things.values()].filter((t) => t.place === p).map((t) => ({ id: t.id, at: !!world.engine.where(t.at), hit: !t.hit || world.engine.boxes.has(t.hit) || !!world.engine.dynamic.get(t.hit) })), place);
  check(`${place}: every thing to do has its place and its building`, things.length > 9 && things.every((t) => t.at && t.hit), things.filter((t) => !t.at || !t.hit));
  if (place === "geo") check("the museum has its own building, and she can stand at its door", await page.evaluate(() => { const e = world.engine, s = e.spots.museum; return !!s && e.boxes.has("bld_museum") && e.nav.free(...s.at, 0.35); }));
  const went = await page.evaluate((p, list) => { const go = app.go, seen = {}; app.go = (n, o) => { seen.last = [n, o]; }; for (const k of list) { world.thing(p + ":" + k).run(); seen[k] = seen.last; } app.go = go; delete seen.last; return seen; }, place, Object.keys(doors));
  check(`${place}: each door opens its lesson`, JSON.stringify(went) === JSON.stringify(doors), went);
}
{ // ---------- back where she was, except by boat ----------
  const r = await page.evaluate(async () => { const e = world.engine, s = e.spots.church.at; e.player.place(s); const was = world.state().player; await world.open("geo"); await world.open("es"); const back = world.state().player; await world.open("geo"); world.landing("es"); await world.open("es"); return { was, back, boat: world.state().player, dock: e.spots.dock.at }; });
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); check("coming back to an island: where she stood", d(r.was, r.back) < 0.3, r); check("by boat: at the dock", d(r.boat, r.dock) < 1, r);
}
{ // ---------- playing on the Spanish island ----------
  await page.evaluate(() => { world.actor("player").place("boat"); }); await wait(300); check("Sail is the one button at the Ecocat", (await page.evaluate("world.state().action")) === "es:sail");
  await page.evaluate(() => { world.actor("player").place("loteria"); }); await wait(300); await page.evaluate("world.engine.act()"); await page.waitForSelector(".riddle-all button"); await shot("loteria");
  await page.evaluate(() => document.querySelector(".riddle-all button").click()); check("a riddle shows the right card", await page.$$eval('.riddle-all [data-is="right"]', (x) => x.length === 1)); await page.evaluate(() => document.querySelector(".riddle-end .btn").click()); await wait(400); check("and closes", !(await page.$(".riddle-all")));
  await page.evaluate(() => { world.actor("player").place("pinata"); }); await wait(300); for (let i = 0; i < 3; i++) await page.evaluate(() => world.thing("es:pinata").run()); await wait(200); check("three knocks burst the piñata", await page.evaluate(() => !world.engine.dynamic.get("dyn_pinata").visible)); await page.evaluate(() => world.engine.skip(7)); check("and a new one hangs there", await page.evaluate(() => world.engine.dynamic.get("dyn_pinata").visible));
  const was = await page.evaluate(() => { const b = world.engine.dynamic.get("dyn_trajinera2"); world.actor("player").place("trajinera"); world.thing("es:trajinera").run(); return b.position.toArray(); });
  await page.waitForSelector(".trip button"); await page.evaluate(() => world.engine.skip(6)); await shot("trajinera"); const far = await page.evaluate(() => { const b = world.engine.dynamic.get("dyn_trajinera2").position, p = world.actor("player").position; return [b.toArray(), Math.hypot(b.x - p.x, b.z - p.z)]; });
  check("the trajinera leaves with her on it", Math.hypot(far[0][0] - was[0], far[0][2] - was[2]) > 4 && far[1] < 1.5, far); check("nothing else to press on a ride", await page.evaluate(() => world.state().action === null));
  await page.evaluate(() => document.querySelector(".trip button").click()); check("she can get off at any moment", await quiet());
  const back = await page.evaluate(() => ({ b: world.engine.dynamic.get("dyn_trajinera2").position.toArray(), p: world.state().player, s: world.engine.spots.trajinera.at, frozen: world.engine.frozen })); check("everything is back in its place", Math.hypot(back.b[0] - was[0], back.b[2] - was[2]) < 0.01 && Math.hypot(back.p[0] - back.s[0], back.p[1] - back.s[1]) < 0.5 && !back.frozen, back);
  const bike = await page.evaluate(async () => { const w = world.actor("player").walker, a = w.run; world.actor("player").place("bike"); world.thing("es:bike").run(); const b = w.run; world.thing("es:bike-off").run(); return [a, b, w.run]; }); check("the bike is faster, and is given back", bike[1] > bike[0] * 1.3 && bike[2] === bike[0], bike);
}
{ // ---------- by Ecocat ----------
  const trip = async (skip) => {
    await open("place=es&time=18:00"); await page.evaluate(() => { window.arrived = []; app.setSide = async (s, o) => { arrived.push(s, o.params); await world.open(o.params.place); }; app.go = async (n, o) => { arrived.push(n, o); }; world.actor("player").place("boat"); }); await wait(400);
    await page.evaluate("world.engine.act()"); await page.waitForSelector("dialog button"); if (!skip) { await wait(300); await shot("where-to"); }
    await page.evaluate(() => [...document.querySelectorAll("dialog button")].find((b) => /Geography/.test(b.innerText)).click());
    await page.waitForFunction("world.engine.place === 'sea' && world.engine.live", { timeout: 20000 });
  };
  await trip(); check("the real island is ahead", await page.evaluate(() => world.engine.fixed.some((m) => m.userData.far))); await page.evaluate(() => world.engine.skip(6)); await shot("sailing");
  const s = await page.evaluate(() => world.state().stats); check("the sea is light to draw", s.draws < 40 && s.tris < 130000, s);
  await page.evaluate(() => { for (let i = 0; i < 50 && world.engine.place === 'sea' && world.engine.live; i++) world.engine.skip(0.1); }); await page.waitForFunction("world.engine.place === 'geo' && world.engine.live", { timeout: 20000 }); const at = await page.evaluate(() => [arrived, world.state().player, world.engine.spots.dock.at, world.engine.frozen]);
  check("she lands on the dock, and that side is open", at[0][0] === "geo" && at[0][1].place === "geo" && Math.hypot(at[1][0] - at[2][0], at[1][1] - at[2][1]) < 1 && !at[3], at); check("the trip cleans up after itself", await quiet() && await page.evaluate(() => !document.body.classList.contains("on-trip")));
  await trip(true); await page.keyboard.press("Escape"); check("Skip lands at once", await page.waitForFunction("world.engine.place === 'geo' && world.engine.live", { timeout: 20000 }).then(() => true, () => false));
  await page.evaluate(() => world.open("sea", { fresh: true })); await page.evaluate(() => world.engine.skip(3)); await shot("reina"); check("La Reina is far out when nobody sails", await page.evaluate(() => { let n = 0; world.engine.root.traverse((o) => { if (o.name === "bld_reina") n++; }); return n === 1; }));
}
const real = page.errors.filter((e) => !/main-css|favicon|404/.test(e)); check("no errors", !real.length, real.slice(0, 4)); check("nothing left this machine", !page.outside.length, page.outside);
await small.done();
{ // ---------- calm: no trip at all ----------
  const b = await browser({ width: 1280, height: 800, keep: true }), p = b.page; await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await p.goto(b.url + "test/world/?place=es&time=12:00", { waitUntil: "load" }); await p.waitForFunction("window.ready", { timeout: 40000 });
  await p.evaluate(() => { window.seen = []; world.on("ready", (x) => seen.push(x.place)); app.setSide = async (s, o) => { await world.open(o.params.place); }; world.thing("es:sail").run(); }); await p.waitForSelector("dialog button"); await p.evaluate(() => [...document.querySelectorAll("dialog button")].find((x) => /Geography/.test(x.innerText)).click());
  await p.waitForFunction("world.engine.place === 'geo' && world.engine.live", { timeout: 20000 }); check("with reduced motion she is simply there", await p.evaluate(() => !seen.includes("sea") && !world.engine.frozen), await p.evaluate("seen")); await b.done();
}
{ // ---------- a full dock: an event night with two friends ----------
  const { open: game } = await import("./story/shot.mjs"); execFileSync(process.execPath, [new URL("../build.mjs", import.meta.url).pathname.replace(/^\/(\w:)/, "$1")]);
  for (const side of ["es", "geo"]) {
    const b = await game(`side=${side}&time=20:00&friends=1&date=2026-12-18`, "1280x800"), p = b.page; await p.waitForFunction(() => app.friendsHere?.().length === 2 && app.friendsHere().every((f) => f.actor?.model), { timeout: 20000 }); await wait(5000);
    const n = await p.evaluate(() => { const e = app.world.engine; e.player.place("dock"); e.rig.snap(e.player.walker); e.skip(1); return { ...e.stats, people: e.actors.size }; }); check(`${side}: a full dock stays under 55 draws and 180,000 triangles`, n.draws < 55 && n.tris < 180000 && n.people > 5, n); await b.done();
  }
}
finish();
