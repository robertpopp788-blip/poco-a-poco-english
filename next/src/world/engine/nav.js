// Where you can walk. No three.js here, so it runs in plain node tests.
//
// Everything becomes one field D(x, z): how far the nearest wall, shore, cliff or prop is.
// Walking slides along that field, path finding runs on it, and both can never disagree.
const STEP = 0.25;            // metres per cell
const FAR = 4;                // distances above this don't matter
export const BODY = 0.3;      // the player's radius

/** Highest upward surface under every cell. tris: flat xyz triples, 9 numbers a triangle. */
export function rasterGround(tris, grid) {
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

export function gridFor([x0, z0, x1, z1], step = STEP) {
  const m = 1; // a blocked rim, so nothing ever samples outside
  return { step, x0: x0 - m, z0: z0 - m, nx: Math.ceil((x1 - x0 + 2 * m) / step) + 1, nz: Math.ceil((z1 - z0 + 2 * m) / step) + 1 };
}

/** One collider in any accepted spelling -> { min, max, d(x, z) }, d < 0 inside. */
export function shape(c) {
  if (Array.isArray(c)) c = { at: [c[0], c[1]], r: c[2] };
  if (c.box) {
    const [x, z, w, d] = c.box, a = c.turn || 0, s = Math.sin(a), k = Math.cos(a), hw = w / 2, hd = d / 2, r = c.r || 0;
    const ex = Math.abs(k) * hw + Math.abs(s) * hd + r, ez = Math.abs(s) * hw + Math.abs(k) * hd + r;
    return { x0: x - ex, x1: x + ex, z0: z - ez, z1: z + ez, d(px, pz) {
      const dx = px - x, dz = pz - z, lx = Math.abs(dx * k - dz * s) - hw, lz = Math.abs(dx * s + dz * k) - hd;
      return Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) + Math.min(Math.max(lx, lz), 0) - r;
    } };
  }
  if (c.line) {
    const p = c.line, r = c.r ?? 0.1, xs = p.map(q => q[0]), zs = p.map(q => q[1]);
    return { x0: Math.min(...xs) - r, x1: Math.max(...xs) + r, z0: Math.min(...zs) - r, z1: Math.max(...zs) + r,
      d(x, z) { let m = Infinity; for (let i = 1; i < p.length; i++) m = Math.min(m, segment(x, z, p[i - 1], p[i])); return m - r; } };
  }
  const [x, z] = c.at, r = c.r;
  return { x0: x - r, x1: x + r, z0: z - r, z1: z + r, d: (px, pz) => Math.hypot(px - x, pz - z) - r };
}

function segment(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
}
export function inside(poly, x, z) {
  let odd = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[i], [bx, bz] = poly[j];
    if ((az > z) !== (bz > z) && x < ax + (z - az) * (bx - ax) / (bz - az)) odd = !odd;
  }
  return odd;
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
/** Nobody falls through the gaps between a dock's planks: a one-cell slit between two cells of the same height is closed. */
function planks(h, nx, nz) {
  const out = h.slice();
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const k = j * nx + i;
    for (const s of [1, nx]) { const a = h[k - s], b = h[k + s]; if (Math.abs(a - b) < 0.12 && !(h[k] > a - 0.25)) { out[k] = (a + b) / 2; break; } }
  }
  return out;
}

/** Distance in cells from every cell to the nearest cell where mask is truthy. */
export function edt(mask, nx, nz) {
  const big = 1e8, n = Math.max(nx, nz), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n + 1), w = new Float64Array(n + 2);
  const out = new Float32Array(nx * nz);
  for (let i = 0; i < out.length; i++) out[i] = mask[i] ? 0 : big;
  for (let i = 0; i < nx; i++) { for (let j = 0; j < nz; j++) f[j] = out[j * nx + i]; edt1(f, nz, d, v, w); for (let j = 0; j < nz; j++) out[j * nx + i] = d[j]; }
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) f[i] = out[j * nx + i]; edt1(f, nx, d, v, w); for (let i = 0; i < nx; i++) out[j * nx + i] = Math.sqrt(d[i]); }
  return out;
}

export class Nav {
  /** { region: [x0, z0, x1, z1], bounds?, colliders?, ground?: tris, sea?: number (stand above this) } */
  constructor({ region, bounds, colliders = [], ground, sea = 0.02, step = STEP }) {
    this.grid = gridFor(region, step);
    const { nx, nz, x0, z0 } = this.grid, n = nx * nz;
    this.h = ground ? planks(rasterGround(ground, this.grid), nx, nz) : new Float32Array(n);
    this.bounds = bounds || null;
    // What the ground itself allows: there is some, it's dry, and it isn't a cliff.
    const base = this.base = new Float32Array(n), mask = new Uint8Array(n), h = this.h;
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
      const y = h[k];
      mask[k] = i === 0 || j === 0 || i === nx - 1 || j === nz - 1 || !(y >= (ground ? sea : -1)) ||
        Math.abs(h[k + 1] - y) > 0.31 * step / 0.25 || Math.abs(h[k - 1] - y) > 0.31 * step / 0.25 ||
        Math.abs(h[k + nx] - y) > 0.31 * step / 0.25 || Math.abs(h[k - nx] - y) > 0.31 * step / 0.25 ? 1 : 0;
    }
    const e = edt(mask, nx, nz);
    for (let k = 0; k < n; k++) base[k] = Math.min(FAR, (e[k] - 0.5) * step);
    // Soften the stair-steps of a diagonal shore. Never past the real edge: only between free cells.
    if (ground) for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const k = j * nx + i;
      if (e[k] > 1.5) base[k] = Math.min(base[k], (4 * e[k] + e[k - 1] + e[k + 1] + e[k - nx] + e[k + nx]) / 8 * step - 0.5 * step);
    }
    if (bounds) this.#outline(bounds);
    for (const c of colliders) this.#stamp(base, shape(c));
    this.d = base.slice();
    this.extra = new Map();      // furniture and the like
    this.movers = new Map();     // people: soft bumps, not part of the paths
    this.gx = this.gz = 0;
    this.#label();
  }
  #outline(poly) {
    const { nx, nz, x0, z0, step } = this.grid, base = this.base;
    for (let j = 0; j < nz; j++) {
      const z = z0 + j * step, cuts = [];
      for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
        const [ax, az] = poly[a], [bx, bz] = poly[b];
        if ((az > z) !== (bz > z)) cuts.push(ax + (z - az) * (bx - ax) / (bz - az));
      }
      cuts.sort((p, q) => p - q);
      for (let i = 0, c = 0; i < nx; i++) {
        while (c < cuts.length && cuts[c] < x0 + i * step) c++;
        if (!(c & 1)) base[j * nx + i] = Math.min(base[j * nx + i], -0.01);
      }
    }
    for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
      const p = poly[a], q = poly[b];
      this.#cells(Math.min(p[0], q[0]) - FAR, Math.min(p[1], q[1]) - FAR, Math.max(p[0], q[0]) + FAR, Math.max(p[1], q[1]) + FAR, (k, x, z) => {
        const d = segment(x, z, p, q);
        if (base[k] > 0) base[k] = Math.max(0.0001, Math.min(base[k], d));
      });
    }
    // Outside the outline the field keeps falling, so a slide always points back in.
    this.#cells(-1e9, -1e9, 1e9, 1e9, (k, x, z) => {
      if (base[k] !== -0.01 && base[k] !== Math.fround(-0.01)) return;
      let d = Infinity;
      for (let a = 0, b = poly.length - 1; a < poly.length && d > 0; b = a++) d = Math.min(d, segment(x, z, poly[a], poly[b]));
      base[k] = -Math.min(FAR, d);
    });
  }
  #cells(xa, za, xb, zb, fn) {
    const { nx, nz, x0, z0, step } = this.grid;
    const i0 = Math.max(0, Math.floor((xa - x0) / step)), i1 = Math.min(nx - 1, Math.ceil((xb - x0) / step));
    const j0 = Math.max(0, Math.floor((za - z0) / step)), j1 = Math.min(nz - 1, Math.ceil((zb - z0) / step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * nx + i, x0 + i * step, z0 + j * step);
  }
  #stamp(field, s) {
    this.#cells(s.x0 - FAR, s.z0 - FAR, s.x1 + FAR, s.z1 + FAR, (k, x, z) => { const d = s.d(x, z); if (d < field[k]) field[k] = d; });
  }
  /** Colliders that come and go. */
  block(id, shapes) {
    if (shapes) this.extra.set(id, shapes.map(shape)); else if (!this.extra.delete(id)) return;
    this.d.set(this.base);
    for (const list of this.extra.values()) for (const s of list) this.#stamp(this.d, s);
    this.#label();
  }
  // Number the separate areas, so a tap on an unreachable spot goes to the nearest reachable one at once.
  #label() {
    const { nx, nz } = this.grid, d = this.d, area = this.area = new Int16Array(nx * nz), stack = [];
    this.version = (this.version || 0) + 1;
    let n = 0;
    for (let k = 0; k < area.length; k++) {
      if (area[k] || d[k] < BODY) continue;
      area[k] = ++n; stack.push(k);
      while (stack.length) {
        const c = stack.pop();
        for (const m of [c - 1, c + 1, c - nx, c + nx]) if (!area[m] && d[m] >= BODY) { area[m] = n; stack.push(m); }
      }
    }
  }
  index(x, z) {
    const { nx, nz, x0, z0, step } = this.grid;
    return Math.max(0, Math.min(nz - 1, Math.round((z - z0) / step))) * nx + Math.max(0, Math.min(nx - 1, Math.round((x - x0) / step)));
  }
  #sample(field, x, z) {
    const { nx, nz, x0, z0, step } = this.grid;
    const u = Math.max(0, Math.min(nx - 1.001, (x - x0) / step)), v = Math.max(0, Math.min(nz - 1.001, (z - z0) / step));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * nx + i;
    return (field[k] * (1 - a) + field[k + 1] * a) * (1 - b) + (field[k + nx] * (1 - a) + field[k + nx + 1] * a) * b;
  }
  /** Distance to the nearest solid thing. */
  dist(x, z) { return this.#sample(this.d, x, z); }
  free(x, z, r = BODY) { return this.dist(x, z) >= r; }
  height(x, z) {
    const y = this.#sample(this.h, x, z);
    if (y === y) return y;
    const { nx } = this.grid, k = this.index(x, z); // beside an edge: the best neighbour
    let best = -Infinity;
    for (const m of [k, k - 1, k + 1, k - nx, k + nx, k - nx - 1, k - nx + 1, k + nx - 1, k + nx + 1]) if (this.h[m] > best) best = this.h[m];
    return best > -Infinity ? best : 0;
  }
  /** Closest standing room to a point; `from` keeps it reachable. */
  nearest(x, z, from) {
    const { nx, x0, z0, step } = this.grid, { area, d } = this;
    const here = from ? this.#cell(from[0], from[1]) : -1, want = here >= 0 ? area[here] : 0;
    if (this.free(x, z) && (!want || area[this.index(x, z)] === want)) return [x, z];
    let best = -1, min = Infinity;
    for (let k = 0; k < area.length; k++) {
      if (!area[k] || (want && area[k] !== want)) continue;
      const m = (x0 + (k % nx) * step - x) ** 2 + (z0 + ((k / nx) | 0) * step - z) ** 2 - Math.min(0.2, d[k] - BODY) * 0.2;
      if (m < min) { min = m; best = k; }
    }
    return best < 0 ? [x, z] : [x0 + (best % nx) * step, z0 + ((best / nx) | 0) * step];
  }
  #cell(x, z) {
    const { nx, x0, z0, step } = this.grid, k = this.index(x, z);
    if (this.area[k]) return k;
    let best = -1, min = Infinity;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const m = k + j * nx + i;
      if (!this.area[m]) continue;
      const e = (x0 + (m % nx) * step - x) ** 2 + (z0 + ((m / nx) | 0) * step - z) ** 2;
      if (e < min) { min = e; best = m; }
    }
    return best;
  }
  /** Room for a companion next to somebody at (x, z): behind first, then around, never on the other side of a wall. */
  beside(x, z, heading = 0, far = 0.95) {
    for (const d of [far, far * 0.7, far * 1.6]) for (let i = 0; i < 12; i++) {
      const t = heading + Math.PI + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * (Math.PI / 6) + 0.5, q = [x + Math.sin(t) * d, z + Math.cos(t) * d];
      if (this.free(q[0], q[1], 0.25) && this.clear(x, z, q[0], q[1], 0.2)) return q;
    }
    return this.nearest(x, z, [x, z]);
  }
  /** Can a body go straight from a to b? */
  clear(ax, az, bx, bz, r = BODY) {
    const len = Math.hypot(bx - ax, bz - az);
    for (let t = 0; t < len;) {
      const s = this.dist(ax + (bx - ax) * t / len, az + (bz - az) * t / len) - r;
      if (s < -0.03) return false;
      t += Math.max(0.05, s);
    }
    return this.dist(bx, bz) >= r - 0.03;
  }
  /** Points to walk through, last one is where you end up. Empty when there is nowhere to go. People standing about are walked around, if there is room. */
  path(from, to, self) {
    const people = [...this.movers].filter(([id, m]) => id !== self && !(m.v > 0.3) && Math.hypot(m.x - from[0], m.z - from[1]) > m.r + BODY + 0.05).map(([, m]) => m);
    if (!people.length) return this.#route(from, to);
    const { d } = this, was = [], end = this.nearest(to[0], to[1], from);
    for (const m of people) this.#cells(m.x - FAR, m.z - FAR, m.x + FAR, m.z + FAR, (k, x, z) => { const e = Math.hypot(x - m.x, z - m.z) - m.r - 0.06; if (e < d[k]) { was.push(k, d[k]); d[k] = e; } });
    const out = this.#route(from, to), last = out.at(-1);
    for (let i = was.length - 2; i >= 0; i -= 2) d[was[i]] = was[i + 1];
    return last && Math.hypot(last[0] - end[0], last[1] - end[1]) < 0.9 ? out : this.#route(from, to);
  }
  #route(from, to) {
    const { nx, x0, z0, step } = this.grid, { area, d } = this;
    to = this.nearest(to[0], to[1], from);
    if (this.clear(from[0], from[1], to[0], to[1], BODY + 0.02)) return [to];
    const start = this.#cell(from[0], from[1]), goal = this.#cell(to[0], to[1]);
    if (start < 0 || goal < 0) return [];
    const n = area.length;
    const g = this.pg ||= new Float32Array(n), seen = this.ps ||= new Uint32Array(n), prev = this.pp ||= new Int32Array(n);
    const run = this.run = ((this.run || 0) + 1) >>> 0;
    const gi = goal % nx, gj = (goal / nx) | 0;
    const guess = k => { const a = Math.abs(k % nx - gi), b = Math.abs(((k / nx) | 0) - gj); return Math.max(a, b) + 0.4142 * Math.min(a, b); };
    const keys = [], vals = [];
    const push = (f, k) => { let i = keys.length; keys.push(f); vals.push(k); while (i) { const p = (i - 1) >> 1; if (keys[p] <= f) break; keys[i] = keys[p]; vals[i] = vals[p]; i = p; } keys[i] = f; vals[i] = k; };
    const pop = () => {
      const top = vals[0], f = keys.pop(), k = vals.pop(), m = keys.length;
      if (m) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= m) break; if (c + 1 < m && keys[c + 1] < keys[c]) c++; if (keys[c] >= f) break; keys[i] = keys[c]; vals[i] = vals[c]; i = c; } keys[i] = f; vals[i] = k; }
      return top;
    };
    g[start] = 0; seen[start] = run; prev[start] = -1; push(guess(start), start);
    const closed = this.pc ||= new Uint32Array(n);
    while (keys.length) {
      const k = pop();
      if (closed[k] === run) continue;
      closed[k] = run;
      if (k === goal) break;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        if (!i && !j) continue;
        const m = k + j * nx + i;
        if (!area[m] || closed[m] === run || d[m] < BODY) continue;
        if (i && j && (!area[k + i] || !area[k + j * nx] || d[k + i] < BODY || d[k + j * nx] < BODY)) continue;
        // Walk down the middle of a path rather than scraping along the houses.
        const tight = Math.max(0, 1 - d[m] / 1.1), c = g[k] + (i && j ? 1.4142 : 1) * (1 + 1.3 * tight);
        if (seen[m] === run && g[m] <= c) continue;
        g[m] = c; seen[m] = run; prev[m] = k; push(c + guess(m), m);
      }
    }
    if (closed[goal] !== run) return [];
    const pts = [to];
    for (let k = goal; k >= 0; k = prev[k]) pts.push([x0 + (k % nx) * step, z0 + ((k / nx) | 0) * step]);
    pts[pts.length - 1] = from; // it began at the goal: now goal first, start last
    pts.reverse();
    const out = [];
    for (let i = 0; i < pts.length - 1;) {
      let j = Math.min(pts.length - 1, i + 2), good = i + 1;
      for (let jump = 1; j < pts.length;) { // gallop, then stop at the first blocked view
        if (this.#pull(pts, i, j)) { good = j; j += (jump = Math.min(12, jump * 2)); if (j >= pts.length && good < pts.length - 1) { j = good + 1; jump = 1; } }
        else if (jump > 1) { j = good + 1; jump = 1; if (!this.#pull(pts, i, j)) break; }
        else break;
      }
      out.push(pts[good]); i = good;
    }
    return out;
  }
  // A shortcut may not squeeze closer to walls than the route it replaces.
  #pull(pts, i, j) {
    const [ax, az] = pts[i], [bx, bz] = pts[j];
    let r = BODY + 0.3;
    for (let k = i; k <= j; k++) r = Math.min(r, this.dist(pts[k][0], pts[k][1]));
    return this.clear(ax, az, bx, bz, Math.max(BODY, r));
  }
  /** Move a body by (dx, dz), sliding along whatever is in the way. Returns the new [x, z]. */
  move(x, z, dx, dz, r = BODY, self) {
    const len = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(len / 0.1));
    dx /= n; dz /= n;
    for (let i = 0; i < n; i++) {
      let qx = x + dx, qz = z + dz;
      if (self !== undefined) for (const [id, m] of this.movers) { // people give way a little, but don't overlap
        if (id === self) continue;
        const ex = qx - m.x, ez = qz - m.z, e = Math.hypot(ex, ez), want = m.r + r;
        if (e < want && e > 1e-5) {
          // Walking straight at someone: step round rather than stop.
          const push = (want - e) * 0.4, side = ex * dz - ez * dx < 0 ? 0.6 : -0.6;
          qx += (ex - side * ez) / e * push; qz += (ez + side * ex) / e * push;
        }
      }
      for (let pass = 0; pass < 4; pass++) {
        const s = this.dist(qx, qz);
        if (s >= r) break;
        const e = 0.08, gx = this.dist(qx + e, qz) - this.dist(qx - e, qz), gz = this.dist(qx, qz + e) - this.dist(qx, qz - e), l = Math.hypot(gx, gz);
        if (l < 1e-6) break;
        const out = Math.min(0.2, r - s + 0.001);
        qx += gx / l * out; qz += gz / l * out;
      }
      if (this.dist(qx, qz) < Math.min(r, this.dist(x, z)) - 0.01) break; // no legal place there: stay
      x = qx; z = qz;
    }
    return [x, z];
  }
}
