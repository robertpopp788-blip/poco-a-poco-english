// Pictures of the place that the shaders look things up in: two shadow maps, and maps seen from above.
import { ClampToEdgeWrapping, DataTexture, DepthTexture, LessEqualCompare, LinearFilter, Matrix4, MeshBasicMaterial, OrthographicCamera, RGBAFormat, UnsignedIntType, Vector3, WebGLRenderTarget } from "three";
import { edt, rasterGround } from "./nav.js";
import { HEIGHTS, U } from "./glsl.js";

const depth = new MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
const BIAS = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
const c = new Vector3(), up = new Vector3(0, 1, 0);

export class Shadow {
  constructor(size, layer) {
    this.cam = new OrthographicCamera(); this.cam.layers.set(layer);
    this.resize(size);
  }
  resize(size) {
    if (this.size === size) return;
    this.rt?.dispose(); this.rt?.depthTexture.dispose();
    this.size = size;
    const d = new DepthTexture(size, size, UnsignedIntType);
    d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter;
    this.rt = new WebGLRenderTarget(size, size, { depthTexture: d, generateMipmaps: false });
  }
  get texture() { return this.rt.depthTexture; }
  /** Fit a box (or a sphere around a point) as seen from the light, then draw what is on our layer. */
  render(renderer, scene, dir, fit, matrix, texel, soft) {
    const { cam } = this, d = new Vector3(...dir);
    if (fit.r) {
      cam.position.copy(fit.at).addScaledVector(d, 30); cam.up.copy(up); cam.lookAt(fit.at);
      cam.left = cam.bottom = -fit.r; cam.right = cam.top = fit.r; cam.near = 1; cam.far = 60;
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      // Move in whole texels, or the edges crawl while she walks.
      const s = 2 * fit.r / this.size;
      c.copy(fit.at).applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).setPosition(0, 0, 0).invert());
      cam.position.addScaledVector(new Vector3().setFromMatrixColumn(cam.matrixWorld, 0), Math.round(c.x / s) * s - c.x)
        .addScaledVector(new Vector3().setFromMatrixColumn(cam.matrixWorld, 1), Math.round(c.y / s) * s - c.y);
    } else {
      const { min, max } = fit; c.addVectors(min, max).multiplyScalar(0.5);
      cam.position.copy(c).add(d); cam.up.copy(up); cam.lookAt(c); cam.position.copy(c); cam.updateMatrixWorld();
      const inv = new Matrix4().copy(cam.matrixWorld).invert(), p = new Vector3(), lo = new Vector3(1e9, 1e9, 1e9), hi = lo.clone().negate();
      for (let i = 0; i < 8; i++) { p.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(inv); lo.min(p); hi.max(p); }
      Object.assign(cam, { left: lo.x - 0.5, right: hi.x + 0.5, bottom: lo.y - 0.5, top: hi.y + 0.5, near: -hi.z - 1, far: -lo.z + 1 });
    }
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const w = cam.right - cam.left, bg = scene.background, over = scene.overrideMaterial, old = renderer.getRenderTarget();
    scene.background = null; scene.overrideMaterial = depth;
    renderer.setRenderTarget(this.rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam);
    renderer.setRenderTarget(old); scene.overrideMaterial = over; scene.background = bg;
    matrix.value.copy(BIAS).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const t = w / this.size;
    texel.value.set(Math.max(1.1, soft / t) / this.size, Math.min(0.12, t * 1.6 + 0.012));
  }
  dispose() { this.rt.depthTexture.dispose(); this.rt.dispose(); }
}

const STEP = 0.25, RIM = 18, SHORE = 16;
function texture(data, nx, nz) {
  const t = new DataTexture(data, nx, nz, RGBAFormat);
  t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}
function blur(src, nx, nz, r) {
  const tmp = new Float32Array(src.length), n = 2 * r + 1;
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < nz; j++) { let s = 0; for (let i = -r; i < nx; i++) { s += (i + r < nx ? src[j * nx + i + r] : 0) - (i - r - 1 >= 0 ? src[j * nx + i - r - 1] : 0); if (i >= 0) tmp[j * nx + i] = s / n; } }
    for (let i = 0; i < nx; i++) { let s = 0; for (let j = -r; j < nz; j++) { s += (j + r < nz ? tmp[(j + r) * nx + i] : 0) - (j - r - 1 >= 0 ? tmp[(j - r - 1) * nx + i] : 0); if (j >= 0) src[j * nx + i] = s / n; } }
  }
  return src;
}

/** Everything known from above: ground height, contact shade, how far the shore is, roofs, lamps. */
export class Plan {
  constructor([x0, z0, x1, z1], ground, things, { indoor = false, shore = ground } = {}) {
    const rim = indoor ? 2 : RIM, step = STEP * Math.max(1, Math.ceil(Math.max(x1 - x0, z1 - z0) / 110));
    const nx = Math.ceil((x1 - x0 + 2 * rim) / step), nz = Math.ceil((z1 - z0 + 2 * rim) / step), n = nx * nz;
    // Cell centres sit on texel centres.
    const g = this.grid = { step, x0: x0 - rim, z0: z0 - rim, nx, nz };
    const h = this.h = ground?.length ? rasterGround(ground, g) : new Float32Array(n).fill(indoor ? 0 : -1);
    this.top = new Float32Array(n).fill(-1e3); this.low = new Float32Array(n).fill(1e3); this.#stamp(things);
    const beach = shore?.length ? rasterGround(shore, g) : h, land = new Uint8Array(n); // docks and bridges stand over water: no beach around them
    for (let k = 0; k < n; k++) land[k] = beach[k] > 0 ? 1 : 0;
    const reach = edt(land, nx, nz), sea = blur(Float32Array.from(reach, v => Math.min(1, Math.max(0, v - 0.5) * step / SHORE)), nx, nz, 1), data = new Uint8Array(n * 4);
    for (let k = 0; k < n; k++) {
      data[4 * k + 1] = Math.max(0, Math.min(255, ((h[k] === h[k] ? h[k] : -1) - HEIGHTS[0]) / (HEIGHTS[1] - HEIGHTS[0]) * 255));
      data[4 * k + 2] = sea[k] * 255; data[4 * k + 3] = 255;
    }
    this.data = data; this.#contact();
    this.ground = texture(data, nx, nz);
    this.light = new Float32Array(n * 3); this.lampData = new Uint8Array(n * 4);
    this.lamps = texture(this.lampData, nx, nz);
  }
  /** More things arrived: only they are drawn in, a slice at a time. */
  async more(things, breathe) {
    for (let i = 0; i < things.length; i += 54000) { this.#stamp(things.subarray(i, i + 54000)); await breathe(); }
    this.#contact(); this.ground.needsUpdate = true;
  }
  #stamp(things) {
    const { top, low, grid: g } = this, { nx, nz, step } = g;
    const px = (x) => Math.round((x - g.x0) / step), pz = (z) => Math.round((z - g.z0) / step);
    for (let t = 0; t < things.length; t += 9) {
      const xs = [things[t], things[t + 3], things[t + 6]], ys = [things[t + 1], things[t + 4], things[t + 7]], zs = [things[t + 2], things[t + 5], things[t + 8]];
      const hi = Math.max(...ys), lo = Math.min(...ys);
      // Triangles are small next to a cell or flat enough: their box is all we need.
      const i0 = Math.max(0, px(Math.min(...xs))), i1 = Math.min(nx - 1, px(Math.max(...xs))), j0 = Math.max(0, pz(Math.min(...zs))), j1 = Math.min(nz - 1, pz(Math.max(...zs)));
      const wide = (i1 - i0 > 2 && j1 - j0 > 2);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * nx + i;
        if (wide && !over(xs, zs, g.x0 + i * step, g.z0 + j * step)) continue;
        if (hi > top[k]) top[k] = hi; if (lo < low[k]) low[k] = lo;
      }
    }
  }
  // Contact shade: where something stands low over the ground, and softly around it.
  #contact() {
    const { h, top, low, data, grid: { nx, nz } } = this, n = nx * nz, ao = new Float32Array(n);
    for (let k = 0; k < n; k++) { const y = h[k] === h[k] ? h[k] : -2; if (top[k] > y + 0.12) ao[k] = Math.max(0, Math.min(1, 1.12 - Math.max(0, low[k] - y) / 2.6)) * Math.min(1, (top[k] - y) / 0.7); }
    blur(ao, nx, nz, 1); const wide = blur(ao.slice(), nx, nz, 3);
    for (let k = 0; k < n; k++) data[4 * k] = Math.min(1, ao[k] * 0.55 + wide[k] * 0.75) * 255;
  }
  use() {
    const { x0, z0, nx, nz, step } = this.grid;
    U.uRect.value.set(x0 - step / 2, z0 - step / 2, nx * step, nz * step);
    U.uGround.value = this.ground; U.uLamps.value = this.lamps;
  }
  /** Highest thing at a point, for the camera. */
  roof(x, z) {
    const { x0, z0, step, nx, nz } = this.grid, i = Math.round((x - x0) / step), j = Math.round((z - z0) / step);
    if (i < 0 || j < 0 || i >= nx || j >= nz) return -1e3;
    const k = j * nx + i, y = this.h[k];
    return Math.max(this.top[k], y === y ? y : -1e3);
  }
  setLamps(list) {
    const { x0, z0, step, nx, nz } = this.grid, L = this.light.fill(0);
    for (const { at, r, rgb, on } of list) {
      if (!on) continue;
      const i0 = Math.max(0, Math.floor((at[0] - r - x0) / step)), i1 = Math.min(nx - 1, Math.ceil((at[0] + r - x0) / step)), j0 = Math.max(0, Math.floor((at[2] - r - z0) / step)), j1 = Math.min(nz - 1, Math.ceil((at[2] + r - z0) / step));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const d = Math.hypot(x0 + i * step - at[0], z0 + j * step - at[2]) / r;
        if (d >= 1) continue;
        const f = (1 - d * d) ** 2 / (1 + 5 * d * d), k = (j * nx + i) * 3;
        L[k] += rgb[0] * f; L[k + 1] += rgb[1] * f; L[k + 2] += rgb[2] * f;
      }
    }
    for (let k = 0, q = 0; k < this.lampData.length; k += 4, q += 3) for (let a = 0; a < 3; a++) this.lampData[k + a] = 255 * 0.64 * (1 - Math.exp(-L[q + a] * 1.7)); // many lamps together never burn out
    this.lamps.needsUpdate = true;
  }
  dispose() { this.ground.dispose(); this.lamps.dispose(); }
}
function over(xs, zs, x, z) {
  const e = (a, b) => (xs[b] - xs[a]) * (z - zs[a]) - (zs[b] - zs[a]) * (x - xs[a]), p = e(0, 1), q = e(1, 2), r = e(2, 0);
  return (p >= 0 && q >= 0 && r >= 0) || (p <= 0 && q <= 0 && r <= 0);
}
