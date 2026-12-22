// Reading what the artists left in a model besides the scenery: spots, lamps, shots, colliders.
import { Color, Group, InstancedMesh, Matrix4, Object3D, Vector3 } from "three";
import { paint } from "./paint.js";

export function marks(list) {
  const spots = {}, lamps = [], shots = [], f = new Vector3(), p = new Vector3();
  for (const o of list) {
    o.getWorldPosition(p); const u = o.userData || {}, at = [p.x, p.z], name = o.name.replace(/\.\d+$/, "");
    if (/^spot_/i.test(name)) { f.set(0, 0, 1).transformDirection(o.matrixWorld); spots[name.slice(5)] = { at, look: [p.x + f.x * 2, p.z + f.z * 2] }; }
    else if (/^lamp_/i.test(name)) lamps.push({ at: [p.x, p.y, p.z], r: u.r ?? 5, color: u.color || "#ffb060" });
    else shots.push({ at, r: u.r ?? 6, dist: u.dist, pitch: u.pitch, yaw: u.yaw, lift: u.lift });
  }
  return { spots, lamps, shots };
}

export function cols(list) {
  const out = [], size = new Vector3(), c = new Vector3(), s = new Vector3(), x = new Vector3();
  for (const o of list) o.traverse(m => {
    if (!m.isMesh) return;
    m.geometry.computeBoundingBox(); m.geometry.boundingBox.getSize(size); m.geometry.boundingBox.getCenter(c).applyMatrix4(m.matrixWorld);
    s.setFromMatrixScale(m.matrixWorld); x.setFromMatrixColumn(m.matrixWorld, 0);
    if (/cyl|sphere|round/i.test(o.name)) out.push([c.x, c.z, size.x * s.x / 2]);
    else out.push({ box: [c.x, c.z, size.x * s.x, size.z * s.z], turn: Math.atan2(-x.z, x.x) });
  });
  return out;
}

/** The land above water, or the outline, as [x0, z0, x1, z1]. */
export function extent(tris, bounds) {
  let a = [Infinity, Infinity, -Infinity, -Infinity];
  const add = (x, z) => { a = [Math.min(a[0], x), Math.min(a[1], z), Math.max(a[2], x), Math.max(a[3], z)]; };
  for (let i = 0; i < tris.length; i += 3) if (tris[i + 1] > -0.3) add(tris[i], tris[i + 2]);
  if (a[0] === Infinity) for (const p of bounds || [[-16, -16], [16, 16]]) add(...p);
  return a.map((v, i) => i < 2 ? Math.max(-90, v) : Math.min(90, v));
}

/** The model isn't built yet: walk around the grey-box place, with whatever the place's own file already has. */
export async function standIn(spec) {
  const grey = await import("../places/test.js"), own = {};
  for (const k of ["mood", "view", "build"]) if (spec[k]) own[k] = spec[k];
  if (spec.build && String(spec.build).length < 40) delete own.build;
  return { root: grey.model(), spec: { mood: grey.mood, spawn: grey.spawn, spots: { ...grey.spots, ...spec.spots }, build: grey.build, ...own } };
}

/** Many copies of a model, one draw for each of its meshes. */
export function instances(object, list) {
  const g = new Group(), o = new Object3D(), m = new Matrix4();
  paint(object, { actor: false }); object.updateMatrixWorld(true);
  object.traverse(c => {
    if (!c.isMesh) return;
    const mesh = new InstancedMesh(c.geometry, c.material, list.length); mesh.layers.enable(1);
    list.forEach((it, i) => {
      o.position.set(...it.at); o.rotation.set(0, it.turn || 0, 0); o.scale.setScalar(it.scale ?? 1); o.updateMatrix();
      mesh.setMatrixAt(i, m.multiplyMatrices(o.matrix, c.matrixWorld)); if (it.color) mesh.setColorAt(i, new Color(it.color));
    });
    mesh.computeBoundingSphere(); g.add(mesh);
  });
  return g;
}
