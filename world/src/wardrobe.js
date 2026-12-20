import { Group, Mesh, MeshLambertMaterial, SphereGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const colors = { cozy: 0xffb8a7, home: 0xffb8a7, garden: 0x93ddbc, fun: 0xb8b1f7, farm: 0xffcf83, wear: 0xffdb8c, pet: 0xf799b9 };

// Clothing also travels with a companion to places without home furnishings.
export function wardrobe({ models, extras, catalog, petKind }) {
  let sphere, rounded;
  const ball = () => sphere ||= new SphereGeometry(1, 16, 10);
  const box = () => rounded ||= new RoundedBoxGeometry(2, 1, 1.3, 2, .24);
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
    anim.add(pastel(box(), colors[def.cat], 0, r * 0.28 - y, 0, r * 0.82, r * 0.56, r * 0.82));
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
        if (slot === "head") body.add(pastel(ball(), c, 0, bunny ? 1.24 : 1.43, 0, 0.31, 0.13, 0.29));
        if (slot === "back") body.add(pastel(box(), c, 0, 0.57, -0.32, 0.24, 0.45, 0.19));
        if (slot === "face") for (const x of [-0.14, 0.14]) body.add(pastel(ball(), 0x84457f, x, bunny ? 0.86 : 1.03, 0.35, 0.12, 0.09, 0.04));
      }
    }
  }
  return { dress, itemModel, model, dye, pastel, get ball() { return ball(); } };
}
