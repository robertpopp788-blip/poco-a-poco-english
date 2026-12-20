import { Object3D, Sphere, Vector3 } from "three";
import { natureBatch } from "./natureArt.js";
import { breeze } from "./natureWind.js";

const { sin, cos, abs, min, max, PI, hypot } = Math;
const clamp = x => min(1,max(0,x));
const words = {
  fruit:["A ripe apple!", "¡Una manzana madura!"], bird:["A little bluebird!", "¡Un pajarito azul!"],
  coconut:["A coconut!", "¡Un coco!"], crab:["A crab scuttled out!", "¡Salió un cangrejo!"],
  shell:["A pink seashell!", "¡Una concha rosa!"], bug:["A ladybug!", "¡Una catarina!"],
  gull:["A seagull!", "¡Una gaviota!"], butterfly:["A butterfly!", "¡Una mariposa!"],
  flower:["In bloom!", "¡Floreció!"], fish:["A flying fish!", "¡Un pez volador!"],
  puddle:["Splish, splash!", "¡Al agua!"]
};

// Local civil time gives every island the same brief shower. One chance per
// hour, about 3% of the day wet. Blend both ends, then let the ground dry.
export function forecast(date, clock) {
  const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
  const hour=Math.floor(clock.hour);
  const seed=((day*24+hour)*16807)%65521;
  const age=(clock.hour-hour)*60-3-seed%46;
  const shower=seed%4<2;
  const rain=shower ? clamp(age*2)*clamp((4-age)*2) : 0;
  const wet=shower ? clamp(age)*clamp((9-age)/5) : 0;
  const rainbow=shower && !clock.isNight ? clamp((age-3.5)*2)*clamp((6-age)*2) : 0;
  return {rain,wet,rainbow};
}

// Geography mixes palms and evergreens at the same collider radius. These
// are the harbour palms and the final six canopies of village_geo.py.
const geoPalms = new Set([-9.24,-14.56,-16.97,-12.36,6.7,10.11,15.73,10.03,5.7,11.1,15.84,18.48,-9.78,17.82]);

// Village tree trunks are baked into larger meshes. Their centres and radii
// come from the builders' collision footprints. Ignore lamps and buildings.
function orchard({island,layout,tier,world}) {
  const trees=[];
  for(const [x,z,r] of tier ? tier.colliders.slice(5) : layout.trees) {
    if (island==="en" && r===1.55) {
      trees.push({x:x-1.38,z:z-.85,h:2.25});
      continue;
    }
    if (r<.32 || r>.69) continue;
    const palm=island==="es" ? r===.46 : island==="geo" ? geoPalms.has(x) :
      island==="home" && (x===7.95 || x===-12.92);
    const scale=tier ? r/(palm?.45:.55) : island==="es" && !palm ? r/.52 :
      island==="en" && r===.51 && abs(x)<4 && abs(z)<7 ? .76 : 1;
    const h=scale*(palm?3:island==="es"?2.85:2.36);
    const model=tier ? world.getObjectByName("land_"+tierIndex(layout,x,z))?.children.find(o=>
        o.name.startsWith("tree") && abs(o.position.x-x)<.02 && abs(o.position.z-z)<.02) : null;
    trees.push({x,z,h,palm,model,tilt:model?.rotation.z});
  }
  return trees;
}

function tierIndex(layout,x,z) {
  return layout.tiers.findIndex(t=>t.colliders.some(c=>c[0]===x && c[1]===z))+1;
}

// A single ray target for the visible sprites and the existing trees. No
// invisible geometry, label per tree, or dependency on the terrain pick order.
function picking(ctx,mesh,react) {
  const ball=new Sphere(), point=new Vector3(), targets=[];
  const buildings=Object.values(ctx.buildings).map(b=>b.mesh);
  if(ctx.tier) buildings.push(ctx.world.getObjectByName("cottage"));
  mesh.raycast=(caster,hits)=>{
    let nearest=Infinity, selected;
    for(const obj of targets) {
      ball.center.set(obj.x,obj.y,obj.z);
      ball.radius=obj.radius;
      if(!caster.ray.intersectSphere(ball,point)) continue;
      const distance=point.distanceTo(caster.ray.origin);
      if(distance<nearest) { nearest=distance; selected=obj; }
    }
    if(!selected) return;
    // A canopy behind a roof must never steal a door tap.
    for(const b of buildings)
      if(b?.visible && caster.intersectObject(b,true)[0]?.distance<nearest) return;
    hits.push({object:mesh,distance:nearest,point:caster.ray.at(nearest,new Vector3()),target:selected});
  };
  ctx.tap(mesh,hit=>react(hit.target));
  return targets;
}

export function install(ctx) {
  const { island, player, root, layout, world, reduce, tier } = ctx;
  if (!["en","geo","es","home"].includes(island)) return;
  const p=player.position, batch=natureBatch(root), wind=breeze(ctx);
  const { draw, mesh }=batch;
  const trees=orchard(ctx), spots=[], flying=[], tracks=[];
  const speak=new Object3D();
  root.add(speak);
  const dock=layout.dock[0][1];
  const isPier=(x,z)=>abs(x-2)<1.15 && z>dock-(tier?6:1);
  const near=(x,z,r)=>(p.x-x)**2+(p.z-z)**2<r*r;
  const shore=ctx.spots("shore");
  const trail=ctx.spots("street");
  const place=(type,x,z,y,radius)=>({type,x,z,y,radius,age:99});
  for(const tree of trees) Object.assign(tree,place("tree",tree.x,tree.z,tree.h,min(1.18,tree.h*.42)));
  for(let i=0;i<shore.length;i+=tier?11:5) {
    const {x,z}=shore[i];
    if(!isPier(x,z)) spots.push(place("rock",x,z,.29,.52));
  }
  function patch(x,z,i) {
    if (!ctx.clear(x,z) || isPier(x,z) || spots.some(q=>(q.x-x)**2+(q.z-z)**2<1.35)) return;
    const s=place(i%5===0?"rock":"flower",x,z,.28,i%5===0?.48:.27);
    s.seed=i*2.4;
    spots.push(s);
  }
  // Tufts grow alongside paths. Never intercept taps down the walking lane.
  if(tier) {
    for(const [i,[x,z]] of [[-2.25,1.65],[2.64,2.35],[-2.9,-1.8],[1.7,-1.25],[-1.4,3.4],[3.65,-.6]].entries())
      patch(x,z,i);
  } else {
    // The centre medallions and first metre of each sidewalk are paved.
    for(const [i,[x,z]] of [[-2.08,5.93],[2.45,4.36],[3.42,-2.12],[-2.3,-4.8]].entries())
      patch(x,z,i);
    for(let i=0;i<trail.length;i++) {
      const {x,z}=trail[i], a=i*2.4;
      const u=x+1.87*cos(a), v=z+1.87*sin(a);
      if(u*u+v*v<25 || trail.some(q=>(q.x-u)**2+(q.z-v)**2<2.3)) continue;
      patch(u,v,i);
    }
  }
  function perch(kind,x,y,z,model) {
    const animal=place(kind,x,z,y,kind==="butterfly"?.34:.46);
    flying.push({...animal,home:new Vector3(x,y,z),ready:true,model});
  }
  for (const s of spots) if(s.type==="flower" && (s.seed%4<.88 || hypot(s.x,s.z)<5))
    perch("butterfly",s.x,.66,s.z);
  for(const obj of world.children) if(obj.name.startsWith("idle_gull"))
    perch("gull",obj.position.x,obj.position.y,obj.position.z,obj);
  perch("gull",1.05,.97,dock+2.4);
  perch("gull",2.95,.97,dock+4.8);
  if(island!=="en") perch("bird",-1.6,.4,2.8);
  const fish=place("fish",0,0,0,.5);
  const pools=trail.filter(({x,z},i)=>i%4===0 && !isPier(x,z) && (island!=="es" || abs(z-17)>1.75))
    .map(({x,z})=>place("puddle",x,z,.08,.48));
  const targets=picking(ctx,mesh,react);

  let shaken, dismiss, lastClock, month, weather, elapsed=0;
  function react(s) {
    if(ctx.busy) return false;
    s.age=0;
    elapsed=1/30;
    s.turn=(s.turn || 0)+1;
    if(s.type==="tree") {
      if(shaken?.model) shaken.model.rotation.z=shaken.tilt;
      shaken=s;
      s.prize=s.palm?"coconut":s.turn%2 || ctx.timeOfDay().isNight?"fruit":"bird";
    } else if(s.type==="rock") s.prize=["crab","shell","bug"][(s.turn-1)%3];
    else if(s.home) s.ready=false;
    const name=s.prize || s.type;
    ctx.sound(s.type==="tree" || s.type==="flower"?"rustle":s===fish || s.type==="puddle"?"splash":s.home?"bird":"pop");
    speak.position.set(s.x,s.y,s.z);
    speak.userData.lifeHeight=s.type==="tree"?1.55:1.08;
    dismiss?.();
    dismiss=ctx.say(speak,ctx.two(...words[name]),2200);
    return s.type!=="puddle"; // still walk to the puddle
  }
  function canopy(tree,t,gust,night) {
    const {x,z,h,age}=tree;
    if(!near(x,z,16)) return;
    targets.push(tree);
    const spring=month>=3 && month<=5, fall=month>=9 && month<=11;
    const leaf=spring?"petal":fall?"autumn":"leaf";
    const front=z+min(h*.48,1.46);
    if(month===12 || spring) {
      for(let j=-2;j<=2;j++) {
        const y=h+.115*j*j;
        const u=x+.46*j, v=front-.15*abs(j);
        if(spring) draw("blossom",u,y,v,.38);
        else draw("bulb",u,y,v,night?.41+.035*sin(t*2+j):.23,night?.44:.23,0,1.1);
      }
    }
    if(fall && !reduce) {
      const u=(t*.23+abs(x))%1;
      draw(leaf,x+.63*sin(5*u)+gust*4,h*(1-u),front,.29,.3,u*8,sin(PI*u));
    }
    if(age>2.55) return;
    if(!reduce) for(let j=0;j<11;j++) {
      const a=j*2.4, u=clamp((age-.023*j)/1.84);
      draw(leaf,x+cos(a)*(.75+u*.76)+sin(u*9+a)*.25,h*(1-u*u)+.48*sin(a+u*2),
        z+.8+sin(a)*.69+u*.64,.33,.29,a+6*u,clamp((1-u)*4));
    }
    const fly=tree.prize==="bird", u=reduce?1:clamp(age/1.12);
    const y=fly ? h+u : .37+(h-.37)*(1-u*u)+.36*abs(sin(10*max(0,age-1.12)))*clamp(2.2-age);
    const a=clamp((2.55-age)*3);
    draw(tree.prize,x+(fly?1.8:.65)*u,y,front+.48*u,.88,.88,fly?0:-u*.52,a);
    if(fly) draw("wing",x+1.8*u-.14,y,front+.48*u,.54,.43,reduce?0:sin(t*19),a);
  }

  function garden(s,t,gust) {
    const {type,x,z,age}=s;
    if(!near(x,z,14)) return;
    targets.push(s);
    if(type==="rock") {
      const flip=reduce?0:clamp(age*2.3)*clamp((3-age)*2.3);
      draw("shade",x,.094,z,1.45,1.1,0,.26,true);
      draw("rock",x-.57*flip,.36+.43*sin(PI*flip),z,1.18,1.05,flip*PI);
      if(age<3) {
        const pop=reduce?1:clamp(age*3)*clamp((3-age)*2.8);
        draw(s.prize,x+.47*pop,.33+.22*sin(PI*pop),z+.24,.88*pop,.88*pop,reduce?0:.12*sin(12*t));
      }
    } else {
      const inside=near(x,z,1.28);
      if(inside && !s.inside) s.age=0;
      s.inside=inside;
      const open=clamp(age*4)*clamp(3.4-age);
      const sway=gust*sin(t*5+s.seed)+(reduce?0:.51*sin(age*14)*clamp(1-age));
      draw("grass",x,.29,z,.74,.63,sway);
      const w=.19+.36*open+(month>=3 && month<=5?.15:0);
      draw(s.seed%3<1.5?"daisy":"blossom",x-.26*sway,.51+.1*open,z,w,w,sway);
    }
  }

  function wildlife(s,t,night) {
    const {home:q,model}=s, butterfly=s.type==="butterfly";
    if(night || !near(q.x,q.z,14)) {
      if(model && s.age<4) model.position.copy(q);
      s.age=99;
      return;
    }
    if(!near(q.x,q.z,2.45)) s.ready=true;
    else if(s.ready && s.age>=3.8) { s.age=0; s.ready=false; }
    const u=reduce?1:clamp(s.age/3.75), lift=sin(PI*u);
    const dx=lift*sin(u*PI*2)*(butterfly?1.54:2.36);
    s.x=q.x+dx;
    s.y=q.y+lift*(butterfly?1.36:2.75);
    s.z=q.z-lift*1.19;
    if(model) {
      // The original village animation handles a grounded gull's tiny hop.
      model.position.x=s.x; model.position.z=s.z;
      if(u<1) model.position.y=s.y;
      if(!model.visible) return;
    } else if(butterfly) {
      const flap=reduce?1:.67+.33*sin(t*(lift>0?22:6)+q.x);
      draw("butterfly",s.x,s.y,s.z,flap*.68,.54,-dx*.31);
    } else {
      const side=dx<0?-1:1;
      draw(s.type,s.x,s.y,s.z,side*.88,.88);
      draw("wing",s.x-.09*side,s.y-.05,s.z,side*.54,.48,side*(reduce?-.63:lift*sin(t*16)-.56));
    }
    targets.push(s);
  }
  let stepX=p.x, stepZ=p.z, left=1;
  let jumpIndex=-1, jumpX, jumpZ;
  function beach(dt,t) {
    const dx=p.x-stepX, dz=p.z-stepZ, d=hypot(dx,dz);
    if(d>.51) {
      stepX=p.x; stepZ=p.z;
      const r=hypot(p.x,p.z);
      if(d<2 && !isPier(p.x,p.z) && r>ctx.map.radius-(island==="es"?6:3)) {
        const edge=extra=>!ctx.map.shore(p.x*(1+extra/r),p.z*(1+extra/r));
        const sand=edge(island==="es" && p.z>21?5.6:island==="en" && p.z>19?2.8:1.35);
        if(sand) {
          const splash=edge(.57);
          tracks.push({x:p.x+left*.11*dz/d,z:p.z-left*.11*dx/d,angle:Math.atan2(dx,dz),age:0,splash});
          left=-left;
          if(splash && tracks.length%3===1) ctx.sound("splash");
          if(tracks.length>22) tracks.shift();
        }
      }
    }
    while(tracks.length && tracks[0].age>3.8) tracks.shift();
    for(const foot of tracks) {
      const {x,z,angle,splash}=foot, a=foot.age+=dt;
      draw("print",x,.046,z,.31,.39,angle,.64*clamp(3.8-a),true);
      if(splash && a<.62) {
        draw("ripple",x,.066,z,1.9*a,1.6*a,0,.86-a,true);
        if(!reduce) for(let j=0;j<6;j++)
          draw("drop",x+a*cos(2.4*j),.07+.56*sin(5*a),z+a*sin(2.4*j),.21,.22,j*1.6,1-a);
      }
    }
    if(reduce) return;
    // Stay outside the actual mesh, including the deep inlet on larger lawns.
    const r=hypot(p.x,p.z);
    if(r<ctx.map.radius-9) return;
    const lap=Math.floor(t/4.6), u=t/4.6-lap;
    if(lap!==jumpIndex) {
      jumpIndex=lap;
      const a=Math.atan2(p.z,p.x)+.14*sin(3*lap);
      const dist=(tier?tier.radius:layout.coast)+2.75;
      // Keep each leap in one place as the camera moves. Clear the boats
      // and avoid jumping through the boards at the fishing spot.
      const pier=abs(p.x-2)<3.6 && p.z>dock-5;
      jumpX=pier?-1.25:dist*cos(a);
      jumpZ=pier?dock+3.25:dist*sin(a);
    }
    const x=jumpX, z=jumpZ;
    if(!near(x,z,14)) return;
    const jump=clamp(u*3.5);
    fish.x=x+(jump-.5)*2.8; fish.z=z; fish.y=-.82+1.95*sin(PI*jump);
    if(jump<1) {
      targets.push(fish);
      draw("fish",fish.x,fish.y,z,1.18,1.08,1.05-2.1*jump);
    }
    const rip=u<.28?u*4:(u-.28)*3.5;
    if(rip<1) draw("ripple",x+(u<.28?-1.4:1.4),-.78,z,2.6*rip,2*rip,0,1-rip,true);
  }
  function sky(t,clock) {
    if(lastClock!==clock) {
      const date=new Date();
      month=date.getMonth()+1;
      weather=forecast(date,clock);
      lastClock=clock;
    }
    if(window.POCO_APP?.S?.settings?.weather===false) return;
    const {rain,wet,rainbow}=weather;
    if(wet) for(const s of pools) {
      const {x,z}=s;
      if(!near(x,z,13)) continue;
      targets.push(s);
      draw("pool",x,.109,z,1.92,1.14,x,.63*wet,true);
      const u=s.age<.8?s.age/.8:(t*1.8+abs(x))%1;
      if(s.age<.8 || rain && !reduce) draw("ripple",x,.115,z,u,u*.84,0,wet*(1-u),true);
    }
    if(rain && !reduce) for(let i=0;i<104;i++) {
      const u=(t*.96+.617*i)%1;
      const x=(i*1.317%1-.5)*14, z=(i*.183%1-.5)*24;
      draw("drop",p.x+x+u,7.6*(1-u),p.z+z,.205,.64,.16,.78*rain*sin(PI*u));
    }
    if(rainbow) draw("rainbow",p.x,5.6,p.z-6.6,10,6.2,0,.56*rainbow);
  }

  const groups=[trees,spots,flying,pools];
  return {
    tick(dt,now) {
      // Limit CPU animation and GPU instance uploads on 60/120 Hz devices.
      // Keep the original gull meshes in sync with the village hop each frame.
      elapsed+=dt;
      if(elapsed<1/30 && lastClock) {
        for(const s of flying) if(s.model && s.age<3.75 && !reduce) s.model.position.y=s.y;
        return;
      }
      dt=elapsed; elapsed=0;
      const clock=ctx.timeOfDay(), t=reduce?0:now;
      const gust=reduce?0:.045+.245*max(0,sin(.59*t))**6;
      targets.length=0;
      for(const obj of groups) for(const s of obj) s.age+=dt;
      fish.age+=dt;
      const amount=shaken && !reduce ? .31*sin(shaken.age*24)*clamp(1-shaken.age) : 0;
      wind.tick(t,gust,shaken,amount);
      if(shaken?.model) shaken.model.rotation.z=shaken.tilt+amount*.32;
      sky(t,clock);
      for(const tree of trees) canopy(tree,t,gust,clock.isNight);
      for(const s of spots) garden(s,t,gust);
      for(const s of flying) wildlife(s,t,clock.isNight);
      beach(dt,t);
      batch.flush(clock.darkness);
    },
    dispose() {
      if(shaken?.model) shaken.model.rotation.z=shaken.tilt;
      for(const s of flying) if(s.model) s.model.position.copy(s.home);
      dismiss?.();
      speak.removeFromParent();
      batch.dispose(); wind.dispose();
    }
  };
}
