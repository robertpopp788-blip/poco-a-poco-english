import { Group, Plane, Raycaster, Vector3 } from "three";
import { BEACH, batches, buttonStyle, clamp, white } from "./collect-3d.js";

const SMALL_FOSSIL = {
  ammonite:["spiral",0xe9bf88], trilobite:["beetle",0xd8ae7d], megalodon_tooth:["gem",0xffefcf],
  amber:["gem",0xffa726], fern:["branch",0x7ab565], petrified_wood:["branch",0xd89564], coprolite:["pearl",0xc89e75]
};

// The five adjoining rooms share the island camera and renderer. A modal
// captures input while the island avatar stays parked at the entrance.
export function visitMuseum(ctx,catalog,art,onLeave) {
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
