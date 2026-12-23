/* In the page: what stands between the camera and somebody's head or chest, triangle by triangle, as it is drawn right now. [] = all of them can be seen.
     await page.evaluate(CLEAR); await page.evaluate(() => window.covered(["player", "en-bun"]))   -> ["en-bun head: holiday", ...]
     window.pairs("holiday", id)   puts the two of them at every free place round a thing: [[x, z], [x, z]], ... */
export const CLEAR = `(() => {
  const E = () => app.world.engine;
  const hit = (o, d, g, idx, start, count, mat) => {
    const p = g.attributes.position, e = mat?.elements, c = [[0,0,0],[0,0,0],[0,0,0]];
    for (let i = start; i < start + count; i += 3) {
      for (let k = 0; k < 3; k++) { const n = idx ? idx.array[i + k] : i + k, x = p.getX(n), y = p.getY(n), z = p.getZ(n); if (e) { c[k][0] = e[0]*x+e[4]*y+e[8]*z+e[12]; c[k][1] = e[1]*x+e[5]*y+e[9]*z+e[13]; c[k][2] = e[2]*x+e[6]*y+e[10]*z+e[14]; } else { c[k][0] = x; c[k][1] = y; c[k][2] = z; } }
      const [A, B, C] = c, u = [B[0]-A[0],B[1]-A[1],B[2]-A[2]], v = [C[0]-A[0],C[1]-A[1],C[2]-A[2]], q = [d[1]*v[2]-d[2]*v[1], d[2]*v[0]-d[0]*v[2], d[0]*v[1]-d[1]*v[0]], det = u[0]*q[0]+u[1]*q[1]+u[2]*q[2];
      if (Math.abs(det) < 1e-9) continue; const s = [o[0]-A[0],o[1]-A[1],o[2]-A[2]], a = (s[0]*q[0]+s[1]*q[1]+s[2]*q[2])/det; if (a < 0 || a > 1) continue;
      const r = [s[1]*u[2]-s[2]*u[1], s[2]*u[0]-s[0]*u[2], s[0]*u[1]-s[1]*u[0]], b = (d[0]*r[0]+d[1]*r[1]+d[2]*r[2])/det; if (b < 0 || a + b > 1) continue;
      const t = (v[0]*r[0]+v[1]*r[1]+v[2]*r[2])/det; if (t > .02 && t < .97) return true;
    }
    return false;
  };
  /* The names of what a line from o to q goes through; but: one that doesn't count */
  window.between = (o, q, but) => {
    const e = E(), d = q.map((v, i) => v - o[i]), by = new Set();
    for (const m of e.fixed) { const u = m.userData; if (!m.visible || u.ground || u.far || m.isInstancedMesh || !u.things) continue; for (const t of u.things) if (!t.low && t.owner.name !== but && !u.hidden?.has(t) && hit(o, d, m.geometry, u.fine, t.start, t.count)) by.add(t.owner.name || "?"); }
    for (const r of e.root.children) if (!e.fixed.includes(r) && r.visible && r.name !== but) r.traverse((m) => { if (m.isMesh && m.visible && !m.isInstancedMesh && !m.isSkinnedMesh && (m.layers.mask & 1)) { const g = m.geometry; if (hit(o, d, g, g.index, 0, (g.index || g.attributes.position).count, m.matrixWorld)) by.add(r.name || m.name || "loose"); } });
    return [...by];
  };
  window.covered = (ids) => {
    const e = E(), cam = e.rig.cam.position, out = [];
    for (const id of ids) { const a = e.actors.get(id), h = a.height ?? 1.25; for (const [name, k] of [["head", .8], ["chest", .55]]) {
      const by = window.between([cam.x, cam.y, cam.z], [a.position.x, a.position.y + h * k, a.position.z]);
      for (const n of by) out.push(id + " " + name + ": " + n);
    } }
    return out;
  };
  /* Two who talk: how far (degrees) each looks past the other, how far the face of the first is turned from the camera, and whether the second's head is before it */
  window.facing = (id, her = "player") => {
    const e = E(), a = e.actors.get(id), p = e.actors.get(her), c = e.rig.cam.position, off = (q, [x, z]) => { const d = Math.atan2(x - q.at[0], z - q.at[1]) - q.heading; return Math.round(Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) * 57.3); };
    const h = (q) => [q.position.x - c.x, q.position.y + (q.height ?? 1.25) * .8 - c.y, q.position.z - c.z], u = h(a), v = h(p), l = Math.hypot(...u), k = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / l / l, side = Math.hypot(v[0] - u[0] * k, v[1] - u[1] * k, v[2] - u[2] * k);
    const rel = (x, z) => { const d = Math.atan2(x - a.at[0], z - a.at[1]) - a.heading - a.gaze(); return Math.round(Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) * 57.3); };
    return { them: rel(...p.at), her: off(p, a.at), face: rel(c.x, c.z), turn: Math.round(a.gaze() * 57.3), behind: k < 1 && side < .3, sits: !!a.held };
  };
  window.pairs = (thing) => {
    const e = E(), b = thing.map ? { min: { x: thing[0] - .3, z: thing[1] - .3 }, max: { x: thing[0] + .3, z: thing[1] + .3 } } : e.fixed.flatMap((m) => m.userData.things || []).find((t) => (t.owner.name || "").includes(thing))?.box; if (!b) return null;
    const x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2, r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2 + .7, out = [];
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, p = [x + Math.sin(a) * r, z + Math.cos(a) * r], q = a + 1.4 / r, s = [x + Math.sin(q) * r, z + Math.cos(q) * r]; if (e.nav.free(...p, .3) && e.nav.free(...s, .3)) out.push([p, s]); }
    return out;
  };
})()`;
