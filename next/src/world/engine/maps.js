// Pictures of the place that the shaders look things up in: two shadow maps, and maps seen from above.
import { Bone, ClampToEdgeWrapping, DataTexture, DepthTexture, InstancedMesh, LessEqualCompare, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, Skeleton, SkinnedMesh, UnsignedIntType, Vector3, WebGLRenderTarget } from "three";
import { sums } from "./field.js";
import { HEIGHTS, U } from "./glsl.js";

const depth = new MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
const BIAS = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
const c = new Vector3(), up = new Vector3(0, 1, 0);

const target = size => {
  const d = new DepthTexture(size, size, UnsignedIntType); d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter;
  return new WebGLRenderTarget(size, size, { depthTexture: d, generateMipmaps: false });
};
const PART = 5; // the layer of what is drawn in this step
export class Shadow {
  constructor(size, layer) {
    this.cam = new OrthographicCamera(); this.layer = layer; this.size = size; this.rt = target(size); this.left = null;
  }
  get texture() { return this.rt.depthTexture; }
  /** Its little programs, made ahead. Otherwise the very first shadow stops everything until the graphics card has them: 20 to 50 seconds on a busy machine. */
  ready(renderer) {
    if (Shadow.made) return Promise.resolve(); const s = new Scene(), g = new PlaneGeometry(), bone = new Bone(), body = new SkinnedMesh(g, depth.clone()), old = renderer.getRenderTarget();
    body.bind(new Skeleton([bone]), new Matrix4()); s.add(new Mesh(g, depth.clone()), new InstancedMesh(g, depth.clone(), 1), body);
    this.cam.layers.set(this.layer); renderer.setRenderTarget(this.rt); const p = renderer.compileAsync(s, this.cam); renderer.setRenderTarget(old); return p.then(() => { Shadow.made = s; });
  }
  /** Fit a box (or a sphere around a point) as seen from the light, then draw what is on our layer. */
  render(renderer, scene, dir, fit, matrix, texel, soft) {
    this.left = null; this.#aim(dir, fit); this.cam.layers.set(this.layer); this.#draw(renderer, scene, this.rt, true); this.#show(matrix, texel, soft);
  }
  /** The same without a hitch: a new picture grows out of sight, a few things in every frame, and takes the old one's place when it is done.
      list: the things. shape(o, true) before one is drawn, shape(o, false) after. */
  begin(dir, fit, list) { this.#aim(dir, fit); this.left = list; this.fresh = true; }
  step(renderer, scene, most, shape, matrix, texel, soft) {
    const part = []; let n = 0;
    while (this.left.length && part.length < 5 && (!n || n + size(this.left.at(-1)) < most)) { const o = this.left.pop(); n += size(o); part.push(o); }
    for (const o of part) { shape(o, true); o.layers.enable(PART); }
    this.cam.layers.set(PART); this.#draw(renderer, scene, this.spare ||= target(this.size), this.fresh); this.fresh = false;
    for (const o of part) { o.layers.disable(PART); shape(o, false); }
    if (this.left.length) return false;
    [this.rt, this.spare] = [this.spare, this.rt]; this.left = null; this.#show(matrix, texel, soft); return true;
  }
  #aim(dir, fit) {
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
  }
  #draw(renderer, scene, to, clean) {
    const bg = scene.background, over = scene.overrideMaterial, old = renderer.getRenderTarget(), auto = renderer.autoClear;
    scene.background = null; scene.overrideMaterial = depth; renderer.autoClear = false;
    renderer.setRenderTarget(to); if (clean) { renderer.setClearColor(0, 0); renderer.clear(); } renderer.render(scene, this.cam);
    renderer.setRenderTarget(old); scene.overrideMaterial = over; scene.background = bg; renderer.autoClear = auto;
  }
  #show(matrix, texel, soft) {
    const { cam } = this; matrix.value.copy(BIAS).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const t = (cam.right - cam.left) / this.size;
    texel.value.set(Math.max(1.1, soft / t) / this.size, Math.min(0.12, t * 1.6 + 0.012));
  }
}
/** Triangles of a mesh. */
const size = o => { const g = o.geometry; return (o.userData.coarse?.index || g.index || g.attributes.position).count / 3 * (o.isInstancedMesh ? o.count : 1); };

const STEP = 0.25, RIM = 18, SHORE = 16;
function texture(data, nx, nz) {
  const t = new DataTexture(data, nx, nz, RGBAFormat);
  t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}
/** Everything known from above: ground height, contact shade, how far the shore is, roofs, lamps. */
export class Plan {
  /** What to ask the worker for (field.js). */
  static ask([x0, z0, x1, z1], ground, things, { indoor = false, shore = ground } = {}) {
    const rim = indoor ? 2 : RIM, step = STEP * Math.max(1, Math.ceil(Math.max(x1 - x0, z1 - z0) / 110)); // cell centres sit on texel centres
    return { grid: { step, x0: x0 - rim, z0: z0 - rim, nx: Math.ceil((x1 - x0 + 2 * rim) / step), nz: Math.ceil((z1 - z0 + 2 * rim) / step) }, ground: ground?.length ? ground : null, things, shore: shore?.length ? shore : null, indoor, heights: HEIGHTS, reach: SHORE };
  }
  constructor(sums) {
    Object.assign(this, sums); const { nx, nz } = this.grid, n = nx * nz; // grid, h, top, low, data
    this.ground = texture(this.data, nx, nz);
    this.light = new Float32Array(n * 3); this.lampData = new Uint8Array(n * 4);
    this.lamps = texture(this.lampData, nx, nz);
  }
  /** More things arrived: they are drawn in too. */
  async more(things) {
    const { grid, h, top, low, data } = this, out = await sums("more", { grid, h, top, low, data, things });
    this.top = out.top; this.low = out.low; this.data.set(out.data); this.ground.needsUpdate = true;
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
    for (let k = 0, q = 0; k < this.lampData.length; k += 4, q += 3) for (let a = 0; a < 3; a++) this.lampData[k + a] = L[q + a] ? 255 * 0.64 * (1 - Math.exp(-L[q + a] * 1.7)) : 0; // many lamps together never burn out
    this.lamps.needsUpdate = true;
  }
  dispose() { this.ground.dispose(); this.lamps.dispose(); }
}
