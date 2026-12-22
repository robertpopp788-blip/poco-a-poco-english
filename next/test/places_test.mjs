/* node next/test/places_test.mjs    the English island, the home island and the cottage: the rules in node, then real Chrome with made-up saves */
import { readFileSync, statSync, existsSync, readdirSync } from "node:fs"; import path from "node:path"; import { inflateSync } from "node:zlib";
import { browser, check, finish, load } from "./lib.mjs"; import { NEXT } from "../build.mjs"; import { build } from "./places/shot.mjs"; import { ORDER, ALL } from "./places/save.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const file = (n) => path.join(NEXT, "models", n + ".glb"), nodes = (n) => { const raw = readFileSync(file(n)), b = raw[0] === 0x78 ? inflateSync(raw) : raw; return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()).nodes; };
const names = (n) => new Set(nodes(n).map((x) => x.name.replace(/\.\d+$/, "")));

{ // ---------- the rules ----------
  const { mod: P } = await load(["src/world/places/plan.js", "../world/catalog.js", "../life/collect-decor.js"]);
  const C = globalThis.ISLAND_CATALOG, defs = new Map(C.items.map((d) => [d.id, d]));
  check("land sizes: old saves without one, too small, too big", [undefined, {}, { land: {} }, { land: { size: 0 } }, { land: { size: 3 } }, { land: { size: 9 } }].map(P.landSize).join() === "1,1,1,1,3,4");
  check("rafts in the order they were bought", P.farmsOf({ crops: { farms: { milpa: 1, garden: 1 } } }, [{ key: "garden", unlocked: true, plots: [] }, { key: "orchard", unlocked: false, plots: [] }, { key: "milpa", unlocked: true, plots: [] }]).map((f) => f.key).join() === "milpa,garden");
  check("a friend's fields, junk left out", P.farmsOf({ land: { crops: { garden: [{ crop: "tomato", stage: "ready" }], nonsense: [1], pond: "x" } } }, null).map((f) => f.key + f.plots.length).join() === "garden1");
  for (const key of ORDER) {
    const f = P.FIELD[key], all = Array.from({ length: f.max }, (_, n) => P.plotAt(key, n, [0, 0]));
    check(`${key}: every plot lies on the raft`, all.every(([x, z]) => Math.abs(x) < 1.75 && Math.abs(z) < 1.4), all);
    check(`${key}: no two plots touch`, all.every((a, i) => all.every((b, j) => i === j || Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.8)));
  }
  // art for everything the game can sell or grow
  const crops = names("crops"), things = names("things"), room = names("room"), missing = [];
  for (const f of C.farms) { if (!crops.has("farm_" + f.key)) missing.push("farm_" + f.key); if (!crops.has("mark_" + f.key)) missing.push("mark_" + f.key); if (P.FIELD[f.key]?.max < f.maxPlots) missing.push(f.key + ": more plots than places"); for (const c of f.crops) for (const s of ["growing", "ready"]) if (!crops.has(`crop_${c.id}_${s}`)) missing.push(`crop_${c.id}_${s}`); }
  const { mod: { PICTURES } } = await load(["src/life/pictures.js"]), own = [...crops, ...things, ...room].filter((n) => /^(item|animal|farm)_(?!sprinkler)/.test(n)).map((n) => n.replace(/^(item|animal)_/, "")), old = own.filter((id) => !PICTURES.has(id) || !existsSync(path.join(NEXT, "art/items", id + ".webp")));
  check("the shop shows a picture of the very model (node art3d/things/pictures.mjs)", !old.length && [...PICTURES].every((id) => existsSync(path.join(NEXT, "art/items", id + ".webp"))), old);
  check("a model for every farm and every crop", C.farms.length === 10 && !missing.length, missing);
  const out = C.items.filter((d) => d.r && !things.has("item_" + d.id) && !room.has("item_" + d.id)).map((d) => d.id);
  check("a model for everything that can be placed", out.length === 0, out);
  // nothing in a save is lost or moved
  const list = [...ALL.map(([id, x, z, rot], i) => ({ uid: "a" + i, id, x, z, rot })), { uid: "bad", id: "no_such_thing", x: 1, z: 1 }, { id: "bench", x: NaN, z: 1 }, null], p = P.placements(list, defs, { pens: { coop: { animals: [1, 2, 3] } }, animals: { coop: "chicken" } });
  check("things stand exactly where the save has them", p.items.length === ALL.length && ALL.every(([id, x, z, rot], i) => p.items[i].id === id && p.items[i].at[0] === x && p.items[i].at[1] === z && p.items[i].turn === rot), p.items.length);
  check("three hens in the coop", p.models.filter((m) => m.model === "animal_chicken").length === 3);
  check("blankets and flowers are not in the way, a barn is", P.solidOf(defs.get("picnic"), 0, 0, 0) === null && !!P.solidOf(defs.get("barn"), 0, 0, 0));
  const R = { rect: [-5, -4.5, 5, 4.5], solids: [[-5, 2.25, 0.73]] }, c = P.counterAt([], R);
  check("the kitchen counter finds a place, and none in a full room", c && c.at[0] <= 5 && P.counterAt(Array.from({ length: 80 }, (_, i) => ({ at: [-4.5 + (i % 10), -4 + Math.floor(i / 10) * 1.1], r: 0.8, def: {} })), R) === null, c);
  // what each island must have for the other areas
  for (let t = 1; t <= 4; t++) { const n = names("home-" + t); const need = ["spot_cottage", "spot_start", "spot_dock", "spot_boat", "spot_pier", "spot_mailbox", "spot_tree", "spot_tavern", "spot_bunkhouse", "spot_kayak", ...Array.from({ length: 10 }, (_, i) => "spot_field_" + (i + 1)), "bld_cottage", "bld_tavern", "bld_bunkhouse"].filter((x) => !n.has(x)); check(`home size ${t}: every spot is there`, !need.length, need); }
  for (const n of ["en", "en-more", "home-1", "home-2", "home-3", "home-4", "house"]) check(`${n}: no lamp or spot left at the origin`, !existsSync(file(n)) || nodes(n).filter((x) => /^(lamp|shot)_/.test(x.name) && !x.translation).length === 0);
  const kb = (n) => statSync(file(n)).size / 1024;
  check("the first island's models stay under 330 KB", kb("en") + kb("en-more") < 330, `${(kb("en") + kb("en-more")).toFixed(0)} KB`); const loose = [...readdirSync(path.join(NEXT, "models")).filter((f) => f.endsWith(".glb")).map((f) => "models/" + f), ...readdirSync(path.join(NEXT, "models/actors")).filter((f) => f.endsWith(".glb")).map((f) => "models/actors/" + f)].filter((f) => readFileSync(path.join(NEXT, f))[0] !== 0x78); check("every model is packed (python next/art3d/kit/slim.py \"next/models/*.glb\")", !loose.length, loose.join(" ")); check("home with everything on it under 750 KB", kb("home-4") + kb("things") + kb("crops") < 750);
}

{ // ---------- the places ----------
  await build(); const b = await browser({ width: 390, height: 844, keep: true }), { page } = b;
  const go = async (q) => { await page.goto(b.url + "test/places/?" + q, { waitUntil: "load" }); await page.waitForFunction("window.ready", { timeout: 60000 }); await wait(900); return page.evaluate(() => JSON.parse(JSON.stringify({ ...world.state(), most: world.engine.most() }))); };
  // every spot can be reached on foot, from where she starts
  const reach = () => page.evaluate(() => { const e = world.engine, w = e.player.walker, bad = []; for (const [k, s] of Object.entries(e.spots || e.place.spots)) { if (/^raft_|^reina$/.test(k)) continue; /* those lie in the water */ const p = e.nav.path(w.at, s.at), end = p?.length ? p[p.length - 1] : null; if (!end || Math.hypot(end[0] - s.at[0], end[1] - s.at[1]) > 0.75) bad.push(k); } return bad; });
  const fits = (what, s) => check(`${what}: within 60 draws and 180,000 triangles, all shadows counted`, s.most.draws < 60 && s.most.tris < 180000, s.most);
  fits("en", await go("place=en&time=12:00")); let r = await reach(); check("en: every spot can be reached", !r.length, r);
  const acts = await page.evaluate(async () => { const e = world.engine, out = {}; for (const s of ["cafe", "grammar", "translate", "boards"]) { const p = e.spots?.[s] || e.place.spots[s]; if (!p) { out[s] = "no spot"; continue; } world.actor("player").place(p.at); await new Promise((r) => setTimeout(r, 350)); out[s] = world.state().action; } return out; });
  check("en: each learning building offers its lesson", Object.values(acts).every((a) => a && a !== "no spot") && new Set(Object.values(acts)).size === 4, acts);
  for (const [size, farms, crew] of [[1, 0, 0], [2, 3, 0], [3, 6, 1], [4, 10, 1]]) {
    fits(`home ${size}`, await go(`place=home&size=${size}&farms=${farms}&crew=${crew}&time=12:00`)); r = await reach(); check(`home ${size}: every spot can be reached`, !r.length, r);
    const n = await page.evaluate(() => [home.fields().length, !!world.engine.nav && Object.keys(world.engine.spots || world.engine.place.spots).filter((k) => /^field_/.test(k)).length]); check(`home ${size}: ${farms} farms, ${farms} spots`, n[0] === farms && n[1] === farms, n);
  }
  let s = await go("place=home&size=4&farms=10&things=all&crew=1&stage=ready&time=12:00&at=field_3"); fits("home with everything", s);
  check("everything that was placed is there", (await page.evaluate("home.things().length")) === ALL.length);
  // the island grows while you stand on it
  await go("place=home&size=1&farms=0&time=12:00"); const small = await page.evaluate("world.engine.region.map(Math.round)");
  await page.evaluate(() => { app.S.eco.land.size = 2; app.S.eco.crops.farms.flowers = { sprinkler: 1, plots: [null, null, null] }; app.emit("island", { type: "land" }); });
  await page.waitForFunction("window.home.fields().length === 1 && world.state().ready", { timeout: 15000 }).catch(() => 0); await wait(500);
  const big = await page.evaluate("world.engine.region.map(Math.round)"); check("buying land and a farm shows at once", big[2] - big[0] > small[2] - small[0] && (await page.evaluate("home.fieldSpot('flowers')")) === "field_1", { small, big, fields: await page.evaluate("home.fields().map((f) => f.key + f.spot)") });
  // island life leaves out what it moves itself (home.redraw), and gets the beds by name
  const hid = await page.evaluate(async () => { app.S.eco.placed = [{ uid: "x1", id: "bench", x: 3.4, z: 1.4, rot: 0 }, { uid: "x2", id: "coop", x: -4.2, z: 3.2, rot: 0 }]; await home.redraw(); const all = home.things().length; await home.redraw({ hide: ["x1"] }); const less = home.things().length; await home.redraw({ hide: [] }); return [all, less, home.things().length, home.fieldsFor().flowers?.plots.length]; });
  check("a thing in her hand is left out, then it's back", hid.join() === "2,1,2,3", hid);
  // a ride ends where it began, and she can walk again
  const rode = await page.evaluate(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); world.actor("player").place(world.engine.spots.kayak.at); await w(400); const over = world.thing("home:kayak").run(); await w(1500); const at = [...world.actor("player").position], home0 = world.engine.spots.kayak.at; document.querySelector(".trip button").click(); await over; return [Math.hypot(at[0] - home0[0], at[2] - home0[1]) > 0.8, Math.hypot(world.state().player[0] - home0[0], world.state().player[1] - home0[1]) < 0.3, !document.querySelector(".trip")]; });
  check("the kayak sets off, and getting off puts her back", rode.join() === "true,true,true", rode);
  // in and out of the cottage
  await page.evaluate(() => world.actor("player").place((world.engine.spots || world.engine.place.spots).cottage.at)); await wait(500);
  check("the door offers to go in", (await page.evaluate("world.state().action")) === "home:cottage"); await page.tap(".w-act");
  await page.waitForFunction("world.state().place === 'house' && world.state().ready", { timeout: 20000 }).catch(() => 0); await wait(900); s = await page.evaluate("JSON.parse(JSON.stringify({ ...world.state(), most: world.engine.most() }))");
  check("inside the cottage", s.place === "house", s); fits("house", s); r = await reach(); check("house: every spot can be reached", !r.length, r);
  check("and the door leads out again", (await page.evaluate(async () => { world.actor("player").place((world.engine.spots || world.engine.place.spots).door.at); await new Promise((r) => setTimeout(r, 400)); return world.state().action; })) === "house:door");
  await page.tap(".w-act"); await page.waitForFunction("world.state().place === 'home' && world.state().ready", { timeout: 20000 }).catch(() => 0); check("home again", (await page.evaluate("world.state().place")) === "home");
  // a friend's island
  await go("place=home&size=1&time=12:00"); const visit = await page.evaluate(async () => { const mine = home.things().length; await home.show({ land: { size: 3, crops: { garden: [{ crop: "tomato", stage: "ready" }] } }, placed: [{ uid: "f1", id: "bench", x: 3, z: 2, rot: 0 }], coop: { counts: {} } }); await new Promise((r) => setTimeout(r, 500)); const out = [home.glb(), home.things().length, home.fields().length, !!world.thing("home:cottage")]; await home.show(null); await new Promise((r) => setTimeout(r, 500)); return [...out, home.glb(), home.things().length === mine]; });
  check("a friend's island, and your own again", visit.join() === "models/home-3.glb,1,1,false,models/home-1.glb,true", visit);
  s = await go("place=house&things=all&time=21:00"); fits("house, furnished", s); check("a spot at the kitchen counter", await page.evaluate("!!world.engine.spots.kitchen"));
  const errors = page.errors.filter((e) => !/favicon/.test(e)); check("no errors", !errors.length, errors.slice(0, 4)); check("nothing left this machine", !page.outside.length, page.outside); await b.done();
}
finish();
