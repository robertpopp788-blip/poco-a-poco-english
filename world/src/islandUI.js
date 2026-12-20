import { Group, Mesh, MeshBasicMaterial, Plane, RingGeometry, Vector3 } from "three";
import { islandBar } from "./phone.js";

const button = (id, label) => `<button data-eco="${id}" type="button"><span>${label}</span></button>`;

const plane = new Plane(new Vector3(0, 1, 0), 0);
const snap = x => Math.round(x * 2) / 2;

export function islandUI({ el, api, eco, visit, scene, furniture, catalog, map, pause, resume }) {
  const { two } = api;
  let room;
  function space(next) {
    ({ furniture, map, room } = next);
  }
  const tools = islandBar({ el, api, eco, visit, decorate: () => open() });
  const drawer = document.createElement("div");
  drawer.className = "isle-drawer"; drawer.hidden = true;
  el.append(drawer);
  const focus = new Vector3(), point = new Vector3(), start = new Vector3();
  const ghost = new Group(), tint = new MeshBasicMaterial({ transparent: true, opacity: 0.67, depthWrite: false });
  const ring = new Mesh(new RingGeometry(0.89, 1, 48), new MeshBasicMaterial({ depthTest: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.09; ring.renderOrder = 2;
  let selected, original, valid, drag = false;
  const available = def => (eco.inv?.[def.id] || 0) - furniture.entries.filter(e => e.def === def).length;
  function list() {
    if (original) original.root.visible = true;
    selected = original = null; ghost.removeFromParent(); ghost.clear();
    const items = Array.from(catalog.values()).filter(d => (d.cat === "home") === !!room && (d.r || d.finish) && available(d) > 0);
    drawer.innerHTML = `<div class="isle-row"><strong>${two("Decorate", "Decorar")}</strong>${button("done", two("Done", "Listo"))}</div>
      <p>${two("Drag the map or tap an item", "Arrastra el mapa o toca un objeto")}</p>
      <div class="isle-stock">${items.map(d => button(d.id, `<img width="40" height="40" src="art/items/${d.id}.png" alt="">${two(d.en, d.es)} <b>${d.finish ? (eco[d.finish] === d.id ? two("Remove", "Quitar") : "") : "×" + available(d)}</b>`)).join("") ||
        two("No spare items", "No hay objetos guardados")}</div>`;
  }
  function move(x, z) {
    const grid = room ? v => Math.round(v*4)/4 : snap;
    x = grid(x); z = grid(z);
    if (selected.hang) {
      const [left, back] = map.rect;
      if (Math.abs(x-left) < Math.abs(z-back)) { x = left; ghost.rotation.y = Math.PI/2; }
      else { z = back; ghost.rotation.y = 0; }
    }
    ghost.position.set(x, selected.hang ? 2.55 : 0, z);
    valid = map.allowed(x, z, selected, original?.item);
    const color = valid ? 0x19ce81 : 0xf63354;
    ring.material.color.set(color); tint.color.set(color);
    drawer.querySelector('[data-eco="place"]').disabled = !valid;
    drawer.querySelector("p").textContent = selected.hang ? two("Tap a clear wall", "Toca una pared libre") : valid ? two("Drag the map, tap to move", "Arrastra el mapa y toca para mover") : two("Tap a clear spot", "Toca un espacio libre");
  }
  function choose(def, entry) {
    if (!def || (def.cat === "home") !== !!room || (!entry && available(def) <= 0)) return;
    if (def.finish) {
      eco[def.finish] = eco[def.finish] === def.id ? null : def.id;
      if (eco[def.finish]) api.note?.("place"); // missions: "place something"
      room.paint(); list(); api.save(); return;
    }
    if (!def.r) return;
    selected = def; original = entry;
    if (entry) entry.root.visible = false;
    drawer.innerHTML = `<strong>${two(def.en, def.es)}</strong><p></p><div class="isle-row">${def.hang ? "" : button("rotate", two("Rotate", "Girar"))}${button("place", two("Place", "Colocar"))}${button("cancel", two("Cancel", "Cancelar"))}${entry ? button("store", two("Put away", "Guardar")) : ""}</div>`;
    const model = furniture.itemModel(def);
    model.traverse(o => { if (o.isMesh) { o.material = tint; o.castShadow = false; } });
    ghost.rotation.y = entry?.root.rotation.y || 0;
    ring.rotation.x = def.hang ? 0 : -Math.PI/2;
    ring.position.set(0, def.hang ? 0 : .09, def.hang ? .3 : 0);
    ring.scale.setScalar(def.r); ghost.add(model, ring); scene.add(ghost);
    if (def.hang && !entry) move(3, map.rect[1]);
    else move(entry?.item.x ?? focus.x, entry?.item.z ?? focus.z);
  }
  function open(id) {
    if (visit) return;
    if (room?.bunks) return window.POCO_JOBS.page();
    pause(); furniture.editing(true);
    focus.set(0, 0, room ? 0 : 1);
    el.classList.add("isle-edit"); drawer.hidden = false;
    list(); if (id) choose(catalog.get(id));
  }
  function close() {
    list(); drawer.hidden = true;
    el.classList.remove("isle-edit"); furniture.editing(false); resume();
  }
  function commit(store) {
    if ((store && !original) || (!store && !valid)) return;
    const placed = room ? eco.indoor : eco.placed;
    if (store) placed.splice(placed.indexOf(original.item), 1);
    else {
      const { x, z } = ghost.position, rot = ghost.rotation.y;
      if (original) Object.assign(original.item, { x, z, rot });
      else { placed.push({ id: selected.id, uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), x, z, rot }); api.note?.("place"); } // missions: "place something"
    }
    original = null; furniture.rebuild(true); list(); api.save();
  }
  drawer.addEventListener("click", e => {
    const action = e.target.closest("button")?.dataset.eco;
    switch (action) {
      case "done": close(); break;
      case "cancel": list(); break;
      case "rotate": ghost.rotation.y = (ghost.rotation.y + Math.PI / 2) % (Math.PI * 2); break;
      case "place": commit(false); break;
      case "store": commit(true); break;
      default: if (!selected) choose(catalog.get(action));
    }
  });
  function pick(ray) {
    if (selected?.hang) {
      const hit = ray.intersectObject(room.root.getObjectByName("woodwork"), true)[0];
      if (hit) move(hit.point.x, hit.point.z);
      return;
    }
    if (!ray.ray.intersectPlane(plane, point)) return;
    if (selected) return move(point.x, point.z);
    const entries = furniture.entries;
    const hit = ray.intersectObjects(entries.map(e => e.root), true)[0];
    const entry = entries.find(e => hit && e.root.getObjectById(hit.object.id)) ||
      entries.find(e => point.distanceTo(e.root.position) < Math.max(0.6, e.def.r));
    if (entry) choose(entry.def, entry);
  }
  function pan(ray, begin) {
    if (begin) {
      drag = !!ray.ray.intersectPlane(plane, start);
      if (!room) start.sub(ray.ray.origin);
      return;
    }
    if (!drag || !ray.ray.intersectPlane(plane, point)) return;
    if (room) {
      focus.x = Math.max(-5, Math.min(5, focus.x + start.x - point.x));
      focus.z = Math.max(-4.5, Math.min(4.5, focus.z + start.z - point.z));
      return;
    }
    point.sub(ray.ray.origin);
    const limit = map.radius + 1;
    focus.x = Math.max(-limit, Math.min(limit, focus.x + start.x - point.x));
    focus.z = Math.max(-limit, Math.min(limit, focus.z + start.z - point.z));
    start.copy(point);
  }
  return { open, pick, pan, focus, space, tools, get height() { return drawer.offsetHeight; }, get editing() { return !drawer.hidden; } };
}
