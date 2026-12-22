// The same scenery with fewer triangles, for the parts of the island that are far from the camera. Bevels and curves lose what is
// smaller than a pixel or two from there. Worked out in a worker after the island is on screen; it only makes a second list of
// triangles, over the same corners, so it costs next to no memory and swapping is free.
//   coarsen(mesh, error in metres).then(({ index, spans }) => ...)      spans: [start, count] of every thing, in the order of userData.things

/* Runs in the worker: nothing from outside in here. Edge collapse onto existing corners, cheapest first (quadric error). */
function work() {
  self.onmessage = ({ data: { id, P, N, C, F, I, spans, error } }) => {
    const out = [], ranges = [];
    for (const [start, count] of spans) { const from = out.length; if (count >= 90) thin(P, N, C, F, I, start, count, error, out); else for (let i = start; i < start + count; i++) out.push(I[i]); ranges.push([from, out.length - from]); }
    const index = new I.constructor(out); self.postMessage({ id, index, ranges }, [index.buffer]);
  };
  function thin(P, N, C, F, I, start, count, error, out) {
    // Corners at the same place are one point; T holds the corners, V the points.
    const at = new Map(), pt = new Map(), T = [], X = [], corners = [];
    const point = c => {
      let p = pt.get(c); if (p !== undefined) return p;
      const k = Math.round(P[c * 3] * 2000) + "," + Math.round(P[c * 3 + 1] * 2000) + "," + Math.round(P[c * 3 + 2] * 2000); p = at.get(k);
      if (p === undefined) { at.set(k, p = corners.length); corners.push([]); X.push(P[c * 3], P[c * 3 + 1], P[c * 3 + 2]); }
      corners[p].push(c); pt.set(c, p); return p;
    };
    for (let i = start; i < start + count; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], x = point(a), y = point(b), z = point(c); if (x !== y && y !== z && x !== z) T.push(a, b, c); }
    const n = corners.length, V = T.map(c => pt.get(c)), Q = new Float64Array(n * 10), W = new Float64Array(n), dead = new Uint8Array(T.length / 3), near = Array.from({ length: n }, () => []);
    const plane = (p, a, b, c, d, w) => { const o = p * 10; Q[o] += w * a * a; Q[o + 1] += w * a * b; Q[o + 2] += w * a * c; Q[o + 3] += w * a * d; Q[o + 4] += w * b * b; Q[o + 5] += w * b * c; Q[o + 6] += w * b * d; Q[o + 7] += w * c * c; Q[o + 8] += w * c * d; Q[o + 9] += w * d * d; };
    const normal = (a, b, c) => { const ux = X[b * 3] - X[a * 3], uy = X[b * 3 + 1] - X[a * 3 + 1], uz = X[b * 3 + 2] - X[a * 3 + 2], vx = X[c * 3] - X[a * 3], vy = X[c * 3 + 1] - X[a * 3 + 1], vz = X[c * 3 + 2] - X[a * 3 + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
    const same = (a, b) => Math.abs(C[a * 4] - C[b * 4]) + Math.abs(C[a * 4 + 1] - C[b * 4 + 1]) + Math.abs(C[a * 4 + 2] - C[b * 4 + 2]) < 5200 && F[a * 4] === F[b * 4] && F[a * 4 + 1] === F[b * 4 + 1] && F[a * 4 + 2] === F[b * 4 + 2];
    const edges = new Map();
    for (let t = 0; t < V.length; t += 3) {
      const m = normal(V[t], V[t + 1], V[t + 2]), l = Math.hypot(...m) || 1e-12, w = l / 2, a = m[0] / l, b = m[1] / l, c = m[2] / l, d = -(a * X[V[t] * 3] + b * X[V[t] * 3 + 1] + c * X[V[t] * 3 + 2]);
      for (let k = 0; k < 3; k++) {
        const p = V[t + k], q = V[t + (k + 1) % 3]; plane(p, a, b, c, d, w); W[p] += w; near[p].push(t / 3);
        const key = p < q ? p * n + q : q * n + p, e = edges.get(key); if (e) { e.n++; if (!same(e.a, T[t + (p < q ? k : (k + 1) % 3)])) e.seam = true; } else edges.set(key, { p, q, n: 1, a: T[t + (p < q ? k : (k + 1) % 3)], m: [a, b, c], w });
      }
    }
    // Open edges, and edges between two colours, keep their line.
    for (const { p, q, n: k, seam, m } of edges.values()) if (k !== 2 || seam) {
      const ex = X[q * 3] - X[p * 3], ey = X[q * 3 + 1] - X[p * 3 + 1], ez = X[q * 3 + 2] - X[p * 3 + 2], L = Math.hypot(ex, ey, ez) || 1e-9; let a = ey * m[2] - ez * m[1], b = ez * m[0] - ex * m[2], c = ex * m[1] - ey * m[0]; const l = Math.hypot(a, b, c) || 1e-9; a /= l; b /= l; c /= l;
      const d = -(a * X[p * 3] + b * X[p * 3 + 1] + c * X[p * 3 + 2]), w = L * L * 2; plane(p, a, b, c, d, w); plane(q, a, b, c, d, w);
    }
    // Writing stays as it is: a small flat piece by itself (a letter) loses half of itself long before it is smaller than a pixel.
    const pin = new Uint8Array(n), up = Int32Array.from({ length: n }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, piece = new Map();
    for (let t = 0; t < V.length; t += 3) { up[root(V[t])] = root(V[t + 1]); up[root(V[t + 1])] = root(V[t + 2]); }
    for (let t = 0; t < V.length; t += 3) {
      const m = normal(V[t], V[t + 1], V[t + 2]), l = Math.hypot(...m) || 1e-12, r = root(V[t]); let s = piece.get(r); if (!s) piece.set(r, s = { m: m.map(x => x / l), flat: true, lo: [9e9, 9e9, 9e9], hi: [-9e9, -9e9, -9e9] });
      if (l > 1e-9 && (m[0] * s.m[0] + m[1] * s.m[1] + m[2] * s.m[2]) / l < 0.995) s.flat = false;
      for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { const x = X[V[t + k] * 3 + j]; if (x < s.lo[j]) s.lo[j] = x; if (x > s.hi[j]) s.hi[j] = x; }
    }
    for (let i = 0; i < n; i++) { const s = piece.get(root(i)); if (s?.flat && Math.hypot(s.hi[0] - s.lo[0], s.hi[1] - s.lo[1], s.hi[2] - s.lo[2]) < 1) pin[i] = 1; }
    const cost = (u, v) => { const x = X[v * 3], y = X[v * 3 + 1], z = X[v * 3 + 2]; let s = 0; for (const o of [u * 10, v * 10]) s += Q[o] * x * x + 2 * Q[o + 1] * x * y + 2 * Q[o + 2] * x * z + 2 * Q[o + 3] * x + Q[o + 4] * y * y + 2 * Q[o + 5] * y * z + 2 * Q[o + 6] * y + Q[o + 7] * z * z + 2 * Q[o + 8] * z + Q[o + 9]; return Math.max(0, s) / (W[u] + W[v] + 1e-9); };
    const most = error * error, stamp = new Int32Array(n);
    for (let pass = 1; pass < 14; pass++) {
      const list = [], seen = new Set();
      for (let t = 0; t < V.length; t += 3) if (!dead[t / 3]) for (let k = 0; k < 3; k++) {
        const p = V[t + k], q = V[t + (k + 1) % 3], key = p < q ? p * n + q : q * n + p; if (seen.has(key)) continue; seen.add(key);
        const a = pin[p] ? 9e9 : cost(p, q), b = pin[q] ? 9e9 : cost(q, p), c = Math.min(a, b); if (c < most) list.push(a <= b ? [c, p, q] : [c, q, p]);
      }
      list.sort((a, b) => a[0] - b[0]); let done = 0;
      next: for (const [, u, v] of list) {
        if (stamp[u] === pass || stamp[v] === pass) continue;
        const moves = [];
        for (const t of near[u]) {
          if (dead[t]) continue; const o = t * 3, k = V[o] === u ? 0 : V[o + 1] === u ? 1 : 2; if (V[o] === v || V[o + 1] === v || V[o + 2] === v) continue;
          const was = normal(V[o], V[o + 1], V[o + 2]), a = [V[o], V[o + 1], V[o + 2]]; a[k] = v; const now = normal(...a), dot = was[0] * now[0] + was[1] * now[1] + was[2] * now[2];
          if (dot < 0.6 * Math.hypot(...was) * Math.hypot(...now) || Math.hypot(...now) < 1e-9) continue next; // it would fold over
          const c = T[o + k]; let best = -1, top = 0.55; for (const w of corners[v]) if (same(c, w)) { const s = (N[c * 4] * N[w * 4] + N[c * 4 + 1] * N[w * 4 + 1] + N[c * 4 + 2] * N[w * 4 + 2]) / 16129; if (s > top) { top = s; best = w; } }
          if (best < 0) continue next; moves.push(o + k, best);
        }
        for (const t of near[u]) if (!dead[t]) { const o = t * 3; if (V[o] === v || V[o + 1] === v || V[o + 2] === v) dead[t] = 1; else near[v].push(t); }
        for (let i = 0; i < moves.length; i += 2) { T[moves[i]] = moves[i + 1]; V[moves[i]] = v; }
        for (let i = 0; i < 10; i++) Q[v * 10 + i] += Q[u * 10 + i]; W[v] += W[u];
        for (const t of near[v]) if (!dead[t]) for (let k = 0; k < 3; k++) stamp[V[t * 3 + k]] = pass; stamp[u] = stamp[v] = pass; done++;
      }
      if (done < n * 0.004) break;
    }
    for (let t = 0; t < V.length; t += 3) if (!dead[t / 3]) out.push(T[t], T[t + 1], T[t + 2]);
  }
}
let worker = null, n = 0; const waiting = new Map();
export function coarsen(mesh, error) {
  if (!worker) {
    worker = new Worker(URL.createObjectURL(new Blob([`(${work})()`], { type: "text/javascript" })));
    worker.onmessage = ({ data }) => { waiting.get(data.id)?.({ index: data.index, spans: data.ranges }); waiting.delete(data.id); };
    worker.onerror = e => { e.preventDefault(); console.info("no coarse scenery", e.message); waiting.clear(); };
  }
  const { position, normal, color, fx } = mesh.geometry.attributes, id = ++n;
  return new Promise(done => { waiting.set(id, done); worker.postMessage({ id, P: position.array, N: normal.array, C: color.array, F: fx.array, I: mesh.geometry.index.array, spans: mesh.userData.things.map(t => [t.start, t.count]), error }); });
}
