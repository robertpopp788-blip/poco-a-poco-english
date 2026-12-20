// Shared by the runtime and the lazy areas. Keep this file independent of the registry.
export const escapeHtml = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function savePose(obj) {
  const position = obj.position.clone(), rotation = obj.rotation.clone(), scale = obj.scale.clone();
  return () => {
    obj.position.copy(position);
    obj.rotation.copy(rotation);
    obj.scale.copy(scale);
  };
}

export function visible(obj, scene) {
  for (let p = obj; p && p.visible; p = p.parent) if (p === scene) return true;
  return false;
}

// Find the nearest free standing spot when a village collider blocks a waypoint.
export function standingPoint(ctx, [x, z, yaw = 0], seated = false) {
  if (seated || ctx.clear(x, z)) return [x, z, yaw];
  for (let r = .3; r < 3; r += .3)
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, u = x + r * Math.cos(a), v = z + r * Math.sin(a);
      if (ctx.clear(u, v)) return [u, v, yaw];
    }
  return [x, z, yaw];
}
