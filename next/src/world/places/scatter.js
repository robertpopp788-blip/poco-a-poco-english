/* Copies out of a model library (models/things.glb, room.glb, crops.glb: one node per thing) melted into a few big draws.
     const lib = library("models/things.glb");
     const heap = await scatter(ctx, lib, [{ model: "item_bench", at: [x, z], up, turn, scale }], floor);   heap.remove() */
import { Group } from "three";
import { merge } from "../engine/batch.js";
import { model, dispose } from "../engine/load.js";

const shelf = new Map();
export function library(file) {
  if (!shelf.has(file)) shelf.set(file, model(file).then((root) => { const nodes = new Map(root.children.map((o) => [o.name, o])); return nodes; }).catch((e) => { shelf.delete(file); throw e; }));
  return shelf.get(file);
}
/* floor(x, z) -> height to stand on. Things whose model is missing are left out and named once in the console. */
const told = new Set();
export async function scatter(ctx, lib, list, floor = () => 0) {
  const nodes = await lib, stage = new Group(), parts = [];
  for (const it of list) {
    const src = nodes.get(it.model); if (!src) { if (!told.has(it.model)) { told.add(it.model); console.info("no model yet:", it.model); } continue; }
    const o = src.clone(); o.position.set(it.at[0], floor(it.at[0], it.at[1]) + (it.up || 0), it.at[1]); o.rotation.set(0, it.turn || 0, 0); o.scale.setScalar(it.scale || 1); if (it.low) o.userData.low = true; stage.add(o);
  }
  stage.updateMatrixWorld(true); stage.traverse((o) => { if (o.isMesh) parts.push({ mesh: o, ground: false, far: false }); });
  const meshes = parts.length ? await merge(parts) : [], heap = new Group(); heap.add(...meshes); heap.userData.stays = true; // its things step aside one by one (engine/veil.js), never the whole heap
  const engine = ctx.world.engine;
  return {
    show() { if (heap.parent) return; ctx.root.add(heap); engine?.fixed?.push(...meshes); ctx.dirty?.(); },
    remove() { heap.removeFromParent(); if (engine?.fixed) engine.fixed = engine.fixed.filter((m) => !meshes.includes(m)); dispose(heap); ctx.dirty?.(); },
  };
}
/* A single thing on its own, to hold while decorating: not merged, painted, yours to dispose. */
export async function single(ctx, lib, name) { const src = (await lib).get(name); return src ? ctx.paint(src.clone()) : null; }
/* Furniture has just been put down (ctx.block): whoever stands inside it steps out, to where the door can be reached. Who sits or lies on it stays. */
export function stepOut(ctx, from) {
  const { world } = ctx, nav = world.engine?.nav, door = ctx.spot(from)?.at; if (!nav) return;
  for (const id of ["player", "pet"]) {
    const a = world.actor(id), w = a?.walker; if (!w || a.held || a.model?.anim?.held || nav.free(w.x, w.z, 0.3)) continue;
    const p = id === "pet" && world.actor("player")?.walker, [x, z] = p ? nav.beside(p.x, p.z, p.heading) : nav.nearest(w.x, w.z, door);
    w.place(x, z, w.heading); a.sync();
  }
}
