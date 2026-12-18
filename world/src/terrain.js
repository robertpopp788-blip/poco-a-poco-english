import { Vector3 } from "three";

function segmentDistance(x, z, [[ax, az], [bx, bz]]) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - ax - t * dx, z - az - t * dz);
}

export function terrain(layout, obstacles, islet) {
  // Match the plaza and the overlapping sandy discs in build_island.py.
  const sand = [{ x: 0, z: 0, r: 2.8 }];
  for (const { door: [x, z] } of Object.values(layout.buildings)) {
    const len = Math.hypot(x, z), n = Math.floor((len + 0.7) / 0.45);
    for (let i = 1; i <= n; i++) {
      const t = i / n, w = Math.sin(t * 1.5 * Math.PI) * 0.5 * (1 - t), d = t * (len + 0.7);
      sand.push({ x: (x * d + z * w) / len, z: (z * d - x * w) / len, r: 0.72 });
    }
  }
  for (let i = 1; i <= 21; i++) {
    const t = i / 21;
    sand.push({ x: 2 * t + Math.sin(t * 3) * 0.6 * (1 - t), z: 11 * t, r: 0.7 });
  }
  const land = (x, z, r) => Math.hypot(x, z) + r <= layout.radius ||
    (islet && Math.hypot(x - islet.x, z - islet.z) + r <= islet.r);
  function allowed(x, z, r, original) {
    if (!land(x, z, r) || segmentDistance(x, z, layout.dock) < r + 1 ||
        (islet && segmentDistance(x, z, islet.bridge) < r + 0.95)) return false;
    for (const p of sand) if (Math.hypot(x - p.x, z - p.z) < r + p.r) return false;
    for (const o of obstacles) {
      if (o.item && o.item === original) continue;
      if (Math.hypot(x - o.x, z - o.z) < r + (o.footprint ?? o.r)) return false;
    }
    return true;
  }
  function shore(x, z) {
    return land(x, z, 0) || (islet && segmentDistance(x, z, islet.bridge) <= 0.72) ||
      segmentDistance(x, z, layout.dock) <= 0.72 && z <= layout.dock[1][1] - 0.3;
  }
  function clear(x, z) {
    if (!shore(x, z)) return false;
    for (const o of obstacles) if ((x - o.x) ** 2 + (z - o.z) ** 2 < o.r ** 2) return false;
    return true;
  }

  // Only search on taps. Find the closest reachable point even for a blocked door
  // or a tap on furniture, then skip intermediate steps on straight stretches.
  function route(from, to) {
    const step = 0.4, q = [from.clone().setY(0)], parent = [-1], seen = new Set();
    let best = 0, min = Infinity;
    for (let i = 0; i < q.length; i++) {
      const p = q[i], d = p.distanceToSquared(to);
      if (d < min) { min = d; best = i; }
      if (d < 0.1) break;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        const a = Math.round(p.x / step) + dx, b = Math.round(p.z / step) + dz, key = a * 1000 + b;
        if (seen.has(key)) continue;
        const x = a * step, z = b * step;
        if (!clear(x, z)) { seen.add(key); continue; }
        // Do not cut across the water at the dock and bridge corners.
        if (dx && dz && (!shore(x, p.z) || !shore(p.x, z))) continue;
        seen.add(key);
        q.push(new Vector3(a * step, 0, b * step)); parent.push(i);
      }
    }
    const path = [];
    if (min < 0.2 && clear(to.x, to.z) && shore((to.x + q[best].x) / 2, (to.z + q[best].z) / 2)) path.push(to);
    while (best > 0) {
      const p = q[best];
      path.push(p); best = parent[best];
      while (best > 0) {
        const end = q[parent[best]], n = Math.ceil(p.distanceTo(end) / 0.07);
        let j = 1;
        for (; j < n; j++) if (!clear(p.x + (end.x - p.x) * j / n, p.z + (end.z - p.z) * j / n)) break;
        if (j !== n) break;
        best = parent[best];
      }
    }
    return path;
  }
  return { allowed, shore, clear, route, islet };
}
