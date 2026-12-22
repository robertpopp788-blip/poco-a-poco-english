/* Decorating, seen from above: the whole room or the garden in one picture, where a thing fits in green, and one piece in the hand after another.
   screens/decorate.js has the buttons and the fingers; this is the 3D side.
     const a = await arrange(land)      land: what runs for the place on screen (world.js)
     a.frame(inset, soon)               the camera on everything       a.pan(from, to)  a.zoom(k)      a drag from one pixel to another; closer or wider
     a.at(x, y) -> placed | null        the thing under a finger       a.hold(id, uid) -> piece        take one from the row, or one that stands there
     piece { ok, spot, on(fn), to(x, y), by(dx, dz), turn(), under(x, y), drop() }                     a.end()
   Nothing is saved here: the screen does that with place.js. */
import { BufferAttribute, BufferGeometry, CircleGeometry, Group, Mesh, PerspectiveCamera, Raycaster, RingGeometry, Vector2, Vector3 } from "three";
import { app } from "../kit.js";
import world from "../../world/index.js";
import { material } from "../../world/engine/paint.js";
import { rasterGround } from "../../world/engine/field.js";
import { item } from "../eco.js";
import { wallFree } from "../place.js";

const FITS = "#3fc07a", NOT = "#e8364f", v = new Vector3(), ray = new Raycaster(), p2 = new Vector2(), rad = Math.PI / 180;
const step = (x) => Math.round(x * 4) / 4;

export async function arrange(land) {
  const E = world.engine, c = land.ctx, room = land.place === "house" ? land.host.room : null, layer = new Group(); layer.name = "arrange"; c.root.add(layer);
  const shore = !room && E.shoreTris?.length ? rasterGround(E.shoreTris, E.nav.grid) : null; // not on the pier or the boardwalk
  const ground = (x, z) => (room ? 0 : c.height(x, z)), solid = (x, z) => (room ? Math.abs(x) <= 4.95 && Math.abs(z) <= 4.45 : !shore || shore[E.nav.index(x, z)] > 0.3);
  const VIEW = room ? innerHeight > innerWidth ? { pitch: 54, yaw: 15 } : { pitch: 46, yaw: 26 } : { pitch: 50, yaw: 0 };
  let look = null, whole = 20, piece = null, dots = null;

  /* Does it fit there? The same rule for the green dots, the ring and the button. */
  const fits = (id, x, z, uid) => { const it = item(id); return it.hang && room ? wallFree(id, { x, z }, uid) : solid(x, z) && (it.rug ? Math.abs(x) + it.r * 0.6 < 5 && Math.abs(z) + it.r * 0.6 < 4.5 : c.free(x, z, Math.min(0.75, it.r * 0.7))) && land.room(id, x, z, uid); };

  /* ---------- the camera ---------- */
  const aim = (ms) => world.look({ at: [look.x, look.y, look.z], dist: look.dist, pitch: VIEW.pitch, yaw: VIEW.yaw, ms: app.calm() ? 1 : ms });
  /* Everything that can hold something, in the part of the screen that is free. */
  function frame({ top = 0, bottom = 0, left = 0 }, soon) {
    const pts = []; if (room) for (const x of [-5, 5]) for (const z of [-4.5, 4.5]) pts.push([x, 0, z], ...(z < 0 || x < 0 ? [[x, 3, z]] : []));
    else { const g = []; for (let x = -16; x <= 16; x += 1) for (let z = -16; z <= 16; z += 1) if (solid(x, z) && c.free(x, z, 0.3)) g.push([x, z]); const xs = g.map((p) => p[0]), zs = g.map((p) => p[1]); if (!g.length) xs.push(-5, 5), zs.push(-5, 5); for (const x of [Math.min(...xs), Math.max(...xs)]) for (const z of [Math.min(...zs), Math.max(...zs)]) pts.push([x, 0.7, z]); }
    const { rig, w, h } = E, cam = new PerspectiveCamera(rig.cam.fov, w / h, 0.5, 500), pitch = VIEW.pitch * rad, yaw = VIEW.yaw * rad, mid = (i) => (Math.min(...pts.map((p) => p[i])) + Math.max(...pts.map((p) => p[i]))) / 2;
    const t = { x: mid(0), z: mid(2), y: room ? 0 : 0.7, dist: 20 }, free = { l: left + 14, r: w - 14, t: top + 12, b: h - bottom - 12 };
    // The lens is shifted for sheets and buttons (engine/camera.js); the same here, so what is measured is what will be seen.
    const i0 = rig.inset, side = (i0.left - i0.right) / w, shift = (i0.bottom - i0.top) / h + (room ? -0.18 : h > w ? -0.08 : -0.24);
    for (let i = 0; i < 24; i++) {
      const d = t.dist * (rig.back || 1); cam.position.set(t.x + Math.sin(yaw) * Math.cos(pitch) * d, t.y + 0.75 + Math.sin(pitch) * d, t.z + Math.cos(yaw) * Math.cos(pitch) * d); cam.rotation.set(-pitch, yaw, 0, "YXZ"); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      const s = pts.map((p) => { v.set(...p).project(cam); return [((v.x + 1 + side) / 2) * w, ((1 - v.y - shift) / 2) * h]; }), x0 = Math.min(...s.map((p) => p[0])), x1 = Math.max(...s.map((p) => p[0])), y0 = Math.min(...s.map((p) => p[1])), y1 = Math.max(...s.map((p) => p[1]));
      const px = h / (2 * Math.tan((cam.fov * rad) / 2) * d), rx = ((x0 + x1) / 2 - (free.l + free.r) / 2) / px, ry = ((y0 + y1) / 2 - (free.t + free.b) / 2) / px / Math.sin(pitch);
      t.x += rx * Math.cos(yaw) + ry * Math.sin(yaw); t.z += -rx * Math.sin(yaw) + ry * Math.cos(yaw); t.dist *= Math.max((x1 - x0) / (free.r - free.l), (y1 - y0) / (free.b - free.t)) ** 0.8;
    }
    whole = t.dist; look = { ...t, home: { ...t } }; aim(soon ? 1 : 900);
  }
  const keep = () => { const m = room ? 3 : 9, o = look.home; look.x = Math.max(o.x - m, Math.min(o.x + m, look.x)); look.z = Math.max(o.z - m, Math.min(o.z + m, look.z)); };
  /* Out in the garden a flower is small from up there: with a piece in the hand the picture comes closer to it, and goes back afterwards. */
  function close(p) { if (room || !look) return; const o = look.home; Object.assign(look, p ? { x: p.x, z: p.z, dist: Math.min(whole, Math.max(11, whole * 0.55)) } : { x: o.x, z: o.z, dist: whole }); keep(); aim(700); }
  function pan(from, to) { const a = E.ground(...from), b = E.ground(...to); if (!a || !b) return; look.x -= b[0] - a[0]; look.z -= b[1] - a[1]; keep(); aim(60); }
  function zoom(k) { look.dist = Math.max(8, Math.min(whole * 1.15, look.dist * k)); aim(120); }

  /* ---------- what a finger is on ---------- */
  const y0 = (p, it) => (it.hang && room ? room.hang : ground(+p.x, +p.z) || 0);
  const near = (p, it, x, y) => { // distance in pixels to the thing, from its foot to its head
    const up = it.hang ? 0.4 : it.rug ? 0 : Math.max(0.5, (it.r || 0.5) * 1.6), a = E.project(+p.x, y0(p, it), +p.z), b = E.project(+p.x, y0(p, it) + up, +p.z), dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const r = E.project(+p.x + (it.r || 0.5) * Math.cos(VIEW.yaw * rad), y0(p, it), +p.z - (it.r || 0.5) * Math.sin(VIEW.yaw * rad)); return Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k) / Math.max(24, Math.hypot(r[0] - a[0], r[1] - a[1]));
  };
  function at(x, y) { let best = null, score = 1; for (const p of land.out()) { const it = item(p.id); if (!it?.r) continue; const d = near(p, it, x, y) + (it.rug ? 0.35 : 0); if (d < score) { score = d; best = p; } } return best; }

  /* ---------- where it fits: soft dots on the grass or the floor ---------- */
  function show(id, uid) {
    hide(); if (item(id).hang) return []; const S = 0.5, ok = [], R = room ? 5 : 16, x0 = room ? 0 : step(look.home.x), z0 = room ? 0 : step(look.home.z);
    for (let x = -R; x <= R; x += S) for (let z = -R; z <= R; z += S) if (fits(id, x + x0, z + z0, uid)) ok.push([x + x0, z + z0]);
    const size = room ? 0.085 : 0.1, n = 6, pos = new Float32Array(ok.length * n * 3), idx = []; ok.forEach(([x, z], i) => { const y = (ground(x, z) || 0) + (room ? 0.02 : 0.05); for (let k = 0; k < n; k++) { const q = (k / n) * Math.PI * 2; pos.set([x + Math.cos(q) * size, y, z + Math.sin(q) * size], (i * n + k) * 3); if (k > 1) idx.push(i * n, i * n + k, i * n + k - 1); } });
    const g = new BufferGeometry(), nor = new Float32Array(pos.length); for (let i = 1; i < nor.length; i += 3) nor[i] = 1; g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("normal", new BufferAttribute(nor, 3)); g.setIndex(idx);
    dots = new Mesh(g, material({ color: room ? FITS : "#c9ffd6", kind: "flat", actor: true, opacity: 0.85 })); dots.frustumCulled = false; layer.add(dots); return ok;
  }
  function hide() { if (dots) { dots.removeFromParent(); dots.geometry.dispose(); dots = null; } }

  /* ---------- the piece in the hand ---------- */
  async function hold(id, uid) {
    piece?.drop(); const it = item(id), old = uid && land.out().find((p) => p.uid === uid), model = await land.models.one(land.host.FURNITURE || land.host.THINGS, "item_" + id); if (!model || land.over) return null;
    land.held = uid || null; land.placed(); await land.redraw(); if (land.over) return null;
    const ok = show(id, uid), g = new Group(), wall = it.hang && room, r = Math.max(0.42, it.r || 0.5), lift = room ? 0.03 : 0.07; model.position.set(0, 0, 0); g.add(model); layer.add(g);
    const flat = (geo) => geo.rotateX(wall ? 0 : -Math.PI / 2), ring = new Mesh(flat(new RingGeometry(r, r + 0.11, 48)), null), disc = new Mesh(flat(new CircleGeometry(r, 48)), null), foot = new Group(); foot.add(disc, ring); layer.add(foot);
    const paint = (color) => { ring.material = material({ color, kind: "flat", actor: true }); disc.material = material({ color, kind: "flat", actor: true, opacity: 0.42 }); };
    let rot = +old?.rot || 0, good = null, tell = null; const pos = { x: 0, z: 0 }, me = { id, uid };
    /* Free spots near the middle of the picture come first. */
    const first = () => old || (wall ? [[1.4, -4.5], [2.6, -4.5], [3.8, -4.5], [-3.2, -4.5], [-5, 0.4], [-5, -1], [-5, -2.4], [-5, -3.6]].map(([x, z]) => ({ x, z })).find((s) => fits(id, s.x, s.z)) : ok.map(([x, z]) => ({ x, z, d: Math.hypot(x - look.x, z - look.z) })).sort((a, b) => a.d - b.d)[0]) || { x: look.home.x, z: look.home.z };
    function put(x, z) {
      if (wall) { if (Math.abs(z + 4.5) < Math.abs(x + 5)) { x = Math.max(-4.2, Math.min(4.2, step(x))); z = -4.5; rot = 0; } else { x = -5; z = Math.max(-3.8, Math.min(3.2, step(z))); rot = Math.PI / 2; } } else { x = step(x); z = step(z); }
      pos.x = x; pos.z = z; const y = wall ? room.hang : (ground(x, z) || 0) + lift; g.position.set(x, y, z); g.rotation.y = rot;
      foot.position.set(x + (wall && rot ? 0.04 : 0), y, z + (wall && !rot ? 0.04 : 0)); foot.rotation.y = wall ? rot : 0;
      const now = fits(id, x, z, uid); if (now !== good) { good = now; paint(good ? FITS : NOT); tell?.(good); } c.dirty?.(); world.engine.wake();
    }
    Object.defineProperties(me, Object.getOwnPropertyDescriptors({ // (Object.assign would copy what ok and spot are now)
      get ok() { return good; }, get spot() { return { x: pos.x, z: pos.z, rot: +rot.toFixed(3) }; }, canTurn: !wall, on(f) { tell = f; f(good); },
      to(x, y, off = [0, 0]) {
        if (!wall) { const p = E.ground(x, y); return p && put(p[0] - off[0], p[1] - off[1]); }
        ray.setFromCamera(p2.set((x / E.w) * 2 - 1, 1 - (y / E.h) * 2), E.rig.cam); const { origin: o, direction: d } = ray.ray, back = (-4.5 - o.z) / d.z, left = (-5 - o.x) / d.x, bx = o.x + d.x * back, lz = o.z + d.z * left;
        if (back > 0 && bx > -5) put(bx, -4.5); else if (left > 0) put(-5, lz);
      },
      /* How far the finger is from the middle of it, so it doesn't jump under the hand; null when the finger is somewhere else. */
      under(x, y, k = 1.25) { if (near(pos, it, x, y) > k) return null; const p = !wall && E.ground(x, y); return p ? [p[0] - pos.x, p[1] - pos.z] : [0, 0]; },
      by(dx, dz) { put(pos.x + dx, pos.z + dz); }, turn() { rot = (rot + Math.PI / 4) % (Math.PI * 2); put(pos.x, pos.z); },
      drop() { if (piece !== me) return; piece = null; hide(); g.removeFromParent(); foot.removeFromParent(); for (const m of [ring, disc]) m.geometry.dispose(); land.held = null; c.dirty?.(); }
    }));
    piece = me; const s = first(); put(+s.x, +s.z); close(pos); return me;
  }
  return { frame, close, pan, zoom, at, hold, get look() { return look; }, end() { piece?.drop(); hide(); layer.removeFromParent(); } };
}
