import { Vector3 } from "three";
import { workstation } from "./jobArt.js";

const point = (x,z) => new Vector3(x,0,z);
const angle = (a,b) => Math.atan2(b.x-a.x,b.z-a.z);
const facing = (p,yaw,d) => point(p.x+Math.sin(yaw)*d,p.z+Math.cos(yaw)*d);

// A round is a visual replay. Only jobs.js settles a day's output and wages.
export function rounds({group,map,obstacles,eco,spot,visitor,api}) {
  const farms = window.POCO_CROPS?.farms().filter(f=>f.unlocked) || [];
  const fields = obstacles.filter(o=>o.field).map((o,i)=>({...o, farm:farms[i]}));
  const pens = obstacles.filter(o=>o.item && eco.farm?.pens[o.item.id]);
  const house = point(0,-.48);
  const stations = {};
  const stop = (action,at,seconds,yaw=0) => ({action,at,seconds,yaw});
  function station(kind,x,z,backup) {
    if (stations[kind]) return stations[kind];
    const at = kind==="accountant" || kind==="counter" ? backup : spot(x,z) || backup;
    const yaw = (kind==="board" || kind==="well" ? [-1.57,1.57,Math.PI,0] : [0,-1.57,1.57,Math.PI]).find(a=>{
      const p = facing(at,a,.65);
      return map.allowed(p.x,p.z,{r:.35});
    });
    if (yaw != null) {
      const prop = workstation(group,kind);
      prop.position.copy(at);
      prop.rotation.y = yaw;
      const p = facing(at,yaw,.65);
      obstacles.push({x:p.x,z:p.z,r:.48,crew:true,prop});
    }
    return stations[kind] = {at,yaw:yaw ?? 0};
  }
  // Walk to the accessible edge of each bed or enclosure, looking into it.
  function edge(o,a,backup) {
    for (const offset of [0,.33,-.33,.77,-.77,1.47,-1.47,2.2,-2.2,Math.PI]) {
      const p = facing(o,a+offset,o.footprint+.44);
      if (map.clear(p.x,p.z)) return p;
    }
    return backup;
  }
  function plots(job,base) {
    const list = [];
    for (const o of fields) {
      if (o.farm?.key==="pond") continue;
      const beds = o.farm?.plots || [];
      for (const [i,bed] of beds.entries()) {
        const cols = beds.length===4 ? 2 : Math.min(3,beds.length);
        const row = Math.floor(i/cols), rows = Math.ceil(beds.length/cols);
        const side = (i%cols-(cols-1)/2)*.66;
        // Offset adjacent rows along the visible sides of the bed. The
        // harvester makes the return pass in the opposite direction.
        const aisle = rows>1 ? (row/(rows-1)-.5)*1.48 : 0;
        const at = edge(o,side+aisle+(job==="gardener" ? .32 : -.32),base);
        list.push({...stop(job==="gardener" ? "water" : "pick",at,1.85,angle(at,o)),ready:bed.ready});
      }
    }
    if (job==="harvester") {
      list.reverse();
      if (list.some(s=>s.ready)) return list.filter(s=>s.ready);
    }
    if (list.length) return list;
    return [stop(job==="gardener" ? "water" : "pick",base,2.2,.24)];
  }
  return function plan(job,base) {
    const delivery = stop("deliver",house,1.25,Math.PI);
    if (job==="farmhand") {
      const list=[];
      for (const pen of pens) {
        const at = edge(pen,(pen.item.rot||0)+.45,base);
        list.push(stop("scatter",at,2.3,angle(at,pen)));
        if (pen.item.id==="coop") list.push(stop("gather",at,1.86,angle(at,pen)));
      }
      return [...(list.length ? list : [stop("scatter",base,2.3)]),delivery];
    }
    if (job==="gardener") {
      const pond = fields.find(o=>o.farm?.key==="pond");
      const at = pond && edge(pond,0,base);
      const well = pond ? {at,yaw:angle(at,pond)} : station("well",3.33,3.9,base);
      return [...plots(job,base),stop("refill",well.at,2.3,well.yaw)];
    }
    if (job==="harvester") {
      const crate = station("crate",-1.8,5.3,base);
      return [...plots(job,base),stop("unload",crate.at,1.64,crate.yaw)];
    }
    if (job==="fisher") return [
      stop("cast",base,1.23,-Math.PI/2),stop("wait",base,2.5,-Math.PI/2),
      stop("reel",base,2,-Math.PI/2),delivery
    ];
    if (job==="cook") {
      const counter = station("counter",base.x,base.z,base);
      const stove = station("stove",counter.at.x+1.79,counter.at.z,base);
      return [stop("prep",counter.at,2.6,counter.yaw),stop("flip",stove.at,3.6,stove.yaw)];
    }
    const desk = station("accountant",base.x,base.z,base);
    const monday = new Date(api.today()+"T12:00").getDay()===1;
    const board = monday && visitor ? station("board",visitor.x-1.7,visitor.z+.67,base) : null;
    return [stop("write",desk.at,3.5,desk.yaw),stop("stamp",desk.at,1.6,desk.yaw),
      board ? stop("check",board.at,2.4,board.yaw) : delivery];
  };
}

// Cache repeated station-to-station journeys. Check short, clear stretches before
// asking the same pathfinder that handles player taps to search the whole lawn.
export function journey(map,from,to) {
  if (from.distanceToSquared(to)<.0064) return [];
  const steps = Math.ceil(from.distanceTo(to)/.12);
  for (let i=1;i<=steps;i++) {
    const t = i/steps;
    if (!map.clear(from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t)) return map.route(from,to);
  }
  return [to];
}

export function headTo(w,map,index) {
  const last = w.stop, next = w.stops[index];
  w.index = index;
  w.stop = next;
  w.elapsed = 0;
  if (last && !next.path) next.path = journey(map,w.root.position,next.at);
  w.path = next.path ? next.path.slice() : journey(map,w.root.position,next.at);
  w.facing = next.yaw;
  w.root.userData.action = w.path.length ? "walk" : next.action;
}

export function turn(root,yaw,dt) {
  const delta = yaw-root.rotation.y;
  const d = Math.atan2(Math.sin(delta),Math.cos(delta));
  root.rotation.y += d*Math.min(1,dt*12);
  return Math.abs(d);
}

export function stride(w,dt,speed) {
  const {root,path} = w, next = path.at(-1);
  if (!next) { turn(root,w.facing,dt); return false; }
  const p = root.position, d = p.distanceTo(next);
  const bend = turn(root,angle(p,next),dt);
  const step = Math.min(d,speed*dt*Math.max(.12,Math.cos(bend)));
  if (d<=step) { p.copy(next); path.pop(); }
  else p.lerp(next,step/d);
  w.gait += step*6.7;
  return true;
}

const pulse = p=>Math.sin(Math.PI*p);
function show(mesh,x,y,z) {
  mesh.visible = true;
  mesh.position.set(x,y,z);
  return mesh;
}

function fishing(w,action,p,t) {
  const {parts,tool} = w;
  const cast = action==="cast", caught = action==="reel", carry = !cast && !caught && action!=="wait";
  const lift = caught ? Math.min(1,p*1.47) : 0;
  // Swing the rod forward, paying out line from its tip, then wind it back up.
  const pitch = carry ? -.89 : cast ? -.93*(1-p)+.23*pulse(p) : -.49*lift+.033*Math.sin(t*5);
  tool.position.set(.23,.499,.274);
  tool.rotation.x = pitch;
  if (carry) {
    if (w.stop.action==="deliver") show(parts.fish,-.2,.36,.39).rotation.set(.45,1.5,.22);
    return;
  }
  const y = .499+.96*Math.cos(pitch)-1.28*Math.sin(pitch);
  const z = .274+.96*Math.sin(pitch)+1.28*Math.cos(pitch);
  const line = (y+.895)*(cast ? p*p : 1-lift)+.076;
  show(parts.line,.23,y,z).scale.y=line;
  show(parts.float,.23,y-line,z);
  if (caught) {
    const fish = show(parts.fish,.23,y-line-.193,z);
    fish.rotation.set(Math.sin(p*18)*.9,0,p*6.28);
    if (p<.4) {
      const spray = show(parts.spray,.23,-.91+pulse(p/.4)*.38,z-.29);
      spray.rotation.y=p*7;
    }
  }
}

// One logical pose per action. Props are made once on hire, never spawned per frame.
export function pose(w,action,t) {
  const {job,model,tool,parts,arm} = w;
  const walk = action==="walk", talk = action==="talk", p = Math.min(1,w.elapsed/w.stop.seconds);
  const rhythm = walk ? Math.sin(w.gait) : Math.sin(t*3.7);
  const hop = walk ? .164*Math.abs(rhythm) : .018*(1+rhythm);
  const bend = ["water","gather","pick","refill","unload","deliver"].includes(action) ? pulse(p) : 0;
  model.position.y = hop;
  model.rotation.z = (walk ? .106 : .042)*rhythm;
  model.rotation.x = w.off ? .15 : .37*bend;
  model.scale.y = 1-.24*bend;
  arm.rotation.z = talk ? .42+.37*Math.sin(t*11) : -.43 + .21*rhythm;
  if (!tool) return;
  for (const mesh of w.effects) mesh.visible = false;
  tool.visible = !talk || job==="cook";
  tool.rotation.set(0,0,0);
  tool.position.set(.21,.421+hop-.1*bend,.38);
  if (talk && job!=="cook") return;
  if (job==="fisher") return fishing(w,action,p,t);
  if (job==="gardener") {
    tool.rotation.order = "YXZ";
    tool.rotation.y = -1.19;
    tool.rotation.z = (action==="refill" ? .69 : -1.09)*bend;
    if (action==="water" && bend>.43) {
      const spray = show(parts.spray,.39,.18+.036*Math.sin(t*21),.686);
      spray.scale.set(1,1,.71+.32*bend);
    }
  } else if (job==="farmhand") {
    const basket = action==="gather" || w.stop.action==="deliver";
    tool.visible = !basket;
    if (basket) show(parts.basket,0,.366+hop-.12*bend,.441);
    if (action==="scatter") {
      const u = (p*3)%1;
      tool.rotation.z = -.86*pulse(u);
      tool.position.y += .182*pulse(u);
      show(parts.spray,.21-.36*u,.34+.24*pulse(u)-.17*u,.511+.66*u).rotation.y = (u-.5)*1.33;
    }
  } else if (job==="harvester") {
    tool.position.set(-.086,.37+hop-.084*bend,.422);
    tool.rotation.z = rhythm*.135;
  } else if (job==="cook") {
    tool.position.set(0,.36+hop,.26);
    tool.rotation.z = model.rotation.z;
    if (action==="prep") {
      arm.rotation.z = -.93+.55*Math.sin(t*13);
      model.rotation.x = .14+.09*rhythm;
      show(parts.pancake,0,.61+.074*Math.abs(Math.sin(t*7)),.66);
    }
    if (action==="flip") {
      const u = (p*2)%1, toss = Math.max(0,Math.sin(u*2*Math.PI));
      const pan = show(parts.pan,0,.696+.14*toss,.676);
      pan.rotation.x = -.38*Math.sin(u*2*Math.PI);
      show(parts.pancake,0,pan.position.y+.07+.81*toss,.69).rotation.x = u<.5 ? u*4*Math.PI : 0;
      const steam = show(parts.steam,.212+.064*rhythm,.74+(t*.77%1)*.33,.677);
      steam.scale.setScalar(.52+.35*rhythm);
    }
  } else if (job==="accountant") {
    if (action==="write") {
      tool.position.set(.074+.111*Math.sin(t*4),.566+.018*Math.sin(t*24),.566+.088*Math.sin(t*7));
      model.rotation.x = .132+.072*rhythm;
    } else if (action==="stamp") {
      tool.visible = false;
      const press = Math.abs(Math.cos(p*2*Math.PI));
      show(parts.stamp,.11,.542+.36*press,.55);
      model.rotation.x = .22*(1-press);
      arm.rotation.z = -.65+.63*press;
    } else if (action==="check") {
      model.rotation.x = -.17+.16*rhythm;
      tool.rotation.z = .65*rhythm;
    }
  }
  if (action==="gather" || action==="pick" || action==="unload") {
    const unload = action==="unload";
    const u = unload ? 1-p : p;
    const item = show(parts.produce,.24*pulse(p),.33+.69*pulse(p)+.15*u,1.17-.77*u);
    item.rotation.z = p*3.7;
  }
}
