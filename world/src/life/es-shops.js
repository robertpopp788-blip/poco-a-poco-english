import { shopLife } from "./shop-life.js";
import {
  BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, Group,
  Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Vector3
} from "three";

// Centers and yaw from casa() in village_es.py. These are scenery, separate from the lesson market.
export const shops = {
  panaderia: { at: [-7.68, 2.86, -.08], title: "Panadería", ink: "#a73c28",
    goods: ["bread", "oven", "ember", "basket0", "basket2"] },
  floreria: { at: [-7.7, -3.35, .25], title: "Florería", ink: "#076757",
    goods: ["roses", "marigolds", "sunflowers", "bouquet"] },
  boutique: { at: [16.48, -3.49, -.12], title: "Boutique", ink: "#793e83",
    goods: ["dresses", "mirror", "fitting", "millinery"] },
  // Canal-facing house east of the stalls, outside the Word Market card's range.
  mercado: { at: [22.54, 10.79, -.31], title: "Mercado del Sol", ink: "#25528a",
    goods: ["oranges", "limes", "spices", "chiles", "star0", "star2"] }
};
export const hours = s => s.opens + ":00 – " + s.closes + ":00";

// One batch of shutters per closed shop. Cover the glow baked into the village's window shader.
function shutters(id) {
  const blueTrim = id === "panaderia" || id === "mercado";
  const vertices = [];
  function panel(x, z, w, h, side = 0, bottom = .79) {
    const at = (u,v) => side ? [side*z,v,u] : [x+u,v,z];
    const a = at(-w/2,bottom), b = at(w/2,bottom), c = at(w/2,h), d = at(-w/2,h);
    vertices.push(...a,...b,...c,...a,...c,...d);
  }
  for (const s of [-1,1]) {
    panel(s*1.22, 1.65, .78, 1.83);
    if (blueTrim) panel(0, 1.98, 1.11, 2.18, s);
  }
  // Blue doors and the bakery valance share the village's glass paint.
  if (blueTrim) panel(0, 1.68, .99, 1.87, 0, .09);
  if (id === "panaderia") {
    for (let j = 0; j < 11; j += 2) panel(-1.818+j*.364, 2.35, .369, 1.948, 0, 1.805);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  return new Mesh(geometry, new MeshBasicMaterial({ color: 0x302243, side: DoubleSide }));
}

function storefront(ctx, id, select) {
  const { at: [x,z,yaw], title, ink } = shops[id];
  const facade = new Group();
  facade.name = "door_" + id;
  facade.position.set(x, 0, z);
  facade.rotation.y = yaw;
  const step = new Vector3(0,0,2.78).applyAxisAngle(facade.up,yaw).add(facade.position);
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 160;
  const paint = canvas.getContext("2d"), map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const sign = new Mesh(new PlaneGeometry(3.38, 1.06), new MeshBasicMaterial({ map }));
  const dark = shutters(id);
  sign.position.set(0, 2.58, id === "mercado" ? 2.08 : id === "panaderia" ? 2 : 1.75);
  const door = new Mesh(new PlaneGeometry(1.35, 2), new MeshBasicMaterial({ visible: false }));
  door.position.set(0,1,1.74);
  facade.add(door, sign, dark);
  ctx.root.add(facade);
  let last, untag;
  function update(info) {
    if (info.open === last) return;
    last = info.open;
    dark.visible = !last;
    const state = last ? hours(info) : ctx.two("Closed","Cerrado");
    const color = last ? ink : "#35304c";
    paint.fillStyle = "#fff0c9"; paint.fillRect(0,0,512,160);
    paint.fillStyle = color; paint.fillRect(7,7,498,146);
    paint.fillStyle = "#fff8de"; paint.textAlign = "center";
    paint.font = "bold 68px Georgia"; paint.fillText(title,256,78,466);
    paint.font = "bold 43px sans-serif"; paint.fillText(state,256,135,460);
    for (const x of [38,474]) {
      paint.save(); paint.translate(x,109); paint.rotate(Math.PI/4);
      paint.fillStyle = last ? "#ffcb50" : "#b4b2ce"; paint.fillRect(-10,-10,20,20);
      paint.restore();
    }
    map.needsUpdate = true;
    untag?.();
    untag = ctx.tap(facade, () => select(id, step), title + " · " + (last ? ctx.two("Enter","Entrar") : state),
      { height: 3.9, range: 5.65 });
  }
  return { update, dispose() {
    untag?.();
    facade.removeFromParent();
    map.dispose();
    for (const part of facade.children) { part.geometry.dispose(); part.material.dispose(); }
  } };
}

export function install(ctx) {
  const engine = window.POCO_LIFE_SHOPS;
  if (ctx.island !== "es" || !engine) return;
  const doors = new Map(), life = shopLife(ctx, doors, () => import("./es-room.js"));
  for (const id in shops) doors.set(id, storefront(ctx, id, life.select));
  life.refresh();
  return life;
}
