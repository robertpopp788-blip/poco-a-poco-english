import { Vector3 } from "three";

// Unassigned companions return to the porch. The jobs crew controls its own
// residents and manager. Keep sleep transient, including during decoration.
export function bedtime(api, pet) {
  const sleepers = new Map(), delta = new Vector3();
  let active, step, space, furnishings, main;
  function wake(root,s) {
    root.scale.y = s.scale;
    root.rotation.x = root.rotation.z = root.position.y = 0;
    sleepers.delete(root);
  }
  function refresh(dt,map,furniture,enabled,managed) {
    step=dt;
    active = enabled && api.timeOfDay().isNight;
    for (const [root,s] of sleepers) {
      if (!active || space !== map || !root.parent || (root === pet && managed)) wake(root,s);
    }
    space=map;
    main = active && !managed;
    furnishings = furniture;
  }
  function rest(root,slot) {
    if (!active || (root !== pet && space.rect)) return false;
    let s = sleepers.get(root);
    if (!s) {
      const bed = space.rect && furnishings.entries.find(e => e.def.use === "sleep");
      const target = bed ? bed.root.position.clone() :
        new Vector3([1.25,-1.25,2.23,-2.23][slot],0,slot<2 ? -1.26 : -.74);
      const path = space.route(root.position,target);
      if (bed && (path[0] || root.position).distanceTo(target) < 2) {
        target.y = .59;
        path.unshift(target);
      }
      s = { path, scale:root.scale.y };
      sleepers.set(root,s);
    }
    if (s.path.length) {
      const next = s.path.at(-1);
      const d = delta.subVectors(next,root.position).length();
      root.position.addScaledVector(delta,Math.min(1,step*2.55/(d||1)));
      root.rotation.y = Math.atan2(delta.x,delta.z);
      if (d<.1) s.path.pop();
    } else {
      root.rotation.set(.23,.29,-.24,"YXZ");
      root.scale.y = s.scale*.71;
    }
    return true;
  }
  return { refresh, rest, get main() { return main; } };
}
