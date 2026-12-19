import { Group, PointLight, Vector3 } from "three";
import { journey, stride } from "./jobRounds.js";
import { bed, seatX, sleepMask, stein } from "./crewArt.js";
import { lodging, release } from "./lodging.js";
import { crewClock } from "./crewClock.js";

// An outing can be ordered from the shop before the island mounts. Play its
// card once on the next visit, without writing to jobs or charging a second time.
const shown=new WeakSet();
const point=(x,z)=>new Vector3(x,0,z);
export function afterHours(options) {
  const {world,api,jobs,eco,pet,people,map,makePet,reduce,el,esc}=options;
  const sites=lodging(options);
  const group=new Group();
  group.name="night_crew";
  world.add(group);
  const bubble=document.createElement("div");
  bubble.className="work-voice crew-toast";
  bubble.setAttribute("role","status");
  bubble.hidden=true;
  el.append(bubble);
  const clock=crewClock(api,night=>{
    if (!night) putToBed=false;
    if (!card && !(night && putToBed)) dirty=true;
  });
  let roster=[], actors=[], phase="day", dirty=true, elapsed=0, card, lamp, putToBed=false;
  let key="", initialized=false;
  const setPhase=p=>{group.userData.phase=phase=p; elapsed=0;};
  function clear() {
    for(const a of actors) {
      a.fx?.dispose();
      a.root.removeFromParent();
      release(a.root);
    }
    release(group);
    lamp=null;
    actors=[];
    bubble.hidden=true;
  }
  function layout() {
    roster=jobs.beds();
    sites.layout(roster);
    const next=JSON.stringify([roster,jobs.housing().level,!!sites.bar,sites.door,sites.barDoor]);
    if(next!==key) dirty=true;
    key=next;
    const latest=jobs.lastOuting();
    if(latest && !shown.has(latest)) dirty=true;
    if(!latest) putToBed=false;
  }
  function camp(i) {
    const origin=sites.door || point(0,-.77), clerk=options.collector();
    let fallback;
    for(let r=1.42;r<=map.radius*2;r+=.66) for(let k=0;k<12;k++) {
      const angle=(k+i)*Math.PI/6;
      const x=origin.x+r*Math.sin(angle), z=origin.z+r*Math.cos(angle);
      if(clerk && Math.hypot(x-clerk.x,z-clerk.z)<1.55) continue;
      if(!map.allowed(x,z,{r:.64}) || actors.some(a=>a.outside && Math.hypot(x-a.home.x,z-a.home.z)<=1.44)) continue;
      if(z>=origin.z-.9 && !(z<-.86 && Math.abs(x)<3)) return point(x,z);
      fallback ||= point(x,z);
    }
    return fallback || origin.clone();
  }
  function prepare() {
    dirty=false;
    const latest=jobs.lastOuting();
    const outing=sites.bar && latest && (!shown.has(latest) || card===latest);
    card=outing ? latest : null;
    const asleep=(clock.isNight || putToBed) && (roster.length>1 || sites.door);
    const wasSleeping=phase==="sleep";
    clear();
    if(!roster.length || !outing && !asleep) {
      initialized=true;
      setPhase("day");
      return;
    }
    if(outing) {
      shown.add(card);
      lamp=new PointLight(0xffc27e,5.6,5,1.6);
      lamp.position.copy(sites.bar.position).add(new Vector3(0,2.44,1.33));
      group.add(lamp);
      bubble.innerHTML=esc(card.toast.en)+(api.bilingual ? "<small lang=es>"+esc(card.toast.es)+"</small>" : "");
    }
    for(const [i,c] of roster.entries()) {
      const root=new Group(), model=makePet(c.pet);
      const outside=c.outside || !sites.door;
      root.name="crew_"+c.pet;
      root.userData.outside=outside;
      const home=outside ? camp(i) : sites.door;
      const worker=people.find(p=>p.pet===c.pet);
      root.position.copy(wasSleeping ? home : worker?.root.position || pet.position);
      root.add(model);
      group.add(root);
      const mug=outing && stein(root,card.drink);
      if(mug) mug.visible=false;
      actors.push({root,model,mug,i,home,outside,slot:c.bed,arm:model.getObjectByName("pet_arm"),gait:0,facing:0});
    }
    travel(!!outing,reduce || !outing && (!initialized || wasSleeping));
    initialized=true;
  }
  function travel(out,instant=false) {
    setPhase(out ? "walkOut" : "walkHome");
    for(const a of actors) {
      const {root,i}=a, p=root.position;
      if(!out && a.mug) {
        a.mug.removeFromParent();
        release(a.mug);
        a.mug=null;
      }
      root.userData.action=phase;
      root.scale.setScalar(.78);
      p.y=0;
      const end=out ? sites.barDoor : a.home;
      const start=out || !card ? p : sites.barDoor;
      a.path=instant ? [] : journey(map,start,end).slice();
      if(start!==p) {
        a.path.push(start);
        a.leaping=true;
        a.model.rotation.set(0,0,0);
        p.copy(a.seat);
        p.y=.61*sites.bar.scale.x;
      }
      a.delay=instant ? 0 : i*.14;
      if(out) {
        const s=sites.bar.scale.x, bar=sites.bar.position;
        a.seat=point(bar.x+seatX[i]*s,bar.z);
        // Approach from the near side of the counter, then hop up on the stool.
        a.step=point(a.seat.x,bar.z+1.57*s);
        a.path.unshift(a.step);
      }
      if(instant) arrive(a,out);
    }
    if(!out) {
      card=null;
      lamp?.removeFromParent();
      lamp=null;
    }
  }
  function leap(a,dt,out) {
    const s=sites.bar.scale.x;
    a.jump=Math.min(1,(a.jump || 0)+dt/.43);
    const u=out ? a.jump : 1-a.jump;
    const p=a.root.position;
    p.lerpVectors(a.step,a.seat,u);
    p.y=s*(.61*u+1.19*Math.sin(Math.PI*u));
    a.root.scale.setScalar(.78+(.707*s-.78)*u);
    a.model.position.y=0;
    if(a.jump<1) return;
    a.jump=0;
    a.leaping=false;
    if(out) arrive(a,true);
  }
  function arrive(a,out) {
    const {root,model}=a;
    a.path=[];
    root.rotation.set(0,0,0);
    model.position.set(0,0,0);
    model.rotation.set(0,0,0);
    a.arm.rotation.z=-.48;
    if(out) {
      const s=sites.bar.scale.x;
      root.userData.action="sit";
      root.position.copy(a.seat).y=.61*s;
      root.scale.setScalar(.707*s);
      a.mug.visible=true;
      a.mug.position.set(.26,.657,.65);
      return;
    }
    root.userData.action="sleep";
    if(a.outside) {
      root.position.copy(a.home);
      root.scale.setScalar(.81);
      root.rotation.y=a.i%2 ? -.27 : .27;
      bed(root,a.i,false);
    } else {
      const bunk=sites.room.beds.children[a.slot];
      bunk.add(root);
      root.position.set(0,0,0);
      root.scale.setScalar(1);
    }
    model.scale.setScalar(.83);
    sleepMask(model,roster[a.i].pet);
    model.position.set(.033,a.outside?.134:.664,.306);
    model.rotation.set(-1.247,.06,a.i%2 ? .22 : -.22,"YXZ");
    a.fx=api.sleepEffect?.(root,a.outside ? .98 : 1.51);
  }
  function celebrate(a,t) {
    const {root,model,mug,i}=a;
    const pair=Math.round(seatX[i]/.84)%2 ? 1 : -1;
    const dance=phase==="dance";
    const pulse=reduce ? 0 : Math.sin(t*8+i*.84);
    const lift=reduce ? 1 : Math.pow(.5-.5*Math.cos(Math.min(elapsed,3.6)*Math.PI/0.9),2);
    root.userData.action=phase;
    model.rotation.z=dance ? pulse*.218 : pair*lift*.116;
    model.rotation.y=pair*(.14+lift*.22);
    model.position.y=dance ? Math.abs(pulse)*.18 : Math.max(pulse,0)*.049;
    a.arm.rotation.z=.51*lift;
    mug.position.set(pair*(.283+.183*lift),.692+lift*.487+model.position.y,.636-.083*lift);
    mug.rotation.y=pair>0 ? Math.PI : 0;
    mug.rotation.z=lift*.253;
  }
  function tick(t,dt,indoors) {
    if(dirty) prepare();
    if(phase==="day") return;
    if(indoors && card) return;
    elapsed+=dt;
    if(phase==="sleep") {
      for(const a of actors) if(a.outside!==indoors) {
        if(!reduce) a.model.position.y=(a.outside?.134:.664)+.014*Math.sin(t*2.37+a.i);
        a.fx?.tick(t);
      }
    } else if(phase==="walkOut" || phase==="walkHome") {
      const out=phase==="walkOut";
      let walking=false;
      for(const a of actors) {
        if(a.root.userData.action!==phase) continue;
        if((a.delay-=dt)>0) { walking=true; continue; }
        if(a.leaping || out && !a.path.length) {
          leap(a,dt,out);
          walking=true;
          continue;
        }
        if(elapsed<10 && stride(a,dt,3.53)) {
          walking=true;
          a.model.position.y=.165*Math.abs(Math.sin(a.gait));
          a.model.rotation.z=.09*Math.sin(a.gait);
        } else arrive(a,out);
      }
      if(!walking) setPhase(out ? "toast" : "sleep");
    } else {
      for(const a of actors) celebrate(a,t);
      if(phase==="toast" && elapsed>3.95) setPhase("dance");
      if(phase==="dance" && elapsed>(reduce ? .2 : 2.77)) {
        putToBed=true;
        travel(false,reduce);
      }
    }
  }
  function draw(project,hide) {
    bubble.hidden=!!hide || phase!=="toast";
    if(!bubble.hidden) project(actors[0].root.position,1.59*sites.bar.scale.x,bubble);
  }
  return {layout,tick,draw,sites,
    get active(){return phase!=="day";},
    get managesPet(){return phase!=="day" && roster.some(c=>c.pet===eco.pets.active);},
    get focus(){return card && phase!=="walkOut" && sites.bar;},
    stop(){clock.stop(); clear(); sites.stop(); bubble.remove();}};
}
