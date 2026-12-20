import { Group } from "three";

const tint = { white: "#fffaf2", brown: "#b77246", gold: "#ffcb41" };
const sizes = { chicken: 1.28, duck: 1.15, rabbit: .85, cow: 1.45, sheep: 1.16, goat: 1.11, pig: 1.08 };

export function farmScene({ group, model, map, eco, visit, dye, pastel, ball, reduce }) {
  const flock = [], pens = [];
  const defs = window.ISLAND_CATALOG.items.filter(it => it.animal);
  let editing = false;
  function reset() { flock.length = pens.length = 0; }
  function place(h) {
    const pos = h.node.position;
    for (let j = 0; j < 36; j++) {
      const a = (Math.random()-.5)*(j < 12 ? 1.76 : j < 23 ? 3.2 : 6.28) + h.root.rotation.y;
      const r = h.r + .45 + Math.random()*1.16;
      const x = h.root.position.x + r*Math.sin(a), z = h.root.position.z + r*Math.cos(a);
      if (!map.clear(x,z) || flock.some(o => o !== h && Math.hypot(x-o.node.position.x,z-o.node.position.z) < .9)) continue;
      pos.set(x,0,z);
      return;
    }
  }
  function add(entry) {
    const { root, def } = entry;
    const id = def.id, it = defs.find(d => d.needs === id);
    if (!it) return;
    pens.push(entry);
    const p = !visit && eco.farm?.pens[id];
    const animals = p?.animals || (id === "coop" ? eco.coop?.chickens : Array.from({ length: Math.min(it.max, eco.coop?.counts?.[id] || 0) }, () => ({}))) || [];
    if (id === "coop") (eco.coop?.eggs || []).slice(0,6).forEach((egg,i) => {
      root.add(pastel(ball, tint.white, .12 + i%3*.24, .17, .68 + .22*Math.floor(i/3), .11,.16,.11));
    });
    if (p) {
      if (p.limit > 1) {
        const trough = model(p.limit === 7 ? "item_silo" : "item_feeder");
        if (trough) { trough.position.set(.19, id === "duckhouse" ? .16 : .02, def.r-.12); root.add(trough); }
      }

    }
    animals.slice(0,it.max).forEach(a => {
      const kind = it.animal, node = model("item_" + kind) || new Group();
      if (kind === "chicken") dye(node, m => m.name === "m#fff4df" || m.color.getHexString() === "fff4df", tint[a.color] || tint.white);
      if (!node.children.length && !node.isMesh) node.add(pastel(ball, tint.white, 0,.31,0,.27,.31,.33));
      node.scale.setScalar(sizes[kind]);
      const h = { node, root, id, r: def.r, bounce: 0 };
      node.position.copy(root.position);
      node.rotation.y = Math.random() - .5;
      node.rotation.x = -.12;

      place(h);
      group.add(node); flock.push(h);
    });
  }
  function tick(t, dt) {
    if (editing || reduce) return;
    for (const h of flock) {
      if (h.bounce <= 0) continue;
      h.bounce = Math.max(0, h.bounce-dt);
      h.node.position.y = Math.abs(Math.sin(h.bounce*8))*.37;
    }
  }
  function care(entry,rebuild) {
    window.POCO_SHOP.pen(entry.def.id, (id, fed) => {
      if (!fed) rebuild();
      if (fed) for (const h of flock) if (h.id === id) h.bounce = 1.57;
      window.POCO_SHOP.warning(document.querySelector("#isl"));
    });
  }
  function action(entry,rebuild) {
    return {key:entry.def.id,pos:entry.root.position,range:entry.def.r+1.4,
      label:"Care for "+entry.def.en,valid:()=>pens.includes(entry),run:()=>care(entry,rebuild)};
  }
  function nearby(add,rebuild) {
    if (!visit) for (const entry of pens) add(action(entry,rebuild));
  }
  function pick(ray, rebuild) {
    if (visit || !window.POCO_SHOP || !pens.length) return false;
    const hit = ray.intersectObjects(pens.map(e => e.root),true)[0];
    const entry = hit && pens.find(e => e.root.getObjectById(hit.object.id));
    return entry && action(entry,rebuild);
  }
  return { add, reset, tick, pick, nearby, edit(on) {
    editing = on;
    for (const h of flock) h.node.visible = !on;
  } };
}
