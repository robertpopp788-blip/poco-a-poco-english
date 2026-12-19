import { Group, Vector3 } from "three";
import { tile } from "./phoneArt.js";
import { collector, equipment } from "./jobArt.js";

const point = (x,z) => new Vector3(x,0,z);
const defaults = {
  farmhand: [-3.8,1.8], gardener: [3.9,2.1], harvester: [-2.4,3.5],
  accountant: [-3.15,-.23], cook: [3.22,-.18]
};

// Only the local lawn gets a crew. The jobs engine owns the roster, wages and calendar.
export function workers({world, api, eco, map, obstacles, dock, pet, makePet, reduce, el, esc}) {
  const jobs = window.POCO_JOBS;
  if (!jobs) return;
  const group = new Group(), people = [], reserved = [], working = new Set();
  group.name = "crew";
  world.add(group);
  let manager, visitor, changed = true;
  const off = jobs.onChange(({type}) => {
    if (type === "seen") return;
    changed = true;
    window.POCO_SHOP?.warning?.(el);
  });
  const offFields = window.POCO_CROPS?.onChange(({type}) => { if (type === "unlock") changed = true; });
  const tag = document.createElement("button");
  tag.type = "button";
  tag.hidden = true;
  tag.className = "isl-btn tax-tag";
  tag.title = api.two("Taxes","Impuestos");
  tag.setAttribute("aria-label",tag.title);
  tag.innerHTML = tile("taxes");
  tag.onclick = () => jobs.taxPage();
  el.append(tag);

  function free(x,z) {
    // The receipt above the visitor needs some room in the camera's sight line.
    const v = visitor?.destination;
    if (v && Math.abs(x-v.x) < 1.45 && z < v.z && z > v.z-3.6) return false;
    return reserved.every(p => Math.hypot(p.x-x,p.z-z) > 1.46);
  }
  function reserve(x,z) {
    const p = point(x,z);
    reserved.push(p);
    return p;
  }
  // Keep a clear sight line in front of the worker, especially by tree canopies.
  function open(x,z) {
    return map.allowed(x,z,{r:.61}) && free(x,z) &&
      !obstacles.some(o => !o.layer && o.z>z && o.z-z < 3.35 &&
        Math.abs(o.x-x)< (o.field || o.item ? o.footprint+.16 : o.r+.63));
  }
  function spot(x,z) {
    let fallback;
    for (let i=0; i<=8; i++) {
      for (let k=0; k<Math.max(1,8*i); k++) {
        const a = k*Math.PI/(4*i || 1), u = x+Math.sin(a)*i*.68, v = z+Math.cos(a)*i*.68;
        if (open(u,v)) return reserve(u,v);
        if (!fallback && free(u,v) && map.allowed(u,v,{r:.46})) fallback = [u,v];
      }
    }
    if (fallback) return reserve(...fallback);
  }
  function workSite({job,spot:area}) {
    if (area === "dock") return reserve(dock.x-.48,dock.z-2.19);
    const pens = eco.farm?.pens;
    const sites = area === "fields" ? obstacles.filter(o => o.field) :
      area === "farm" ? obstacles.filter(o => o.item && pens?.[o.item.id]) : [];
    // Use the actual pen / plot footprints after the player has moved their furniture.
    for (const gap of [.71,1.17,1.63]) for (const o of sites) {
      const r = o.footprint + gap;
      for (const angle of [.56,-.56,0,1.1,-1.1,1.65,-1.65,2.2,-2.2,Math.PI]) {
        const a = (o.item?.rot || 0) + angle;
        const x = o.x + Math.sin(a)*r, z = o.z + Math.cos(a)*r;
        if (open(x,z)) return reserve(x,z);
      }
    }
    if (area === "house" && !open(...defaults[job])) return spot(4.78,-.12);
    return spot(...defaults[job]);
  }

  function walk(root, from, to, facing) {
    const path = reduce || from.distanceToSquared(to) < .01 ? [] : map.route(from,to);
    root.position.copy(path.length ? from : to);
    root.rotation.y = facing;
    return {root, path, facing};
  }
  const dir = new Vector3();
  function step({root,path,facing},dt,speed) {
    const next = path.at(-1);
    let angle = facing;
    if (next) {
      dir.subVectors(next,root.position);
      const d = dir.length();
      angle = Math.atan2(dir.x,dir.z);
      if (d <= speed*dt) { root.position.copy(next); path.pop(); }
      else root.position.addScaledVector(dir,speed*dt/d);
    }
    const delta = angle - root.rotation.y;
    root.rotation.y += Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*11);
    return !!next;
  }

  function clear() {
    // Shared GLB meshes live in the model cache. Release only our own tools and visitor.
    group.traverse(o => {
      if (o.userData.jobArt) {
        o.geometry.dispose(); o.material.dispose();
      }
    });
    group.clear();
  }
  function layout() {
    changed = false;
    const previous = visitor?.root.position;
    const positions = new Map(people.map(p => [p.job,p.root.position]));
    people.length = reserved.length = 0;
    working.clear();
    clear();
    visitor = null;
    const team = jobs.team();
    manager = team.workers.length && team.manager === eco.pets.active ? spot(1.58,-.15) : null;
    const destination = jobs.collector() && (open(-1.36,.68) ? reserve(-1.36,.68) : spot(5.96,2.42));
    if (destination) {
      const clerk = collector();
      visitor = {...clerk, destination, ...walk(clerk.root, previous || dock, destination, destination.x > 0 ? -.28 : .22)};
      group.add(clerk.root);
    }
    const starts = [];
    for (const worker of jobs.working()) {
      const {pet:id,job} = worker;
      if (id === eco.pets.active || working.has(id)) continue;
      const end = workSite(worker);
      if (!end) continue;
      const root = new Group(), model = makePet(id);
      root.name = "worker_"+job;
      root.scale.setScalar(.88);
      root.add(model);
      group.add(root);
      const tool = equipment(root,job);
      tool.visible = false;
      // Leave from the cottage side of each station, never a pile of pets at the door.
      const old = positions.get(job);
      const start = old && map.clear(old.x,old.z) ? old : [.49,.28,.68,.85].map(k => end.clone().multiplyScalar(k))
        .find(p => map.clear(p.x,p.z) && Math.hypot(p.x-.65,p.z-1.2) > 1 &&
          starts.every(q => p.distanceToSquared(q) > 1.15)) || end;
      starts.push(start);
      const facing = job === "fisher" ? -Math.PI/2 : end.x > 0 ? -.39 : .39;
      people.push({...walk(root,start,end,facing), job, model, tool, arm:model.getObjectByName("pet_arm"), desk:root.getObjectByName("ledger")});
      working.add(id);
    }
  }

  function tick(t,dt,editing) {
    const update = !editing && (changed || !group.visible);
    if (update) layout();
    group.visible = !editing;
    if (editing) return update;
    if (reduce) t = 0;
    if (visitor) {
      const walking = step(visitor,dt,3.3);
      visitor.body.position.y = walking ? .116*Math.abs(Math.sin(t*10)) : .015*Math.sin(t*3);
      visitor.body.rotation.z = (walking ? .071 : .023)*Math.sin(t*(walking ? 10 : 2));
      visitor.bill.rotation.z = -.21+.24*Math.sin(t*4);
      visitor.bill.position.y = .63+.071*Math.sin(t*4);
    }
    for (let i=0; i<people.length; i++) {
      const w = people[i];
      const {job,tool,model,arm} = w;
      const walking = step(w,dt,2.55+i*.13);
      const a = t*3+i*1.8, wave = Math.sin(a), lift = .5+.5*wave;
      model.position.y = walking ? .16*Math.abs(Math.sin(t*10)) : .028*lift;
      model.rotation.z = walking ? .09*Math.sin(t*10) : .048*wave;
      arm.rotation.z = -.43 + .21*wave;
      tool.visible = !walking;
      if (w.desk) w.desk.visible = !walking;
      if (walking) continue;
      if (job === "gardener" || job === "farmhand") {
        tool.position.set(.28,.414+.109*lift,.395);
        tool.rotation.z = job === "gardener" ? -.78*lift : wave*.39;
        if (job === "gardener") {
          const drops = tool.children[0];
          drops.visible = lift > .64;
          drops.position.y = .14 - (a*1.3%1)*.08;
        }
      } else if (job === "harvester") {
        tool.position.set(0,.285+.132*lift,.407);
        tool.rotation.z = wave*.16;
      } else if (job === "fisher") {
        tool.position.set(.23,.499,.274);
        tool.rotation.x = -.085*lift;
      } else if (job === "cook") {
        tool.position.set(0,.36+model.position.y,.26);
        tool.rotation.z = model.rotation.z;
      } else if (job === "accountant") {
        tool.position.set(.088+.093*wave,.536+.014*Math.sin(a*6),.53+.085*Math.sin(a*2));
        model.rotation.x = .115+.06*lift;
      }
    }
    return update;
  }
  function report(say) {
    if (!jobs.badge()) return false;
    const lines = jobs.report(1)[0]?.lines;
    const line = lines?.find(l => l.status === "worked") || lines?.[0];
    if (!line) return false;
    say(esc(line.en)+" Tap me for the report.",esc(line.es)+" Tócame para ver el informe.",6500);
    return true;
  }
  function pick(ray) {
    if (visitor && ray.intersectObject(visitor.root,true).length) { jobs.taxPage(); return true; }
    if (((manager || jobs.badge()) && ray.intersectObject(pet,true).length) || people.some(w => ray.intersectObject(w.root,true).length)) {
      jobs.page(); return true;
    }
    return false;
  }
  function draw(project,hide) {
    tag.hidden = !!hide || !visitor || !!visitor.path.length;
    if (!tag.hidden) project(visitor.root.position,2.08,tag);
  }
  function stop() {
    off(); offFields?.(); tag.remove(); clear();
  }
  layout();
  return {get manager() { return manager; }, working, free, tick, report, pick, draw, stop};
}
