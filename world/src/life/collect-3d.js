import {
  Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  Object3D, Plane, Raycaster, SphereGeometry, Vector3
} from "three";

// Shared silhouettes, species paint and relative size. Eligibility, rarity,
// inventory, fossil assembly and the museum ledger all belong to collect.js.
const BUG = {
  ladybug:["beetle",0xff4341,.89], monarch:["fly",0xff932d,1.21], firefly:["fuzz",0xebff42,.78],
  honeybee:["fuzz",0xffc024,.88], bumblebee:["fuzz",0xffa419,1.17], grasshopper:["hopper",0x90db45,1.11],
  cricket:["hopper",0xb17249,.92], cicada:["dart",0x8dce9b,.78], dragonfly:["dart",0x5adaff,1.1],
  mantis:["hopper",0x47c877,1.26], june_beetle:["beetle",0x54c28a,1.04], dung_beetle:["beetle",0x697b9e,1],
  hercules_beetle:["beetle",0xe4b945,1.41], stag_beetle:["beetle",0xa9674b,1.28],
  luna_moth:["fly",0xa3fb8a,1.11], atlas_moth:["fly",0xc95a3b,1.43], swallowtail:["fly",0xffe952,1.04],
  blue_morpho:["fly",0x3f95ff,1.27], leafcutter_ant:["ant",0xdb644c,.8], pill_bug:["beetle",0x9993b9,.8],
  walking_stick:["stick",0x9b7238,1.27], water_strider:["stick",0x51888e,1], paper_wasp:["fuzz",0xffdc69,.96],
  centipede:["centipede",0xeb8039,1.07], scorpion:["scorpion",0xf59938,1.18],
  tarantula:["spider",0x9c6446,1.24], orb_weaver:["spider",0xe6aa3d,.87],
  snow_flea:["hopper",0x7fbded,.77], winter_moth:["fly",0xffedd7,.97], hissing_cockroach:["beetle",0xb34f2e,1.13]
};
const BEACH = {
  scallop:["fan",0xff807e], sand_dollar:["fan",0xffebbd], conch:["spiral",0xffaca1],
  cowrie:["pearl",0xfcc187], sea_glass:["gem",0x54e1c4], driftwood:["branch",0xbc834c],
  sea_star:["star",0xff764a], moon_snail:["spiral",0xacbeff], olive:["spiral",0xeabb7c],
  cockle:["fan",0xffa9d6], clam:["fan",0xcac4fc], abalone:["fan",0x7adace],
  urchin:["pearl",0xb791d4], crab_molt:["claw",0xff8560], sea_bean:["pearl",0xc08352],
  nautilus:["spiral",0xffd67a], bottle:["bottle",0x6cd6ab], coral:["branch",0xff747e],
  pearl:["pearl",0xfffafa], purple_snail:["spiral",0xc47df8]
};
const SMALL_FOSSIL = {
  ammonite:["spiral",0xe9bf88], trilobite:["beetle",0xd8ae7d], megalodon_tooth:["gem",0xffefcf],
  amber:["gem",0xffa726], fern:["branch",0x7ab565], petrified_wood:["branch",0xd89564], coprolite:["pearl",0xc89e75]
};
const clamp = (n,l,h)=>Math.max(l,Math.min(h,n));
const dist = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const white = 0xffffff;
const tool = {bug:"bug_net", fossil:"shovel"};
const owns = kind => !tool[kind] || window.POCO_LIFE_SHOPS?.has(tool[kind]);
const help = (ctx,kind)=>kind==="bug"
  ? ctx.two("Buy a bug net at the hardware store on English Island.", "Compra una red en la ferretería de la isla de Inglés.")
  : ctx.two("Buy a shovel at the hardware store on English Island.", "Compra una pala en la ferretería de la isla de Inglés.");

// Reuse instance buffers. Only nearby sites submit instances. Hit targets are
// separate so a small beetle still has a generous, stationary touch area.
function batches(parent, art) {
  const pools = new Map(), pose = new Object3D(), tint = new Color();
  function draw(name, color, x,y,z, scale=1, yaw=0, pitch=0, roll=0) {
    let mesh = pools.get(name);
    if (!mesh) {
      const source = art(name);
      mesh = new InstancedMesh(source.geometry,source.material,64);
      mesh.name="exhibit_"+name;
      mesh.frustumCulled=false;
      mesh.count=0;
      pools.set(name,mesh);
      parent.add(mesh);
    }
    pose.position.set(x,y,z);
    pose.rotation.set(pitch,yaw,roll,"YXZ");
    pose.scale.setScalar(scale);
    pose.updateMatrix();
    mesh.setMatrixAt(mesh.count,pose.matrix);
    mesh.setColorAt(mesh.count++,tint.setHex(color));
  }
  function insect(id,x,y,z,yaw,t,size=1,pitch=0) {
    const [shape,color,ratio]=BUG[id], s=ratio*size;
    const wing=shape==="fly"?"wing":shape==="dart"?"blade":null;
    draw(shape,wing?white:color,x,y,z,s,yaw,pitch);
    if (wing) {
      const flap=.66+.57*Math.sin(13*t);
      // Half-turn around the hinge mirrors a wing without negative scales.
      for (const side of [-1,1]) draw(wing,color,x,y+.083*s,z,s,yaw,0,side===1?flap:Math.PI-flap);
    }
  }
  return {draw,insect,
    begin(){for (const o of pools.values()) o.count=0;},
    end(){for (const o of pools.values()) {
      o.visible=!!o.count;
      if (!o.visible) continue;
      o.instanceMatrix.needsUpdate=true;
      o.instanceColor.needsUpdate=true;
    }},
    dispose(){for (const o of pools.values()) {o.removeFromParent(); o.dispose();}}
  };
}

function random(seed) {
  let n=17;
  for (const ch of seed) n=Math.imul(n,31)+ch.charCodeAt(0);
  return ()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
}

function sites(ctx, catalog, day) {
  const {island, layout}=ctx, clock=ctx.timeOfDay(), table=catalog.spawnTable(island,clock);
  const list=[], used=[], small=island==="home";
  const paths=ctx.spots("street");
  const field=ctx.spots("field").filter(p=>p.length()>(small?2:3.65) && p.length()<ctx.map.radius-1
    && paths.every(q=>p.distanceToSquared(q)>2.2));
  const beach=ctx.spots("shore").filter(p=>Math.abs(p.x-layout.dock[0][0])>1.6 || p.z<0);
  // Only small trunk colliders in the villages. Large colliders include buildings.
  const trees=(layout.trees || []).filter(([,,r])=>r>=.33 && r<=.59)
    .map(([x,z])=>new Vector3(x,0,z+.35)).filter(p=>ctx.clear(p.x,p.z+.89));
  // The camera always looks from +Z. A patch can be clear to walk on
  // but hidden behind a canopy, lamp or facade in the foreground.
  const open=field.filter(p=>ctx.colliders.every(o=>{
    const depth=o.z-p.z;
    return depth<-.3 || depth>o.r+3.4 || Math.abs(o.x-p.x)>o.r+.82;
  }));
  const near=open.filter(p=>p.length()<10);
  function choose(points,rng,gap) {
    if (!points.length) return;
    const start=Math.floor(rng()*points.length);
    for (let i=0; i<points.length; i++) {
      const p=points[(start+i)%points.length];
      if (used.every(q=>p.distanceToSquared(q)>gap*gap)) {used.push(p);return p;}
    }
  }
  for (const [kind,count] of [["beach",small?4:9],["fossil",small?3:6],["bug",small?6:15]]) {
    const rng=random(day+island+kind+(kind==="bug"?clock.phase:""));
    const pool=table[kind].slice();
    if (!pool.length) continue;
    for (let i=0;i<count;i++) {
      if (!pool.length) pool.push(...table[kind]);
      let r=rng()*pool.reduce((sum,o)=>sum+o.weight,0);
      const [item]=pool.splice(pool.findIndex(o=>(r-=o.weight)<0),1);
      const shape=BUG[item.id]?.[0], flying=["fly","dart","fuzz"].includes(shape);
      let pos, base;
      if (kind==="beach") pos=choose(beach,rng,small?2:4);
      else {
        if (i===0) pos=choose(near,rng,2);
        if (!pos && kind==="bug" && !flying && i%2) {
          pos=choose(trees,rng,2);
          if (pos) base="tree";
        }
        pos ||= choose(open,rng,small?1.6:3.1) || choose(field,rng,small?1.6:3.1);
        if (kind==="bug") base ||= flying || item.id==="ladybug"?"bloom":"stone";
      }
      // One patch can hide a washed-in treasure. Use a real catalog item
      // so it can go straight into the shell gallery.
      const treasure=kind==="fossil" && i===count-1 && table.beach.find(o=>["bottle","pearl"].includes(o.id));
      if (pos) list.push({kind,id:treasure?treasure.id:item.id,reward:treasure?"beach":kind,
        key:kind+i,pos,base,flying,seed:rng()*6.28});
    }
  }
  return list;
}

const buttonStyle="border:0;border-radius:18px;background:#126866;color:#fff;padding:10px 15px;font:inherit;font-weight:700;cursor:pointer";
function netGame(ctx,done) {
  const box=ctx.card(`<strong>${ctx.two("Swing in the green zone","Lanza la red en la zona verde")}</strong>
    <div style="height:18px;margin:20px 6px;background:linear-gradient(90deg,#fbc469 32%,#42bc8c 32% 68%,#fbc469 68%);border-radius:12px;position:relative">
      <span style="position:absolute;width:7px;height:30px;top:-6px;border-radius:6px;background:#192c46;box-shadow:0 0 0 2px white;transform:translateX(-50%)"></span>
    </div><button data-action="swing" style="${buttonStyle};width:100%">${ctx.two("Swing!","¡Ya!")}</button>`,
    {swing:()=>{ if (!box.open) return; box.close(); done(mark>=.32 && mark<=.68); }});
  const needle=box.querySelector("span");
  let mark=0, t=0;
  const move=dt=>{
    t+=dt;
    mark=ctx.reduce?.5:.5-.49*Math.cos(t*3.1);
    needle.style.left=mark*100+"%";
  };
  move(0);
  const stop=ctx.onTick(move);
  box.addEventListener("close",stop,{once:true});
}


function outdoors(ctx,catalog,art,root) {
  const {player,two,island}=ctx, p=player.position, previous=p.clone();
  const hitShape=new SphereGeometry(1,8,6), invisible=new MeshBasicMaterial({visible:false});
  const batch=batches(root,art), hands=new Group();
  const furniture=ctx.furniture?.entries;
  let firstItem=furniture?.[0];
  hands.name="collect_tools";
  root.add(hands);
  let day, phase, entries=[], timer=0, action, approach, refresh=true;
  const calendar=()=>ctx.api.today();
  function ledger() {
    const state=window.POCO_APP.S;
    const life=state.life ||= {};
    const log=life["collect-3d"] ||= {};
    if (log[island]?.day!==day) log[island]={day,spots:{}};
    return log[island].spots;
  }
  function clear() {
    for(const e of entries) {e.untap();e.hit.removeFromParent();}
    approach=null;
  }
  function populate() {
    clear();
    day=calendar();
    phase=ctx.timeOfDay().phase;
    const log=ledger();
    entries=sites(ctx,catalog,day);
    for (const e of entries) {
      const {kind,key,pos,base}=e;
      const hit=e.hit=new Mesh(hitShape,invisible);
      hit.name="collect_"+key;
      hit.userData={kind,id:e.id};
      hit.position.copy(pos);
      hit.position.y=base==="tree"?.87:e.flying?.73:base?.39:.17;
      hit.scale.set(.52,base?.56:.32,.52);
      root.add(hit);
      e.used=!!log[key];
      e.untap=ctx.tap(hit,()=>tap(e),kind==="bug"?two("Net","Red"):kind==="fossil"?two("Dig","Cavar"):two("Pick up","Recoger"),
        {height:.61,range:2.55});
      if (e.used && kind==="fossil") {
        e.untap();
        e.untap=ctx.tap(hit,()=>tap(e));
      }
    }
    refresh=false;
  }
  function flee(e) {
    if (approach===e) approach=null;
    e.escape=.73;
    e.cooldown=18;
    ctx.sound("whoosh");
    ctx.say(player,two("It got away! Walk slowly and try again.", "¡Se escapó! Camina despacio e inténtalo otra vez."));
  }
  function start(e,win) {
    if (ctx.signal.aborted || !entries.includes(e) || action || e.used || e.cooldown) return;
    const angle=Math.atan2(e.pos.x-p.x,e.pos.z-p.z);
    player.rotation.y=angle;
    const prop=e.kind==="beach"?null:art(e.kind==="bug"?"scoop":"spade");
    if (prop) hands.add(prop);
    action={e,win,angle,prop,elapsed:0,release:ctx.pause()};
    ctx.sound(e.kind==="fossil"?"dig":"whoosh");
  }
  function tap(e) {
    if (ctx.busy || ctx.paused || action || e.cooldown) return;
    approach=null;
    if (e.used) {
      if (e.kind==="fossil") ctx.say(player,two("This hole fills in tomorrow.", "Este hoyo se tapa mañana."));
      return;
    }
    if (!owns(e.kind)) return ctx.say(player,help(ctx,e.kind));
    const d=dist(p,e.pos);
    if (d>2.38) {
      const to=p.clone().lerp(e.pos,1-1.23/d);
      ctx.goTo(to);
      approach=e;
      if (e.kind==="bug") ctx.say(player,two("Walk, don’t run. You might scare it!", "Camina sin correr para no espantarlo."),1700);
      return;
    }
    if (e.kind==="bug") netGame(ctx,success=>start(e,success));
    else start(e,true);
  }
  function animate(dt) {
    const a=action, {e,prop,angle}=a;
    const f=clamp((a.elapsed+=dt)/(ctx.reduce?.17:.62),0,1);
    const arc=Math.sin(f*Math.PI);
    if (prop) {
      hands.position.copy(p);
      hands.position.y=.82;
      hands.rotation.y=angle;
      prop.position.set(.24,0,.17);
      prop.rotation.x=-1.16+arc*(e.kind==="bug"?1.29:1.88);
      prop.rotation.y=-.18;
    }
    if (f<1) return;
    hands.clear();
    a.release();
    action=null;
    if (!a.win) return flee(e);
    if (calendar()!==day || !owns(e.kind) || ledger()[e.key]) {refresh=true;return;}
    const log=ledger();
    if (e.kind!=="bug") log[e.key]=true;
    const result=catalog.catch(e.reward,e.id);
    if (!result.ok) {delete log[e.key];return;}
    if (e.kind==="bug") e.cooldown=32;
    else {
      e.used=true;
      e.untap();
      e.untap=e.kind==="fossil"?ctx.tap(e.hit,()=>tap(e)):()=>{};
      ctx.save();
    }
    ctx.sound("success");
    ctx.say(player,result.text,4200);
  }
  function tick(dt,t) {
    const speed=dist(previous,p)/Math.max(.001,dt);
    previous.copy(p);
    // Decorate rebuilds the lawn colliders. Move field sites out from
    // under newly placed furniture without resetting daily pickups.
    if (firstItem!==furniture?.[0]) {
      firstItem=furniture?.[0];
      refresh=true;
    }
    if (action) animate(dt);
    timer-=dt;
    if (timer<=0) {
      timer=2;
      if (calendar()!==day || phase!==ctx.timeOfDay().phase) refresh=true;
    }
    if (refresh && !action && !ctx.paused) populate();
    if (ctx.busy || ctx.paused) approach=null;
    batch.begin();
    for (const e of entries) {
      const {pos,base,kind,id,seed,hit}=e, d=dist(p,pos);
      const time=ctx.reduce?seed:t+seed;
      if (e.cooldown>0) {
        e.cooldown=Math.max(0,e.cooldown-dt);
        e.escape=Math.max(0,(e.escape||0)-dt);
      }
      hit.visible=d<13 && !e.cooldown && !(e.used && kind==="beach");
      if (d>13 || (e.used && kind==="beach")) continue;
      const {x,z}=pos;
      if (base && base!=="tree") batch.draw(base,white,x,.045,z,1,seed);
      if (e.cooldown && !e.escape) continue;
      if (kind==="bug" && !e.cooldown && !ctx.busy && !ctx.paused && d<2.75 && speed>8) flee(e);
      if (e===approach && d<1.93) tap(e);
      if (kind==="bug") {
        const tree=base==="tree", fleeDist=e.escape?(.73-e.escape)*3:0;
        const wiggle=e.flying?.29:.082;
        batch.insect(id,x+wiggle*Math.sin(time*2)+fleeDist,
          (tree?.88:e.flying?.76:.393)+(e.flying || tree?.11*Math.cos(3*time):.01)+fleeDist,
          z+wiggle*.51*Math.cos(time*2),tree?0:seed+.52*Math.sin(time),time,1.24,tree?1.57:0);
      } else if (kind==="beach") {
        const [model,color]=BEACH[id];
        const lift=action?.e===e?action.elapsed:0;
        batch.draw(model,color,x,.067+lift,z,1.28,seed+lift*5);
        batch.draw("glint",white,x+.14,.59+.07*Math.cos(time*3),z,.82+.39*Math.sin(time*5),0,-.51,time);
      } else batch.draw(e.used?"pit":"split",white,x,.035,z,1,seed);
    }
    batch.end();
  }
  window.addEventListener("poco:time-of-day",()=>refresh=true,{signal:ctx.signal});
  return {tick,dispose(){action?.release();clear();batch.dispose();hitShape.dispose();invisible.dispose();}};
}


// The five adjoining rooms share the island camera and renderer. A modal
// captures input while the island avatar stays parked at the entrance.
function visitMuseum(ctx,catalog,art,onLeave) {
  const {camera,scene,world}=ctx, rooms=new Group(), visitor=ctx.player.clone(), owl=art("curator");
  const saved={visible:world.visible,position:camera.position.clone(),rotation:camera.rotation.clone()};
  const kinds=["bug","beach","fossil","fish","deep"];
  const names=["Bug terrarium","Shell gallery","Fossil hall","Aquarium","Deep-sea hall"];
  const fixtures=["garden","shelves","shelves","tank","tank"];
  const stride=7.5, last=stride*(names.length-1);
  const batch=batches(rooms,art);
  const panel=ctx.card(`
    <style>
      dialog[data-nautilus]::backdrop { background:transparent }
      .isl:has(dialog[data-nautilus][open]) > :not(.isl-cv):not(dialog) {visibility:hidden!important}
      [data-nautilus] section {position:absolute;left:50%;transform:translateX(-50%);width:min(94%,460px);text-align:center;background:#fff7e6;color:#1c3953;border:2px solid #ffd786;box-sizing:border-box;border-radius:24px;padding:10px;box-shadow:0 4px 16px #19263938}
      [data-nautilus] button { ${buttonStyle};margin:3px;min-height:42px }
      [data-nautilus] nav {display:flex;align-items:center;justify-content:space-between}
      [data-nautilus] p {font-size:15px;line-height:1.3;margin:5px}
      [data-nautilus] [data-list] {max-height:28vh;overflow:auto}
    </style>
    <section style="top:max(10px,env(safe-area-inset-top))">
      <nav><button data-dir="-1" aria-label="Previous hall">‹</button>
      <strong data-title></strong><button data-dir="1" aria-label="Next hall">›</button></nav>
      <small>Tap the floor to walk or an exhibit to look closer.</small>
    </section>
    <section style="bottom:max(12px,env(safe-area-inset-bottom))">
      <p data-note aria-live="polite">I’m Alba, the owl curator. What did you find?</p>
      <div data-list></div>
      <button data-give>Donate</button><button data-show>Exhibits</button><button data-life-close>Leave</button>
    </section>`);
  panel.dataset.nautilus="";
  panel.querySelector(".isl-btn").remove();
  panel.style.cssText="position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;background:transparent;border:0;margin:0;padding:0;overflow:hidden;font:inherit";
  const note=panel.querySelector("[data-note]"), title=panel.querySelector("[data-title]"), list=panel.querySelector("[data-list]");
  let index=0, target=0, z=1.58, focus=0, stopped=false, menu="", halls;
  const ray=new Raycaster(), plane=new Plane(new Vector3(0,1,0),-48), hit=new Vector3();
  const keys=new Set(), markers=[];
  rooms.name="nautilus";
  rooms.position.y=48;
  visitor.visible=true;
  visitor.name="museum_guest";
  visitor.position.set(0,0,z);
  visitor.rotation.y=Math.PI;
  owl.position.set(-2.36,0,.82);
  rooms.add(visitor,owl);
  for(let i=0;i<names.length;i++) {
    for(const id of ["gallery",fixtures[i]].filter(Boolean)) {
      const room=art(id);
      room.position.x=i*stride;
      rooms.add(room);
    }
  }
  scene.add(rooms);
  world.visible=false;

  function header() {
    const h=halls[index];
    title.textContent=names[index]+" · "+h.donated+" / "+h.total;
  }
  function refresh() {
    halls=catalog.museum();
    for(const h of halls) h.display=h.items.filter(item=>item.donated);
    header();
  }
  refresh();
  function describe(kind,item) {
    note.textContent=item.en+" · "+catalog.info(kind,item.id).fact.en;
  }
  function show(mode) {
    list.replaceChildren();
    menu=mode;
    if (!mode) return;
    const donating=mode==="give";
    note.textContent=donating?"Choose a specimen to donate.":"Choose a specimen to read its label.";
    for (const h of halls) {
      if (!donating && h.kind!==kinds[index]) continue;
      for (const item of h.items) {
        if (donating ? item.donated || !item.have : !item.donated) continue;
        const b=document.createElement("button");
        b.textContent=item.en;
        b.dataset.specimen=h.kind+":"+item.id;
        b.onclick=()=>{
          show("");
          if (!donating) return describe(h.kind,item);
          const result=catalog.donate(h.kind,item.id);
          if (result.ok) {
            ctx.sound("success");
            go(kinds.indexOf(h.kind));
            refresh();
          }
          note.textContent=result.line.en;
        };
        list.append(b);
      }
    }
    if (!list.children.length) note.textContent=donating
      ?"Bring a new catch, a beach find or a complete fossil. We also accept fish."
      :"This case is waiting for its first donation.";
  }
  function go(i) {
    target=((i+names.length)%names.length)*stride;
    z=1.58;
    show("");
    note.textContent="Tap a specimen to read its label.";
  }
  panel.addEventListener("keydown",e=>{
    if (/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|a|d|w|s)$/.test(e.key)) {
      keys.add(e.key);e.preventDefault();
    }
  });
  panel.addEventListener("keyup",e=>keys.delete(e.key));
  panel.addEventListener("focusout",()=>keys.clear());
  panel.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if (b) {
      if (b.dataset.dir) go(Math.round(target/stride)+Number(b.dataset.dir));
      if (b.hasAttribute("data-give")) show(menu==="give"?"":"give");
      if (b.hasAttribute("data-show")) show(menu==="show"?"":"show");
      return;
    }
    if (e.target!==panel) return;
    show("");
    const bounds=ctx.el.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-bounds.left)/bounds.width-1,y:1-2*(e.clientY-bounds.top)/bounds.height},camera);
    if (ray.intersectObject(owl).length) { show("give"); return; }
    for(const m of markers) {
      if (ray.ray.distanceSqToPoint(m.pos)<m.radius**2) {
        describe(m.kind,m.item);
        return;
      }
    }
    if (!ray.ray.intersectPlane(plane,hit)) return;
    if (hit.z<0) {
      go(clamp(Math.round(hit.x/stride),0,names.length-1));
      show("show");
    } else {
      target=clamp(hit.x,-3,last+3);
      z=clamp(hit.z,.54,3.3);
    }
  });
  function exhibit(h,i,t) {
    const {kind,display}=h, n=display.length;
    const cols=kind==="fossil"?5:Math.max(1,Math.ceil(n/3));
    const rows=Math.ceil(n/cols);
    const colors=[0xff8450,0x8ffcd6,0xffcc2e,0xff9fb1,0x9fb9ff,0xe7e0ce];
    display.forEach((item,j)=>{
      const row=Math.floor(j/cols), column=j%cols;
      const width=Math.min(6.08/cols,kind==="fossil"?2.6:1.7);
      let x=i*stride+width*(column-(Math.min(cols,n-row*cols)-1)/2);
      let y=1.85+(row-(rows-1)*.5)*.695, depth=-1.35;
      if (kind==="bug") {
        x+=.066*Math.sin(t*1.6+j);
        y+=.084*Math.cos(2*t+j);
        batch.insect(item.id,x,y,depth,.42*Math.sin(j),t+j,Math.min(1.72,width*1.22),.81);
      } else if (kind==="beach") {
        y=.88+.67*row;
        depth=-1.26-.78*row;
        batch.draw(...BEACH[item.id],x,y,depth,1.32,0,item.id==="bottle"?0:.83);
      } else if (kind==="fossil") {
        const small=SMALL_FOSSIL[item.id];
        y=.81+row*.669;
        depth=-1.26-row*.78;
        if (small) batch.draw(...small,x,y+.12,depth,1.4,0,.66);
        else {
          const flying=["archaeopteryx","pteranodon"].includes(item.id);
          const skull={triceratops:"horn",trex:"rex",mammoth:"mammoth",sabertooth:"cat",glyptodon:"fin"}[item.id]
            || (flying?"beak":"long");
          const s=Math.min(.72,width*.356);
          batch.draw(skull+"_skull",white,x,y,depth,s);
          batch.draw("long_ribs",white,x,y,depth,s);
          batch.draw(item.id==="plesiosaur"?"fin_legs":"long_legs",white,x,y,depth,s);
          if (!["mammoth","sabertooth"].includes(item.id)) batch.draw("long_tail",0xffe7ba,x,y,depth,s);
          if (flying) batch.draw("fossil_wings",0xfff6dd,x,y,depth,s);
        }
      } else {
        x+=.24*Math.sin(t*1.12+j);
        y+=.1*Math.sin(2*t+j);
        const model=/marlin|sailfish|swordfish/.test(item.id)?"billfish"
          : /angel|puffer|moonfish/.test(item.id)?"roundfish":/clownfish|koi|mahi|wahoo/.test(item.id)?"stripe":"fish";
        batch.draw(model,colors[j%colors.length],x,y,depth,Math.min(1.48,width*1.04),.25*Math.cos(t+j));
      }
      markers.push({item,kind,pos:new Vector3(x,48+y+(kind==="fossil"?.29:0),depth),radius:Math.min(.54,width*.48)});
    });
  }
  function step(dt,t) {
    const p=visitor.position;
    const dx=Number(keys.has("ArrowRight")||keys.has("d"))-Number(keys.has("ArrowLeft")||keys.has("a"));
    const dz=Number(keys.has("ArrowDown")||keys.has("s"))-Number(keys.has("ArrowUp")||keys.has("w"));
    if (dx || dz) {
      target=clamp(p.x+dx*dt*4.6,-3,last+3);
      z=clamp(p.z+dz*dt*4.6,.54,3.3);
    }
    const d=Math.hypot(target-p.x,z-p.z);
    if (d>.001) {
      const f=ctx.reduce?1:Math.min(1,dt*7/d);
      visitor.rotation.y=Math.atan2(target-p.x,z-p.z);
      p.x+=(target-p.x)*f;
      p.z+=(z-p.z)*f;
    } else visitor.rotation.y=Math.PI;
    p.y=d>.01 && !ctx.reduce?.074*Math.abs(Math.sin(t*13)):0;
    const current=clamp(Math.round(p.x/stride),0,names.length-1);
    if (index!==current) {index=current;header();}
    owl.position.x=p.x-2.25;
    owl.position.y=ctx.reduce?0:.038*Math.sin(t*3);
    owl.rotation.y=.46;
    focus+=(p.x-focus)*(ctx.reduce?1:Math.min(1,dt*12));
    const distance=clamp(11.2/Math.min(1,camera.aspect),10,22);
    camera.position.set(focus,49.28+distance*.316,distance*.949);
    camera.lookAt(focus,49.28,0);
    camera.updateMatrixWorld();
    batch.begin();
    markers.length=0;
    for (let i=0;i<halls.length;i++) if (Math.abs(i*stride-focus)<11) exhibit(halls[i],i,ctx.reduce?0:t);
    batch.end();
  }
  function leave() {
    if (stopped) return;
    stopped=true;
    if (panel.open) panel.close();
    batch.dispose();
    rooms.removeFromParent();
    world.visible=saved.visible;
    camera.position.copy(saved.position);
    camera.rotation.copy(saved.rotation);
    onLeave();
  }
  panel.addEventListener("close",leave,{once:true});
  return {step,leave};
}


export async function install(ctx) {
  const catalog=window.POCO_LIFE_COLLECT;
  if (!catalog || ctx.visit || !["en","geo","es","home"].includes(ctx.island)) return;
  const asset=await ctx.load("life/collect-3d.glb");
  if (ctx.signal.aborted) return;
  const root=new Group(), paint=new MeshLambertMaterial({vertexColors:true,fog:false});
  const solid=new MeshLambertMaterial({fog:false});
  const light=new MeshBasicMaterial({color:0xfff5a7});
  root.name="collect_3d";
  ctx.root.add(root);
  function art(id) {
    const model=asset.scene.getObjectByName(id).clone();
    model.material=id==="glint"?light:model.geometry.hasAttribute("color")?paint:solid;
    return model;
  }
  let tour, door, approach, collider;
  function walkIn() {
    approach=false;
    ctx.sound("hello");
    tour=visitMuseum(ctx,catalog,art,()=>{tour=null;});
  }
  if (ctx.island==="geo") {
    // Empty pocket between the south promenade and the lake trail.
    const museum=art("museum");
    museum.position.set(-2.5,0,8.5);
    root.add(museum);
    collider={x:-2.5,z:8.5,r:2.42};
    ctx.colliders.push(collider);
    door=new Vector3(-1.8,0,11.08);
    function enter() {
      if (tour || ctx.busy || ctx.paused) return;
      if (dist(ctx.player.position,door)>2.35) {
        ctx.goTo(door);
        approach=true;
        return;
      }
      walkIn();
    }
    ctx.tap(museum,enter,"Museum",{range:13,height:4.18});
    ctx.npc(art("curator"),{name:"Alba",id:"owl_curator",at:[-.61,10.43],height:1.51,range:4,
      yaw:-.4,onTap(npc) {
        ctx.sound("hello");
        npc.say("I’m Alba. Come see the collection!");
        if (dist(ctx.player.position,door)>2.35) {enter();return;}
        ctx.card(`<strong>Alba · Museum curator</strong><p>Bring me bugs, beach finds, complete fossils and fish. Every donation gets its own spot.</p>
          <button data-action="visit" style="${buttonStyle}">Walk in</button>`,
          {visit:(_,box)=>{box.addEventListener("close",enter,{once:true});box.close();}});
      }});
  }
  const field=outdoors(ctx,catalog,art,root);
  return {
    tick(dt,t) {
      if (tour) {tour.step(dt,t);return;}
      if (approach && !ctx.paused && !ctx.busy && dist(ctx.player.position,door)<.54) {
        walkIn();
        return;
      }
      field.tick(dt,t);
    },
    dispose() {
      tour?.leave();
      if (collider) {
        const i=ctx.colliders.indexOf(collider);
        if (i!==-1) ctx.colliders.splice(i,1);
      }
      field.dispose();
      root.removeFromParent();
      paint.dispose();
      solid.dispose();
      light.dispose();
    }
  };
}
