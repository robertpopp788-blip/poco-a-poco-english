// The world on its own, without the rest of the game: ?place=test&time=21:30&stats&nav&side=en
import world from "../../src/world/index.js";
const q = new URLSearchParams(location.search), place = q.get("place") || "test";
document.body.dataset.side = q.get("side") || { geo: "geo", es: "es" }[place] || "en";
window.world = world; const t0 = performance.now();
if (q.has("goal")) world.guide(q.get("goal"));
await world.open(place, { at: q.get("at") || undefined }).catch((e) => console.error(e)); window.ready = performance.now() - t0;
if (q.has("nav")) { // paint where you can't walk
  const { engine: e } = world, T = await import("three"), { nx, nz, x0, z0, step } = e.nav.grid, list = [];
  for (let k = 0; k < nx * nz; k++) if (e.nav.d[k] < 0.3 && e.nav.h[k] > 0 && e.nav.d[k] > -1.2) list.push([x0 + (k % nx) * step, z0 + ((k / nx) | 0) * step]);
  const m = new T.InstancedMesh(new T.PlaneGeometry(step * 0.8, step * 0.8).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#e02050" }), list.length), o = new T.Matrix4();
  list.forEach(([x, z], i) => m.setMatrixAt(i, o.makeTranslation(x, e.nav.height(x, z) + 0.06, z))); m.frustumCulled = false; e.scene.add(m);
}
if (q.has("stats")) { const d = document.body.appendChild(Object.assign(document.createElement("div"), { id: "stats" })); setInterval(() => { const s = world.state(); d.textContent = `${s.stats?.draws} draws  ${Math.round(s.stats?.tris / 1000)}k tris  ${s.stats?.ms.toFixed(1)} ms  x${s.ratio}\n${s.player?.map((v) => v.toFixed(1))}  ${s.action || ""}  loaded ${Math.round(window.ready)} ms`; }, 250); }
