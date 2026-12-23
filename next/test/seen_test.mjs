/* node next/test/seen_test.mjs [shots]    What is really in the picture, not only in the state: the rooms and their games aren't empty, the board and the
   table are there in their colors, nobody stands in front of a talk, she can be seen while a panel is open, and every action near a pier can be reached. */
import { check, finish } from "./lib.mjs"; import { open, save } from "./story/shot.mjs"; import { CLEAR } from "./story/clear.js";
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), pics = process.argv.includes("shots");

/* In the page. picture(): the world's own pixels, now. empty(): how much of it stays the same when the whole place is taken away, 0 to 1. */
const TOOLS = () => {
  const E = () => app.world.engine, px = () => { const e = E(); e.draw(); const g = e.renderer.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, p = new Uint8Array(w * h * 4); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, p); return { p, w, h, k: w / e.w }; };
  const same = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) < 5;
  window.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  window.see = {
    empty() { const e = E(), a = px(); e.root.visible = false; const b = px(); e.root.visible = true; e.draw(); let n = 0, all = 0; for (let y = 4; y < a.h; y += 8) for (let x = 4; x < a.w; x += 8) { all++; n += same(a.p, b.p, (y * a.w + x) * 4); } return +(n / all).toFixed(3); },
    /* The colors in a box of the screen [l, t, r, b], as shares: colors({ red: (r, g, b) => ... }) */
    colors([l, t, r, b], tests) { const a = px(), out = Object.fromEntries(Object.keys(tests).map((k) => [k, 0])); let all = 0; for (let y = t; y < b; y += 2) for (let x = l; x < r; x += 2) { const i = ((a.h - 1 - Math.round(y * a.k)) * a.w + Math.round(x * a.k)) * 4; if (!(i >= 0 && i < a.p.length)) continue; all++; for (const k in tests) if (tests[k](a.p[i], a.p[i + 1], a.p[i + 2])) out[k]++; } for (const k in out) out[k] = +(out[k] / (all || 1)).toFixed(3); return out; },
    /* Where somebody really shows: the pixels that change when only they go. -> { n, box } in pixels of the screen, those under `lid` (elements) not counted */
    body(id, lid = []) {
      const e = E(), who = e.actors.get(id), a = px(), v = who.group.visible, over = lid.flatMap((s) => [...document.querySelectorAll(s)]).filter((x) => getComputedStyle(x).visibility !== "hidden" && x.offsetParent !== null || getComputedStyle(x).position === "fixed").map((x) => x.getBoundingClientRect());
      const cast = e.cast.render; e.cast.render = () => {}; who.group.visible = false; const b = px(); who.group.visible = v; e.cast.render = cast; e.castSum = NaN; e.draw();
      let n = 0, hid = 0, box = [1e9, 1e9, -1e9, -1e9]; for (let y = 0; y < a.h; y += 2) for (let x = 0; x < a.w; x += 2) if (!same(a.p, b.p, (y * a.w + x) * 4)) { const sx = x / a.k, sy = (a.h - 1 - y) / a.k; if (over.some((r) => sx > r.left && sx < r.right && sy > r.top && sy < r.bottom)) { hid++; continue; } n++; box = [Math.min(box[0], sx), Math.min(box[1], sy), Math.max(box[2], sx), Math.max(box[3], sy)]; }
      return { n: Math.round(n * 4 / a.k / a.k), hid: Math.round(hid * 4 / a.k / a.k), box: box.map(Math.round) };
    },
    async go(place) { if (app.world.place !== place) await app.go("home", { place }); for (let i = 0; i < 200 && !(app.world.place === place && app.world.state().ready); i++) await wait(100); await wait(1800); },
    stand(at, look) { const e = E(), p = e.where(at); e.player.place(p); if (look) e.player.face(look, true); e.jump(); }
  };
};
const RED = "(r, g, b) => r > 150 && g < 110 && b < 130", CREAM = "(r, g, b) => r > 185 && g > 165 && b > 130", GREEN = "(r, g, b) => g > r + 25 && g > 85", BLACK = "(r, g, b) => r < 70 && g < 60 && b < 80";

for (const size of ["390x844", "1280x800"]) {
  if (process.env.ONLY && !size.startsWith(process.env.ONLY)) continue; const [W, H] = size.split("x").map(Number), at = size + ": ", start = async (q) => { const b = await open(q + "&time=15:00", size, save((S) => { S.eco.kitchen = { seen: { corn: 1 }, known: ["dish_corn_tortillas"], cooked: {} }; S.eco.inv.corn = 9; })); await b.page.waitForFunction(() => app.world.engine?.live && app.world.actor("pet")?.model, { timeout: 60000 }); await b.page.evaluate(TOOLS); await wait(3500); return b; };
  let b = await start("side=en"), p = b.page; const js = (s) => p.evaluate(`(async () => { const world = app.world, E = world.engine; ${s} })()`), pic = (n) => pics && p.screenshot({ path: `next/shots/seen-${n}-${W}.png` });

  // ---------- the pier, where Ecocat lies too ----------
  const pier = async (name) => {
    const r = await js(`const s = E.spots, f = s.${name}; see.stand("${name}", f.look); await wait(700); const a = world.state().action; see.stand("boat", s.boat.look); await wait(700); const c = world.state().action;
      see.stand("boat", s.boat.look); await wait(300); await Promise.race([world.walkTo("life:fish"), wait(6000)]); await wait(500); return [a, c, world.state().action];`);
    check(`${at}${await js("return world.place")}: Fish at the end of the pier, Sail at the boat, and a tap on the pier brings Fish`, r[0] === "life:fish" && /:sail$/.test(r[1]) && r[2] === "life:fish", r);
  };
  await pier("pier");

  // ---------- a panel is open: she is seen, whole, in the free part ----------
  await js(`see.stand([0, 7]); await wait(600); document.querySelector(".soc-b").click(); await wait(2600); [...document.querySelectorAll(".soc-m:not(.main)")][1].click(); await wait(350);`); await pic("moves");
  const m = await js(`const r = document.querySelector(".soc").getBoundingClientRect(), top = Math.max(...[...document.querySelectorAll(".hud-top > *, .hud-next")].map((x) => x.getBoundingClientRect().bottom)); return { ...see.body("player", [".soc", ".hud-top > *", ".hud-next", ".dock", ".w-say", ".w-hand", ".w-act"]), panel: r.top, top };`);
  check(at + "with the moves open she stands in the free part, whole and big enough to see her dance", m.hid < m.n * 0.04 && m.box[3] <= m.panel + 2 && m.box[1] >= m.top - 8 && m.box[3] - m.box[1] > 85, m);
  const turned = await js(`const w = E.player.walker, c = E.rig.cam.position; return Math.cos(w.heading - Math.atan2(c.x - w.x, c.z - w.z));`); check(at + "and she turns to us for it", turned > 0.7, turned);
  await p.keyboard.press("Escape"); await js(`if (document.querySelector(".soc")) document.querySelector(".soc-b").click(); await wait(1800);`); check(at + "closed again: the camera is back where it was", await js(`return !E.rig.inset.her && !document.querySelector(".soc") && E.rig.dist.x > 12;`), await js("return [E.rig.inset, E.rig.dist.x]"));

  // ---------- the photo: she fits above the buttons ----------
  await js(`document.querySelector(".soc-b").click(); await wait(700); document.querySelector(".soc #photo").click(); await wait(2600);`); await pic("photo");
  const ph = await js(`return see.body("player", [".cam-panel"]);`); check(at + "in photo mode the buttons don't cover her", ph.hid < ph.n * 0.04 && ph.box[3] - ph.box[1] > 120, ph); await p.keyboard.press("Escape"); await wait(500);

  // ---------- the rooms, from everywhere one can stand, far and near ----------
  for (const place of ["tavern", "bunks", "house"]) {
    const r = await js(`await see.go("${place}"); const out = { far: 0, near: 0, gone: [] }; for (const [n, s] of Object.entries(E.spots)) { if (n === "keeper") continue; E.player.place(E.nav.nearest(...s.at, E.player.at)); for (const k of ["far", "near"]) { E.rig.zoom = k === "far" ? 1 : E.rig.min; E.jump(); await wait(260); out[k] = Math.max(out[k], see.empty()); const g = [...E.veil.gone.keys()].map((x) => x.name); if (g.some((x) => /wall|floor/.test(x))) out.gone.push(n + ":" + g); } } E.rig.zoom = 1; E.jump(); return out;`);
    check(`${at}${place}: the room is always round her`, !r.gone.length && r.far < 0.7 && r.near < (W < H ? 0.36 : 0.15), r);
  }

  // ---------- darts, pool, the jukebox ----------
  await js(`await see.go("tavern"); see.stand("darts"); await wait(300); world.thing("tavern:darts").run(); await wait(1500);`);
  const dart = `const E2 = world.engine, c = E2.project(3.35, 1.72, -3.65), e = E2.project(3.85, 1.72, -3.65), q = (e[0] - c[0]) * 0.66; return { r: Math.round(q), empty: see.empty(), at: c.map(Math.round), ...see.colors([c[0] - q, c[1] - q, c[0] + q, c[1] + q], { red: ${RED}, cream: ${CREAM} }) };`;
  const d = await js(dart); await pic("darts"); check(at + "darts: the board hangs on the wall, red and cream, and the wall is there", d.empty < 0.05 && d.red > 0.2 && d.cream > 0.2 && d.r > 50 && d.at[0] > 60 && d.at[0] < W - 60 && d.at[1] > 100 && d.at[1] < H - 150, d);
  for (let i = 0; i < 3; i++) { await p.keyboard.press("Space"); await wait(800); } const d2 = await js(dart); check(at + "darts: still there after three throws", d2.empty < 0.05 && d2.red > 0.15 && d2.cream > 0.15, d2); await p.keyboard.press("Escape"); await wait(600);
  await js(`see.stand("pool"); await wait(300); world.thing("tavern:pool").run(); await wait(1500);`); await pic("pool");
  const t = await js(`const E2 = world.engine, l = [[-1.05, -0.45], [1.05, 0.45], [-1.05, 0.45], [1.05, -0.45]].map(([x, z]) => E2.project(2.35 + x, 0.8, 1.35 + z)), X = l.map((q) => q[0]), Y = l.map((q) => q[1]); return { empty: see.empty(), ...see.colors([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], { green: ${GREEN} }) };`);
  check(at + "pool: the cloth is there, and the floor round it", t.green > 0.6 && t.empty < 0.05, t); await p.keyboard.press("Escape"); await wait(600);
  await js(`see.stand("jukebox"); await wait(300); world.thing("tavern:jukebox").run(); await wait(1500);`); await pic("jukebox");
  const j = await js(`return { empty: see.empty(), me: see.body("player").n };`); check(at + "the jukebox: she doesn't stand in front of it", j.empty < 0.05 && j.me < W * H * 0.02, j); await p.keyboard.press("Escape"); await wait(600);

  // ---------- cooking and fishing ----------
  await js(`await see.go("house"); await app.go("stove", { dish: "dish_corn_tortillas" }); await wait(4500);`); await pic("stove");
  const k = await js(`return { on: document.body.dataset.screen, held: !!world.engine.rig.held, empty: see.empty(), gone: [...world.engine.veil.gone.keys()].map((x) => x.name) };`); check(at + "the stove: the kitchen is there", k.on === "stove" && k.held && k.empty < 0.2 && !k.gone.some((x) => /wall|floor|kitchen|table/.test(x)), k); await js(`app.reset("home"); await wait(600);`);
  await js(`await see.go("home"); await app.go("fishing"); await wait(4500);`); await pic("fishing"); const f = await js(`return see.body("player");`); check(at + "fishing: she stands there with her rod", f.n > 1500 && f.box[0] >= 0 && f.box[2] <= W + 2, f);
  check(at + "nothing went wrong on the way", !b.page.errors.filter((x) => !/favicon|404/.test(x)).length, b.page.errors.slice(0, 3)); await b.done();

  // ---------- a talk with somebody in the way ----------
  b = await start("side=geo"); p = b.page; await pier("fishing");
  const talk = await js(`see.stand([-6.4, 2.9]); await wait(400); const g = world.actor("geo_music"), was = [...g.at]; world.thing("talk:marco").run(); for (let i = 0; i < 100 && !E.rig.held; i++) await wait(100); await wait(1600);
    const c = E.rig.cam.position, a = E.player.at, m = world.actor("marco").at, mid = [(a[0] + m[0]) / 2, (a[1] + m[1]) / 2]; g.walker.place(mid[0] * .5 + c.x * .5, mid[1] * .5 + c.z * .5, 0); await wait(1200);
    const out = { away: !!g.away, me: see.body("player", [".tbar", ".dock"]), marco: see.body("marco", [".tbar", ".dock"]), marcoAway: !!world.actor("marco").away }; return out;`); await pic("talk");
  check(at + "a talk: whoever stands in front steps out of the picture, the two of them are seen", talk.away && !talk.marcoAway && talk.marco.n > 2500 && talk.me.n > 2500 && talk.marco.hid < talk.marco.n * 0.15, talk);
  await p.keyboard.press("Escape"); await wait(1500); check(at + "and is back afterwards", await js(`const g = world.actor("geo_music"); return !g.away && g.group.visible;`));
  const side = await js(`const g = world.actor("geo_music"); see.stand([-6.4, 2.9]); await wait(300); return E.crowd([g.at[0], g.at[1] + 0.2], [E.player.at], []) >= 1 && E.crowd([90, 90], [[80, 80]], []) === 0;`); check(at + "the camera can ask who is in its way", side);
  await js(`see.stand("flagpole"); await wait(1200);`); check(at + "the flagpole stays while the button is about it", await js(`return world.state().action === "geo:flagpole" && ![...E.veil.gone].some(([o, g]) => o.name === "bld_flagpole" && g.want);`), await js("return world.state().action"));
  check(at + "nothing went wrong there", !b.page.errors.filter((x) => !/favicon|404/.test(x)).length, b.page.errors.slice(0, 3)); await b.done();
  if (W < 900) { b = await start("side=es"); p = b.page; await pier("fishing"); await b.done(); }

  // ---------- the day's tree: a talk right beside it, all the way round; and what one reads on arriving in Geography ----------
  for (const s of ["geo", "en", "es"]) {
    b = await start(`side=${s}&date=2026-12-22`); p = b.page; await wait(4000); await p.evaluate(CLEAR);
    if (s === "geo") { // rays to the letters: nothing in front of them, and inside the picture
      const signs = await js(`E.jump(); await wait(300); const c = E.rig.cam.position, out = {}; for (const [n, id, up, z] of [["quiz", "bld_quiz", 2.95, .3], ["flag", "bld_flagpole", .35, .95], ["atlas", "bld_world", .5, .7]]) {
        const box = E.boxes.get(id), x = (box.min.x + box.max.x) / 2, y = n === "quiz" ? box.max.y - 1.0 : box.min.y + up, d = n === "quiz" ? (box.min.z + box.max.z) / 2 : box.max.z + .02; const q = E.project(x, y, d);
        out[n] = { in: q[0] > 12 && q[0] < innerWidth - 12 && q[1] > 60 && q[1] < innerHeight - 90, by: [-.45, 0, .45].flatMap((k) => window.between([c.x, c.y, c.z], [x + k, y, d], id)) }; } return out;`);
      check(at + "Geography from the dock: the quiz, the flag of the day and the atlas can be read", Object.values(signs).every((x) => x.in && !x.by.length), signs);
    }
    const id = await js(`return [...E.actors.keys()].find((k) => !["player", "pet"].includes(k) && world.thing("talk:" + k) && E.actors.get(k).model);`), all = await p.evaluate(() => window.pairs("holiday")), bad = [], away = [];
    for (const [q, r] of all || []) {
      const hid = await js(`world.actor("${id}").place(${JSON.stringify(q)}); E.player.place(${JSON.stringify(r)}); E.jump(); await wait(200); app.talk("${id}"); await wait(700); const f = window.facing("${id}"); await wait(1000); const g = window.facing("${id}"); if (f.them > 12 || f.her > 12 || g.them > 5 || g.her > 5 || g.face > 70 || g.behind) window.odd = [f, g]; else window.odd = null; return window.covered(["${id}", "player"]);`); if (hid.length) bad.push([q, hid]); const odd = await js("return window.odd"); if (odd) away.push([q, odd]);
      await p.keyboard.press("Escape"); await wait(400);
    }
    check(`${at}${s}: beside the holiday tree nothing stands between the camera and the two who talk, from no side`, all?.length > 5 && !bad.length, bad.length ? bad : all?.length);
    check(`${at}${s}: they face each other within half a second and stay so, and the villager's face is seen, from every side`, all?.length > 5 && !away.length, away); await b.done();
  }
}
finish();
