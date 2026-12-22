/* What is drawn, one by one, in the real game with people, friends and events:
   node next/art3d/view/draws.mjs "side=es&time=20:00&friends=1&date=2026-12-18" 390x844 [spot ...]   LIST=1 names every draw; SHOTS=dir keeps pictures; NOBUILD=1 */
import { execFileSync } from "node:child_process"; import path from "node:path"; import { NEXT } from "../../build.mjs"; import { open } from "../../test/story/shot.mjs";
const [q, size, ...spots] = process.argv.slice(2); if (!process.env.NOBUILD) execFileSync(process.execPath, [path.join(NEXT, "build.mjs")]);
const b = await open(q, size), p = b.page, nap = (ms) => new Promise((r) => setTimeout(r, ms)); await nap(7000);
for (const s of spots.length ? spots : ["dock"]) {
  await p.evaluate((s) => { const e = app.world.engine; e.player.place(e.spots[s]?.at || s); e.rig.snap(e.player.walker); }, s); await nap(2500);
  const r = await p.evaluate(() => {
    const e = app.world.engine, R = e.renderer, was = R.renderBufferDirect, seen = {}; let n = 0;
    R.renderBufferDirect = function (cam, scene, geo, mat, o, g) { let k = o.name || o.type; for (let u = o.parent; u && u !== e.scene; u = u.parent) if (u.name && !/^(place|people)/.test(u.name)) k = u.name + "/" + k; const c = o.userData?.box, at = o.userData?.merged && c ? ` ${[(c.min.x + c.max.x) / 2, (c.min.z + c.max.z) / 2].map(Math.round)}${o.userData.double ? " double" : ""} ${Math.round(geo.index.count / 3)}` : ""; k += at + (cam === e.rig.cam ? "" : " (shadow)"); seen[k] = (seen[k] || 0) + 1; n++; return was.apply(this, arguments); };
    e.draw(); R.renderBufferDirect = was; return { stats: e.stats, people: e.actors.size, seen };
  });
  const kind = (k) => (/^scenery/.test(k) ? "scenery" : /^ground/.test(k) ? "ground" : /dyn_|bld_/.test(k) ? "moving parts" : "people and the rest"), sum = {}; for (const [k, v] of Object.entries(r.seen)) sum[kind(k)] = (sum[kind(k)] || 0) + v;
  console.log(s, r.stats.draws, "draws", r.stats.tris, "tris", r.people, "people", JSON.stringify(sum)); if (process.env.LIST) for (const [k, v] of Object.entries(r.seen).sort()) console.log("   ", v, k);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/draws-${s}.png` });
}
await b.done();
