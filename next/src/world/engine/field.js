// The heavy sums over the map of a place: how high the ground is, how far the shore is, where things stand low over the ground.
// They run beside the picture, in a worker, while the engine puts the scenery together. No worker, or a lost one: then right here.

/* Everything the worker needs is inside this one function (it gets a copy of its text), so nothing from outside in here. */
function tools() {
  /** Highest upward surface under every cell. tris: flat xyz triples, 9 numbers a triangle. */
  function rasterGround(tris, grid) {
    const { nx, nz, x0, z0, step } = grid;
    const h = new Float32Array(nx * nz).fill(NaN);
    for (let t = 0; t + 8 < tris.length; t += 9) {
      const ax = tris[t], ay = tris[t + 1], az = tris[t + 2], bx = tris[t + 3], by = tris[t + 4], bz = tris[t + 5],
        cx = tris[t + 6], cy = tris[t + 7], cz = tris[t + 8];
      const area = (bz - az) * (cx - ax) - (bx - ax) * (cz - az); // > 0 when it faces up
      if (area < 1e-9) continue;
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / step)), i1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - x0) / step));
      const j0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - z0) / step)), j1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, cz) - z0) / step));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = x0 + i * step, z = z0 + j * step;
        const u = ((bz - z) * (cx - x) - (bx - x) * (cz - z)) / area;
        const v = ((cz - z) * (ax - x) - (cx - x) * (az - z)) / area;
        const w = 1 - u - v;
        if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
        const y = u * ay + v * by + w * cy, k = j * nx + i;
        if (!(h[k] >= y)) h[k] = y;
      }
    }
    return h;
  }
  /** Nobody falls through the gaps between a dock's planks: a one-cell slit between two cells of the same height is closed. */
  function planks(h, nx, nz) {
    const out = h.slice();
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const k = j * nx + i;
      for (let s = 1, t = 0; t < 2; s = nx, t++) { const a = h[k - s], b = h[k + s]; if (Math.abs(a - b) < 0.12 && !(h[k] > a - 0.25)) { out[k] = (a + b) / 2; break; } }
    }
    return out;
  }
  // Exact squared distance transform along one line (Felzenszwalb and Huttenlocher).
  function edt1(f, n, d, v, w) {
    let k = 0; v[0] = 0; w[0] = -Infinity; w[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s;
      do s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); while (s <= w[k] && --k >= 0);
      if (k < 0) k = 0; else k++;
      v[k] = q; w[k] = k ? s : -Infinity; w[k + 1] = Infinity;
    }
    for (let q = 0, i = 0; q < n; q++) { while (w[i + 1] < q) i++; d[q] = (q - v[i]) ** 2 + f[v[i]]; }
  }
  /** Distance in cells from every cell to the nearest cell where mask is truthy. */
  function edt(mask, nx, nz) {
    const big = 1e8, n = Math.max(nx, nz), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n + 1), w = new Float64Array(n + 2);
    const out = new Float32Array(nx * nz);
    for (let i = 0; i < out.length; i++) out[i] = mask[i] ? 0 : big;
    for (let i = 0; i < nx; i++) { for (let j = 0; j < nz; j++) f[j] = out[j * nx + i]; edt1(f, nz, d, v, w); for (let j = 0; j < nz; j++) out[j * nx + i] = d[j]; }
    for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) f[i] = out[j * nx + i]; edt1(f, nx, d, v, w); for (let i = 0; i < nx; i++) out[j * nx + i] = Math.sqrt(d[i]); }
    return out;
  }
  function blur(src, nx, nz, r) {
    const tmp = new Float32Array(src.length), n = 2 * r + 1;
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0, o = 0; j < nz; j++, o += nx) { let s = 0; for (let i = 0; i < r; i++) s += src[o + i]; for (let i = 0; i < nx; i++) { if (i + r < nx) s += src[o + i + r]; if (i > r) s -= src[o + i - r - 1]; tmp[o + i] = s / n; } }
      const sum = new Float64Array(nx); for (let j = 0; j < r; j++) for (let i = 0; i < nx; i++) sum[i] += tmp[j * nx + i];
      for (let j = 0, o = 0; j < nz; j++, o += nx) { const a = j + r < nz ? o + r * nx : -1, b = j > r ? o - (r + 1) * nx : -1; for (let i = 0; i < nx; i++) { if (a >= 0) sum[i] += tmp[a + i]; if (b >= 0) sum[i] -= tmp[b + i]; src[o + i] = sum[i] / n; } }
    }
    return src;
  }
  /** What the ground itself allows: there is some, it's dry, and it isn't a cliff. h: heights, base: metres to the edge. */
  function walk(ground, grid, sea, FAR) {
    const { nx, nz, step } = grid, n = nx * nz, h = ground ? planks(rasterGround(ground, grid), nx, nz) : new Float32Array(n), base = new Float32Array(n), mask = new Uint8Array(n), steep = 0.31 * step / 0.25;
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
      const y = h[k];
      mask[k] = i === 0 || j === 0 || i === nx - 1 || j === nz - 1 || !(y >= (ground ? sea : -1)) || Math.abs(h[k + 1] - y) > steep || Math.abs(h[k - 1] - y) > steep || Math.abs(h[k + nx] - y) > steep || Math.abs(h[k - nx] - y) > steep ? 1 : 0;
    }
    const e = edt(mask, nx, nz);
    for (let k = 0; k < n; k++) base[k] = Math.min(FAR, (e[k] - 0.5) * step);
    // Soften the stair-steps of a diagonal shore. Never past the real edge: only between free cells.
    if (ground) for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const k = j * nx + i;
      if (e[k] > 1.5) base[k] = Math.min(base[k], (4 * e[k] + e[k - 1] + e[k + 1] + e[k - nx] + e[k + nx]) / 8 * step - 0.5 * step);
    }
    return { h, base };
  }
  function stamp({ top, low, grid: g }, things) {
    const { nx, nz, step, x0, z0 } = g;
    for (let t = 0; t + 8 < things.length; t += 9) {
      const ax = things[t], ay = things[t + 1], az = things[t + 2], bx = things[t + 3], by = things[t + 4], bz = things[t + 5], cx = things[t + 6], cy = things[t + 7], cz = things[t + 8];
      const hi = Math.max(ay, by, cy), lo = Math.min(ay, by, cy);
      // Triangles are small next to a cell or flat enough: their box is all we need.
      const i0 = Math.max(0, Math.round((Math.min(ax, bx, cx) - x0) / step)), i1 = Math.min(nx - 1, Math.round((Math.max(ax, bx, cx) - x0) / step)), j0 = Math.max(0, Math.round((Math.min(az, bz, cz) - z0) / step)), j1 = Math.min(nz - 1, Math.round((Math.max(az, bz, cz) - z0) / step));
      const wide = i1 - i0 > 2 && j1 - j0 > 2;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * nx + i;
        if (wide) {
          const x = x0 + i * step, z = z0 + j * step, p = (bx - ax) * (z - az) - (bz - az) * (x - ax), q = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), r = (ax - cx) * (z - cz) - (az - cz) * (x - cx);
          if (!((p >= 0 && q >= 0 && r >= 0) || (p <= 0 && q <= 0 && r <= 0))) continue;
        }
        if (hi > top[k]) top[k] = hi; if (lo < low[k]) low[k] = lo;
      }
    }
  }
  // Contact shade: where something stands low over the ground, and softly around it.
  function contact({ h, top, low, data, grid: { nx, nz } }) {
    const n = nx * nz, ao = new Float32Array(n);
    for (let k = 0; k < n; k++) { const y = h[k] === h[k] ? h[k] : -2; if (top[k] > y + 0.12) ao[k] = Math.max(0, Math.min(1, 1.12 - Math.max(0, low[k] - y) / 2.6)) * Math.min(1, (top[k] - y) / 0.7); }
    blur(ao, nx, nz, 1); const wide = blur(ao.slice(), nx, nz, 3);
    for (let k = 0; k < n; k++) data[4 * k] = Math.min(1, ao[k] * 0.55 + wide[k] * 0.75) * 255;
  }
  /** What the shaders look up. heights: the range that fits in a byte. */
  function plan({ grid, ground, things, shore, indoor, heights, reach }) {
    const { nx, nz, step } = grid, n = nx * nz, h = ground ? rasterGround(ground, grid) : new Float32Array(n).fill(indoor ? 0 : -1);
    const out = { grid, h, top: new Float32Array(n).fill(-1e3), low: new Float32Array(n).fill(1e3), data: new Uint8Array(n * 4) }; stamp(out, things);
    const beach = shore ? rasterGround(shore, grid) : h, land = new Uint8Array(n); // docks and bridges stand over water: no beach around them
    for (let k = 0; k < n; k++) land[k] = beach[k] > 0 ? 1 : 0;
    const sea = edt(land, nx, nz), { data } = out, a = heights[0], b = heights[1] - a;
    for (let k = 0; k < n; k++) sea[k] = Math.min(1, Math.max(0, sea[k] - 0.5) * step / reach);
    blur(sea, nx, nz, 1);
    for (let k = 0; k < n; k++) { data[4 * k + 1] = Math.max(0, Math.min(255, ((h[k] === h[k] ? h[k] : -1) - a) / b * 255)); data[4 * k + 2] = sea[k] * 255; data[4 * k + 3] = 255; }
    contact(out); return out;
  }
  const jobs = {
    place: o => ({ walk: walk(o.walk.ground, o.walk.grid, o.walk.sea, o.walk.far), plan: plan(o.plan) }),
    more: o => { stamp(o, o.things); contact(o); return { top: o.top, low: o.low, data: o.data }; },
  };
  return { rasterGround, edt, walk, jobs };
}
const here = tools();
export const { rasterGround, edt, walk } = here;

const waiting = new Map(); let worker, n = 0;
/** Start it early: it takes a moment to be there. */
export function helper() {
  if (worker !== undefined) return worker;
  try {
    const url = URL.createObjectURL(new Blob([`const { jobs } = (${tools})(); onmessage = ({ data: { id, what, o } }) => { const out = jobs[what](o), list = []; for (const x of [out, ...Object.values(out)]) for (const v of Object.values(x)) if (ArrayBuffer.isView(v)) list.push(v.buffer); postMessage({ id, out }, [...new Set(list)]); };`], { type: "text/javascript" }));
    worker = new Worker(url); worker.onmessage = ({ data }) => { waiting.get(data.id)?.(data.out); waiting.delete(data.id); };
    worker.onerror = e => { e.preventDefault?.(); lose(); };
  } catch (e) { worker = null; }
  return worker;
}
function lose() { worker?.terminate(); worker = null; for (const f of waiting.values()) f(null); waiting.clear(); }
/** what: "place" or "more". Always answers: a worker that says nothing for a while is let go, and the sum is done here. */
export async function sums(what, o, patience = 5000) {
  if (helper()) {
    const id = ++n; let t;
    const out = await new Promise(done => { waiting.set(id, done); t = setTimeout(lose, patience); try { worker.postMessage({ id, what, o }); } catch (e) { lose(); } }); clearTimeout(t);
    if (out) return out;
  }
  return here.jobs[what](o);
}
