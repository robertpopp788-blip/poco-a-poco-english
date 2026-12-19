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

export function villageMap(el, layout, places, player, two, travel, nextPlace) {
  const open = document.createElement("button"), dialog = document.createElement("dialog");
  const title = two("Village map", "Mapa del pueblo");
  open.className = "isl-btn";
  open.dataset.mapOpen = "";
  open.title = title;
  open.setAttribute("aria-label", title);
  open.innerHTML = '<svg viewBox="0 0 32 32" width="28" style="display:block;margin:auto" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#b4eeeb" stroke="#326278" stroke-width="2"/><path d="M23 5 12 13 20 19Z" fill="#e15457"/><path d="M9 27 12 13 20 19Z" fill="#326278"/><circle cx="16" cy="16" r="2" fill="white"/></svg>';
  el.querySelector(".isl-zoom").append(open);
  const radius = layout.coast + 6;
  const pct = v => (50 + v * 50 / radius).toFixed(2) + "%";
  const keys = [...Object.keys(places), "boat"];
  const names = keys.map(k => k === "boat" ? "Ecocat" : places[k].name);
  const colors = ["#ba4756", "#3565b0", "#7d51a9", "#17765f", "#ac5a2b", "#24617a"];
  const coast = layout.bounds ? `polygon points="${layout.bounds.join(" ")}"` : `circle r="${layout.radius}"`;
  dialog.className = "village-map";
  dialog.setAttribute("aria-label", title);
  dialog.innerHTML = `<style>
    .village-map{width:min(94vw,390px);max-height:92dvh;box-sizing:border-box;padding:16px;background:#fffaef;border:3px solid white;border-radius:26px;color:#573e42;box-shadow:0 10px 45px #17305448;margin:auto}
    .village-map::backdrop{background:#14355366}
    .village-map header{font-weight:800;display:flex;align-items:center;justify-content:space-between}
    .village-map button{font:inherit;font-weight:700;border:none;color:inherit;cursor:pointer}
    .village-map header button{border-radius:50%;width:34px;height:34px;font-size:22px;background:#f5e4cf}
    .village-plan{position:relative;margin:10px auto;width:min(100%,43dvh);aspect-ratio:1;background:#96dfeb;border-radius:20px;overflow:hidden}
    .village-plan button,.village-map i{display:grid;place-items:center;border:2px solid white;background:var(--ink);color:white;font-style:normal;border-radius:50%;box-shadow:0 2px 3px #36415142}
    .village-plan button,.village-plan span{position:absolute;transform:translate(-50%,-50%);width:36px;height:36px}
    .village-plan span{background:#134a65;border:3px solid white;box-shadow:0 0 0 5px #24739855;border-radius:50%;width:14px;height:14px;pointer-events:none}
    .village-map nav{display:grid;grid-template-columns:1fr 1fr;gap:6px}
    .village-map nav button{background:#f6ebda;border-radius:14px;text-align:left;display:flex;gap:6px;align-items:center;padding:6px;min-height:44px;font-size:14px}
    .village-map i{width:25px;height:25px;flex:none}
    .village-map nav button[aria-current=true]{background:#ffe29c}
    .village-plan button[aria-current=true]{outline:3px solid #ffbd3d}
    .village-plan button[aria-current=true]::before{content:"";position:absolute;top:-19px;right:-9px;width:21px;height:21px;background:#ffe06b;clip-path:polygon(50% 0,62% 34%,100% 37%,70% 60%,80% 100%,50% 79%,20% 100%,30% 60%,0 37%,38% 34%)}
    .village-map p{font-size:13px;text-align:center;margin:10px 0}
    .village-map button:hover{filter:brightness(.94)}
  </style>
  <header>${title}<button aria-label="Close">×</button></header>
  <div class="village-plan">
    <svg viewBox="${-radius} ${-radius} ${radius*2} ${radius*2}" aria-hidden="true">
      <${coast} fill="#9dd184" stroke="#ffdc99" stroke-width="2"/>
      <g fill="none" stroke="#fff1c9" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">
      ${(layout.streets || []).map(line => `<polyline points="${line.join(" ")}"/>`).join("")}</g>
      <polyline points="${layout.dock.join(" ")}" stroke="#a76c4c" stroke-width="2"/>
    </svg>
    ${keys.map((k,i) => {
      const [x,z] = k === "boat" ? layout.dock[1] : layout.buildings[places[k].bld || k].pos;
      return `<button data-trip="${k}" aria-label="${names[i]}" style="--ink:${colors[i]};left:${pct(x)};top:${pct(z)}">${i+1}</button>`;
    }).join("")}
    <span></span>
  </div>
  <p>${two("Tap a stop to run there", "Toca un lugar para ir corriendo")}</p>
  <nav>${keys.map((k,i)=>`<button data-trip="${k}"><i style="--ink:${colors[i]}">${i+1}</i>${names[i]}</button>`).join("")}</nav>`;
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
  return dialog;
}

