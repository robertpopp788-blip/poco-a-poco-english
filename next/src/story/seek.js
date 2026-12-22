/* "Show me": out onto the island, with a quiet trail to somebody. It ends when she has talked to them. */
import app from "../core/app.js";
import world from "../world/index.js";
let want = null;
export async function seek(id) {
  want = id; if (world.flat) { await app.talk(id); return; }
  if (app.current()?.name === "home") app.emit("view", {}); await app.go("home", { walk: true, place: world.place === app.side ? undefined : app.side });
  const f = await world.folk(); for (let i = 0; i < 60 && want === id; i++) { const at = world.engine?.live && world.place === app.side && f.bring(id); if (at) return world.guide(world.actor(id) ? "talk:" + id : at); await new Promise((r) => setTimeout(r, 250)); }
}
app.on("talk", ({ id }) => { if (id && id === want) { want = null; world.guide(null); } });
world.on("arrive", () => { if (want && world.actor(want)) world.guide("talk:" + want); });
