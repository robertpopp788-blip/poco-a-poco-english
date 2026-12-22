/* Where one can dig: open grass, never paving, a path or a deck, and never under a roof, a parasol or a tree. Read once per place from the ground's own colours. */
const RIM = [[0, 0], [0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]];
/* points: [[x, z]], height(x, z), scene, things: triangles of all that stands there -> the points where the ground is green all around */
export function onGrass(points, height, scene, things) {
  const S = 0.5, cells = new Map(), probes = [], add = (p) => { const k = Math.floor(p.x / S) + "," + Math.floor(p.z / S); cells.has(k) ? cells.get(k).push(p) : cells.set(k, [p]); };
  points.forEach(([x, z], i) => { for (const [dx, dz] of RIM) { const p = { i, x: x + dx, z: z + dz, top: -1e9, green: false }; p.limit = height(p.x, p.z) + 0.3; probes.push(p); add(p); } });
  scene.traverse((m) => {
    if (!m.isMesh || !m.userData?.ground || !m.geometry.attributes.color) return;
    const pos = m.geometry.attributes.position, col = m.geometry.attributes.color, idx = m.geometry.index, n = idx ? idx.count : pos.count, at = (k) => (idx ? idx.getX(k) : k);
    for (let t = 0; t < n; t += 3) {
      const a = at(t), b = at(t + 1), c = at(t + 2), ax = pos.getX(a), az = pos.getZ(a), bx = pos.getX(b), bz = pos.getZ(b), cx = pos.getX(c), cz = pos.getZ(c), d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue;
      const x0 = Math.floor(Math.min(ax, bx, cx) / S), x1 = Math.floor(Math.max(ax, bx, cx) / S), z0 = Math.floor(Math.min(az, bz, cz) / S), z1 = Math.floor(Math.max(az, bz, cz) / S);
      if ((x1 - x0) * (z1 - z0) > 40000) continue;
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) for (const p of cells.get(i + "," + j) || []) {
        const u = ((bz - cz) * (p.x - cx) + (cx - bx) * (p.z - cz)) / d, v = ((cz - az) * (p.x - cx) + (ax - cx) * (p.z - cz)) / d, w = 1 - u - v;
        if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
        const y = u * pos.getY(a) + v * pos.getY(b) + w * pos.getY(c); if (y > p.limit || y < p.top) continue;
        const mix = (f) => u * f.call(col, a) + v * f.call(col, b) + w * f.call(col, c), r = mix(col.getX), g = mix(col.getY), bl = mix(col.getZ);
        p.top = y; p.green = g > r * 1.01 && g > bl * 1.05;
      }
    }
  });
  for (let t = 0; things && t < things.length; t += 9) {
    const ax = things[t], az = things[t + 2], bx = things[t + 3], bz = things[t + 5], cx = things[t + 6], cz = things[t + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(d) < 1e-9) continue;
    for (let i = Math.floor(Math.min(ax, bx, cx) / S), x1 = Math.floor(Math.max(ax, bx, cx) / S); i <= x1; i++) for (let j = Math.floor(Math.min(az, bz, cz) / S), z1 = Math.floor(Math.max(az, bz, cz) / S); j <= z1; j++) for (const p of cells.get(i + "," + j) || []) {
      if (!p.green) continue; const u = ((bz - cz) * (p.x - cx) + (cx - bx) * (p.z - cz)) / d, v = ((cz - az) * (p.x - cx) + (ax - cx) * (p.z - cz)) / d;
      if (u >= 0 && v >= 0 && u + v <= 1 && u * things[t + 1] + v * things[t + 4] + (1 - u - v) * things[t + 7] > p.limit + 0.5) p.green = false;
    }
  }
  const bad = new Set(probes.filter((p) => !p.green).map((p) => p.i));
  return points.filter((_, i) => !bad.has(i));
}
