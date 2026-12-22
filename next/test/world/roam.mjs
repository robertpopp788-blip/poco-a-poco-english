/* node next/test/world/roam.mjs geo [en ...]   Walks to 60 random points of a place: does every walk arrive, what is the most it ever draws, is she ever hidden? */
import { browser } from "../lib.mjs"; import { build } from "./serve.mjs"; await build();
for (const place of process.argv.slice(2)) for (const [width, height] of [[390, 844], [1280, 800]]) {
  const b = await browser({ width, height, keep: true }), { page } = b; await page.goto(b.url + "test/world/?place=" + place); await page.waitForFunction("window.ready", { timeout: 60000 }); await new Promise((r) => setTimeout(r, 1500));
  console.log(place, width + "x" + height, JSON.stringify(await page.evaluate(async () => {
    const e = world.engine, w = e.player.walker, [x0, z0, x1, z1] = e.region; world.pause("test"); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const out = { walks: 0, late: [], draws: 0, tris: 0, shade: 0, scene: 0, steps: 0, at: null, wall: 9, edge: 1 }; 
    for (let i = 0; i < 60; i++) {
      const to = e.nav.nearest(x0 + r() * (x1 - x0), z0 + r() * (z1 - z0), w.at); let ok = null; w.go(to, { run: true, done: (v) => { ok = v; } }); let t = 0;
      while (w.path && t < 40) { e.advance(1 / 30); t += 1 / 30; out.wall = Math.min(out.wall, e.nav.dist(w.x, w.z)); const p = e.project(w.x, w.y + 0.6, w.z); out.edge = Math.min(out.edge, p[0] / e.w, 1 - p[0] / e.w, p[1] / e.h, 1 - p[1] / e.h); }
      out.walks++; if (!ok || Math.hypot(w.x - to[0], w.z - to[1]) > 0.4) out.late.push([to.map(Math.round), ok, +t.toFixed(1)]);
      for (let k = 0; k < 30; k++) e.advance(1 / 30);
      // Everything counts: the picture, the people's shadows and a piece of the still shadows, which are due again at every stop here.
      e.shadowed = false; for (let k = 0, n; k < 40 && (k < 2 || e.shadow.left); k++) { e.castSum = NaN; e.draw(); n = e.stats; if (n.draws > out.draws) out.draws = n.draws; if (n.tris > out.tris) { out.tris = n.tris; out.shade = n.shade[1]; out.at = w.at.map(Math.round); } out.steps = Math.max(out.steps, k + 1); out.scene = Math.max(out.scene, n.tris - n.shade[1]); }
    } return out;
  }))); await b.done();
}
