import { Group, InstancedMesh, Mesh, MeshLambertMaterial, SphereGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

import { farmScene } from "./farm.js";
import { fields } from "./fields.js";

const colors = { cozy: 0xffb8a7, home: 0xffb8a7, garden: 0x93ddbc, fun: 0xb8b1f7, farm: 0xffcf83, wear: 0xffdb8c, pet: 0xf799b9 };

// Clothing also travels with a companion to places without home furnishings.
export function wardrobe({ models, extras, catalog, petKind }) {
  const ball = new SphereGeometry(1, 16, 10), box = new RoundedBoxGeometry(2, 1, 1.3, 2, 0.24);
  const materials = new Map();
  function pastel(shape, color, x, y, z, w, h, d) {
    if (!materials.has(color)) materials.set(color, new MeshLambertMaterial({ color }));
    const mesh = new Mesh(shape, materials.get(color));
    mesh.position.set(x, y, z); mesh.scale.set(w, h, d); mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  function model(name) {
    const root = (models?.getObjectByName(name) || extras?.getObjectByName(name))?.clone();
    if (root) {
      root.traverse(o => {
        if (!o.isMesh) return;
        const m = o.material;
        if (!materials.has(m)) materials.set(m, new MeshLambertMaterial({ name: m.name, color: m.color, vertexColors: m.vertexColors, emissive: m.emissive, side: m.side }));
        o.material = materials.get(m);
        o.castShadow = o.receiveShadow = true;
      });
    }
    return root;
  }
  function itemModel(def) {
    const real = model("item_" + def.id);
    if (real) return real;
    const root = new Group(), anim = new Group(), r = def.r;
    anim.name = def.id + "_anim";
    const y = def.id === "swing" ? 1.9 : 0;
    anim.position.y = y;
    anim.add(pastel(box, colors[def.cat], 0, r * 0.28 - y, 0, r * 0.82, r * 0.56, r * 0.82));
    root.add(anim);
    return root;
  }
  function dye(root, test, color) {
    root.traverse(o => {
      if (!o.isMesh || !test(o.material)) return;
      o.material = o.material.clone();
      o.material.color.set(color);
    });
  }
  // Wear models have their origin at the bunny's feet. Fit to each rig's
  // eye spacing, brow height, shoulder line and tail before the root scales it.
  const tall = height => ({ ptophat: [1, 1, 1, height, 0], pbow: [1, 1, 1, height, .04] });
  const fit = {
    mushroom: tall(.31), cloudsheep: tall(.09), starjelly: tall(.088),
    dragon: tall(.055), unicorn: { ...tall(.045), ptophat: [1, 1, 1, .012, .025, .178] },
    frog: { pglasses: [1.6, 1.08, .86, .246, .018] },
    panda: { pglasses: [1, 1, 1.12, 0, 0] },
    puppy: { pglasses: [1, 1, 1.12, 0, 0] },
    redpanda: { pglasses: [1, 1, 1.12, 0, 0] },
    penguin: { pglasses: [1, 1, 1.12, 0, 0] },
    parrot: {
      pglasses: [.82, 1, .84, .14, 0], ptophat: [.85, 1, .85, -.025, 0],
      pbow: [.85, 1, 1, -.09, .045], pbag: [1, 1, 1, .085, -.02], scarf: [.94, 1, .94, .095, 0]
    },
    ajo: {
      pglasses: [1.35, 1, 1.15, .04, 0], ptophat: [1, 1, 1, .06, -.04],
      pbow: [1, 1, 1, -.018, .125], pbag: [1.1, 1, 1, .09, -.067], scarf: [1.06, 1, 1.06, -.048, 0]
    }
  };
  function dress(root, who, slots, kind = petKind) {
    const body = root.getObjectByName(root.name + "_body");
    function attach(accessory, id) {
      const transform = who === "pet" && fit[kind]?.[id];
      if (transform) {
        const [sx, sy, sz, y, z, x = 0] = transform;
        accessory.scale.set(sx, sy, sz);
        accessory.position.set(x, y, z);
      }
      body.add(accessory);
    }
    for (const [slot, id] of Object.entries(slots || {})) {
      const def = catalog.get(id);
      if (!def || def.who !== who || slot !== def.slot) continue;
      if (def.color) {
        if (slot === "scarf" && kind !== "bunny") {
          const scarf = model("wear_scarf");
          if (scarf) attach(scarf, "scarf");
        }
        const from = who === "pet" ? "#d63a6e" : root.name === "player_boy" ? "#00a091" : "#ff8fb6";
        dye(root, m => m.name === "m" + from || "#" + m.color.getHexString() === from, def.color);
        continue;
      }
      const accessory = model("wear_" + id);
      if (accessory) {
        // Both faces share an eye line. The boy's hair sits 3 cm lower.
        if (root.name === "player_boy" && slot === "head") accessory.position.y -= 0.03;
        attach(accessory, id);
      }
      else {
        const bunny = who === "pet", c = colors[def.cat];
        if (slot === "head") body.add(pastel(ball, c, 0, bunny ? 1.24 : 1.43, 0, 0.31, 0.13, 0.29));
        if (slot === "back") body.add(pastel(box, c, 0, 0.57, -0.32, 0.24, 0.45, 0.19));
        if (slot === "face") for (const x of [-0.14, 0.14]) body.add(pastel(ball, 0x84457f, x, bunny ? 0.86 : 1.03, 0.35, 0.12, 0.09, 0.04));
      }
    }
  }
  return { dress, itemModel, model, dye, pastel, ball };
}

export function furnish({ scene, models, extras, player, pet, petKind, visit, own, eco, map, obstacles, catalog, reduce, load, api }) {
  const { dress, itemModel, model, dye, pastel, ball } = wardrobe({ models, extras, catalog, petKind });
  const group = new Group(), entries = [];
  scene.add(group);
  if (visit && !map.rect) {
    const host = player.clone();
    host.position.set(-1.8, 0, 0.4); host.rotation.y = 0.55;
    dress(host, "player", eco.wear?.player);
    host.name = "visit_host";
    scene.add(host);
  }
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
    if (reduce) return;
    for (const e of entries) {
      const a = e.anim;
      if (!a) continue;
      const phase = t + e.item.x;
      switch (e.def.anim) {
        case "sway": a.rotation.z = e.rz + Math.sin(phase * 2) * 0.07; break;
        case "spin":
          if (e.def.id === "telescope") a.rotation.y = t * 0.55;
          else a.rotation.z = e.rz + t * 0.85;
          break;
        case "bob": a.position.y = e.y + Math.sin(phase * 2.4) * 0.055; break;
        case "flicker": a.scale.y = e.sy * (1 + Math.sin(phase * 14) * 0.1); break;
      }
      for (const m of e.lights) m.emissiveIntensity = 0.4 + Math.sin(phase * (e.def.anim === "glow" ? 2 : 14)) * 0.25;
    }
    farm.tick(t, dt);
    plots.tick(t, dt);
  }
  return { pickPen: ray => farm.pick(ray, rebuild), plots, entries, itemModel, editing, rebuild, tick, dress };
}
