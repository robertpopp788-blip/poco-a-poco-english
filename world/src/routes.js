import { Vector3 } from "three";

// Village obstacles are static. Rasterize them once, then reuse a compact
// queue and predecessor table even when a live friend keeps changing course.
export function villageRoutes(layout, obstacles, shore, clear) {
  const step = .4;
  const half = Math.ceil(Math.max(layout.coast, layout.dock[1][1]) / step) + 3;
  const side = 2 * half + 1, n = side * side;
  const index = (x, z) => (Math.round(z / step) + half) * side + Math.round(x / step) + half;
  const xAt = i => (i % side - half) * step, zAt = i => (Math.floor(i / side) - half) * step;
  const blocked = new Uint8Array(n), parent = new Int32Array(n), queue = new Int32Array(n);
  // The water outside the island also acts as a sentinel round the grid.
  for (let i = 0; i < n; ++i)
    if (!shore(xAt(i), zAt(i))) blocked[i] = 1;
  for (const { x, z, r } of obstacles) {
    const range = Math.ceil((r + .05) / step);
    for (let j = -range; j <= range; ++j) for (let k = -range; k <= range; ++k) {
      const i = index(x, z) + j * side + k;
      if ((xAt(i) - x) ** 2 + (zAt(i) - z) ** 2 < (r + .05) ** 2) blocked[i] = 1;
    }
  }
  // Exact segment/circle intersections keep long shortcuts tangent to houses.
  function visible(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, len2 = dx * dx + dz * dz || 1e-9;
    for (const o of obstacles) {
      const x = o.x - a.x, z = o.z - a.z;
      const t = Math.max(0, Math.min(1, (x * dx + z * dz) / len2));
      if ((x - dx*t) ** 2 + (z - dz*t) ** 2 < o.r ** 2 - 1e-6) return false;
    }
    if (layout.bounds || Math.max(a.z, b.z) >= layout.dock[0][1] - 1) {
      const count = Math.ceil(Math.sqrt(len2) / .12);
      for (let i = 1; i < count; ++i) if (!shore(a.x + dx*i/count, a.z + dz*i/count)) return false;
    }
    return true;
  }
  const dirs = [1, -1, side, -side, side+1, side-1, -side+1, -side-1];
  return (from, to) => {
    const valid = clear(to.x, to.z);
    if (valid && visible(from, to)) return [to];
    const start = index(from.x, from.z);
    parent.fill(-1);
    queue[0] = parent[start] = start;
    let tail = 1, best = start, min = Infinity;
    for (let head = 0; head < tail; ++head) {
      const i = queue[head];
      const d = (xAt(i) - to.x) ** 2 + (zAt(i) - to.z) ** 2;
      if (d < min) { min = d; best = i; }
      if (d < .09) break;
      for (const dir of dirs) {
        const j = i + dir;
        if (blocked[j] || parent[j] !== -1) continue;
        if (Math.abs(dir) > 1 && Math.abs(dir) !== side) {
          const row = dir > 0 ? side : -side;
          if (blocked[i + row] || blocked[j - row]) continue;
        }
        parent[j] = i;
        queue[tail++] = j;
      }
    }
    // Return a stack. Skip as many cells as possible in one line of sight.
    const path = [], point = i => i === start ? from : new Vector3(xAt(i), 0, zAt(i));
    if (valid && min < .25 && visible(to, point(best))) path.push(to);
    while (best !== start) {
      const end = point(best);
      path.push(end);
      best = parent[best];
      while (best !== start && visible(end, point(parent[best]))) best = parent[best];
    }
    return path;
  };
}

