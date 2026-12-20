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
  const active = [];
  let lastX, lastZ, lastZoom, lastTrip, lastNight;
  return (p, zoom, t, sailing, night) => {
    if (p.x !== lastX || p.z !== lastZ || zoom !== lastZoom || sailing !== lastTrip || night !== lastNight) {
      lastX = p.x; lastZ = p.z; lastZoom = zoom; lastTrip = sailing; lastNight = night;
      sun.target.position.set(Math.round(p.x / 4) * 4, 0, Math.round(p.z / 4) * 4);
      active.length = 0;
      for (const b of batches) {
        const d = Math.hypot(b.x - p.x, b.z - p.z) - b.radius;
        b.node.visible = (d < b.range * Math.max(1, zoom) || !!sailing && b.node.name === "boat")
          && !(night && b.node.name.startsWith("idle_gull"));
        if (!b.node.visible) continue;
        for (const m of b.meshes) m.castShadow = d < 16;
        if (b.idle && !reduce) active.push(b);
      }
    }
    for (const b of active) {
      const phase = t * 2 + b.x;
      b.node.position.y = b.y + .105 * Math.max(0, Math.sin(phase)) ** 5;
      b.node.rotation.y = b.yaw + .28 * Math.sin(phase * .6);
    }
  };
}

export function villageMap(tools, layout, places, player, api, travel, nextPlace) {
  const { two } = api;
  const open = tools.app("map"), dialog = document.createElement("section");
  const title = two("Island map", "Mapa de la isla");
  open.dataset.mapOpen = "";
  const shortcut = document.createElement("button");
  shortcut.className = "isl-compass";
  shortcut.type = "button";
  shortcut.setAttribute("aria-label", title);
  shortcut.append(open.querySelector("svg").cloneNode(true));
  function moveCompass(header) {
    if (header) header.append(shortcut);
    else shortcut.remove();
  }

  const run = document.createElement("button");
  run.type = "button";
  run.className = "village-run";
  run.setAttribute("aria-pressed", "false");
  run.textContent = two("Always run", "Correr siempre");
  run.onclick = () => run.setAttribute("aria-pressed", String(run.getAttribute("aria-pressed") !== "true"));

  const radius = Math.max((layout.coast || layout.radius) + 6, layout.dock[1][1] + 1);
  const pct = v => (50 + v * 50 / radius).toFixed(2) + "%";
  const keys = layout.tiers ? ["cottage", "boat"] : [...Object.keys(places), "boat"];
  const names = keys.map(k => k === "boat" ? "Ecocat" : k === "cottage" ? two("House", "Casa") : places[k].name);
  const colors = ["#ba4756", "#3565b0", "#7d51a9", "#17765f", "#ac5a2b", "#24617a"];
  const coast = layout.bounds ? `polygon points="${layout.bounds.join(" ")}"` : `circle r="${layout.radius}"`;
  dialog.className = "village-map phone-view";
  dialog.hidden = true;
  dialog.setAttribute("aria-label", title);
  dialog.innerHTML = `<div class="village-plan">
    <svg viewBox="${-radius} ${-radius} ${radius*2} ${radius*2}" aria-hidden="true">
      <${coast} fill="#9dd184" stroke="#ffdc99" stroke-width="2"/>
      <g fill="none" stroke="#fff1c9" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">
      ${(layout.streets || []).map(line => `<polyline points="${line.join(" ")}"/>`).join("")}</g>
      <polyline points="${layout.dock.join(" ")}" stroke="#a76c4c" stroke-width="2"/>
    </svg>
    ${keys.map((k,i) => {
      const [x,z] = k === "boat" ? layout.dock[1] : k === "cottage" ? [0, -2.5] : layout.buildings[places[k].bld || k].pos;
      return `<button data-trip="${k}" aria-label="${names[i]}" style="--stop:${colors[i]};--x:${pct(x)};--y:${pct(z)}">${i+1}</button>`;
    }).join("")}
    <span></span>
  </div>
  <p>${two("Choose a stop", "Elige un lugar")}</p>
  <nav>${keys.map((k,i)=>`<button data-trip="${k}"><i style="--stop:${colors[i]}">${i+1}</i>${names[i]}</button>`).join("")}</nav>`;
  if (layout.coast) dialog.append(run);
  const dot = dialog.querySelector("span");
  open.onclick = shortcut.onclick = () => {
    dot.style.left = pct(player.position.x);
    dot.style.top = pct(player.position.z);
    for (const b of dialog.querySelectorAll("[data-trip]"))
      b.setAttribute("aria-current", String(b.dataset.trip === nextPlace()));
    tools.panel(dialog, open, title);
    dialog.scrollTop = 0;
  };
  dialog.onclick = e => {
    const b = e.target.closest("[data-trip]");
    if (!b) return;
    tools.close();
    travel(b.dataset.trip);
  };
  return { moveCompass, get run() { return run.getAttribute("aria-pressed") === "true"; } };
}
