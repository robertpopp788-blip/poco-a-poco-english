import { Group, InstancedMesh } from "three";
import { farmScene } from "./farm.js";
import { fields } from "./fields.js";
import { wardrobe } from "./wardrobe.js";

export function furnish({ scene, models, extras, player, pet, petKind, visit, own, eco, map, obstacles, catalog, reduce, load, api }) {
  const { dress, itemModel, model, dye, pastel, ball } = wardrobe({ models, extras, catalog, petKind });
  const group = new Group(), entries = [];
  scene.add(group);
  if (!map.rect) {
    dress(player, "player", own?.wear?.player);
    dress(pet, "pet", own?.wear?.pet);
  }

  const farm = farmScene({ group, model, map, eco, visit, dye, pastel, ball, reduce });
  const plots = fields({ scene, eco, visit, map, obstacles, load, reduce, entries, api });
  // Batch repeated static meshes during play. Restore individual meshes for picking.
  const batches = new Group(), singles = [];
  scene.add(batches);
  function batch() {
    const parts = new Map();
    group.updateMatrixWorld();
    for (const { root, def } of entries) {
      if (def.anim !== "none" || def.id === "swing" || def.cat === "farm") continue;
      root.traverse(o => {
        if (!o.isMesh) return;
        const key = o.geometry.uuid + o.material.uuid;
        if (!parts.has(key)) parts.set(key, []);
        parts.get(key).push(o);
      });
    }
    for (const meshes of parts.values()) {
      if (meshes.length < 2) continue;
      const m = new InstancedMesh(meshes[0].geometry, meshes[0].material, meshes.length);
      m.castShadow = m.receiveShadow = true;
      meshes.forEach((o, i) => { m.setMatrixAt(i, o.matrixWorld); singles.push(o); });
      batches.add(m);
    }
  }
  function editing(on) {
    singles.forEach(o => o.visible = on);
    batches.visible = !on;
    farm.edit(on);
    plots.edit(on);
  }
  const base = obstacles.length;
  function rebuild(edit = false) {
    for (const m of batches.children) m.dispose();
    batches.clear(); group.clear();
    farm.reset();
    entries.length = singles.length = 0;
    obstacles.length = base;
    const placed = map.rect ? eco.indoor ?? window.ISLAND_CATALOG.starter : eco.placed;
    for (const item of Array.isArray(placed) ? placed : []) {
      if (!item) continue;
      const def = catalog.get(item.id);
      if (!def?.r || (def.cat === "home") !== !!map.rect || !Number.isFinite(item.x) || !Number.isFinite(item.z)) continue;
      if (!map.allowed(item.x, item.z, def)) continue;
      const root = itemModel(def), anim = root.getObjectByName(def.id + "_anim"), lights = [];
      root.position.set(item.x, def.hang ? 2.55 : 0, item.z);
      root.rotation.y = def.hang ? (item.x === map.rect[0] ? Math.PI/2 : 0) : Number(item.rot) || 0;
      if (anim && (def.anim === "glow" || def.anim === "flicker")) anim.traverse(o => {
        if (!o.isMesh) return;
        o.material = o.material.clone(); o.material.emissive.copy(o.material.color);
        lights.push(o.material);
      });
      entries.push({ item, root, def, anim, lights, y: anim?.position.y, rz: anim?.rotation.z, rx: anim?.rotation.x, sy: anim?.scale.y });
      group.add(root);
      const layer = def.hang ? "wall" : def.rug ? "rug" : undefined;
      obstacles.push({ x: item.x, z: item.z, r: layer ? 0 : def.r + 0.29, footprint: def.r, layer, item });
    }
    plots.layout();
    entries.forEach(farm.add);
    batch(); editing(edit);
  }
  rebuild();
  function tick(t, dt) {
    const night = api.timeOfDay?.().darkness || 0;
    for (const e of entries) {
      const a = e.anim;
      if (!a) continue;
      const phase = t + e.item.x;
      if (!reduce) switch (e.def.anim) {
        case "sway": a.rotation.z = e.rz + Math.sin(phase * 2) * 0.07; break;
        case "spin":
          if (e.def.id === "telescope") a.rotation.y = t * 0.55;
          else a.rotation.z = e.rz + t * 0.85;
          break;
        case "bob": a.position.y = e.y + Math.sin(phase * 2.4) * 0.055; break;
        case "flicker": a.scale.y = e.sy * (1 + Math.sin(phase * 14) * 0.1); break;
      }
      for (const m of e.lights) m.emissiveIntensity = .4 + 1.4*night + (reduce ? 0 : Math.sin(phase * (e.def.anim === "glow" ? 2 : 14)) * .25);
    }
    if (reduce) return;
    farm.tick(t, dt);
    plots.tick(t, dt);
  }
  return { pickPen: ray => farm.pick(ray, rebuild), plots, entries, itemModel, editing, rebuild, tick, dress };
}
