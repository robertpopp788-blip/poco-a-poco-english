/* node next/art3d/shops/shoot.mjs [cafe maps ...]    takes the pictures at the top of the village shops: art/shops/<id>.webp.
   The rooms come from build.py (next/shots/shop_*.glb), the keeper from models/actors, light and paint from the game's own engine. */
import { mkdir, writeFile } from "node:fs/promises"; import path from "node:path"; import { existsSync } from "node:fs";
import { NEXT } from "../../build.mjs"; import { browser } from "../../test/lib.mjs"; import { build } from "../../test/places/shot.mjs";
const KEEPER = { cafe: "hazel", hardware: "gus", furniture: "mabel", petshop: "biscuit", panaderia: "lupita", floreria: "rosa", boutique: "valeria", mercado: "memo", souvenirs: "marco", maps: "vera" };
const want = process.argv.slice(2), ids = Object.keys(KEEPER).filter((id) => (!want.length || want.includes(id)) && existsSync(path.join(NEXT, "shots", `shop_${id}.glb`)));
await build(); await mkdir(path.join(NEXT, "art/shops"), { recursive: true });
const b = await browser({ width: 1200, height: 500, keep: true }), { page } = b;
await page.goto(b.url + "test/places/?place=tavern&time=11:00&folk=1", { waitUntil: "load" }); await page.waitForFunction("window.ready", { timeout: 60000 }); await new Promise((r) => setTimeout(r, 1500));
for (const id of ids) {
  const err = await page.evaluate(async (id, who) => {
    const e = world.engine, c = e.ctx; try {
      for (const m of [...e.root.children]) m.visible = false; for (const a of [...e.actors.values()]) if (a !== e.player) a.remove(); e.player.set({ hidden: true }).sync(); for (const l of [...e.lamps]) e.lamps.delete(l);
      window.room?.removeFromParent(); window.room = await c.load("shots/shop_" + id + ".glb"); e.root.add(window.room);
      const k = c.cast("who", { model: who, at: [0, -0.72], exact: true, face: [0, 4], solid: false }); await k.ready; k.model.object.position.y = 0.36; k.model.mood?.("happy"); k.play("wave");
      for (const [x, y, z, r] of [[-2, 2.6, 0.2, 4.5], [2, 2.6, 0.2, 4.5], [0, 2.4, 0.9, 4]]) c.lamp([x, y, z], { r, color: "#ffe2b8" });
      document.querySelectorAll(".w-hud").forEach((x) => { x.style.display = "none"; }); world.freeze(true); world.look({ at: [0, 0.68, -0.6], dist: 4.7, pitch: 9, yaw: 0, ms: 1 }); c.dirty();
    } catch (x) { return String(x.stack); }
  }, id, KEEPER[id]);
  if (err) { console.log(id, err); continue; }
  await new Promise((r) => setTimeout(r, 1100));
  const shot = await page.screenshot({ type: "webp", quality: 78 }); await writeFile(path.join(NEXT, "art/shops", id + ".webp"), shot); console.log(id, (shot.length / 1024).toFixed(0) + " KB");
}
await b.done(); process.exit(0);
