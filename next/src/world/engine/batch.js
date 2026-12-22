// Turns whatever the artists built into a few big draws: one mesh per piece of the map and look.
import { Box3, BufferAttribute, BufferGeometry, DoubleSide, Matrix3, Mesh, Vector3 } from "three";
import { Paint, kindOf, repaint } from "./paint.js";
export const breathe = () => new Promise(r => setTimeout(r));
const FX = { matte: [0, 0, 0], leaf: [0, 255, 0], glow: [255, 0, 0], gloss: [0, 0, 255] };

export const isGround = n => /^ground/i.test(n), isDynamic = o => /^dyn_/i.test(o.name) || o.userData?.dynamic;
/** Name of the outermost named part an object belongs to, below the model's root. */
function outer(o, root) { let n = o; while (n.parent && n.parent !== root) n = n.parent; return n; }
const high = o => { while (o.parent) o = o.parent; return o; };

/**
 * Read a loaded model: what is ground, scenery, markers, moving parts.
 * -> { parts: [{ mesh, ground, far }], boxes: Map, dynamic: Map, marks: [], cols: [] }
 */
export function survey(root) {
  root.updateMatrixWorld(true);
  const parts = [], boxes = new Map(), dynamic = new Map(), marks = [], cols = [];
  const box = new Box3();
  (function walk(o) {
    const name = o.name || "";
    if (isDynamic(o)) { dynamic.set(name, o); boxes.set(name, new Box3().setFromObject(o)); return; }
    if (/^col_/i.test(name)) { cols.push(o); return; }
    if (/^(spot|lamp|shot)_/i.test(name) && !o.isMesh) marks.push(o);
    if (o.isMesh) {
      const thing = outer(o, root), owner = thing.name || o.name, ground = isGround(name) || isGround(owner), far = /^far/i.test(owner), deck = ground && /dock|pier|bridge|deck|jetty/i.test(name + owner);
      parts.push({ mesh: o, ground, far, deck, owner: thing });
      o.geometry.boundingBox || o.geometry.computeBoundingBox();
      box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      for (const n of new Set([owner, name])) if (n) boxes.has(n) ? boxes.get(n).union(box) : boxes.set(n, box.clone());
    }
    for (const c of o.children) walk(c);
  })(root);
  return { parts, boxes, dynamic, marks, cols };
}

/* The numbers of an attribute as they are meant (files may pack them), three to a corner. */
function flat(a) {
  if (!a.isInterleavedBufferAttribute && a.itemSize === 3 && a.array instanceof Float32Array) return a.array;
  const out = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { out[i * 3] = a.getX(i); out[i * 3 + 1] = a.getY(i); out[i * 3 + 2] = a.getZ(i); } return out;
}
function moved(p, count, e, out, at) {
  for (let i = 0; i < count * 3; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2]; out[at + i] = e[0] * x + e[4] * y + e[8] * z + e[12]; out[at + i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; out[at + i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
}
/** World-space triangles of some meshes, for the walking map. */
export function triangles(meshes) {
  let n = 0;
  for (const m of meshes) n += (m.geometry.index || m.geometry.attributes.position).count;
  const out = new Float32Array(n * 3); let k = 0;
  for (const m of meshes) {
    const p = m.geometry.attributes.position, idx = m.geometry.index, c = idx ? idx.count : p.count;
    const w = new Float32Array(p.count * 3); moved(flat(p), p.count, m.matrixWorld.elements, w, 0); const index = idx?.array;
    const flip = m.matrixWorld.determinant() < 0;
    for (let i = 0; i < c; i++) { const s = flip ? (i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i) : i, a = (index ? index[s] : s) * 3; out[k++] = w[a]; out[k++] = w[a + 1]; out[k++] = w[a + 2]; }
  }
  return out;
}

const packed = new Map();
export function scenery({ double = false } = {}) {
  const key = double;
  if (!packed.has(key)) packed.set(key, new Paint({ vertexColors: true, packed: true, ...(double ? { side: DoubleSide } : {}) }));
  return packed.get(key);
}

/* Which thing a mesh is part of: the node right under the model. Name it (learn/nameit) lights one thing up inside the big draws. */
const partOf = (o) => { let n = o; while (n.parent?.parent) n = n.parent; return n; };
const pieceOf = (mesh, start, count) => { const o = partOf(mesh); return { name: o.name, id: o.id, start, count, box: new Box3().copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld) }; };

/** Merge parts into cells of the map. Gives the main thread back every few milliseconds. */
export async function merge(parts, { cell = 15 } = {}) {
  const groups = new Map(), centre = new Vector3(), out = [], tall = new Map(), whole = new Map(), b = new Box3();
  for (const p of parts) { // which thing each part belongs to, and how big that thing is
    p.owner ||= outer(p.mesh, high(p.mesh)); const g = p.mesh.geometry; g.boundingBox || g.computeBoundingBox();
    b.copy(g.boundingBox).applyMatrix4(p.mesh.matrixWorld); whole.has(p.owner) ? whole.get(p.owner).union(b) : whole.set(p.owner, b.clone());
  }
  for (const [o, q] of whole) tall.set(o, q.max.y - q.min.y);
  for (const { mesh, ground, far, deck, owner } of parts) {
    const m = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material, kind = kindOf(m);
    const glow = kind === "matte" && m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.02 ? "glow" : kind;
    if (m.map || m.transparent || kind === "flat" || mesh.isSkinnedMesh || mesh.isInstancedMesh) { out.push(own(mesh, { ground, far })); continue; }
    mesh.geometry.boundingBox || mesh.geometry.computeBoundingBox();
    mesh.geometry.boundingBox.getCenter(centre).applyMatrix4(mesh.matrixWorld);
    // Ground is always near the view, so it goes in larger pieces.
    const s = ground ? cell * 2 : cell, double = m.side === DoubleSide;
    const key = far ? "far" + double : `${Math.floor(centre.x / s)},${Math.floor(centre.z / s)},${ground},${double}`;
    if (!groups.has(key)) groups.set(key, { list: [], ground, far, double });
    groups.get(key).list.push({ mesh, kind: glow, color: m.color, owner, deck });
  }
  // A cell with next to nothing in it isn't worth a draw of its own: it goes with its nearest neighbour.
  for (const g of groups.values()) { g.tris = 0; g.at = new Vector3(); for (const { mesh } of g.list) { g.tris += (mesh.geometry.index || mesh.geometry.attributes.position).count / 3; g.at.add(centre.copy(mesh.geometry.boundingBox.min).applyMatrix4(mesh.matrixWorld)); } g.at.divideScalar(g.list.length); }
  for (const [key, g] of [...groups].sort((p, q) => p[1].tris - q[1].tris)) {
    if (g.ground || g.far || g.tris > 1200) continue; let to = null, near = 26;
    for (const h of groups.values()) if (h !== g && !h.ground && !h.far && h.double === g.double && h.at.distanceTo(g.at) < near) { near = h.at.distanceTo(g.at); to = h; }
    if (to) { to.list.push(...g.list); to.tris += g.tris; groups.delete(key); }
  }
  let t = performance.now();
  for (const g of groups.values()) {
    // Thing by thing: then a thing can be left out (veil.js).
    const order = new Map(); for (const x of g.list) if (!order.has(x.owner)) order.set(x.owner, order.size);
    g.list.sort((p, q) => order.get(p.owner) - order.get(q.owner));
    const list = [];
    let nv = 0, ni = 0;
    for (const { mesh } of g.list) { nv += mesh.geometry.attributes.position.count; ni += (mesh.geometry.index || mesh.geometry.attributes.position).count; }
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), col = new Uint16Array(nv * 4), fx = new Uint8Array(nv * 4), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const n3 = new Matrix3(), root = v => (v <= 0 ? 0 : v >= 1 ? 65535 : Math.sqrt(v) * 65535); const pieces = []; let vo = 0, io = 0;
    for (const { mesh, kind, color, owner, deck } of g.list) {
      const { position, normal, color: vc } = mesh.geometry.attributes, index = mesh.geometry.index, count = position.count, k = FX[kind] || FX.matte;
      if (!normal) mesh.geometry.computeVertexNormals();
      const N = flat(mesh.geometry.attributes.normal), C = vc && flat(vc), flip = mesh.matrixWorld.determinant() < 0, last = g.ground ? (deck ? 20 : 0) : 255, { r, g: gr, b: bl } = color;
      const e = n3.getNormalMatrix(mesh.matrixWorld).elements; moved(flat(position), count, mesh.matrixWorld.elements, pos, vo * 3);
      for (let i = 0, a = vo * 4, j = 0; i < count; i++, a += 4, j += 3) {
        const x = N[j], y = N[j + 1], z = N[j + 2], nx = e[0] * x + e[3] * y + e[6] * z, ny = e[1] * x + e[4] * y + e[7] * z, nz = e[2] * x + e[5] * y + e[8] * z, l = 127 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        nor[a] = nx * l; nor[a + 1] = ny * l; nor[a + 2] = nz * l;
        col[a] = root(C ? C[j] * r : r); col[a + 1] = root(C ? C[j + 1] * gr : gr); col[a + 2] = root(C ? C[j + 2] * bl : bl); col[a + 3] = 65535;
        fx[a] = k[0]; fx[a + 1] = k[1]; fx[a + 2] = k[2]; fx[a + 3] = last;
      }
      const c = index ? index.count : count, I = index?.array;
      for (let i = 0; i < c; i++) { const s = flip ? (i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i) : i; idx[io + i] = vo + (I ? I[s] : s); }
      pieces.push(pieceOf(mesh, io, c));
      if (!g.ground && !g.far) {
        let t = list.at(-1); if (t?.owner !== owner) list.push(t = { owner, name: owner.name, start: io, count: 0, low: owner.userData.low || tall.get(owner) < 0.7 || whole.get(owner).max.y < 0.9 /* a raft in the water covers nobody */, box: new Box3() });
        t.count += c; t.box.union(b.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld));
      }
      vo += count; io += c;
      if (performance.now() - t > 9) { await breathe(); t = performance.now(); }
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("normal", new BufferAttribute(nor, 4, true));
    geo.setAttribute("color", new BufferAttribute(col, 4, true));
    geo.setAttribute("fx", new BufferAttribute(fx, 4, true));
    geo.setIndex(new BufferAttribute(idx, 1));
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    const mesh = new Mesh(geo, scenery(g));
    mesh.name = g.far ? "far" : g.ground ? "ground" : "scenery";
    mesh.userData = { ground: g.ground, far: g.far, double: g.double, box: geo.boundingBox, merged: true, pieces, ...(list.length ? { things: list, fine: geo.index } : {}) };
    if (!g.far && !g.ground) mesh.layers.enable(1);
    if (g.ground) mesh.layers.enable(3);
    out.push(mesh);
  }
  for (const m of out) { m.matrixAutoUpdate = false; m.updateMatrix(); m.matrixWorldNeedsUpdate = true; }
  return out;
}
// Textured or see-through: its own draw, but still baked to where it stands.
function own(mesh, { ground, far }) {
  mesh.geometry.boundingBox || mesh.geometry.computeBoundingBox();
  const colors = !!mesh.geometry.attributes.color, geo = mesh.isSkinnedMesh ? mesh.geometry : mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  if (mesh.isInstancedMesh) { mesh.material = repaint(mesh.material, false, colors); mesh.layers.enable(1); return mesh; }
  const o = new Mesh(geo, repaint(mesh.material, false, colors));
  geo.computeBoundingBox();
  o.name = mesh.name; o.userData = { ground, far, box: geo.boundingBox, pieces: [pieceOf(mesh, 0, (geo.index || geo.attributes.position).count)] };
  if (!ground && !far && !mesh.material.transparent) o.layers.enable(1);
  if (ground) o.layers.enable(3);
  return o;
}
