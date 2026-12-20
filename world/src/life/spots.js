import { Vector3 } from "three";

// Generate only on demand. Recheck live furniture, beds and farm colliders.
export function spots({ layout, map, colliders, tier, furniture }, kind) {
  const out = [];
  const add = (x, z) => {
    if (map.clear(x, z) && !out.some((p) => Math.hypot(p.x - x, p.z - z) < 0.65)) out.push(new Vector3(x, 0, z));
  };
  if (kind === "dock" || kind === "pier") {
    if (layout.dock) {
      const [[x, z], [u, v]] = layout.dock;
      for (let a = 0.6; a < v - z - 0.3; a += 1.3) add(x + ((u - x) * a) / (v - z), z + a);
    }
  } else if (kind === "shore" || kind === "beach") {
    if (layout.rect) return out;
    const bounds = tier?.bounds || layout.bounds;
    if (bounds) for (const [x, z] of bounds) add(0.94 * x, 0.94 * z);
    else
      for (let i = 0; i < 64; i++) {
        const a = (i * Math.PI) / 32,
          r = map.radius - 0.7;
        add(r * Math.sin(a), r * Math.cos(a));
      }
  } else if (kind === "sidewalk" || kind === "street" || kind === "path") {
    for (const road of layout.streets || [layout.trail || []]) {
      for (let i = 1; i < road.length; i++) {
        const [x, z] = road[i - 1],
          dx = road[i][0] - x,
          dz = road[i][1] - z;
        const n = Math.hypot(dx, dz),
          offset = kind === "sidewalk" ? 0.94 : 0;
        for (let d = 0; d < n; d += 2) add(x + (d * dx - offset * dz) / n, z + (d * dz + offset * dx) / n);
      }
    }
  } else if (kind === "bench") {
    for (const { item } of furniture?.entries || [])
      if (item.id === "bench") {
        add(item.x + Math.sin(item.rot || 0), item.z + Math.cos(item.rot || 0));
      }
    // Free seating sites beside the village paths, outside their walking lane.
    if (layout.streets)
      for (const road of layout.streets)
        for (const [x, z] of road) {
          for (const side of [-1, 1]) add(x + 1.8 * side, z + 1.6);
        }
  } else if (kind === "door") {
    for (const b of Object.values(layout.buildings || {})) add(...b.door);
    if (layout.door) add(...layout.door);
  } else if (kind === "plaza" || kind === "field" || kind === "indoor" || kind === "lawn") {
    if (kind === "indoor" && !map.rect) return out;
    const r = kind === "plaza" ? 4 : map.radius;
    const [l, b, h, f] = map.rect || [-r, -r, r, r],
      step = map.rect ? 1.2 : kind === "plaza" ? 1.6 : 2.5;
    for (let x = l + 0.6; x < h; x += step)
      for (let z = b + 0.6; z < f; z += step) {
        if (kind === "field" && colliders.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + 0.4)) continue;
        add(x, z);
      }
  }
  return out;
}
