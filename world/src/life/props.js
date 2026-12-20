import { BufferAttribute, Color, Mesh, MeshBasicMaterial } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function tint(geometry, color) {
  const c = new Color(color), a = new Float32Array(geometry.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) c.toArray(a, i);
  return geometry.setAttribute("color", new BufferAttribute(a, 3));
}

// Bake the direct children in parent space. Raycasts still see the originals,
// including their names and local hit coordinates. Never change cached GLB assets.
export function mergeProps(parent, meshes) {
  const hidden = new MeshBasicMaterial({ visible: false });
  const parts = meshes.map(o => {
    o.updateMatrix();
    return o.geometry.clone().applyMatrix4(o.matrix);
  });
  const geometry = mergeGeometries(parts);
  for (const g of parts) g.dispose();
  if (!geometry) return () => hidden.dispose();
  const batch = new Mesh(geometry, meshes[0].material);
  batch.receiveShadow = meshes[0].receiveShadow;
  batch.castShadow = meshes[0].castShadow;
  parent.add(batch);
  for (const o of meshes) o.material = hidden;
  return () => { batch.removeFromParent(); geometry.dispose(); hidden.dispose(); };
}
