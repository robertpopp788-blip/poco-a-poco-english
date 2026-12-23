// What stands between the camera and the player goes away, as a whole thing or not at all: a tree fades out, a thin lamp post just stays.
// Merged scenery remembers which stretch of its triangles is which thing (userData.things), so a hidden thing is simply not drawn;
// only while it fades does it get a draw of its own. Shadows stay on the ground.
import { Box3, BufferGeometry, Matrix4, Mesh, Vector3 } from "three";
import { Paint } from "./paint.js";

const NX = 28, NY = 20, M = new Matrix4(), V = new Vector3(), B = new Box3();
/* The chair she sits in stays. */
const under = (b, p) => b.max.y - p.y < 1.4 && p.x > b.min.x && p.x < b.max.x && p.z > b.min.z && p.z < b.max.z;
/* People, while the camera is borrowed: whoever stands in front of those it is about, right in front of the lens or between the two who talk fades out of
   the picture, shadow and all, and is back when the camera is. about: ids (she herself is one of them unless world.look({ her: false })); nobody of
   them to be seen: the spot it looks at. Her companion stays unless told otherwise, and so do those who play along (play:...). ["*"] keeps everybody. */
class Aside {
  constructor() { this.out = new Map(); }
  clear() { for (const [a, g] of this.out) { g.show(0); a.away = false; } this.out.clear(); }
  look(cam, focus, actors, ids, her = true) {
    M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const e = M.elements, [zx, , , , , zy] = cam.projectionMatrix.elements, keep = new Set();
    const box = (p, h = 1.25, r = 0.3) => { // where on the screen, and how far away
      const y = p.y + h / 2, w = e[3] * p.x + e[7] * y + e[11] * p.z + e[15]; if (w < 0.1) return null;
      const u = (e[0] * p.x + e[4] * y + e[8] * p.z + e[12]) / w, v = (e[1] * p.x + e[5] * y + e[9] * p.z + e[13]) / w, rx = zx * Math.max(0.36, r * 1.2) / w, ry = zy * h * 0.55 / w; return { x0: u - rx, x1: u + rx, y0: v - ry, y1: v + ry, w };
    };
    if (!ids?.includes("*")) {
      const list = actors.filter(a => a.model && !a.hidden), mine = list.filter(a => (a.id === "player" ? her : ids?.includes(a.id))), about = mine.map(a => box(a.position, a.height, a.radius)).filter(Boolean), mid = -V.copy(focus).applyMatrix4(cam.matrixWorldInverse).z;
      if (!about.length) { const b = box(focus, 1.25, 0.6); if (b) about.push(b); }
      for (const a of list) {
        if (mine.includes(a) || a.id.startsWith("play:") || (a.id === "pet" && !ids && her)) continue;
        const b = box(a.position, a.height, a.radius), out = this.out.has(a), more = out ? 0.08 : 0.03, near = out ? 0.3 : 0.5;
        let gone = !b ? out : b.w < mid * (out ? 0.55 : 0.48) && b.x1 > -1 && b.x0 < 1 && b.y1 > -1 && b.y0 < 1;
        if (b) for (const s of about) if (b.w < s.w - near && b.x0 < s.x1 + more && b.x1 > s.x0 - more && b.y0 < s.y1 + more && b.y1 > s.y0 - more) gone = true;
        if (ids && mine.length === 2) { const [p, q] = mine.map(m => m.position), x = q.x - p.x, z = q.z - p.z, l = x * x + z * z || 1, k = ((a.position.x - p.x) * x + (a.position.z - p.z) * z) / l; if (k > 0.08 && k < 0.92 && Math.hypot(a.position.x - p.x - x * k, a.position.z - p.z - z * k) < (out ? 1 : 0.9)) gone = true; }
        if (gone) keep.add(a);
      }
    }
    for (const a of keep) { const g = this.out.get(a); if (g) g.want = 1; else this.out.set(a, { k: 0, want: 1, show: loose(a.model.object, true) }); }
    for (const [a, g] of this.out) if (!keep.has(a)) g.want = 0;
  }
  fade(dt, now) {
    for (const [a, g] of this.out) {
      const k = now || g.want === g.k ? g.want : g.want > g.k ? Math.min(1, g.k + dt / 0.22) : Math.max(0, g.k - dt / 0.3); if (k === g.k && k) continue;
      g.k = k; g.show(k); a.away = k === 1; if (!k && !g.want) this.out.delete(a);
    }
  }
}
export class Veil {
  constructor() { this.gone = new Map(); this.hung = new Map(); this.boxes = new WeakMap(); this.mask = new Uint8Array(NX * NY); this.count = 0; this.aside = new Aside(); this.stays = null; } // stays: ids of things that are being looked at (Name it): never taken out
  clear() { this.gone.clear(); this.hung.clear(); this.aside.clear(); }

  /** Look every few frames; fade every frame. fixed: merged scenery. loose: boats, rides. now: no fading (a jump). people: only while the camera is borrowed.
      faces: those of them whose head and chest nothing may cover, not even a lamp post (world.look({ clear: true })). */
  update(dt, { cam, player, height, fixed, loose, now, w, h, ground, people = [], who, her, keep, faces = [] }) {
    this.keep = keep;
    if (now || --this.count <= 0) { this.count = 6; this.#look(cam, player, height, fixed, loose, w / h, ground, faces); if (people.length || this.aside.out.size) this.aside.look(cam, player, people, who, her); }
    this.aside.fade(dt, now);
    for (const [key, g] of this.gone) {
      const k = now || g.want === g.k ? g.want : g.want > g.k ? Math.min(1, g.k + dt / 0.22) : Math.max(0, g.k - dt / 0.35);
      if (k === g.k && k !== 0) continue;
      g.k = k; g.show(k); if (!k && !g.want) this.gone.delete(key);
    }
  }

  #look(cam, p, height, fixed, loose, aspect, ground, faces) {
    cam.updateMatrixWorld(); M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const tall = Math.max(1, height), e = cam.projectionMatrix.elements;
    // A window around her: 3.4 m wide and high. Its middle (half: how far up and down) is she herself.
    const eye = (q, up, half) => { const mid = V.set(q.x, q.y + up, q.z).applyMatrix4(cam.matrixWorldInverse).z; V.set(q.x, q.y + up, q.z).applyMatrix4(M); return { x: V.x, y: V.y, rx: 1.7 * e[0] / -mid, ry: 1.7 * e[5] / -mid, z: -mid - 0.45, bx: 0.3 / 1.7, by: half / 1.7 }; };
    const eyes = [eye(p, tall * 0.5, tall * 0.5), ...faces.map(a => { const h = Math.max(0.7, a.height ?? 1.25); return eye(a.position, h * 0.72, h * 0.3); })], feet = [p, ...faces.map(a => a.position)];
    const near = b => eyes.some(o => this.#near(b, o)), sat = b => feet.some(q => under(b, q));
    const seen = new Map(), at = cam.position;
    for (const m of fixed) {
      const u = m.userData; if (u.ground || u.far || !m.visible || !near(u.box)) continue;
      if (u.things) { for (const t of u.things) if (!t.low && !this.stays?.has(t.owner.id) && t.owner.name !== this.keep && !sat(t.box) && near(t.box)) put(t.owner, t.box, { m, t }); } else if (!m.isInstancedMesh) put(m, u.box, { o: m });
    }
    for (const o of loose) {
      if (fixed.includes(o) || !o.visible || o.isInstancedMesh || o.userData.stays || this.stays?.has(o.id) || o.name === this.keep) continue;
      const b = this.#box(o); if (!b.isEmpty() && b.max.y - b.min.y > 0.7 && !(faces.length && sat(b)) && near(b)) put(o, b, { o });
    }
    function put(key, box, part) { let s = seen.get(key); if (!s) seen.set(key, s = { box: new Box3(), parts: [] }); s.box.union(box); s.parts.push(part); }
    const keep = new Set();
    for (const [key, { box, parts }] of seen) {
      const g = this.gone.get(key), inside = B.copy(box).expandByScalar(0.35).containsPoint(at) && !box.containsPoint(V.set(p.x, p.y + 0.3, p.z)) && // the room both are in stays round them
         box.max.y - box.min.y < 12 && Math.max(box.max.x - box.min.x, box.max.z - box.min.z) < 13;
      const under = /^roof/i.test(key.name || "") && p.x > box.min.x && p.x < box.max.x && p.z > box.min.z && p.z < box.max.z && p.y < box.max.y; // a roof over her head
      let [body, wide] = inside || under ? [1, 1] : this.#cover(parts, eyes[0]); if (body <= 0.15) for (const o of eyes.slice(1)) body = Math.max(body, this.#cover(parts, o)[0]);
      if (g ? body > 0.06 || wide > 0.34 : body > 0.15 || wide > 0.52) { keep.add(key); if (g) g.want = 1; else this.gone.set(key, fader(parts, 1));
        // What hangs on it (lanterns in a tree, a swing) goes along, it can't stay in the air.
        for (const [k2, p2] of this.#hanging(key, box, fixed, loose, ground)) { if (this.stays?.has(k2.id)) continue; keep.add(k2); const h = this.gone.get(k2); if (h) h.want = 1; else this.gone.set(k2, fader(p2, 1)); }
      }
    }
    for (const [key, g] of this.gone) if (!keep.has(key)) g.want = 0;
  }
  #box(o) { let b = this.boxes.get(o); if (!b || !b.at.equals(o.position)) { b = new Box3().setFromObject(o); b.at = o.position.clone(); this.boxes.set(o, b); } return b; }
  #hanging(key, box, fixed, loose, ground) {
    if (!this.hung.has(key)) {
      const out = new Map(), up = b => { b.getCenter(V); return box.containsPoint(V) && b.min.y > ground(V.x, V.z) + 0.3; };
      if (box.max.y - box.min.y > 2) {
        for (const m of fixed) for (const t of m.userData.things || []) if (t.owner !== key && up(t.box)) out.has(t.owner) ? out.get(t.owner).push({ m, t }) : out.set(t.owner, [{ m, t }]);
        for (const o of loose) if (o !== key && !fixed.includes(o) && !o.isInstancedMesh && !o.userData.stays && up(this.#box(o))) out.set(o, [{ o }]);
      }
      this.hung.set(key, out);
    }
    return this.hung.get(key);
  }
  // Could this box be in the window, in front of her? Its eight corners on the screen.
  #near(b, { x, y, rx, ry, z }) {
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9, front = Infinity, e = M.elements;
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? b.max.x : b.min.x, py = i & 2 ? b.max.y : b.min.y, pz = i & 4 ? b.max.z : b.min.z, w = e[3] * px + e[7] * py + e[11] * pz + e[15];
      front = Math.min(front, w); if (w < 0.1) return z > 0.1; // it reaches behind the camera
      const u = (e[0] * px + e[4] * py + e[8] * pz + e[12]) / w, v = (e[1] * px + e[5] * py + e[9] * pz + e[13]) / w;
      x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
    }
    return front < z && x0 < x + rx && x1 > x - rx && y0 < y + ry && y1 > y - ry;
  }
  // How much of her, and of the window around her, does it cover? Its triangles, drawn small.
  #cover(parts, eye) {
    const mask = this.mask.fill(0);
    for (const { m, t, o } of parts) {
      if (t) draw(m.geometry, m.userData.fine, M, t.start, t.count, eye, mask);
      else o.traverse(c => { if (c.isMesh && c.visible && !c.isInstancedMesh && !c.isSkinnedMesh) { MW.multiplyMatrices(M, c.matrixWorld); const g = c.geometry; draw(g, g.index, MW, 0, (g.index || g.attributes.position).count, eye, mask); } });
    }
    let all = 0, body = 0, size = 0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const on = mask[j * NX + i], a = Math.abs((i + 0.5) / NX * 2 - 1), b = Math.abs((j + 0.5) / NY * 2 - 1); all += on;
      if (a <= Math.max(eye.bx, 1.01 / NX) && b <= eye.by) { size++; body += on; }
    }
    return [body / (size || 1), all / (NX * NY)];
  }
}
const MW = new Matrix4(); let P = new Float32Array(3000);
function draw(g, idx, mat, start, count, { x, y, rx, ry, z }, mask) {
  const p = g.attributes.position, e = mat.elements; if (P.length < p.count * 3) P = new Float32Array(p.count * 3);
  // Corners in window cells; only those this stretch uses.
  let lo = Infinity, hi = -1; for (let i = start; i < start + count; i++) { const k = idx ? idx.array[i] : i; if (k < lo) lo = k; if (k > hi) hi = k; }
  for (let k = lo; k <= hi; k++) {
    const a = p.getX(k), b = p.getY(k), c = p.getZ(k), w = e[3] * a + e[7] * b + e[11] * c + e[15];
    P[k * 3] = ((e[0] * a + e[4] * b + e[8] * c + e[12]) / w - x + rx) / (2 * rx) * NX - 0.5; P[k * 3 + 1] = ((e[1] * a + e[5] * b + e[9] * c + e[13]) / w - y + ry) / (2 * ry) * NY - 0.5; P[k * 3 + 2] = w;
  }
  for (let i = start; i < start + count; i += 3) {
    const a = (idx ? idx.array[i] : i) * 3, b = (idx ? idx.array[i + 1] : i + 1) * 3, c = (idx ? idx.array[i + 2] : i + 2) * 3, wa = P[a + 2], wb = P[b + 2], wc = P[c + 2];
    if (wa < 0.1 || wb < 0.1 || wc < 0.1 || (wa > z && wb > z && wc > z)) continue;
    const ax = P[a], ay = P[a + 1], bx = P[b], by = P[b + 1], cx = P[c], cy = P[c + 1];
    const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), i1 = Math.min(NX - 1, Math.floor(Math.max(ax, bx, cx))), j0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))), j1 = Math.min(NY - 1, Math.floor(Math.max(ay, by, cy)));
    for (let j = j0; j <= j1; j++) for (let q = i0; q <= i1; q++) {
      if (mask[j * NX + q]) continue;
      const s = (bx - ax) * (j - ay) - (by - ay) * (q - ax), t = (cx - bx) * (j - by) - (cy - by) * (q - bx), r = (ax - cx) * (j - cy) - (ay - cy) * (q - cx);
      if (!((s >= 0 && t >= 0 && r >= 0) || (s <= 0 && t <= 0 && r <= 0))) continue;
      const all = s + t + r; if (all && all / (s / wc + t / wa + r / wb) < z) mask[j * NX + q] = 1; // here, is it in front of her?
    }
  }
}

// ---------- taking a thing out, and putting it back ----------
function fader(parts, want) {
  const own = parts.map(({ m, t, o }) => (t ? piece(m, t) : loose(o)));
  return { k: 0, want, show(k) { for (const f of own) f(k); } };
}
function piece(m, t) {
  let mat = null;
  return k => {
    const hid = m.userData.hidden ||= new Set(), was = hid.has(t);
    if (k > 0 && !was) { hid.add(t); trim(m); } else if (!k && was) { hid.delete(t); trim(m); }
    if (k > 0 && k < 1) {
      if (!t.ghost) { // the same triangles, by themselves
        const g = new BufferGeometry(), s = m.geometry; for (const n in s.attributes) g.setAttribute(n, s.attributes[n]); g.setIndex(m.userData.fine); g.setDrawRange(t.start, t.count); g.boundingSphere = s.boundingSphere; g.boundingBox = s.boundingBox; g.userData.keep = true;
        t.ghost = new Mesh(g); t.ghost.matrixAutoUpdate = false; t.ghost.raycast = () => {};
      }
      mat ||= take(m.userData.double); t.ghost.material = mat; mat.gone.value = k; if (!t.ghost.parent) m.add(t.ghost);
    } else if (t.ghost?.parent) { t.ghost.removeFromParent(); give(mat); mat = null; }
  };
}
const spare = [];
function take(double) { const i = spare.findIndex(m => !!m.userData.double === !!double); return i >= 0 ? spare.splice(i, 1)[0] : ghostly(double); }
function give(m) { if (m) spare.push(m); }
export function ghostly(double) { const m = new Paint({ vertexColors: true, packed: true, cut: true, ...(double ? { side: 2 } : {}) }); m.userData.double = !!double; m.shared = true; return m; }
function loose(o, whole) { // whole: its shadow goes with it (people)
  const list = []; o.traverse(c => { if (c.isMesh && c.material instanceof Paint) list.push({ c, mat: c.material, fade: null }); });
  return k => { for (const l of list) {
    if (k > 0) { if (!l.fade) { l.fade = l.mat.clone(); l.fade.cut = true; l.c.material = l.fade; } l.fade.gone.value = k; } else if (l.fade) { l.c.material = l.mat; l.fade.dispose(); l.fade = null; }
    if (!whole) k === 1 ? l.c.layers.disable(0) : l.c.layers.enable(0); // its shadow layer stays
  } };
}
/** For its shadow: whole again, and with fewer triangles if those are there; then back. */
export function shape(m, on) { if (!m.userData.things) return; if (!on) return trim(m); full(m); if (m.userData.coarse) m.geometry.setIndex(m.userData.coarse.index); }
function full(m) { const g = m.geometry; if (Array.isArray(m.material)) { m.material = m.material[0]; g.clearGroups(); } if (g.index !== m.userData.fine) g.setIndex(m.userData.fine); }
/** Draw everything but what is hidden; far away with fewer triangles (coarse.js). */
export function trim(m) {
  full(m); const g = m.geometry, { hidden: hid, things, coarse } = m.userData, far = m.userData.away && coarse; if (far) g.setIndex(coarse.index);
  if (!hid?.size) return;
  let at = 0; const end = g.index.count, add = to => { if (to > at) g.addGroup(at, to - at, 0); };
  things.forEach((t, i) => { if (!hid.has(t)) return; const [start, count] = far ? coarse.spans[i] : [t.start, t.count]; add(start); at = start + count; }); add(end);
  if (!g.groups.length) g.addGroup(0, 0, 0); m.material = [m.material];
}
