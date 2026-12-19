import { CanvasTexture, Group, Sprite, SpriteMaterial, SRGBColorSpace, Vector3 } from "three";

const tint = { white: "#fffaf2", brown: "#b77246", gold: "#ffcb41" };
const sizes = { chicken: 1.28, duck: 1.15, rabbit: .85, cow: 1.45, sheep: 1.16, goat: 1.11, pig: 1.08, bee: .85 };

// A little painted sign, or a thought bubble with a downturned mouth.
function sign(days, urgent) {
  const sad = days == null, c = document.createElement("canvas");
  c.width = sad ? 96 : 160; c.height = 96;
  const ctx = c.getContext("2d");
  ctx.fillStyle = urgent ? "#ffdf96" : "#fffaf0";
  ctx.strokeStyle = "#804d3c"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(5, 5, c.width-10, 73, 35); ctx.fill(); ctx.stroke();
  if (sad) {
    ctx.fillStyle = "#663645";
    for (const x of [32,64]) { ctx.beginPath(); ctx.arc(x,33,6,0,7); ctx.fill(); }
    ctx.beginPath(); ctx.arc(48,67,16,-2.7,-.45); ctx.stroke();
    ctx.beginPath(); ctx.arc(28,87,7,0,7); ctx.fillStyle = "white"; ctx.fill();
  } else {
    ctx.fillStyle = "#539664";
    ctx.beginPath(); ctx.ellipse(34,40,13,23,.56,0,7); ctx.fill();
    ctx.fillStyle = "#603642"; ctx.font = "bold 54px sans-serif";
    ctx.fillText(days + "d",61,60);
  }
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  const badge = new Sprite(new SpriteMaterial({ map, depthWrite: false }));
  badge.scale.set(sad ? .78 : 1.12, sad ? .78 : .67, 1);
  return badge;
}

export function farmScene({ group, model, map, eco, visit, dye, pastel, ball, reduce }) {
  const flock = [], pens = [], signs = [];
  const defs = window.ISLAND_CATALOG.items.filter(it => it.animal);
  let editing = false;
  function attach(node, badge, y) {
    node.add(badge); badge.position.y = y;
    signs.push(badge);
  }
  function reset() {
    for (const o of signs) { o.material.map.dispose(); o.material.dispose(); }
    signs.length = flock.length = pens.length = 0;
  }
  function wander(h, first) {
    h.wait = 2 + Math.random()*3;
    const pos = h.node.position;
    h.target.copy(pos);
    for (let j = 0; j < 36; j++) {
      const a = (Math.random()-.5)*(j < 12 ? 1.76 : j < 23 ? 3.2 : 6.28) + h.root.rotation.y;
      const r = h.r + .45 + Math.random()*1.16;
      const x = h.root.position.x + r*Math.sin(a), z = h.root.position.z + r*Math.cos(a);
      if (!map.clear(x,z) || flock.some(o => o !== h && Math.hypot(x-o.target.x,z-o.target.z) < .9)) continue;
      h.target.set(x,0,z);
      if (first) { pos.copy(h.target); if (h.kind === "bee") pos.y = .79; }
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
      if (animals.length) attach(root, sign(window.POCO_FARM.days(p), window.POCO_FARM.hungry(p)), id === "coop" || id === "barn" ? 2.3 : 1.86);
    }
    animals.slice(0,it.max).forEach((a,i) => {
      const kind = it.animal, node = model("item_" + kind) || new Group();
      if (kind === "chicken") dye(node, m => m.name === "m#fff4df" || m.color.getHexString() === "fff4df", tint[a.color] || tint.white);
      if (!node.children.length && !node.isMesh) node.add(pastel(ball, tint.white, 0,.31,0,.27,.31,.33));
      node.scale.setScalar(sizes[kind]);
      const head = node.getObjectByName(kind + "_anim");
      const h = { node, kind, root, id, head, r: def.r, target: new Vector3(), phase: i*3.9 + root.position.x, bounce: 0 };
      node.position.copy(root.position);
      node.rotation.y = Math.random() - .5;
      node.rotation.x = -.12;
      if (a.hunger) attach(node, sign(null, a.hunger >= 2), kind === "chicken" ? 1.1 : 1.52);
      wander(h, true);
      group.add(node); flock.push(h);
    });
  }
  function tick(t, dt) {
    if (editing || reduce) return;
    for (const h of flock) {
      const { node, head, kind, target } = h, pos = node.position, phase = t+h.phase;
      if ((h.wait -= dt) <= 0) wander(h, false);
      const dx = target.x-pos.x, dz = target.z-pos.z, d = Math.hypot(dx,dz);
      const walking = d > .035, sleep = !walking && Math.sin(phase*.39) > .84;
      const wave = Math.abs(Math.sin(phase*7));
      if (walking) {
        node.rotation.y = Math.atan2(dx,dz);
        const k = Math.min(1, dt*.69/d);
        if (map.clear(pos.x+dx*k,pos.z+dz*k)) { pos.x += dx*k; pos.z += dz*k; }
        else h.wait = 0;
      }
      pos.y = kind === "bee" ? .79+.13*Math.sin(phase*4) : walking ? wave*(kind === "rabbit" ? .24 : .042) : 0;
      if (h.bounce > 0) { h.bounce -= dt; pos.y += Math.abs(Math.sin(h.bounce*8))*.37; }
      node.rotation.x = walking ? 0 : -.12;
      node.rotation.z = walking ? Math.sin(phase*7)*.07 : 0;
      node.scale.y = sizes[kind]*(sleep ? .78+.03*Math.sin(phase*3) : 1);
      if (head) head.rotation.x = kind === "bee" ? .45*Math.sin(phase*27) :
        sleep ? .42 : walking ? -.09 : -.15 + Math.max(0,Math.sin(phase*(kind === "chicken" ? 8 : 3))-.32)*1.12;
    }
  }
  function pick(ray, rebuild) {
    if (visit || !window.POCO_SHOP || !pens.length) return false;
    const hit = ray.intersectObjects(pens.map(e => e.root),true)[0];
    const entry = hit && pens.find(e => e.root.getObjectById(hit.object.id));
    if (!entry) return false;
    window.POCO_SHOP.pen(entry.def.id, (id, fed) => {
      if (!fed) rebuild();
      if (fed) for (const h of flock) if (h.id === id) h.bounce = 1.57;
      window.POCO_SHOP.warning(document.querySelector("#isl"));
    });
    return true;
  }
  return { add, reset, tick, pick, edit(on) {
    editing = on;
    for (const h of flock) h.node.visible = !on;
    for (const o of signs) o.visible = !on;
  } };
}
