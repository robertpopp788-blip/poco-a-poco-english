/* The goodbye in 3D (screens/farewell.js keeps the time): her own island at dusk, she and the companions who are still here behind a row of small
   mounds. Everything is made for the scene and taken away after it; nothing of her garden is touched, and nobody else is in the picture.
     const s = await stage([["Nube", "Nube"], …], { calm, now, signal, WHEN })   null: no 3D      s.awake() keeps it drawing      s.end() */
import { BoxGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, Mesh, Object3D, PlaneGeometry, SRGBColorSpace, SphereGeometry } from "three";
import { material } from "../../world/engine/paint.js";
import world from "../../world/index.js";
import { app } from "../kit.js";
import { ECO, item } from "../eco.js";
import { part, put } from "./extras.js";
import { calmed, grief } from "./grief.js";

const soft = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x)), GAP = 0.92, DEEP = 1.3, BLOOM = ["#ff9416", "#ffab24", "#ffc246"];

/* Where there is room: the row, those behind it and the way to the camera. The lawn below the cottage first. */
function room(c, half) {
  const out = (ECO().placed || []).map((p) => [+p.x, +p.z, (item(p.id)?.rug ? 0 : item(p.id)?.r || 0.6) + 0.25]), tall = (x, z, y) => (world.engine.rig.roof?.(x, z) || 0) - y > 0.6; // an arch or a branch before the camera
  let best = null; const need = []; for (let x = -half; x <= half + 0.01; x += 0.45) for (const z of [-1.5, -0.8, 0, 0.6]) need.push([x, z, 3]); for (const z of [1.5, 2.5, 3.5, 4.5, 5.5, 6.5]) for (const k of [-1, -0.5, 0, 0.5, 1]) need.push([k * (half * (1 - z / 7.5) + 0.15), z, 1.5]);
  const all = need.reduce((a, p) => a + p[2], 0);
  for (let x = -8; x <= 9; x += 0.8) for (let z = 1; z <= 12; z += 0.8) {
    if (!c.free(x, z, 0.4) || !c.nav.nearest(x, z)) continue; const y = c.height(x, z); let n = 0;
    for (const [i, j, w] of need) { const a = x + i, b = z + j; if (tall(a, b, y) || out.some((p) => Math.hypot(p[0] - a, p[1] - b) < p[2])) continue; if (w < 3 || (c.free(a, b, 0.25) && Math.abs(c.height(a, b) - y) < 0.12)) n += w; }
    const score = (n / all) * 60 - Math.hypot(x - 1.6, z - 5.4) * 0.35; if (!best || score > best[0]) best = [score, x, z];
  }
  return best ? [best[1], best[2]] : [1.6, 5.4];
}
function plate(name) {
  const cv = Object.assign(document.createElement("canvas"), { width: 384, height: 112 }), g = cv.getContext("2d"); let px = 72;
  g.fillStyle = "#fff3dc"; g.fillRect(0, 0, 384, 112); g.fillStyle = "#5b3420"; g.textAlign = "center"; g.textBaseline = "middle";
  do { px -= 4; g.font = `900 ${px}px "Poco Display", system-ui, sans-serif`; } while (px > 22 && g.measureText(name).width > 340); g.fillText(name, 192, 60);
  const map = new CanvasTexture(cv); map.colorSpace = SRGBColorSpace; map.anisotropy = 4; return map;
}
function marigold(g, x, y, z, k = 1) {
  part(g, new CylinderGeometry(0.014 * k, 0.018 * k, 0.24 * k, 6), "#4f8f3a", [x, y + 0.12 * k, z]);
  for (const s of [-1, 1]) part(g, new SphereGeometry(0.05 * k, 8, 6), "#5fa544", [x + s * 0.05 * k, y + 0.1 * k, z], { scale: [1.2, 0.35, 0.6], turn: [0, 0, s * 0.5] });
  for (const [r, h, n, c] of [[0.085, 0.24, 9, 0], [0.06, 0.275, 7, 1], [0.03, 0.3, 4, 2]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r * 9; part(g, new SphereGeometry(0.04 * k, 7, 5), BLOOM[c], [x + Math.cos(a) * r * k, y + h * k, z + Math.sin(a) * r * k], { scale: [1, 0.75, 1] }); }
}

export async function stage(names, { calm, now, signal, WHEN }) {
  // Today may have been opening another island at this very moment: then hers is asked for again
  for (let i = 0; i < 60; i++) { await world.open("home"); if (signal.aborted || world.flat || (world.place === "home" && world.engine?.live)) break; await new Promise((r) => setTimeout(r, 120)); }
  const E = world.engine; if (signal.aborted || world.flat || world.place !== "home" || !E?.live) return null; if (now() > 0) return null; // the drawn one has begun
  const { rig } = E, wide = rig.w / rig.h, c = E.ctx, n = names.length, row = 3, cols = Math.min(n, row), half = Math.max(1.3, ((cols - 1) / 2) * GAP + 0.6), at = room(c, half), [X, Z] = at, y = c.height(X, Z), offs = [], mine = new Set(["player"]);
  const off = (f) => offs.push(f); let gone = false; const end = () => { if (gone) return; gone = true; offs.forEach((f) => { try { f(); } catch (e) { console.warn("farewell", e); } }); };
  signal.addEventListener("abort", end);
  /* the row of mounds */
  const g = new Group(), land = { ctx: c, over: false, offs: [] }, plates = []; g.position.set(X, y, Z); off(() => land.offs.forEach((f) => f()));
  names.forEach(([name], i) => { // three beside each other, the next ones in front of them. The name lies low before its mound, so whoever stands behind is seen
    const front = i >= row, k0 = front ? i - row : i, m = front ? n - row : cols, x = (k0 - (m - 1) / 2) * GAP, z = Math.abs(k0 - (m - 1) / 2) * -0.05 + (front ? DEEP : 0);
    part(g, new SphereGeometry(0.4, 22, 12), "#9a6a48", [x, -0.06, z], { scale: [1, 0.66, 0.72] }); marigold(g, x - 0.15, 0.15, z, 1); marigold(g, x + 0.16, 0.13, z + 0.04, 0.75);
    const h = 0.135, lean = -0.42; part(g, new BoxGeometry(0.7, 0.235, 0.05), "#b9783f", [x, h, z + 0.42], { turn: [lean, 0, 0] });
    const map = plate(name), p = new Mesh(new PlaneGeometry(0.64, 0.187), material({ map })); p.position.set(X + x, y + h + 0.012, Z + z + 0.42 + 0.029); p.rotation.x = lean; plates.push(p); off(() => { map.dispose(); p.geometry.dispose(); });
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, r = 0.46; if (Math.sin(a) < 0.75) part(g, new SphereGeometry(0.042, 6, 4), BLOOM[k % 3], [x + Math.cos(a) * r, 0.02, z + Math.sin(a) * r * 0.74], { scale: [1.2, 0.35, 0.8], turn: [0, a, 0] }); }
  });
  /* a lantern beside it, burning */
  const lx = ((n > row ? n - row : cols) - 1) / 2 * GAP + 0.6, lz = (n > row ? DEEP : 0) + 0.5, wood = "#5a3b2c";
  part(g, new BoxGeometry(0.24, 0.04, 0.24), wood, [lx, 0.03, lz]); part(g, new BoxGeometry(0.26, 0.035, 0.26), wood, [lx, 0.36, lz]); part(g, new ConeGeometry(0.17, 0.12, 4), wood, [lx, 0.43, lz], { turn: [0, Math.PI / 4, 0] });
  for (const i of [-1, 1]) for (const j of [-1, 1]) part(g, new BoxGeometry(0.022, 0.32, 0.022), wood, [lx + i * 0.1, 0.2, lz + j * 0.1]); part(g, new CylinderGeometry(0.045, 0.05, 0.13, 12), "#fff1d6", [lx, 0.11, lz]);
  await put(land, g); if (signal.aborted) return null; for (const p of plates) { c.root.add(p); off(() => p.removeFromParent()); }
  const flame = new Mesh(new SphereGeometry(0.045, 12, 10), material({ color: "#ffe08a", kind: "flat" })); flame.position.set(X + lx, y + 0.24, Z + lz); c.root.add(flame); off(() => { flame.removeFromParent(); flame.geometry.dispose(); });
  const light = c.lamp([X + lx - 0.15, y + 0.5, Z + lz + 0.1], { r: 2.7, color: "#ffb25c" }); off(() => light.remove());
  /* petals of cempasúchil */
  const N = calm ? 26 : 40, petals = new InstancedMesh(new SphereGeometry(0.05, 7, 5).scale(1.25, 0.22, 0.8), material({ color: "#ffffff", side: DoubleSide }), N), o = new Object3D(); petals.frustumCulled = false;
  const fall = Array.from({ length: N }, (_, i) => { petals.setColorAt(i, new Color(BLOOM[i % 3])); const a = i * 2.399, r = 0.35 + Math.sqrt((i + 0.5) / N) * (half + 0.9); return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.72 + 0.35, late: ((i * 7) % N) / N * 3.4, long: 2.6 + (i % 5) * 0.28, turn: i * 1.7 }; });
  c.root.add(petals); off(() => { petals.removeFromParent(); petals.geometry.dispose(); petals.dispose(); });
  const drift = (t) => { fall.forEach((p, i) => { const u = calm ? 1 : Math.max(0, Math.min(1, (t - WHEN.petals - p.late) / p.long)), k = 1 - u, sway = Math.sin(u * 7 + p.turn) * 0.28 * k; o.position.set(X + p.x + sway, y + 0.015 + k * 3.4, Z + p.z + (n > row ? 0.4 : 0) + Math.cos(u * 5 + p.turn) * 0.16 * k); o.rotation.set(k * Math.sin(u * 9 + p.turn) * 1.1, p.turn + u * 3, k * Math.cos(u * 8 + p.turn) * 1.1); o.scale.setScalar(u > 0 ? 1 : 0.0001); o.updateMatrix(); petals.setMatrixAt(i, o.matrix); }); petals.instanceMatrix.needsUpdate = true; };
  drift(0);
  /* she and the companions who are here, the one who walks with her beside her */
  const own = (ECO().pets?.owned || []).map((p) => p.id), pal = ECO().pets?.active, rest = own.filter((id) => id !== pal), cast = [pal, ...rest].filter(Boolean).slice(0, 5);
  const side = n < 2 ? [1.12, -0.72, 1.42, -0.2] : n < 3 ? [1.12, -0.72, 1.66, -0.45] : [1.4, -0.68, 1.92, -0.42], places = [[0.44, -0.86], [-side[0], side[1]], [side[0], side[1]], [-side[2], side[3]], [side[2], side[3]]] /* beside the flowers, so every face is free */, here = []; const me = E.player, was = { at: me.at.slice(), turn: me.walker.heading };
  me.stop?.(); me.walker.place(X - 0.36, Z - 0.98, 0.3); me.sync(); off(() => { if (E.live) { me.walker.place(was.at[0], was.at[1], was.turn); me.sync(); me.model?.mood?.(""); calmed(me.model?.anim); } });
  cast.forEach((id, i) => { const wear = id === pal ? app.look?.().wear?.pet : undefined, p = [X + places[i][0], Z + places[i][1]], a = c.cast("bye:" + id, { model: id, wear, at: p, solid: false, radius: 0.2, exact: true }); a.walker.heading = Math.atan2(X - p[0], Z + 0.15 - p[1]); /* they look at the flowers */ a.sync(); mine.add(a.id); here.push(a); off(() => a.remove()); });
  await Promise.all([me.ready, ...here.map((a) => a.ready)]); if (signal.aborted) return null; here.push(me);
  const { head, ...bare } = app.look?.().wear?.player || {}; if (head && me.model?.wear) { await me.model.wear(bare); if (signal.aborted) return void me.model?.wear?.(app.look().wear.player); off(() => me.model?.wear?.(app.look().wear.player)); } // hats off, so her face is seen
  /* nobody else, no rain, and the hour just after the sun has gone */
  const away = new Set(), alone = () => { for (const a of E.actors.values()) if (!mine.has(a.id) && !a.hidden) { a.hidden = true; away.add(a); } }; alone(); off(() => away.forEach((a) => { a.hidden = false; }));
  world.hush(); world.freeze(true); world.weather({ rain: 0, wet: 0, rainbow: 0 }); const sun = E.time?.sunset || 18; world.time(sun + 0.6); off(() => { world.time(null); world.weather(null); world.freeze(false); world.look(null); });
  /* the picture: far enough for the whole row, a little closer all the time, then up */
  world.cover("farewell", { top: 0, left: 0, right: 0, bottom: Math.round(rig.h * (n > row ? 0.29 : 0.17)) }); off(() => world.cover("farewell", null));
  const across = 2 * Math.tan((rig.cam.fov * Math.PI) / 360) * wide * (rig.back || 1), dist = Math.max((n > row ? 7 : 5.8) / (rig.back || 1), (Math.max(half, cast.length > 3 ? side[2] + 0.24 : cast.length > 1 ? 1.4 : 0) * 2 + 0.5) / across), close = dist - 0.6, eye = [X, y - 0.1, Z - (n > row ? 0 : 0.4)];
  world.look({ at: eye, dist: calm ? close : dist, pitch: n > row ? 24 : 17, yaw: 0, lift: 0, ms: 1, her: false }); rig.snap(me.walker); if (!calm) world.look({ at: eye, dist: close, pitch: n > row ? 22 : 15, yaw: 0, lift: 0, ms: 5200, her: false });
  for (const why of ["screen", "page"]) world.resume(why);
  for (const a of here) a.model?.mood?.("sad");
  let up = false;
  const frame = () => { // the candle burns and every head is down from the first picture on
    const t = now(), k = calm ? 1 : soft((t - WHEN.bow) / 1.3) * (1 - soft((t - WHEN.sky - 0.4) / 1.4)), sky = calm ? 0 : soft((t - WHEN.sky - 0.4) / 1.6);
    alone(); drift(t); flame.scale.set(1, 1.55 + (calm ? 0 : Math.sin(t * 9) * 0.08), 1);
    if (t >= WHEN.sky && !up && !calm) { up = true; world.look({ at: [X, y + 5, Z - 1], dist: close + 1, pitch: -27, yaw: 0, lift: 1, ms: 2700, her: false }); }
    here.forEach((a, i) => { // after the bodies have moved: the head goes deeper, her hands are together
      const b = a.model?.anim?.b, q = soft(k * 1.2 - (i % 3) * 0.08); if (!b) return; grief(a.model.anim, { down: 1 + 0.75 * q, up: sky * 2, eyes: Math.max(a === me ? 0 : 0.8 * (1 - q), sky) });
      if (a === me) { b[1].rotation.x += 0.1 * q; for (const [arm, fore, s] of [[3, 4, 1], [5, 6, -1]]) { b[arm].rotation.x -= 0.62; b[arm].rotation.z -= 0.16 * s; b[fore].rotation.x -= 0.72; b[fore].rotation.z -= 0.5 * s; } }
    });
  };
  off(c.frame(frame)); E.wake(); return { awake: () => { if (gone || !E.live) return; for (const why of ["screen", "page"]) if (E.holds.has(why)) world.resume(why); E.wake(); }, end };
}
