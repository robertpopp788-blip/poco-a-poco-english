// The lawn's existing models stay in charge of layout, placement and farm care.
// Only the current interaction owns transient geometry and a player pose.
import {
  CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry,
  RingGeometry, SRGBColorSpace, Vector3
} from "three";
import { paint } from "../jobArt.js";

const tau = Math.PI * 2;
const clamp = n => Math.min(1, Math.max(0,n));
const ease = n => (n=clamp(n), n*n*(3-2*n));
const wishes = [
  ["I wish for a sky full of fireflies.", "Ojalá el cielo se llene de luciérnagas."],
  ["I wish for a visit from a friend.", "Ojalá venga a verme una amistad."],
  ["I wish for rain for every little seed.", "Ojalá llueva para todas las semillitas."]
];
const letters = [
  ["The baker", "La panadera", "I baked a loaf shaped like our island. The dock was the crispiest bit!", "Hice un pan con la forma de nuestra isla. ¡El muelle quedó bien crujiente!"],
  ["The gardener", "El jardinero", "A sunflower came up where I dropped my lunch. I think the birds planted it.", "Brotó un girasol donde se me cayó el almuerzo. Creo que lo sembraron los pájaros."],
  ["The lighthouse keeper", "La farera", "Count the stars through your telescope tonight. I always lose count at the little bear.", "Cuenta las estrellas con tu telescopio esta noche. Siempre pierdo la cuenta en la Osa Menor."],
  ["The painter", "La pintora", "I mixed peach and a little purple and caught yesterday’s sunset in a jar.", "Mezclé durazno con un poquito de morado y guardé el atardecer de ayer en un frasco."],
  ["The ferryman", "El barquero", "A turtle swam beside my boat all morning. We raced home. The turtle won!", "Una tortuga nadó junto a mi lancha toda la mañana. Echamos una carrera de regreso. ¡Ganó la tortuga!"],
  ["The pianist", "El pianista", "Try playing a tune for the frogs. They always sing the last note.", "Tócales una canción a las ranas. Siempre cantan la última nota."],
  ["The florist", "La florista", "A gust shook the blossom tree today. For a moment, it snowed pink petals!", "Hoy el viento sacudió el cerezo. ¡Por un ratito nevó con pétalos rosas!"]
];
const details = {
  bench:["Room for two!", "¡Cabemos los dos!"],
  picnic:["I packed a snack for us.", "Traje algo para compartir."],
  umbrella:["A little shade, just for us.", "Un poco de sombrita para los dos."],
  campfire:["Just a little more golden…", "Que se dore un poquito más…"],
  hammock:["Five more minutes…", "Cinco minutitos más…"],
  swing:["My toes can touch the clouds!", "¡Con los pies alcanzo las nubes!"],
  slide:["Ready, set, go!", "¡En sus marcas, listos, fuera!"],
  trampoline:["Boing! One more bounce!", "¡Otro brinco más!"],
  hottub:["So warm and bubbly!", "¡Qué calientito! ¡Cuántas burbujas!"],
  kite:["Catch the breeze!", "¡A volar con el viento!"],
  banner:["A little fiesta in the wind.", "Una fiestita en el viento."],
  pond:["Hello, little frog!", "¡Hola, ranita!"],
  easel:["A fresh coat of paint!", "¡Una nueva pintura!"],
  windmill:["The breeze is picking up!", "¡Ya sopla más fuerte!"],
  cherry:["A shower of blossoms!", "¡Lluvia de flores!"],
  carrots:["Look at those leafy tops!", "¡Mira esas hojitas!"],
  sunflower:["A visitor for the sunflower!", "¡Una visita para el girasol!"],
  flowerbed:["A butterfly among the flowers!", "¡Una mariposa entre las flores!"],
  memorial:["A quiet moment to remember.", "Un momento para recordar."]
};

function frog(parent) {
  return paint(parent,"pond_frog",({oval})=>{
    oval(0x3eae57,0,.136,0,.247,.17,.207);
    oval(0xffebaf,0,.119,.108,.186,.132,.121);
    oval(0x87d648,0,.319,.055,.283,.186,.215);
    for (const s of [-1,1]) {
      oval(0x61c43f,s*.217,.076,0,.108,.064,.131);
      oval(0x87d648,s*.144,.428,.086,.115,.137,.112);
      oval(0xfffaf0,s*.144,.46,.153,.084,.096,.072);
      oval(0x43203e,s*.144,.471,.207,.045,.058,.031);
      oval(0xff806e,s*.176,.325,.231,.049,.027,.021);
      oval(0x43203e,s*.032,.308,.269,.043,.011,.011,s*.29);
    }
  });
}

function heart(parent) {
  const m=paint(parent,"petting_heart",({oval})=>{
    for(const s of [-1,1]) oval(0xff235f,s*.056,.022,0,.094,.149,.059,-s*.7);
    oval(0xffdabf,-.087,.093,.052,.022,.029,.009,-.65);
  });
  m.material.emissive.setHex(0x9c0029);
  return m;
}

// Original little landscapes for both the painted canvas and the telescope.
// Fill a fixed square so the scope can magnify a detail without another WebGL pass.
function landscape(seed,night,scope=false) {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=scope?768:256;
  const c=canvas.getContext("2d");
  c.scale(canvas.width/256,canvas.height/256);
  const palettes=[
    ["#87ceff","#ffefa8","#168fa6","#095571","#44bb99"],
    ["#fc8e96","#ffe78c","#99527d","#543e79","#188f94"],
    ["#20204a","#7857ac","#4776b6","#263459","#443a73"],
    ["#80e1e4","#fff5cf","#469b61","#285451","#89bd49"]
  ];
  const [top,bottom,far,near,shore]=palettes[night ? 2 : seed%4];
  const sky=c.createLinearGradient(0,0,0,210);
  sky.addColorStop(0,top); sky.addColorStop(1,bottom);
  c.fillStyle=sky; c.fillRect(0,0,256,256);
  const disc=(x,y,r,color)=>{
    c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=color; c.fill();
  };
  const star=(x,y,r)=>{
    c.beginPath();
    for(let i=0;i<8;i++) {
      const a=i*tau/8, d=i%2 ? r*.28 : r;
      c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);
    }
    c.fillStyle="#ffffe2"; c.fill();
  };
  const moon=night || seed%4===2;
  const x=scope ? 172 : 68+(seed*31)%120;
  if (moon) {
    for(let i=0;i<95;i++) star((i*41.5)%256,(i*i*1.61)%185,i%7===0?3.3:1.18);
    disc(x,82,26,"#ffeaa4"); disc(x-9,75,22,"#423376");
    c.strokeStyle="#eee4ff9e"; c.lineWidth=.74; c.beginPath();
    for(const [u,v] of [[38,115],[64,90],[86,112],[117,89],[102,69],[87,61],[70,68]]) {
      c.lineTo(u,v); starDot(u,v);
    }
    function starDot(u,v) { c.save(); c.fillStyle="#fff7c5"; c.fillRect(u-1,v-1,2,2); c.restore(); }
    c.stroke();
  } else {
    disc(x,85,27,"#ffdd71");
    for (const i of [0,1,2]) for (const d of [-1,1]) {
      c.beginPath(); c.moveTo(115+i*21,85+i%2*14); c.quadraticCurveTo(114+i*21+d*3,80+i%2*14,115+i*21+d*7,82+i%2*14);
      c.lineWidth=1.6; c.strokeStyle=near; c.stroke();
    }
  }
  const horizon=scope && moon ? 198 : 148;
  for(const [i,color] of [far,near,shore].entries()) {
    c.fillStyle=color; c.beginPath(); c.moveTo(0,256);
    for(let u=0;u<=256;u+=2) {
      const y=horizon+28*i+Math.sin(u*.03+i*3+seed)*20+9*Math.cos(u*.07+seed);
      c.lineTo(u,y);
    }
    c.lineTo(256,256); c.fill();
  }
  if(!moon) {
    for(let i=0;i<29;i++) {
      const u=(i*47+seed)%256, v=205+(i*27)%54;
      for(let j=0;j<5;j++) disc(u+Math.sin(j*tau/5)*3,v+Math.cos(j*tau/5)*3,2.5,i%2 ? "#ff82a2" : "#fff6d7");
      disc(u,v,2,"#ffc448");
    }
  }
  return canvas;
}

function canvasOnEasel(root,seed) {
  const map=new CanvasTexture(landscape(seed,false));
  map.colorSpace=SRGBColorSpace;
  const panel=new Mesh(new PlaneGeometry(.845,.714),new MeshBasicMaterial({map}));
  panel.name="fresh_paint";
  panel.position.set(0,1.046,.303);
  if(root.visible) root.add(panel);
  else {
    panel.position.applyQuaternion(root.quaternion).add(root.position);
    panel.quaternion.copy(root.quaternion);
    root.parent.add(panel);
  }
  return panel;
}

function release(mesh) {
  mesh.removeFromParent();
  mesh.traverse(o=>{
    if(!o.isMesh) return;
    o.material.map?.dispose();
    o.material.dispose();
    o.geometry.dispose();
  });
}

function ripples(group,y,z) {
  const rings=[0,1,2].map(()=>{
    const ring=new Mesh(new RingGeometry(.91,1,36),new MeshBasicMaterial({
      color:0xe4ffff,transparent:true,depthWrite:false,side:DoubleSide
    }));
    ring.rotation.x=-Math.PI/2;
    ring.position.set(0,y,z);
    group.add(ring);
    return ring;
  });
  return t=>rings.forEach((ring,i)=>{
    const u=(t+i/3)%1;
    ring.material.opacity=.86*(1-u);
    ring.scale.setScalar(.06+.47*u);
  });
}

function effects(entry,group) {
  const {def:{id},anim}=entry;
  switch(id) {
    case "pond": {
      const friend=frog(group), wave=ripples(group,.229,.29);
      return t=>{
        const u=clamp(t*.92);
        friend.position.set(-.34+.48*u,.205+.59*Math.sin(u*Math.PI),-.33+u*.68);
        friend.rotation.x=.32*Math.sin(u*tau);
        friend.scale.y=.93+.08*Math.cos(t*8);
        wave(t);
      };
    }
    case "fountain": {
      const coin=paint(group,"wish_coin",({tub,loop})=>{
        tub(0xffbf20,0,0,0,.115,.029,.115,0,Math.PI/2);
        loop(0xffec74,0,0,.016,.085,.013);
      });
      const wave=ripples(group,.396,.69);
      return t=>{
        const u=clamp(t/.97);
        coin.position.set(.81*(1-u),.37+.77*(1-u)+1.23*Math.sin(u*Math.PI),1.48-.79*u);
        coin.rotation.x=u*tau*3;
        coin.visible=u<1;
        wave(t);
        group.children.slice(1).forEach(m=>m.visible=u===1);
      };
    }
    case "campfire": {
      const stick=paint(group,"marshmallow",({box,tub})=>{
        box(0x70362f,.45,.835,.27,.99,.034,.034,-.5);
        tub(0xffeed4,0,1.08,.27,.112,.237,.111,1.07);
        tub(0xffaa52,-.11,1.14,.27,.105,.03,.102,1.07);
      });
      stick.material.emissive.setHex(0x622000);
      return t=>{
        stick.position.y=.155+.086*Math.sin(t*3);
        stick.rotation.y=.22*Math.cos(t*2);
        if(anim) anim.scale.y=entry.sy*(1+.12*Math.sin(9*t));
      };
    }
    case "hottub": {
      const steam=Array.from({length:5},(_,i)=>{
        const cloud=paint(group,"steam",({oval})=>{
          oval(0xfffcec,0,0,0,.128,.161,.105);
          oval(0xfffcec,.088,.118,0,.096,.111,.088);
        });
        cloud.material.transparent=true;
        cloud.material.depthWrite=cloud.castShadow=false;
        cloud.position.x=.92*Math.cos(i*2.49);
        cloud.position.z=.43*Math.sin(i*2.49);
        return cloud;
      });
      return t=>steam.forEach((p,i)=>{
        const u=(t*.59+i*.2)%1;
        p.position.y=.68+u*1.59;
        p.rotation.z=.41*Math.sin(t*3+i);
        p.scale.setScalar(.64+.87*u);
        p.material.opacity=.49*Math.sin(u*Math.PI);
      });
    }
    case "piano": {
      const notes=[0xff507b,0x1fbfaf,0xffb423].map(c=>paint(group,"piano_note",({oval,box})=>{
        oval(c,0,0,0,.103,.073,.056,.35);
        box(c,.078,.128,0,.039,.289,.036);
        box(c,.138,.258,0,.151,.044,.045,-.21);
      }));
      return t=>notes.forEach((m,i)=>{
        const u=(t*.86+i/3)%1;
        m.position.set((i-1)*.473+.13*Math.sin(u*5),.83+u*1.45,.31);
        m.scale.setScalar(Math.sin(Math.PI*u));
        m.rotation.z=.34*Math.cos(4*u);
      });
    }
    case "kite": {
      const line=paint(group,"kite_string",({box})=>box(0xfff1ce,0,.5,0,.014,1,.014));
      line.position.set(0,entry.y,0);
      return t=>{
        const length=1.66*Math.sin(Math.PI*clamp(t/4));
        const angle=.46*Math.sin(t*2.6);
        line.rotation.z=anim.rotation.z=angle;
        line.scale.y=Math.max(.001,length);
        anim.position.set(-Math.sin(angle)*length,entry.y+Math.cos(angle)*length,0);
        anim.rotation.y=.34*Math.cos(t*3);
      };
    }
    case "sunflower": case "flowerbed": {
      const wings=[-1,1].map(s=>paint(group,"butterfly",({oval})=>{
        oval(0xff8652,s*.092,.071,0,.119,.083,.03,s*.62);
        oval(0xffcf44,s*.088,-.046,0,.081,.056,.03);
        oval(0x47335c,0,.007,0,.022,.087,.03);
      }));
      return t=>wings.forEach((m,i)=>{
        m.position.set(Math.cos(t*3)*.34,(id==="flowerbed"?.77:1.36)+.19*Math.sin(t*4),.25*Math.sin(t*3));
        m.rotation.y=(i?1:-1)*(.76+.65*Math.sin(22*t));
      });
    }
    case "cherry": case "carrots": case "memorial": {
      const petals=paint(group,"petals",({oval})=>{
        for(let i=0;i<22;i++) {
          const a=i*2.4,r=.34+.53*(i%5)/5;
          oval(id==="carrots"?0x99da43:i%2?0xff93b7:0xffeddd,Math.cos(a)*r,i*.046,Math.sin(a)*r,.058,.03,.038,a);
        }
      });
      return t=>{
        const u=clamp(t/3);
        petals.position.y=id==="cherry" ? (1-u)*2.33 : u;
        petals.scale.setScalar(Math.sin(Math.PI*u));
        petals.rotation.y=t*1.7;
      };
    }
    case "banner": return t=>{anim.rotation.x=.59*Math.sin(7*t);};
    case "windmill": return t=>{anim.rotation.z+=tau*2*ease(t/3);};
    default: return ()=>{};
  }
}

// The umbrella is a single mesh. Fold only its fabric down towards the pole.
// When repeated, change just this instance, keeping the batch intact.
function canopy(ctx,entry) {
  const parts=[];
  entry.root.updateWorldMatrix(true,true);
  entry.root.traverse(o=>{
    if(!o.isMesh) return;
    const geometry=o.geometry;
    let batch,index,transform;
    if(!o.visible) {
      const matrix=o.matrixWorld.clone();
      ctx.root.traverse(b=>{
        if(!b.isInstancedMesh || b.geometry!==geometry) return;
        for(let i=0;i<b.count;i++) {
          b.getMatrixAt(i,matrix);
          if(matrix.elements.every((n,j)=>Math.abs(n-o.matrixWorld.elements[j])<.0001)) {
            batch=b; index=i; transform=matrix.clone();
            return;
          }
        }
      });
      if(!batch) return;
      batch.setMatrixAt(index,transform.clone().makeScale(0,0,0));
      batch.instanceMatrix.needsUpdate=true;
      o.visible=true;
    }
    o.geometry=geometry.clone();
    parts.push({o,geometry,batch,index,transform});
  });
  return {
    tick(t) {
      const fold=.87*(ease(t/.36)-ease((t-.52)/.7));
      for(const {o,geometry} of parts) {
        const p=o.geometry.attributes.position, orig=geometry.attributes.position;
        for(let i=0;i<p.count;i++) {
          const x=orig.getX(i),y=orig.getY(i),z=orig.getZ(i);
          if(y<1.25) continue;
          const r=Math.hypot(x,z);
          if(r<.13) continue;
          p.setXYZ(i,x*(1-fold),y-fold*r*.69,z*(1-fold));
        }
        p.needsUpdate=true;
      }
    },
    dispose() {
      for(const {o,geometry,batch,index,transform} of parts) {
        o.geometry.dispose(); o.geometry=geometry;
        if(batch) {
          batch.setMatrixAt(index,transform); batch.instanceMatrix.needsUpdate=true;
          o.visible=false;
        }
      }
    }
  };
}

function savePose(obj) {
  const position=obj.position.clone(), rotation=obj.rotation.clone(), scale=obj.scale.clone();
  return ()=>{
    obj.position.copy(position); obj.rotation.copy(rotation); obj.scale.copy(scale);
  };
}

// Both player models have a single baked body. Rotate just the legs forward
// about the hips, in a temporary copy, so wardrobe meshes stay attached.
function sit(player) {
  const originals=[];
  player.getObjectByName(player.name+"_body")?.traverse(o=>{
    if(!o.isMesh || o.name.startsWith("wear_")) return;
    const geometry=o.geometry;
    const a=geometry.attributes.position;
    if(geometry.boundingBox?.min.y>.23) return;
    o.geometry=geometry.clone();
    const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      if(y>=.225 || Math.abs(x)>.212 || Math.abs(z)>.201) continue;
      p.setXYZ(i,x,.225+(y-.225)*.41+z*.912,(.225-y)*.912+z*.41);
    }
    o.geometry.computeVertexNormals();
    originals.push([o,geometry]);
  });
  return ()=>{for(const [o,g] of originals) {o.geometry.dispose(); o.geometry=g;}};
}

const rides=new Set(["bench","chair","picnic","hammock","swing","slide","trampoline","hottub","campfire"]);
function ride(ctx,entry,end) {
  const {player,pet,reduce}=ctx, {root,def:{id,r},anim}=entry;
  const resume=ctx.pause(), before=savePose(player), petBefore=savePose(pet);
  const body=player.getObjectByName(player.name+"_body");
  const rest=body && savePose(body);
  const exit=document.createElement("button");
  exit.type="button";
  exit.className="isl-btn decor-exit";
  exit.textContent=["swing","trampoline","slide"].includes(id) ? ctx.two("Stop","Parar") : ctx.two("Get up","Levantarse");
  exit.style.cssText="position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:4";
  exit.onclick=end;
  ctx.el.append(exit);
  const yaw=root.rotation.y, up=new Vector3(0,1,0);
  function local(x,y,z) {return new Vector3(x,y,z).applyAxisAngle(up,yaw).add(root.position);}
  const around=id==="slide" ? Math.PI : 0;
  let stopWalk,unbend,wake,at,joined=false;
  const join=["bench","picnic","chair","hottub"].includes(id);
  if(!reduce) {
    let target;
    for(const delta of [0,.64,-.64,1.43,-1.43,2.2,-2.2,Math.PI]) {
      const a=around+delta;
      const dest=local((r+.5)*Math.sin(a),0,(r+.5)*Math.cos(a));
      if(ctx.clear(dest.x,dest.z)) {target=dest;break;}
    }
    if(target) stopWalk=ctx.walk(player,target,{speed:5.25});
  }
  function active() {
    if(ctx.walking(player)) {
      if(body) {
        body.position.y=.117*Math.abs(Math.sin(performance.now()*.013));
        body.rotation.z=.068*Math.sin(performance.now()*.013);
      }
      return false;
    }
    if(at) return true;
    if(player.position.distanceTo(root.position)>r+1.55 && !reduce) {
      ctx.api.toast(ctx.two("I need a clear path.","Necesito el camino libre."));
      end(); return false;
    }
    at=savePose(player);
    if(body) {body.position.y=0;body.rotation.z=0;}
    if(!["hammock","trampoline","hottub"].includes(id)) unbend=sit(player);
    if(id==="hammock") wake=ctx.api.sleepEffect?.(player,1.21);
    joined=join && pet.visible && !ctx.timeOfDay().isNight;
    return true;
  }
  function pose(t) {
    const wave=reduce?0:Math.sin(t*3.85);
    let x=0,y=.284,z=.15,pitch=-.078,turn=0,roll=0;
    switch(id) {
      case "bench": case "chair":
        if(joined && id==="bench") x=-.324;
        y=(entry.def.seat || .46)-.176;
        break;
      case "picnic": x=-.29; y=.011; z=.31; break;
      case "hammock":
        x=.61; y=.681; z=.034;
        pitch=-.32; roll=1.31+.037*wave;
        if(anim) anim.rotation.x=.084*wave;
        wake?.tick(t);
        break;
      case "swing": {
        const a=wave*.57, pivot=entry.y;
        anim.rotation.x=entry.rx+a;
        y=pivot-(pivot-.353)*Math.cos(a);
        z=.064-(pivot-.353)*Math.sin(a);
        pitch=a-.078;
        break;
      }
      case "trampoline": {
        const u=reduce?.25:(t*1.28)%1;
        const lift=4*u*(1-u);
        y=.475+1.731*lift; z=0;
        turn=reduce?0:Math.PI*2*ease(t/1.53);
        roll=wave*.127;
        if(body) body.scale.y=.87+.13*Math.min(1,lift*4);
        break;
      }
      case "slide": {
        const u=reduce?.59:clamp((t-.44)/1.11)**1.62;
        z=-.574+1.684*u;
        y=1.114-1.076*ease((u-.12)/.789);
        pitch=-.17;
        break;
      }
      case "hottub": y=.179+.034*wave; x=joined?-.384:0; z=-.146; break;
      case "campfire": x=1.07; z=.021; y=.035; turn=-1.22; break;
    }
    player.position.copy(local(x,y,z));
    player.rotation.set(pitch,yaw+turn,roll,"YXZ");
    if(joined && pet.visible) {
      const byChair=id==="chair";
      pet.position.copy(local(byChair?.872:.368,byChair?0:id==="bench"?.466:id==="hottub"?.312:.091,z));
      pet.rotation.set(-.118,yaw-.39,.03*wave,"YXZ");
      pet.scale.setScalar(.738);
    }
  }
  return {active,pose,dispose(){
    stopWalk?.(); wake?.dispose(); unbend?.(); rest?.();
    exit.remove();
    (at || before)();
    if(joined) petBefore();
    resume();
  }};
}

function letter(ctx) {
  const day=ctx.api.today();
  const i=Math.floor(Date.parse(day)/86400000)%letters.length;
  const [en,es,msg,msges]=letters[i];
  const box=ctx.card('<article class="village-letter" style="padding:10px 16px 12px;border:2px dashed #d99e6c;border-radius:16px">'+
    '<small>'+ctx.two("Today’s letter","Carta de hoy")+'</small><h3>'+ctx.two(en,es)+'</h3>'+
    '<p style="line-height:1.5">'+ctx.two(msg,msges)+'</p></article>');
  box.querySelector("[data-life-close]").setAttribute("aria-label",ctx.two("Close","Cerrar"));
}

function telescope(ctx) {
  const night=ctx.timeOfDay().isNight;
  const box=ctx.card('<h3>'+ctx.two("Telescope","Telescopio")+'</h3><button type="button" data-action="zoom" style="display:block;width:100%;padding:0;background:#17294a;overflow:hidden;border-radius:50%;border:8px solid #28416c;box-shadow:0 0 0 3px #ffbb5c;cursor:zoom-in"></button><p style="text-align:center">'+
    (night?ctx.two("Seven stars and a crescent moon","Siete estrellas y una luna creciente"):ctx.two("Beyond the hills","Más allá de las colinas"))+
    '</p>',{zoom(b){
      const expanded=b.getAttribute("aria-pressed")==="true";
      b.setAttribute("aria-pressed",String(!expanded));
      b.firstChild.style.transform=expanded?"scale(1)":"scale(1.82)";
      b.style.cursor=expanded?"zoom-in":"zoom-out";
      ctx.sound("click");
    }});
  const btn=box.querySelector("[data-action=zoom]");
  btn.setAttribute("aria-label",ctx.two("Zoom","Acercar"));
  btn.setAttribute("aria-pressed","false");
  const view=landscape(0,night,true);
  view.style.cssText="display:block;width:100%;transform-origin:50% 37%";
  if(!ctx.reduce) view.style.transition="transform .38s ease";
  btn.append(view);
  box.querySelector("[data-life-close]").setAttribute("aria-label",ctx.two("Close","Cerrar"));
}

const sounds={
  bench:"creak", picnic:"eat", chair:"creak", umbrella:"open", campfire:"campfire",
  hammock:"snore", hottub:"bubbles", fountain:"coin", pond:"frog", banner:"rustle",
  slide:"slide", trampoline:"trampoline", swing:"swing", kite:"wind_gust",
  easel:"write", sunflower:"bird", carrots:"rustle", flowerbed:"sparkle",
  cherry:"rustle", memorial:"chime", windmill:"wind_gust"
};
const durations={slide:2.17, trampoline:3.91, hammock:5, swing:4.89, kite:4, piano:1.65, umbrella:1.32};
const kinds=new Set(["chicken","duck","rabbit","sheep","goat","pig","cow","bee"]);
const toneNames=["C","D","E","F","G","A","B"];
const solfege=["Do","Re","Mi","Fa","Sol","La","Si"];

export function install(ctx) {
  if(ctx.island!=="home" || !ctx.furniture) return;
  const {entries}=ctx.furniture, {two}=ctx;
  const cleanups=[], pictures=new Map();
  let first, count=-1, current, dismiss, animal;
  const state=()=>window.POCO_APP.S.life?.["home-decor"];
  function remember(key,value) {
    if(ctx.visit || !key) return;
    const life=window.POCO_APP.S.life ||= {};
    (life["home-decor"] ||= {})[key]=value;
    ctx.save();
  }
  function say(obj,line,ms) {
    dismiss?.();
    dismiss=ctx.say(obj,two(...line),ms);
  }
  function finish() {
    if(!current) return;
    const {group,restore,seat,fold}=current;
    current=null;
    restore?.(); fold?.dispose(); seat?.dispose();
    release(group);
    dismiss?.();
  }
  function petAnimal(node,kind) {
    finish();
    animal?.dispose();
    ctx.sound(kind);
    const mesh=heart(node);
    animal={time:0,tick(dt){
      const u=clamp((this.time+=dt)/1.58);
      const h=ctx.reduce ? .5 : u;
      mesh.position.set(.136,kind==="chicken"?.97+h*.72:1.46+h*.75,.12);
      mesh.scale.setScalar(1.43*Math.sin(Math.PI*h));
      if(!ctx.reduce) node.position.y+=.21*Math.sin(Math.PI*clamp(u*2.6));
      if(u===1 || !node.parent) {this.dispose();animal=null;}
    }, dispose(){
      release(mesh);
    }};
  }
  function picture(entry,seed) {
    const old=pictures.get(entry);
    if(old) release(old);
    const next=canvasOnEasel(entry.root,seed);
    pictures.set(entry,next);
    return next;
  }
  function lamp(entry,on) {
    for(const m of entry.lights) {
      m.color.setScalar(on ? 1 : .13);
      m.emissive.setHex(on ? 0xffaa31 : 0);
    }
  }
  function use(entry,hit) {
    if((ctx.paused && !current) || ctx.busy) return false;
    finish();
    ctx.el.querySelector("#islHelp")?.classList.add("gone");
    ctx.el.querySelector("#islBub")?.classList.remove("on");
    const {root,anim,def:{id},item:{uid}}=entry;
    // Friends' letters and a visitor's note come first (social.js: ctx.mailbox() is true when it opened one); else today's letter.
    if(id==="mailbox") {if(ctx.mailbox?.()) return; ctx.sound("page");letter(ctx);return;}
    if(id==="telescope") {ctx.sound("zip");telescope(ctx);return;}
    if(id==="lantern" || id==="lamp") {
      const on=entry.lights[0]?.emissive.getHex()===0;
      lamp(entry,on);
      remember(uid,on);
      ctx.sound("toggle");
      say(root,on?["Light on","Luz encendida"]:["Light off","Luz apagada"]);
      return;
    }
    if(id==="campfire") {
      anim.visible=!anim.visible;
      remember(uid,anim.visible);
      if(!anim.visible) {
        ctx.sound("splash");
        say(root,["The fire is out.","Se apagó la fogata."]);
        return;
      }
    }
    let line=details[id];
    if(id==="piano") {
      const x=root.worldToLocal(hit.point.clone()).x;
      const key=Math.max(0,Math.min(13,Math.round(x/.094+6.5)));
      const note=60+[0,2,4,5,7,9,11][key%7]+12*Math.floor(key/7);
      window.POCO_LIFE_SOUND?.note?.(note,"piano");
      line=[toneNames[key%7],solfege[key%7]];
    } else if(id==="fountain") line=wishes[Math.floor(Math.random()*wishes.length)];
    const group=new Group();
    group.name="using_"+id;
    group.position.copy(root.position);
    group.quaternion.copy(root.quaternion);
    root.parent.add(group);
    const restore=anim && savePose(anim);
    const fold=id==="umbrella" && !ctx.reduce ? canopy(ctx,entry) : null;
    const seat=rides.has(id) ? ride(ctx,entry,finish) : null;
    const a=current={entry,group,restore,fold,seat,time:0,started:false,update:effects(entry,group)};
    a.start=()=>{
      a.started=true;
      if(id!=="piano") ctx.sound(sounds[id] || "tap");
      if(line) say(group,line);
      if(id==="easel") {
        const seed=((pictures.get(entry)?.userData.seed ?? Math.floor(Math.random()*100))+1+Math.floor(Math.random()*3))%1000;
        const panel=picture(entry,seed);
        panel.userData.seed=seed;
        remember(uid,seed);
        a.update=t=>{panel.scale.x=ctx.reduce ? 1 : .1+.9*ease(t/.89);};
        a.restore=()=>{panel.scale.x=1;};
      }
    };
    // Persist direct interactions on tap, even if the lawn rebuilds before
    // the next frame. A ride starts only after reaching the item.
    if(!seat) a.start();
  }

  // Farm animals are siblings of the pens. Leave the actual buildings to
  // the care cards. Rebind when decorating or farm care rebuilds the lawn.
  function clean() {
    finish(); animal?.dispose(); animal=null; dismiss?.();
    for(const remove of cleanups.splice(0)) remove();
    for(const panel of pictures.values()) release(panel);
    pictures.clear();
  }
  function bind() {
    clean();
    first=entries[0]; count=entries.length;
    for(const entry of entries) {
      const {def,root,item,anim}=entry;
      if(def.cat==="farm") continue;
      const saved=!ctx.visit && state()?.[item.uid];
      if(def.id==="easel" && Number.isInteger(saved)) picture(entry,saved).userData.seed=saved;
      if(def.id==="campfire" && !ctx.visit) anim.visible=saved===true;
      if((def.id==="lantern" || def.id==="lamp") && !ctx.visit) lamp(entry,saved!==false);
      const batched=def.anim==="none" && def.id!=="swing";
      cleanups.push(ctx.tap(root,hit=>use(entry,hit),"",{hidden:batched}));
    }
    for(const node of first?.root.parent?.children || []) {
      const kind=node.name.slice(5);
      if(node.name.startsWith("item_") && kinds.has(kind)) cleanups.push(ctx.tap(node,()=>petAnimal(node,kind)));
    }
  }
  bind();
  addEventListener("keydown",e=>{
    if(current?.seat && /^(Escape|Arrow.*|[wasd])$/i.test(e.key)) finish();
  },{signal:ctx.signal});
  return {tick(dt) {
    if(first!==entries[0] || count!==entries.length) bind();
    if(ctx.busy) {finish();return;}
    animal?.tick(dt);
    const a=current;
    if(!a || (a.seat && !a.seat.active())) return;
    if(!a.started) a.start();
    const id=a.entry.def.id, duration=durations[id] || (a.seat?4.2:3);
    a.time+=dt;
    const t=ctx.reduce ? duration*.52 : a.time;
    a.seat?.pose(t);
    a.fold?.tick(t);
    a.update(t);
    if(!ctx.reduce && a.seat) {
      const focus=a.entry.root.position.clone();
      focus.y=id==="trampoline"?1.72:1.08;
      const weight=ease(a.time/.48)*ease((duration-a.time)/.53);
      const dist=ctx.camera.position.distanceTo(focus);
      const zoom=Math.max(7.9,8.6/ctx.camera.aspect);
      if(dist>zoom) {
        const aim=ctx.camera.quaternion.clone();
        ctx.camera.position.lerp(focus,(1-zoom/dist)*weight);
        ctx.camera.lookAt(focus);
        ctx.camera.quaternion.slerp(aim,1-weight);
      }
    }
    if(a.time>=duration) finish();
  },dispose:clean};
}
