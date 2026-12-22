/* Fewer draws for what the places add themselves. A loaded model is one draw for each kind of surface, and once more for its moving shadow.
     await one(object)          something that moves (a bell, a boat): all its surfaces in one mesh, still turning around its own middle
     await still(ctx, object)   something that stays where it is now: one mesh, with its shadow in the picture of the scenery's shadows */
import { DoubleSide, Matrix4, Mesh } from "three";
import { merge } from "../engine/batch.js";
import { Paint } from "../engine/paint.js";

const looks = new Map();
function look(double) { if (!looks.has(double)) looks.set(double, new Paint({ vertexColors: true, packed: true, actor: true, ...(double ? { side: DoubleSide } : {}) })); return looks.get(double); }
/* What can be put together: painted surfaces without a picture on them. */
function pieces(object, from) {
  const list = []; object.updateWorldMatrix(true, true);
  object.traverseVisible((o) => {
    const m = o.material; if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(m) || m.map || m.transparent || m.packed || m.kind === "flat") return;
    const mesh = new Mesh(o.geometry, { color: m.color, side: m.side, userData: { kind: m.kind || "matte" } }); mesh.matrixWorld.multiplyMatrices(from, o.matrixWorld); list.push({ mesh, o });
  });
  return list;
}
const put = (list) => merge(list.map(({ mesh }) => ({ mesh, ground: false, far: false })), { cell: 1e6 });
const drop = (list) => list.forEach(({ o }) => { o.removeFromParent(); o.geometry.dispose(); });

export async function one(object) {
  if (!object) return object;
  const list = pieces(object, new Matrix4()), back = object.matrixWorld.clone().invert(); if (list.length < 2) return object;
  list.forEach(({ mesh }) => mesh.matrixWorld.premultiply(back));
  const made = await put(list); drop(list);
  for (const m of made) { m.material = look(m.material.side === DoubleSide); m.layers.set(0); m.layers.enable(2); m.name = object.name + "_all"; m.userData = { painted: true }; object.add(m); }
  return object;
}
export async function still(ctx, object) {
  const e = ctx.world.engine, list = pieces(object, new Matrix4()), made = await put(list); drop(list); object.removeFromParent();
  if (e?.root !== ctx.root) return made.forEach((m) => m.geometry.dispose());
  for (const m of made) { m.name = object.name || "still"; ctx.root.add(m); e.fixed.push(m); }
  ctx.dirty();
}
