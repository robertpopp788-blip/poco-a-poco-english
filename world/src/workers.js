import { Group, Vector3 } from "three";
import { tile } from "./phoneArt.js";
import { collector, equipment, workProps } from "./jobArt.js";
import { rounds, journey, headTo, turn, stride, pose } from "./jobRounds.js";
import { afterHours } from "./afterHours.js";
import { jobCard } from "./jobCard.js";

const point = (x,z) => new Vector3(x,0,z);
const defaults = {
  farmhand: [-3.8,1.8], gardener: [3.9,2.1], harvester: [-2.4,3.5],
  accountant: [-3.15,-.23], cook: [3.22,-.18]
};

// Only the local lawn gets a crew. The jobs engine owns the roster, wages and calendar.
export function workers({world, api, eco, map, obstacles, dock, pet, makePet, reduce, el, esc, player, bBody}) {
  const jobs = window.POCO_JOBS;
  if (!jobs) return;
  const group = new Group(), people = [], reserved = [], working = new Set();
  group.name = "crew";
  world.add(group);
  const card = jobCard({el,eco,api,esc,jobs});
  const evening = jobs.beds && afterHours({world,api,jobs,eco,pet,people,map,makePet,reduce,el,esc,obstacles,
    collector:()=>visitor?.destination});
  let manager, visitor, changed = true, chatIn=7, hadSpeaker=false;
  const off = jobs.onChange(({type}) => {
    if (type === "seen") return;
    changed = true;
    window.POCO_SHOP?.warning?.(el);
  });
  const offFields = window.POCO_CROPS?.onChange(({type}) => { if (["unlock","plot","harvest","day"].includes(type)) changed = true; });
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

  function removeStations() {
    for (let i=obstacles.length-1;i>=0;i--) if (obstacles[i].crew) obstacles.splice(i,1);
  }

  function clear() {
    removeStations();
    card.reset();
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
    evening?.layout();
    const team = jobs.team();
    const anchor = team.workers.length && team.manager===eco.pets.active ? spot(1.58,-.15) : null;
    manager = null;
    if (anchor) {
      const kit = new Group();
      group.add(kit);
      kit.visible = false;
      manager = {root:pet,kit,anchor,parts:workProps(kit,"manager"),path:[],gait:0,wait:1.5,index:0,visits:0};
    }
    const destination = jobs.collector() && (open(-1.36,.68) ? reserve(-1.36,.68) : spot(5.96,2.42));
    if (destination) {
      const clerk = collector();
      visitor = {...clerk,job:"collector",turns:0,counts:{},destination,gait:0,facing:destination.x>0 ? -.28 : .22};
      group.add(clerk.root);
    }
    const plan = rounds({group,map,obstacles,eco,spot,visitor:destination,api});
    const active = new Set(jobs.working().map(w=>w.pet));
    const starts = [];
    for (const worker of team.workers) {
      const {pet:id,job} = worker;
      if (id===eco.pets.active || working.has(id) || !window.POCO_PETS.find(eco,id)) continue;
      const off = !active.has(id);
      const end = off ? spot(-2.6,1.07) : workSite({...worker,spot:jobs.jobs.find(j=>j.id===job).spot});
      if (!end) continue;
      const root = new Group(), model = makePet(id);
      root.name = (off ? "off_" : "worker_")+job;
      root.scale.setScalar(.88);
      root.add(model);
      group.add(root);
      const tool = !off && equipment(root,job), parts = off ? {} : workProps(root,job);
      const stops = off ? [{action:"rest",at:end,seconds:2,yaw:0}] : plan(job,end);
      const old = positions.get(job);
      const start = old && map.clear(old.x,old.z) ? old : [.49,.28,.68,.85].map(k=>end.clone().multiplyScalar(k))
        .find(p=>map.clear(p.x,p.z) && Math.hypot(p.x-.65,p.z-1.2)>1 && starts.every(q=>p.distanceToSquared(q)>1.15)) || end;
      starts.push(start);
      root.position.copy(reduce || off ? stops[0].at : start);
      root.userData.laps=0;
      const w={...worker,root,model,tool,parts,off,stops,gait:0,turns:0,counts:{},effects:Object.values(parts),
        arm:model.getObjectByName("pet_arm")};
      people.push(w);
      working.add(id);
    }
    // Include every stationary prop in the collision map before planning the first trips.
    for (const w of people) {
      headTo(w,map,0);
      w.root.rotation.y=w.facing;
      pose(w,w.root.userData.action,0);
    }
    if (visitor) {
      const from=previous || dock;
      visitor.path=reduce ? [] : journey(map,from,destination);
      visitor.root.position.copy(visitor.path.length ? from : destination);
      visitor.root.rotation.y=visitor.facing;
    }
  }

  function patrol(t,dt,home) {
    const m=manager;
    if (evening?.managesPet) { if(m) m.kit.visible=false; return true; }
    if (!m) return false;
    m.kit.visible=false;
    if (!home || player.position.lengthSq()>49 || !people.length) {
      m.target=null; m.wait=0; m.path.length=0;
      return false;
    }
    if (reduce) { pet.position.copy(m.anchor); return true; }
    if (m.wait>0) {
      m.wait-=dt;
      bBody.position.y=.025*Math.abs(Math.sin(t*4));
      if (m.target) {
        const pos=m.target.root.position;
        turn(pet,Math.atan2(pos.x-pet.position.x,pos.z-pet.position.z),dt);
        m.kit.visible=true;
        m.kit.position.copy(pet.position);
        m.kit.rotation.copy(pet.rotation);
        m.parts.clipboard.visible=true;
        m.parts.clipboard.position.set(.205,.48,.419);
        m.parts.tick.visible=m.wait<1.21;
        m.parts.tick.position.set(.205,.512,.499);
        m.parts.tick.scale.setScalar(Math.min(1,(1.22-m.wait)*6));
      }
      return true;
    }
    if (!m.path.length && (!m.target || m.checked)) {
      m.target=people[m.index++%people.length]; m.checked=false; m.repath=0;
    }
    const pos=m.target.root.position;
    const distance=pet.position.distanceTo(pos);
    if (distance<1.53) {
      m.wait=1.82; m.checked=true; m.path.length=0;
      pet.userData.checks=++m.visits;
      return true;
    }
    m.repath-=dt;
    if (m.repath<=0 && (!m.path.length || m.path[0].distanceToSquared(pos)>2.25)) {
      m.path=journey(map,pet.position,pos.clone());
      m.repath=1.3;
    }
    if (!m.path.length && m.repath>0 && distance>2.5) {
      // A crowded plot can be unreachable. Try the next colleague.
      m.target=null;
    }
    if (stride(m,dt,3.4)) bBody.position.y=.178*Math.abs(Math.sin(m.gait));
    return true;
  }

  function tick(t,dt,editing,indoors) {
    if (editing && group.visible) removeStations();
    const update = !editing && (changed || !group.visible);
    if (update) layout();
    group.visible = !editing;
    if (!editing && evening) {
      evening.tick(t,dt,indoors);
      for(const w of people) w.root.visible=!evening.active;
    }
    if (editing || indoors) return update;
    if (reduce) t=0;
    if (visitor) {
      const talking=card.active===visitor;
      const walking=!talking && stride(visitor,dt,3.3);
      if (talking) turn(visitor.root,0,dt);
      visitor.body.position.y = walking ? .116*Math.abs(Math.sin(visitor.gait)) : .015*Math.sin(t*3);
      visitor.body.rotation.z = (walking ? .071 : .023)*Math.sin(walking ? visitor.gait : t*2);
      visitor.bill.rotation.z = -.21+.24*Math.sin(t*4);
      visitor.bill.position.y = .63+.071*Math.sin(t*4);
    }
    // A tall noticeboard or well roof can sit directly between a speaker
    // and the conversation camera. Keep the worker's face clear until close.
    const speaker=card.active?.root.position;
    if (speaker || hadSpeaker) for (const o of obstacles) if (o.crew) {
      o.prop.visible=!speaker || o.z<=speaker.z || o.z-speaker.z>2 || Math.abs(o.x-speaker.x)>.85;
    }
    hadSpeaker=!!speaker;
    if(evening?.active) return update;
    chatIn-=dt;
    for (let i=0; i<people.length; i++) {
      const w=people[i], other=card.pair?.includes(w) && card.pair[card.pair[0]===w ? 1 : 0];
      if (speaker && w!==card.active && w.root.position.distanceToSquared(speaker)<1.6) continue;
      if (w===card.active || other) {
        const pos=other && other.root.position;
        turn(w.root,pos ? Math.atan2(pos.x-w.root.position.x,pos.z-w.root.position.z) : 0,dt);
        pose(w,"talk",t);
        continue;
      }
      if (reduce || w.root.position.distanceToSquared(player.position)>18*18) continue;
      if (stride(w,dt,2.14+i*.087)) {
        pose(w,"walk",t);
      } else {
        w.root.userData.action=w.stop.action;
        w.elapsed+=dt;
        pose(w,w.stop.action,t);
        if (!w.off && w.elapsed>=w.stop.seconds) {
          const next=(w.index+1)%w.stops.length;
          if (!next) w.root.userData.laps++;
          headTo(w,map,next);
        }
      }
      if (chatIn<=0 && !card.active && !card.pair && w.root.position.distanceToSquared(player.position)<64) {
        for (let j=0;j<i;j++) {
          const d=w.root.position.distanceToSquared(people[j].root.position);
          if (d>.85 && d<5.76 && !w.off && !people[j].off) {
            card.banter(w,people[j]);
            chatIn=22;
            break;
          }
        }
      }
    }
    return update;
  }

  function report(say) {
    if (!jobs.badge()) return false;
    const lines=jobs.report(1)[0]?.lines;
    const line=["accountant","harvester","gardener","farmhand","fisher","cook"]
      .map(job=>lines?.find(l=>l.job===job && l.status==="worked")).find(Boolean) || lines?.[0];
    if (!line) return false;
    say(esc(line.en)+" Tap me for the report.",esc(line.es)+" Tócame para ver el informe.",6500);
    return true;
  }
  function pick(ray) {
    let best, distance=Infinity;
    for (const w of visitor ? [...people,visitor] : people) {
      if(!w.root.visible) continue;
      const hit=ray.intersectObject(w.model || w.root,true)[0];
      if (hit && hit.distance<distance) {best=w; distance=hit.distance;}
    }
    const hit=ray.intersectObject(pet,true)[0];
    if (pet.visible && hit && hit.distance<distance && (manager || jobs.badge())) { jobs.page(); return true; }
    if (!best) return false;
    card.open(best);
    return true;
  }
  function draw(project,hide,dt) {
    tag.hidden = !!hide || !visitor || !!visitor.path.length;
    if (!tag.hidden) project(visitor.root.position,2.08,tag);
    card.draw(project,hide,dt);
    evening?.draw(project,hide);
  }
  function stop() {
    evening?.stop(); off(); offFields?.(); tag.remove(); clear(); card.stop();
  }
  layout();
  return {card,evening,get managesPet(){return !!evening?.managesPet;},patrol,working,free,tick,report,pick,draw,stop};
}
