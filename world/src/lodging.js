import { Group, OrthographicCamera, PointLight, Vector3 } from "three";
import { bed, cabin, cantina, lodge, plate } from "./crewArt.js";
import { terrain } from "./terrain.js";

export function release(root) {
  root.traverse(o=>{
    if (!o.userData.jobArt) return;
    o.material.map?.dispose();
    o.geometry.dispose();
    o.material.dispose();
  });
  root.clear();
}

// Place after the player's furniture and crop fields. A pair of short rows of
// test circles fits narrow clearings without claiming a whole radius of lawn.
function place(map,obstacles,model,bar) {
  const side=bar ? 1 : -1, width=bar ? 2.14 : .85;
  const samples=bar ? [-width,-1,0,1,width] : [-width,0,width];
  for (const scale of [.86,.73,.59,.47,.36]) {
    for (let i=0;i<21;i++) for (let j=0;j<Math.max(1,i*7);j++) {
      const a=j*2*Math.PI/(i*7 || 1);
      const x=side*(4.04+i*.53*Math.sin(a)), z=(bar?.31:-.62)+i*.53*Math.cos(a);
      if (Math.hypot(x,z)>map.radius || !samples.every(dx=>
        map.allowed(x+dx*scale,z,{r:1.48*scale}))) continue;
      const door=new Vector3(x,0,z+1.61*scale+.39);
      if (!map.allowed(x,door.z,{r:.33})) continue;
      model.position.set(x,0,z);
      model.scale.setScalar(scale);
      for(const dx of samples) obstacles.push({x:x+dx*scale,z,r:1.29*scale+.25,footprint:1.45*scale,lodging:true});
      obstacles.push({x,z:door.z,r:0,footprint:.43,lodging:true});
      return door;
    }
  }
}

// Cutaway bedroom. Each bed owns a rig anchor, so the sleeping pet and
// its nameplate always have the same owner, even after a reassignment.
function bedroom() {
  const root=new Group(), beds=new Group(), walls=[];
  root.name="bunkhouse_room";
  root.add(beds);
  root.visible=false;
  const layout={rect:[-5,-3.42,5,3.57],door:[0,3.04]};
  const camera=new OrthographicCamera(-1,1,1,-1,.1,80);
  const light=new PointLight(0xffbf70,8,8,1.6);
  light.position.set(.54,2.4,-2.45);
  root.add(light);
  function frame(w,h,zoom,focus) {
    const scale=Math.max(11.6/w,9.4/h)*zoom;
    camera.left=-w*scale/2; camera.right=-camera.left;
    camera.top=h*scale/2; camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    const f=Math.max(0,1-zoom);
    camera.position.set(focus.x*f,14.5,16+focus.z*f);
    camera.lookAt(focus.x*f,.92,focus.z*f);
  }
  const room={root,...cabin(root),beds,layout,camera,frame,bunks:true,
    night(d){light.intensity=6+5*d;},
    door:new Vector3(0,0,3.04),map:terrain(layout,walls),walls};
  return room;
}
function arrange(room,n,crew,api,eco) {
  const {walls,beds}=room;
  release(beds);
  walls.length=0;
  walls.push({x:0,z:-3.39,r:1.31});
  for(let i=0;i<n;i++) {
    const x=(i%2 ? 1 : -1)*[2.14,3.94,2.91][i>>1], z=i<4 ? -1.82 : 1.76;
    const frame=new Group();
    frame.name="bed_"+i;
    frame.position.set(x,0,z);
    beds.add(frame);
    for(const dz of [-.55,.55]) walls.push({x,z:z+dz,r:1.09});
    bed(frame,i,true);
    const id=crew.find(c=>c.bed===i)?.pet;
    if(id) {
      const type=window.POCO_PETS.types.get(id);
      plate(frame, window.POCO_PETS.find(eco,id)?.name || type?.en || id);
    } else plate(frame,api.two("Free","Libre"));
  }
}

export function lodging({world,map,obstacles,eco,api,jobs}) {
  const houses=new Group();
  houses.name="crew_buildings";
  world.add(houses);
  let room,bar,door,lodgeNode,barDoor,signature,oldRoster;
  function layout(crew) {
    const h=jobs.housing(), key=h.level+":"+h.tavern;
    if(key!==signature || houses.children.length && !obstacles.some(o=>o.lodging)) {
      signature=key;
      for(let i=obstacles.length-1;i>=0;i--) if(obstacles[i].lodging) obstacles.splice(i,1);
      release(houses);
      bar=door=barDoor=lodgeNode=null;
      if(h.level) {
        lodgeNode=lodge(h.beds);
        lodgeNode.name=h.node;
        door=place(map,obstacles,lodgeNode,false);
        if(door) {
          houses.add(lodgeNode);
          room ||= bedroom();
        } else release(lodgeNode);
      }
      if(h.tavern) {
        bar=cantina();
        bar.name="tavern";
        barDoor=place(map,obstacles,bar,true);
        if(barDoor) houses.add(bar);
        else { release(bar); bar=null; }
      }
    }
    const roster=h.beds+":"+crew.map(c=>c.pet+"-"+c.bed).join(",");
    if(room && roster!==oldRoster) {
      arrange(room,h.beds,crew,api,eco);
      oldRoster=roster;
    }
  }
  function pick(ray) {
    const hit=ray.intersectObject(houses,true)[0];
    if(hit) return hit.object.parent===bar ? "tavern" : "bunkhouse";
  }
  return {layout,pick,get bar(){return bar;},get barDoor(){return barDoor;},
    get door(){return door;},get room(){return room;},
    stop(){release(houses); if(room) release(room.root);}};
}
