import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Vector3 } from "three";
import { shopLife } from "./shop-life.js";

// The village meshes batch whole streets. Locate the striped houses in village_en.py
// and the market/old town facades in village_geo.py, then snap approaches to free spots.
const facades = {
  cafe: [5.5, -8], hardware: [-9, 5], furniture: [-6, 13], petshop: [9, 5],
  souvenirs: [9.81, -4.43, -.15], maps: [6.1, -13.85, .03]
};

export function install(ctx) {
  const shops = window.POCO_LIFE_SHOPS;
  if (!shops || !["en", "geo"].includes(ctx.island)) return;
  const { two, root } = ctx;
  const doors = new Map(), box = new BoxGeometry(), glass = new MeshBasicMaterial({ visible: false });
  const spots = [...ctx.spots("sidewalk"), ...ctx.spots("street"), ...ctx.spots("field")];
  const life = shopLife(ctx, doors, () => import("./en-room.js"), () => { box.dispose(); glass.dispose(); });
  for (const shop of shops.list(ctx.island)) {
    if (!facades[shop.id]) continue;
    const [x, z, angle = 0] = facades[shop.id];
    const forward = new Vector3(Math.sin(angle), 0, Math.cos(angle));
    const center = new Vector3(x, 0, z);
    const threshold = center.clone().addScaledVector(forward, 2.8);
    const near = spots.filter(p => p.distanceToSquared(threshold) < 3.24 && p.distanceTo(center) > 2.4);
    const at = near.sort((a,b) => a.distanceToSquared(threshold)-b.distanceToSquared(threshold))[0]
      || (ctx.clear(threshold.x, threshold.z) && threshold);
    if (!at) continue;
    const door = new Group();
    door.name = "shopDoor_" + shop.id;
    door.position.copy(center).addScaledVector(forward, ctx.island === "en" ? 1.66 : 1.44);
    door.rotation.y = angle;
    const hit = new Mesh(box, glass), lamp = new Mesh(box, new MeshBasicMaterial());
    hit.scale.set(2.7, 2.6, 1.8);
    hit.position.y = 1.3;
    lamp.scale.set(.56, .17, .08);
    // The scalloped awning would hide a lamp flush with an English door.
    if (ctx.island === "en") lamp.position.set(0, 1.93, .81);
    else lamp.position.set(0, 1.77, .04);
    door.add(hit, lamp);
    root.add(door);
    let current, unregister;
    function update({ open }) {
      if (current === open) return;
      current = open;
      unregister?.();
      lamp.material.color.set(open ? 0xffdd69 : 0x694568);
      const label = two(shop.en, shop.es) + " · " + (open ? two("Enter", "Entrar") : two("Closed", "Cerrado"));
      unregister = ctx.tap(door, () => life.select(shop.id, at, door), label, { height: 3, range: 7.5 });
    }
    doors.set(shop.id, { update, dispose() {
      unregister();
      door.removeFromParent();
      lamp.material.dispose();
    } });
    update(shop);
  }
  return life;
}
