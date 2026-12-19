import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Vector3 } from "three";

// Collect all the sleepers' little floating Zs in a single camera-facing mesh.
// No canvas textures, DOM labels or per-pet draw calls.
export function sleepEffects(scene, reduce) {
  const entries = new Set(), origin = new Vector3(), right = new Vector3(), up = new Vector3();
  let mesh, vertices, cursor;
  function sleepEffect(root, height = 1.25) {
    const label = { root, height, tick(t) { label.t = t; }, dispose() { entries.delete(label); } };
    entries.add(label);
    return label;
  }
  function point(x,y) {
    vertices.setXYZ(cursor++, origin.x+right.x*x+up.x*y, origin.y+right.y*x+up.y*y, origin.z+right.z*x+up.z*y);
  }
  function stroke(x,y,w,slant,h) {
    point(x,y); point(x+w,y); point(x+w+slant,y+h);
    point(x,y); point(x+w+slant,y+h); point(x+slant,y+h);
  }
  function draw(camera) {
    if (!entries.size) { if (mesh) mesh.visible = false; return; }
    if (!mesh) {
      const g = new BufferGeometry();
      mesh = new Mesh(g,new MeshBasicMaterial({color:0xfff5bc, side:DoubleSide, fog:false}));
      mesh.name = "sleep_zzz";
      mesh.frustumCulled = false;
      mesh.castShadow = false;
      scene.add(mesh);
    }
    if (!vertices || vertices.count < entries.size * 54) {
      vertices = new BufferAttribute(new Float32Array(Math.max(12,entries.size)*54*3),3);
      mesh.geometry.setAttribute("position",vertices);
    }
    right.set(1,0,0).applyQuaternion(camera.quaternion);
    up.set(0,1,0).applyQuaternion(camera.quaternion);
    cursor = 0;
    for (const e of entries) {
      if (e.t == null) continue;
      const t = reduce ? 0 : e.t;
      e.t = null;
      let parent = e.root;
      while (parent?.visible) parent = parent.parent;
      if (parent) continue;
      e.root.getWorldPosition(origin);
      origin.y += e.height;
      for (let i=0;i<3;i++) {
        const x=.21+i*.11+.052*Math.sin(t*1.6+i), y=i*.24+.039*Math.cos(t*2+i);
        const s=.136+.038*i, w=s*.24;
        stroke(x,y,s,0,w);
        stroke(x,y,w,s-w,s);
        stroke(x,y+s-w,s,0,w);
      }
    }
    mesh.visible = cursor > 0;
    mesh.geometry.setDrawRange(0,cursor);
    vertices.needsUpdate = true;
  }
  return { sleepEffect, draw };
}

// Unassigned companions return to the porch. The jobs crew controls its own
// residents and manager. Keep sleep transient, including during decoration.
export function bedtime(api, pet, reduce) {
  const sleepers = new Map(), delta = new Vector3();
  let active, time, step, space, furnishings, main;
  function wake(root,s) {
    s.effect?.dispose();
    root.scale.y = s.scale;
    root.rotation.x = root.rotation.z = root.position.y = 0;
    sleepers.delete(root);
  }
  function refresh(t,dt,map,furniture,enabled,managed) {
    time=t; step=dt;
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
      root.scale.y = s.scale*(.71+(reduce ? 0 : Math.sin(time*2)*.023));
      s.effect ??= api.sleepEffect(root,root === pet ? 1.12 : .92);
      s.effect.tick(time);
    }
    return true;
  }
  return { refresh, rest, get main() { return main; } };
}
