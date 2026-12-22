/* node next/test/rooms_test.mjs    the tavern and the bunkhouse: the rules of darts and pool in node, then both rooms in real Chrome with a made-up save */
import { readFileSync, statSync } from "node:fs"; import path from "node:path"; import { inflateSync } from "node:zlib";
import { browser, check, finish, load } from "./lib.mjs"; import { NEXT } from "../build.mjs"; import { build } from "./places/shot.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

{ // ---------- the rules ----------
  const { mod: R } = await load(["src/world/places/rooms/rules.js"]), u = 1 / 69;
  check("darts score like v90: 10 in the middle, 2 less per ring, 0 off the board", [0, 13.9, 14.1, 28.1, 42.1, 56.1, 68.9, 69.1].map((d) => R.points(d * u, 0)).join() === "10,10,8,6,4,2,2,0");
  const spots = Array.from({ length: 4000 }, (_, i) => R.sway(i / 60)).map(([x, y]) => R.points(x, y)), share = (p) => spots.filter((s) => s === p).length / spots.length;
  check("the ring crosses the middle often enough, and sometimes leaves the board", share(10) > 0.03 && share(10) < 0.25 && share(0) > 0.005 && share(0) < 0.15, `${(share(10) * 100).toFixed(0)}% middle, ${(share(0) * 100).toFixed(0)}% off`);
  let b = R.rack(); R.shoot(b, 0, 1); R.run(b);
  check("pool: everything comes to rest on the table or in a pocket", !R.rolling(b) && b.every((q) => q.in || (Math.abs(q.x) <= 1.25 && Math.abs(q.y) <= 0.625)));
  b = R.rack(); R.shoot(b, 0.4, 0); R.run(b); check("a soft shot doesn't cross the table", Math.hypot(b[0].x + 0.75, b[0].y) < 0.4 && Math.hypot(b[0].x + 0.75, b[0].y) > 0.1);
  b = R.rack(); const m = R.meets(b, 0); check("the aim line stops at the ball in the way", m.ball?.id === 1 && Math.abs(m.x - (0.42 - 2 * R.TABLE.R)) < 1e-9);
  b = R.rack(); R.shoot(b, Math.atan2(-0.625, -0.5), 0.6); R.run(b); const lost = b[0].in; check("the white ball comes back after it fell in", lost && R.spotCue(b) && !b[0].in && b[0].x === -0.75 && !R.spotCue(b));
  // somebody who always takes the best of 120 directions
  let shots = 0; b = R.rack();
  while (R.left(b) && shots < 12) {
    let best = null; for (let i = 0; i < 120; i++) for (const f of [0.35, 0.7]) { const t = structuredClone(b), a = (i / 120) * 2 * Math.PI; R.shoot(t, a, f); R.run(t); const v = -R.left(t) - (t[0].in ? 0.5 : 0); if (!best || v > best.v) best = { v, a, f }; }
    R.shoot(b, best.a, best.f); R.run(b); R.spotCue(b); shots++;
  }
  check("the table can be cleared in a handful of shots", !R.left(b) && shots <= 6, `${shots} shots`);
}
{ // ---------- the models ----------
  const read = (n) => { const raw = readFileSync(path.join(NEXT, "models", n + ".glb")), g = raw[0] === 0x78 ? inflateSync(raw) : raw; return JSON.parse(g.subarray(20, 20 + g.readUInt32LE(12)).toString()).nodes.map((x) => x.name); };
  const t = read("tavern"), k = read("bunks"), all = (l, need) => need.split(" ").filter((n) => !l.includes(n)).join(" ");
  check("tavern.glb has every spot and thing the code asks for", !all(t, "spot_door spot_start spot_bar spot_keeper spot_jukebox spot_darts spot_pool spot_seat_0 spot_seat_1 spot_seat_2 spot_seat_3 bar jukebox dartboard dyn_pool dyn_dart dyn_view dyn_moon bld_door"));
  check("bunks.glb too", !all(k, "spot_door spot_start spot_middle spot_bed_1 spot_bed_2 spot_bed_3 dyn_bunk1 dyn_bunk2 dyn_bunk3 dyn_quilt1 dyn_quilt6 dyn_mat1 dyn_mat3 bld_door"));
  const kb = (n) => statSync(path.join(NEXT, "models", n + ".glb")).size / 1024; check("both are small", kb("tavern") < 80 && kb("bunks") < 40, `${kb("tavern").toFixed(0)} and ${kb("bunks").toFixed(0)} KB`);
}
{ // ---------- the shops from the inside ----------
  const { mod: S } = await load(["src/life/rules/shops.js"]), shoot = readFileSync(path.join(NEXT, "art3d/shops/shoot.mjs"), "utf8"), list = S.shops.core.SHOPS;
  const size = (id) => { try { return statSync(path.join(NEXT, "art/shops", id + ".webp")).size / 1024; } catch { return 0; } }, bad = list.filter((s) => !(size(s.id) > 5 && size(s.id) < 50)).map((s) => s.id); check("every village shop has its picture, under 50 KB", list.length === 10 && !bad.length, bad.join(" "));
  const src = readFileSync(path.join(NEXT, "src/story/people.js"), "utf8"), wrong = list.filter((s) => { const who = new RegExp(`\\["[^"]+", "([^"]+)"[^\\n]*shop: "${s.id}"`).exec(src)?.[1], pic = new RegExp(`${s.id}: "(\\w+)"`).exec(shoot)?.[1]; return !who || who !== pic; }).map((s) => s.id); check("behind each counter stands the shop's own keeper", !wrong.length, wrong.join(" "));
}
// ---------- on screen ----------
await build();
for (const [width, height] of [[390, 844], [1280, 800]]) {
  const b = await browser({ width, height, keep: true }), { page } = b, at = `${width}x${height}: `, on = (f, ...a) => page.evaluate(f, ...a);
  const go = async (q) => { await page.goto(b.url + "test/places/?folk=1&" + q, { waitUntil: "load" }); await page.waitForFunction("window.ready", { timeout: 60000 }); await wait(900); };
  await go("place=tavern&crew=5&time=19:00");
  const s = await on(() => ({ spots: ["door", "bar", "jukebox", "darts", "pool"].filter((n) => !world.engine.nav.free(...world.engine.spots[n].at, 0.3)), crew: [...world.engine.actors.keys()].filter((k) => k.startsWith("crew:")).length, keeper: !!world.actor("keeper")?.model, ...world.state().stats }));
  check(at + "tavern: one can stand everywhere there is something to do", !s.spots.length, s.spots.join()); check(at + "in the evening the crew sits there, and somebody is behind the bar", s.crew === 4 && s.keeper, JSON.stringify(s));
  check(at + "tavern is light", s.draws <= 60 && s.tris < 180000, `${s.draws} draws, ${s.tris} triangles`);
  for (const n of ["bar", "jukebox", "darts", "pool", "door"]) check(at + "walks to: " + n, await on(async (n) => { const ok = await Promise.race([world.walkTo(n), new Promise((r) => setTimeout(() => r("late"), 9000))]); return ok; }, n) === true);
  await on(() => world.thing("tavern:darts").run()); await wait(900);
  const text = () => on(() => document.querySelector(".room-game header")?.innerText || "");
  for (let i = 0; i < 3; i++) { await page.keyboard.press("Space"); await wait(800); }
  const end = await text(); check(at + "three darts with the Space bar, then a score out of 30", /3 \/ 3 · \d+ \/ 30/.test(end), end.replace(/\s+/g, " "));
  await page.keyboard.press("Escape"); await wait(200); check(at + "Escape leaves the game and gives everything back", await on(() => !document.querySelector(".room-game") && !document.body.classList.contains("on-trip") && !world.actor("player").hidden && !world.engine.frozen));
  await on(() => world.thing("tavern:pool").run()); await wait(1200);
  const p = await on(() => { const e = world.engine; return e.project(2.35 + 0.42, 0.85, 1.35 + 0.0); }); await page.mouse.move(p[0], p[1]); await page.mouse.down(); await wait(80); await page.mouse.up(); await wait(200);
  await page.waitForFunction(() => /shots: 1/.test(document.querySelector(".room-game header")?.innerText || ""), { timeout: 12000 }).catch(() => {}); check(at + "pool: a finger on the red ball is one shot", /shots: 1|All three/.test(await text()), (await text()).replace(/\s+/g, " "));
  const box = await on(() => { const e = world.engine; return [[-1.4, -0.75], [1.4, 0.75], [-1.4, 0.75], [1.4, -0.75]].map(([x, z]) => e.project(2.35 + x, 0.8, 1.35 + z)); });
  check(at + "the whole table is in the picture", box.every(([x, y]) => x > 0 && x < width && y > 60 && y < height)); await page.keyboard.press("Escape");
  await on(() => world.thing("tavern:jukebox").run()); await wait(700); check(at + "the jukebox offers the radio's stations", (await on(() => document.querySelectorAll("dialog .rows > *").length)) >= 4);

  await go("place=bunks&crew=5&beds=2&time=23:00");
  const k = await on(() => ({ tags: [...document.querySelectorAll(".room-tag")].map((x) => x.innerText.replace(/\s+/g, " ")), lie: [...world.engine.actors.values()].filter((a) => a.id.startsWith("bed:") && a.model).length, bunks: [1, 2, 3].map((i) => world.engine.dynamic.get("dyn_bunk" + i).visible).join(), mats: [1, 2, 3].map((i) => world.engine.dynamic.get("dyn_mat" + i).visible).join() }));
  check(at + "bunkhouse: a name on every bed, a mat for the one without", k.tags.length === 5 && k.tags.filter((x) => /Asleep/.test(x)).length === 3 && k.tags.filter((x) => /No bed yet/.test(x)).length === 1 && k.bunks === "true,true,false" && k.mats === "true,false,false", JSON.stringify(k));
  check(at + "at night they lie in their beds", k.lie === 4, `${k.lie}`);
  await go("place=bunks&crew=3&beds=3&time=12:00"); const d = await on(() => ({ free: document.querySelectorAll(".room-tag.free").length, lie: [...world.engine.actors.keys()].filter((a) => a.startsWith("bed:")).length })); check(at + "by day the beds are made, and free ones say so", d.free === 3 && d.lie === 0, JSON.stringify(d));
  check(at + "nothing went wrong on the way", !page.errors.filter((x) => !/favicon/.test(x)).length, page.errors.slice(0, 3).join(" | ")); await b.done();
}
finish();
