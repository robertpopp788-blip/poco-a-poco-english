import { villageRoutes } from "./routes.js";
import { Vector3 } from "three";

function segmentDistance(x, z, [[ax, az], [bx, bz]]) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - ax - t * dx, z - az - t * dz);
}

export function terrain(layout, obstacles, tier) {
  // The lawn and its walkable polygon come from the same Blender vertices.
  // Check the whole footprint against every edge when placing an item.
  const dock = layout.approach ? [layout.approach, layout.dock[1]] : layout.dock;
  const bounds = tier?.bounds || layout.bounds;
  const edges = bounds?.map((a, i) => [a, bounds[(i + 1) % bounds.length]]);
  // A village's promenade and streets lie inside the largest centred disk
  // that fits its coastline. Only points near shore need polygon tests.
  const inner = layout.coast && edges && Math.min(...edges.map(edge => segmentDistance(0, 0, edge)));
  function land(x, z, r) {
    if (layout.rect) {
      const [l, t, right, bottom] = layout.rect;
      return x >= l+r && x <= right-r && z >= t+r && z <= bottom-r;
    }
    if (!edges) return Math.hypot(x, z) + r <= layout.radius;
    if (inner && x*x + z*z < (inner-r)**2) return true;
    let inside = false;
    for (const edge of edges) {
      const [[ax, az], [bx, bz]] = edge;
      if ((az > z) !== (bz > z) && x < ax + (z - az) * (bx - ax) / (bz - az)) inside = !inside;
      if (r && segmentDistance(x, z, edge) < r) return false;
    }
    return inside;
  }
  function allowed(x, z, def, original) {
    const r = def.r;
    if (layout.rect) {
      const [left, back, right, front] = layout.rect;
      if (def.hang) {
        const [wx, , width] = layout.window;
        if (x === left) {
          if (z < back+r || z > front-r || Math.abs(z-layout.door[1]) < r+1.06) return false;
        } else if (z !== back || x < left+r || x > right-r || Math.abs(x-wx) < r+width) return false;
      } else if (!land(x, z, r) || Math.hypot(x-layout.door[0], z-layout.door[1]) < r+.72) return false;
    } else if (!tier || !land(x, z, r) || segmentDistance(x, z, dock) < r + 1.2) return false;
    for (const [px, pz, pr] of layout.trail || []) if (Math.hypot(x - px, z - pz) < r + pr) return false;
    for (const o of obstacles) {
      // The automatic field and kitchen layout moves around saved items.
      if (o.field || (o.item && o.item === original)) continue;
      if (o.layer !== (def.hang ? "wall" : def.rug ? "rug" : undefined)) continue;
      if (Math.hypot(x - o.x, z - o.z) < r + (o.footprint ?? o.r)) return false;
    }
    return true;
  }
  function shore(x, z) {
    if (layout.rect) return land(x, z, .33);
    return land(x, z, 0) ||
      segmentDistance(x, z, dock) <= 0.72 && z <= layout.dock[1][1] - 0.3;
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
        // Do not cut across the water at the dock corners.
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
  const travel = layout.coast ? villageRoutes(layout, obstacles, shore, clear) : route;
  return { allowed, shore, clear, route: travel, rect: layout.rect, radius: tier?.radius ?? layout.radius };
}
