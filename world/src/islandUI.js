import { Group, Mesh, MeshBasicMaterial, Plane, RingGeometry, Vector3 } from "three";

const carrot = '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><path d="M17 11Q12 0 17 1Q20 1 19 8Q23 0 26 3Q28 6 21 9Q30 8 26 13L17 12" fill="#429660"/><path d="M3 25Q1 23 10 10C15 3 25 12 19 17Q5 27 3 25" fill="#fa8234" stroke="#d45d21"/><path d="m10 12 3 2m0 5 2 1m-9-2 2 1" stroke="#ffcc81" stroke-width="2" stroke-linecap="round"/></svg>';
const icons = {
  more: "M6 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M13.5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M21 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  farm: "M3 21V10l3-5 6-3 6 3 3 5v11H3ZM8 21v-9h8v9m-8-9 8 9m-8 0 8-9M11 7h2",
  diary: "M5 4a2 2 0 0 1 2-2h12v16H7a2 2 0 0 0 0 4h12M5 4v16m4-12h6m-6 4h4",
  bag: "M5 8h14l2 13H3L5 8Zm4 2V6a3 3 0 0 1 6 0v4",
  wardrobe: "M8 3 2 6l2 5 3-1v11h10V10l3 1 2-5-6-3a4 4 0 0 1-8 0Z",
  pets: "M5 14Q12 4 19 14C24 22 15 20 12 19C9 20 0 22 5 14ZM5 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M23 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  shop: "M4 10v10h16V10M2 10l3-6h14l3 6c-1 3-4 3-5 0-1 3-4 3-5 0-1 3-4 3-5 0-1 3-4 3-5 0M10 20v-5h4v5",
  decorate: "M5 3h14v7H5zM19 6h3v7H12v3M10 16h4v6h-4z",
  friends: "M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 20v-1a7 6 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 7m1 2q6 0 6 6",
  heart: "M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z",
  home: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-5.5h4V20",
  missions: "M5 21V4M5 4h12l-2.5 4.5L17 13H5"
};
const button = (id, label) => `<button data-eco="${id}" type="button">${icons[id] ? `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[id]}"/></svg>` : ""}<span>${label}</span></button>`;

const plane = new Plane(new Vector3(0, 1, 0), 0);
const snap = x => Math.round(x * 2) / 2;

// More and chat share the space above the bar. Only one can be open.
export function islandBar({ el, api, eco, visit, decorate, home }) {
  const { two } = api;
  const bar = document.createElement("nav");
  bar.setAttribute("aria-label", two("Island", "Isla"));
  bar.className = "isle-tools";
  el.append(bar); el.classList.add("isle-bar");
  const tool = (id, en, es) => button(id, api.bilingual ? `${en}<small>${es}</small>` : en);
  bar.innerHTML = visit ? button("heart", two("Leave a heart", "Dejar un corazón")) :
    `<div class="isle-wallet" aria-label="${two("Carrots", "Zanahorias")}">${carrot}<b></b></div>` +
    tool("shop", "Shop", "Tienda") + (decorate ? tool("decorate", "Decorate", "Decorar") : tool("home", "My island", "Mi isla")) +
    tool("missions", "Missions", "Misiones") + tool("more", "More", "Más");
  const more = bar.querySelector('[data-eco="more"]');
  let popup, trigger, walking = false, revealed = false;
  const sheet = document.createElement("div");
  if (!visit) {
    sheet.className = "isle-more";
    sheet.id = "islMore";
    sheet.hidden = true;
    sheet.innerHTML = tool("friends", "Friends", "Amigos") + (api.pets ? tool("pets", "Pets", "Mascotas") : "") +
      tool("farm", "Farm", "Granja") + tool("bag", "My things", "Mis cosas") +
      tool("wardrobe", "Wardrobe", "Ropero") + tool("diary", "Diary", "Diario");
    more.setAttribute("aria-controls", sheet.id);
    more.setAttribute("aria-expanded", "false");
    bar.append(sheet);
    const alerts = document.createElement("div");
    alerts.className = "isle-alerts";
    if (api.petWarning) {
      alerts.innerHTML = button("warning", api.petWarning);
      if (!decorate) alerts.firstElementChild.classList.add("guide-warning");
    }
    bar.append(alerts);
  }
  function close(restore = false) {
    if (!popup) return;
    popup.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (restore) trigger.focus({ preventScroll: true });
    popup = trigger = null;
    el.classList.remove("isle-popup");
  }
  function toggle(panel, opener) {
    const same = popup === panel;
    close();
    if (same) return;
    popup = panel; trigger = opener;
    panel.hidden = false;
    opener.setAttribute("aria-expanded", "true");
    el.classList.add("isle-popup");
    panel.querySelector("button")?.focus({ preventScroll: true });
  }
  function reveal() {
    revealed = walking;
    bar.classList.remove("dim");
  }
  function motion(moving) {
    if (walking === moving) return;
    walking = moving;
    if (!moving) revealed = false;
    bar.classList.toggle("dim", moving && !revealed && !popup);
  }
  el.addEventListener("pointerdown", e => {
    reveal();
    if (popup && !bar.contains(e.target) && !popup.contains(e.target)) close();
  }, true);
  bar.addEventListener("focusin", reveal);
  bar.addEventListener("keydown", e => {
    if (e.key === "Escape" && popup) { close(true); e.stopPropagation(); }
  });
  el.addEventListener("focusout", e => {
    if (popup && e.relatedTarget && !bar.contains(e.relatedTarget) && !popup.contains(e.relatedTarget)) close();
  });
  function refresh() {
    if (!el.isConnected) return removeEventListener("poco:saved", refresh);
    const wallet = bar.querySelector(".isle-wallet b"), missions = bar.querySelector('[data-eco="missions"]');
    if (wallet) wallet.textContent = Number(api.carrots?.() ?? eco?.carrots) || 0;
    if (!missions) return;
    const ready = !!api.dot?.();
    missions.classList.toggle("dot", ready);
    missions.title = ready ? two("A reward is ready", "Hay un premio listo") : "";
  }
  if (!visit) { refresh(); addEventListener("poco:saved", refresh); }
  bar.addEventListener("click", async e => {
    const b = e.target.closest("button");
    if (!b?.dataset.eco || b.disabled || b.dataset.eco === "chat") return;
    if (b === more) return toggle(sheet, b);
    close();
    switch (b.dataset.eco) {
      case "farm": case "bag": case "wardrobe": case "diary": window.POCO_SHOP[b.dataset.eco](); break;
      case "pets": case "warning": api.pets(); break;
      case "shop": api.shop(); break;
      case "friends": api.friends(); break;
      case "missions": api.missions?.(); break;
      case "decorate": decorate?.(); break;
      case "home": home?.(); break;
      case "heart":
        b.disabled = true;
        try {
          const result = visit.heart();
          if (result?.then && !await result) { b.disabled = false; break; }
          b.querySelector("span").textContent = two("Heart left", "Corazón enviado");
        } catch {
          b.disabled = false;
          api.toast(two("Try again", "Inténtalo de nuevo"));
        }
        break;
    }
  });
  return { bar, refresh, toggle, close, motion, get height() { return bar.offsetHeight; } };
}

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
