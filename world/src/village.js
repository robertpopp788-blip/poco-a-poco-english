import { Box3, Vector3 } from "three";

// A single draw per painted neighbourhood. Once at load, calculate bounds
// even for Blender batches whose object origin is the middle of the island.
export function scenery(world, sun, reduce) {
  const batches = [], center = new Vector3(), size = new Vector3();
  for (const node of world.children) {
    const idle = node.name.startsWith("idle_"), detail = node.name.startsWith("detail_");
    if (!idle && !detail && !/^(chunk_|bld_|dock|boat|guide)/.test(node.name)) continue;
    const box = new Box3().setFromObject(node);
    box.getCenter(center);
    const meshes = [];
    node.traverse(o => { if (o.castShadow) meshes.push(o); });
    batches.push({ node, idle, y: node.position.y, yaw: node.rotation.y, meshes,
      x: center.x, z: center.z, radius: box.getSize(size).length() / 2,
      range: detail ? 12 : idle ? 17 : 32 });
  }
  return (p, zoom, t, sailing) => {
    // Track the player in discrete steps so stationary shadows stay stable.
    const x = Math.round(p.x / 4) * 4, z = Math.round(p.z / 4) * 4;
    sun.target.position.set(x, 0, z);
    sun.position.set(x - 9, 20, z + 12);
    for (const b of batches) {
      const d = Math.hypot(b.x - p.x, b.z - p.z) - b.radius;
      b.node.visible = d < b.range * Math.max(1, zoom) || (sailing && b.node.name === "boat");
      if (!b.node.visible) continue;
      for (const m of b.meshes) m.castShadow = d < 16;
      if (b.idle && !reduce) {
        const phase = t * 2 + b.x;
        b.node.position.y = b.y + .105 * Math.max(0, Math.sin(phase)) ** 5;
        b.node.rotation.y = b.yaw + .28 * Math.sin(phase * .6);
      }
    }
  };
}

export function villageMap(el, layout, places, player, api, travel, nextPlace) {
  const { two, bilingual } = api;
  const open = document.createElement("button"), dialog = document.createElement("dialog");
  const title = two("Village map", "Mapa del pueblo");
  open.className = "isl-compass";
  open.type = "button";
  open.setAttribute("aria-haspopup", "dialog");
  open.dataset.mapOpen = "";
  open.title = title;
  open.setAttribute("aria-label", title);
  open.innerHTML = '<svg viewBox="0 0 32 32" width="28" style="display:block;margin:auto" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#b4eeeb" stroke="#326278" stroke-width="2"/><path d="M23 5 12 13 20 19Z" fill="#e15457"/><path d="M9 27 12 13 20 19Z" fill="#326278"/><circle cx="16" cy="16" r="2" fill="white"/></svg>';
  open.insertAdjacentHTML("beforeend", bilingual ? "<span>Map<small>Mapa</small></span>" : "<span>Map</span>");
  const bar = el.querySelector(".isle-tools");
  function moveCompass(header) {
    if (header) header.append(open);
    else bar.querySelector('[data-eco="missions"]').before(open);
  }
  moveCompass();

  // Hold/double tap and Shift still work. This alternative also works one-handed.
  const run = document.createElement("button");
  run.type = "button";
  run.className = "village-run";
  run.setAttribute("aria-pressed", "false");
  run.textContent = two("Always run", "Correr siempre");
  run.onclick = () => run.setAttribute("aria-pressed", String(run.getAttribute("aria-pressed") !== "true"));
  bar.querySelector(".isle-more").append(run);

  const radius = layout.coast + 6;
  const pct = v => (50 + v * 50 / radius).toFixed(2) + "%";
  const keys = [...Object.keys(places), "boat"];
  const names = keys.map(k => k === "boat" ? "Ecocat" : places[k].name);
  const colors = ["#ba4756", "#3565b0", "#7d51a9", "#17765f", "#ac5a2b", "#24617a"];
  const coast = layout.bounds ? `polygon points="${layout.bounds.join(" ")}"` : `circle r="${layout.radius}"`;
  dialog.className = "village-map";
  dialog.setAttribute("aria-label", title);
  dialog.innerHTML = `<header>${title}<button aria-label="${two("Close", "Cerrar")}">×</button></header>
  <div class="village-plan">
    <svg viewBox="${-radius} ${-radius} ${radius*2} ${radius*2}" aria-hidden="true">
      <${coast} fill="#9dd184" stroke="#ffdc99" stroke-width="2"/>
      <g fill="none" stroke="#fff1c9" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">
      ${(layout.streets || []).map(line => `<polyline points="${line.join(" ")}"/>`).join("")}</g>
      <polyline points="${layout.dock.join(" ")}" stroke="#a76c4c" stroke-width="2"/>
    </svg>
    ${keys.map((k,i) => {
      const [x,z] = k === "boat" ? layout.dock[1] : layout.buildings[places[k].bld || k].pos;
      return `<button data-trip="${k}" aria-label="${names[i]}" style="--stop:${colors[i]};--x:${pct(x)};--y:${pct(z)}">${i+1}</button>`;
    }).join("")}
    <span></span>
  </div>
  <p>${two("Tap a stop to run there", "Toca un lugar para ir corriendo")}</p>
  <nav>${keys.map((k,i)=>`<button data-trip="${k}"><i style="--stop:${colors[i]}">${i+1}</i>${names[i]}</button>`).join("")}</nav>`;
  el.append(dialog);
  const dot = dialog.querySelector("span");
  open.onclick = () => {
    dot.style.left = pct(player.position.x);
    dot.style.top = pct(player.position.z);
    for (const b of dialog.querySelectorAll("[data-trip]"))
      b.setAttribute("aria-current", String(b.dataset.trip === nextPlace()));
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  dialog.onclick = e => {
    const b = e.target.closest("button");
    if (!b && e.target !== dialog) return;
    dialog.close();
    if (b?.dataset.trip) travel(b.dataset.trip);
  };
  return { dialog, moveCompass, get open() { return dialog.open; }, get run() { return run.getAttribute("aria-pressed") === "true"; } };
}

