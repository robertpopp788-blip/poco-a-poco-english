import { Box3, BoxGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial } from "three";

const reactions = {
  life_bug_case: ["Flutter, flutter!", "¡Aletea, aletea!"],
  life_shell_lamp: ["A little glow from the sea.", "Un brillito del mar."],
  life_fossil_bust: ["Even a fossil can nod.", "Hasta un fósil puede decir que sí."],
  life_fish_tank: ["Catch that bubble!", "¡Atrapa esa burbuja!"],
  life_ship_wheel: ["Full speed ahead!", "¡A toda máquina!"],
  life_museum_bench: ["A soft spot to rest.", "Un lugar suavecito para descansar."],
  life_owl_statue: ["Alba is keeping watch.", "Alba está de guardia."]
};

export async function install(ctx) {
  if (!["home", "tavern"].includes(ctx.island) || !ctx.furniture) return;
  const { entries } = ctx.furniture;
  const ownsPrize = Object.keys(reactions).some(id => ctx.api.eco?.inv?.[id]);
  if (!ownsPrize && !entries.some(e => e.def.cat === "museum")) return;
  const asset = await ctx.load("life/collect-decor.glb");
  if (ctx.signal.aborted) return;
  const shape = new BoxGeometry(), invisible = new MeshBasicMaterial({visible:false});
  const paint = new MeshLambertMaterial({vertexColors:true});
  const shell = paint.clone();
  const bindings = [];
  let first, count, dismiss, lit = false;

  function model(id, tint) {
    const copy = asset.scene.getObjectByName("item_" + id).clone();
    copy.traverse(o => {
      if (!o.isMesh) return;
      o.material = tint || (o.name === "life_shell_lamp_anim" ? shell : paint);
      o.castShadow = o.receiveShadow = !tint;
    });
    return copy;
  }

  // The editor builds its own ghost outside the furniture group. Swap only
  // the fallback mesh, keeping the editor's placement ring and validity tint.
  function preview(ghost) {
    const holder = ghost.children[0], fallback = holder?.children[0];
    if (!fallback?.name.endsWith("_anim")) return;
    const id = fallback.name.slice(0, -5);
    if (!Object.hasOwn(reactions, id)) return;
    const tint = fallback.children[0]?.material;
    holder.clear().add(model(id, tint));
  }
  const added = e => preview(e.child);
  ctx.scene.addEventListener("childadded", added);
  // "Place on the island" can have opened a preview before the GLB arrived.
  for (const child of ctx.scene.children) preview(child);

  function unbind() {
    dismiss?.();
    dismiss = null;
    for (const b of bindings) {
      b.off();
      b.target.removeFromParent();
    }
    bindings.length = 0;
  }
  function bind() {
    unbind();
    first = entries[0];
    count = entries.length;
    for (const entry of entries) {
      const {root, def:{id}} = entry;
      if (!Object.hasOwn(reactions, id)) continue;
      const item = model(id);
      const bounds = new Box3().setFromObject(item).expandByScalar(.045);
      // Keep the furnish engine's root, collider, rotation and storage identity.
      root.clear().add(item);
      const anim = entry.anim = item.getObjectByName(id + "_anim");
      const target = new Mesh(shape, invisible);
      target.name = "tap_" + id;
      bounds.getSize(target.scale);
      bounds.getCenter(target.position).applyQuaternion(root.quaternion).add(root.position);
      target.quaternion.copy(root.quaternion);
      target.userData.lifeHeight = target.scale.y/2 + .3;
      ctx.root.add(target);
      const b = {id, target, anim, rest:anim.position.clone(), time:0};
      b.off = ctx.tap(target, () => {
        if (ctx.paused) return false;
        b.time = 1;
        if (id === "life_shell_lamp") {
          lit = !lit;
          shell.emissive.setHex(lit ? 0xff9244 : 0);
        }
        ctx.sound(id === "life_fish_tank" ? "splash" : id === "life_shell_lamp" ? "toggle" : "tap");
        dismiss?.();
        dismiss = ctx.say(target, ctx.two(...reactions[id]), 2200);
      });
      bindings.push(b);
    }
  }
  bind();
  return {
    tick(dt) {
      // A placement, rotation, removal or friend update rebuilds all entries.
      if (count !== entries.length || first !== entries[0]) bind();
      if (ctx.reduce) return;
      for (const b of bindings) {
        if (b.time <= 0) continue;
        b.time = Math.max(0, b.time - dt);
        const a = b.anim, phase = (1-b.time)*Math.PI, arc = Math.sin(phase);
        switch (b.id) {
          case "life_bug_case": a.scale.x = 1 - .35*arc*Math.sin(phase*5)**2; break;
          case "life_shell_lamp": a.scale.setScalar(1 + arc*.12); break;
          case "life_fossil_bust": a.rotation.x = .32*arc*Math.sin(phase*4); break;
          case "life_fish_tank":
            a.position.x = b.rest.x + .24*Math.sin(phase*2);
            a.position.y = b.rest.y + .084*arc;
            break;
          case "life_ship_wheel": a.rotation.z = -2*phase; break;
          case "life_museum_bench": a.scale.y = 1 - .43*arc*Math.sin(phase*3)**2; break;
          case "life_owl_statue": a.rotation.y = .75*arc*Math.sin(phase*2); break;
        }
      }
    },
    dispose() {
      ctx.scene.removeEventListener("childadded", added);
      unbind();
      shape.dispose();
      invisible.dispose();
      shell.dispose();
      paint.dispose();
    }
  };
}
