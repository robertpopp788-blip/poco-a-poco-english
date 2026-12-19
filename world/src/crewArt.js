import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { paint } from "./jobArt.js";

const beam=0x733746, cedar=0xb95938, oak=0xdd8546, honey=0xffb852, gold=0xffcf42;
const cream=0xffedd0, teal=0x087b80, jade=0x23b8a4, navy=0x273451, rose=0xe94d53;
const cloth=[rose,teal,0x9572de,0xff9342,0x428ccb,0xda5982,0x66b643];

// A single unlit batch for the windows, marquee and bulbs. No shadow lights on the lawn.
function lights(root,draw) {
  const bulbs=paint(root,"lanterns",draw);
  bulbs.castShadow=bulbs.receiveShadow=false;
  bulbs.material.dispose();
  bulbs.material=new MeshBasicMaterial({vertexColors:true});
}

function pot({tub,oval},x,y,z) {
  tub(cedar,x,y+.2,z,.29,.42,.2);
  tub(honey,x,y+.35,z,.31,.08);
  for (const s of [-1,1]) oval(jade,x+s*.16,y+.58,z,.12,.31,.09,-s*.65);
  oval(0x8cc839,x,y+.67,z,.12,.35,.13);
  oval(rose,x,y+1,z,.12);
}

function mug({tub,loop,oval},x,y,z,s) {
  tub(0xf59014,x,y,z,.129*s,.279*s,.12*s);
  for (const h of [-.138,.126]) tub(cream,x,y+h*s,z,.134*s,.039*s);
  loop(honey,x+.143*s,y,z,.081*s,.027*s);
  for (const a of [-1,0,1]) oval(0xfff9dc,x+a*.079*s,y+(.18-.03*Math.abs(a))*s,z,.08*s,.07*s,.126*s);
}
export function stein(root,drink) {
  return paint(root,drink+"_mug",d=>{
    if(drink==="beer") return mug(d,0,0,0,1);
    d.tub(drink==="agua" ? 0x71ddeb : 0xff6262,0,0,0,.124,.307,.101);
    d.box(cream,.056,.202,0,.033,.234,.033,-.25);
  });
}

// Satin sleep masks sit above the eyes baked into the companion meshes.
export function sleepMask(model,id) {
  const [x,y,z]=({frog:[.25,1.17,.31],ajo:[.21,.92,.436],parrot:[.16,.99,.32]})[id] ||
    [.15,.87,["penguin","panda","redpanda","puppy"].includes(id) ? .416 : .382];
  paint(model,"sleep_mask",({oval,box})=>{
    box(navy,0,y+.023,z,.35,.088,.07);
    for(const s of [-1,1]) {
      oval(teal,s*x,y,z,.172,.123,.071);
      for(const side of [-1,1]) oval(cream,s*x+side*.034,y-.016,z+.071,.047,.011,.01,side*.36);
    }
  });
}

// Open-front cantina. The centre seat belongs to the manager.
export const seatX=[0,-.84,.84,-1.68,1.68,-2.52,2.52];
export function cantina() {
  const root=new Group();
  root.name="cantina";
  paint(root,"taproom",d=>{
    const {box,tub,oval}=d;
    box(beam,0,.025,0,6.46,.18,2.77);
    for(let i=-4;i<=4;i++) box(i%2 ? oak : 0xcf7543,0,.12,i*.304,6.48,.07,.296);
    box(teal,0,1.54,-1.19,6.12,2.89,.23);
    box(navy,0,1.72,-1.05,5.64,1.87,.11);
    for (const s of [-1,1]) {
      for (const z of [-1.13,.71]) {
        box(beam,3.03*s,1.71,z,.19,3.38,.19);
        for (const y of [.37,2.94,3.29]) box(honey,3.03*s,y,z,.26,.14,.26);
      }
      box(cedar,3.03*s,3.14,-.22,.22,.23,2.36);
      box(honey,2.66*s,2.83,-1,.91,.14,.19,s*.74);
      for (const h of [1.04,1.76]) {
        box(oak,s*1.9,h,-.91,2.15,.103,.4);
        for (let i=0;i<5;i++) {
          const x=s*(1.16+i*.37), c=[jade,rose,honey,0x83b9ef][(i+(h>1?1:0))%4];
          tub(c,x,h+.214,-.88,.078,.32);
          tub(c,x,h+.403,-.88,.04,.18);
          tub(cream,x,h+.2,-.88,.083,.089);
        }
      }
      pot(d,3.02*s,.14,1.07);
    }
    for(let i=0;i<4;i++) box(i%2 ? rose : 0xcf3544,0,3.03+i*.121,-.32-i*.34,6.73,.16,.47,0,.32);
    box(honey,0,3.01,-.115,6.8,.13,.15);
    tub(beam,0,2.19,-.943,.808,.17,.808,0,Math.PI/2);
    tub(cedar,0,2.19,-.85,.72,.11,.72,0,Math.PI/2);
    mug(d,-.063,2.11,-.68,2.64);
    // Woven panel and brass rail along the counter.
    box(teal,0,.47,.76,5.88,.75,.53);
    for(let i=-8;i<=8;i++) box(i%2 ? jade : gold,i*.33,.472,1.036,.197,.197,.032,Math.PI/4);
    box(oak,0,.81,.76,6,.19,.63);
    box(beam,0,.929,.76,6.12,.11,.69);
    box(honey,0,.83,1.09,6.06,.043,.042);
    box(honey,0,.245,1.076,5.97,.055,.08);
    for (const x of seatX) {
      tub(beam,x,.35,.014,.093,.39,.13);
      tub(gold,x,.5,.014,.301,.06);
      tub(rose,x,.578,.014,.316,.119);
    }
    for (let i=-6;i<=6;i++) {
      const x=i*.48, y=2.71+.016*i*i;
      box(navy,x,y,.665,.503,.033,.041,i*.063);
      tub(beam,x,y-.085,.67,.045,.158);
    }
  });
  lights(root,({oval,loop})=>{
    loop(gold,0,2.19,-.79,.744,.038);
    for(let i=-6;i<=6;i++) oval([0xffe582,0xff8f78,0xfff9bd,0x70f7ed][(i+8)%4],i*.48,2.49+.016*i*i,.665,.099,.135,.099);
  });
  return root;
}

export function lodge(n) {
  const root=new Group();
  root.name="bunkhouse";
  paint(root,"bunkhouse_cabin",d=>{
    const {box,tub,oval}=d;
    box(beam,0,.14,0,3.56,.26,2.55);
    box(cream,0,1.21,0,3.36,2.04,2.43);
    for(let i=0;i<4;i++) box(cedar,0,.326+i*.155,0,3.48,.14,2.49);
    box(cedar,0,2.25,0,3.49,.26,2.5);
    for(let i=0;i<8;i++) box(oak,0,2.42+i*.123,0,3.34-i*.42,.134,2.44);
    for (const s of [-1,1]) {
      for(let i=0;i<6;i++) box(i%2 ? teal : 0x188c92,s*(.175+i*.342),3.483-i*.211,0,.52,.207,3.08,-s*.55);
      box(navy,s*1.035,2.894,1.529,2.48,.205,.117,-s*.55);
      box(honey,s*1.027,2.866,1.603,2.45,.068,.046,-s*.55);
      box(beam,s*1.59,1.25,1.23,.142,2.21,.15);
      box(beam,s*1.103,1.48,1.235,.767,.98,.103);
      box(cedar,s*1.103,1.48,1.342,.058,.87,.077);
      box(cedar,s*1.103,1.48,1.342,.73,.055,.078);
      box(oak,s*1.103,.982,1.31,.85,.12,.279);
      pot(d,s*1.36,.02,1.41);
    }
    box(navy,0,3.612,0,.19,.17,3.21);
    box(beam,0,1.016,1.26,1.16,1.966,.136);
    box(teal,0,.998,1.34,.958,1.823,.089);
    oval(gold,.313,.906,1.435,.079);
    box(oak,0,.118,1.57,1.4,.19,.46);
    tub(navy,0,2.614,1.292,.47,.121,.47,0,Math.PI/2);
    if(n>=3) {
      box(cedar,-1.19,3.19,-.54,.47,1.28,.5);
      box(cream,-1.19,3.83,-.54,.6,.17,.61);
    }
    if(n>=5) {
      for(const s of [-1,1]) box(honey,s*1.57,2.09,1.47,.125,.52,.117,s*.56);
      box(rose,0,2.108,1.592,3.79,.184,.74,0,.27);
    }
  });
  lights(root,({box,tub,oval})=>{
    for(const s of [-1,1]) box(n ? 0xffcd62 : 0x86cbd9,s*1.103,1.48,1.305,.62,.83,.043);
    tub(gold,0,2.623,1.369,.297,.059,.297,0,Math.PI/2);
    tub(navy,.11,2.691,1.41,.263,.039,.263,0,Math.PI/2);
    for(let i=0;i<n;i++) oval(cream,(i-(n-1)/2)*.136,1.622,1.407,.05);
  });
  return root;
}

export function bed(root,i,full) {
  const c=cloth[i%cloth.length];
  return paint(root,full?"bunk_"+i:"grass_blanket_"+i,({box,oval,tub})=>{
    if(full) {
      box(cedar,0,.266,0,1.602,.276,2.117);
      box(oak,0,.665,-.99,1.565,1.034,.145);
      box(beam,0,.452,1.008,1.59,.537,.133);
      for(const s of [-1,1]) for(const z of [-.97,.977]) {
        const h=z<0?1.264:.76;
        tub(cedar,s*.751,h/2,z,.089,h);
        oval(gold,s*.751,h,z,.105);
      }
      box(cream,0,.477,0,1.46,.249,1.92);
    } else box(c,0,.03,0,1.44,.059,1.85);
    const y=full?.6:.07;
    oval(0xfff7e9,0,y+.12,-.54,.669,.171,.382);
    box(c,0,y+.06,.356,1.471,.14,1.12);
    oval(c,0,y+.103,.29,.72,.29,.542);
    for(const s of [-1,1]) box(cream,0,y+.14,.796+s*.058,1.48,.03,.052);
    for(let k=-2;k<=2;k++) box(gold,k*.243,y+.378-.022*k*k,.36,.096,.094,.096,.76);
  });
}

export function plate(root,label) {
  const canvas=document.createElement("canvas");
  canvas.width=384; canvas.height=98;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#ffcf81"; ctx.fillRect(0,0,384,98);
  ctx.fillStyle="#542839"; ctx.fillRect(6,6,372,86);
  ctx.font="bold 64px system-ui"; ctx.textAlign="center";
  ctx.fillStyle="#fff6d5"; ctx.fillText(label,192,71,354);
  const map=new CanvasTexture(canvas);
  map.colorSpace=SRGBColorSpace;
  const plaque=new Mesh(new PlaneGeometry(1.44,.37),new MeshBasicMaterial({map}));
  plaque.name="nameplate_"+label;
  plaque.userData.jobArt=true;
  plaque.position.set(0,.575,1.101); plaque.rotation.x=-.38;
  root.add(plaque);
}

export function cabin(root) {
  const boards=paint(root,"floor",({box,tub})=>{
    box(beam,0,-.244,0,10.46,.312,7.44);
    for(let i=-8;i<=8;i++) box(i%2 ? 0xe59a60 : 0xe19053,0,-.069,i*.43,10.4,.131,.421);
    box(rose,0,.02,.12,2.36,.045,6.84);
    for(const s of [-1,1]) for(const n of [.93,1.056]) box(honey,s*n,.048,.12,.053,.016,6.78);
    for(let i=-3;i<=3;i++) tub(honey,0,.048,i*.9,.21,.022);
  });
  const exit=paint(root,"outside",({box})=>{
    box(cedar,0,.06,3.439,2.39,.14,.566);
    for(const s of [-1,1]) box(cream,s*.17,.143,3.477,.438,.031,.092);
  });
  paint(root,"pine_panelling",d=>{
    const {box,tub,oval}=d;
    box(0x459498,0,1.88,-3.645,10.39,3.85,.22);
    for(let i=0;i<7;i++) box(i%2 ? oak : cedar,0,.107+.186*i,-3.494,10.38,.177,.18);
    for(const y of [1.412,3.748]) box(beam,0,y,-3.414,10.5,.17,.301);
    for (const s of [-1,1]) {
      for(const x of [1.343,5.024]) box(cedar,s*x,1.918,-3.43,.25,3.893,.33);
      box(beam,s*3.127,2.536,-3.49,2.24,1.941,.188);
      box(cream,s*3.127,2.536,-3.383,2.043,1.762,.09);
      box(navy,s*3.127,2.536,-3.291,1.923,1.646,.109);
      box(cream,s*3.127,2.536,-3.18,.074,1.734,.1);
      box(cream,s*3.127,2.587,-3.18,1.954,.078,.109);
      for (const side of [-1,1]) {
        oval(rose,s*3.127+side*1.03,2.96,-3.073,.314,.706,.19,-side*.311);
        oval(rose,s*3.127+side*1.144,1.968,-3.075,.197,.386,.15,side*.26);
        oval(gold,s*3.127+side*1.156,2.337,-3.035,.159,.119,.18);
      }
      box(oak,s*3.127,1.547,-3.14,2.764,.137,.546);
      pot(d,s*4.707,.01,-.277);
      box(beam,s*5.092,.376,0,.194,.811,7.433);
      box(oak,s*5.092,.808,0,.26,.11,7.49);
    }
    box(cedar,0,.554,-3.126,1.994,1.107,.753);
    box(oak,0,1.152,-3.126,2.133,.11,.863);
    for(const s of [-1,1]) {
      box(honey,0,.566+s*.268,-2.733,1.807,.46,.09);
      oval(beam,0,.566+s*.268,-2.641,.09);
    }
    pot(d,-.666,1.2,-3.12);
    tub(beam,.537,1.592,-3.12,.067,.763);
    tub(beam,.537,1.251,-3.12,.261,.11);
    tub(beam,0,2.825,-3.43,.689,.182,.689,0,Math.PI/2);
    tub(cream,0,2.825,-3.33,.584,.077,.584,0,Math.PI/2);
    box(beam,0,3.05,-3.25,.057,.47,.059);
    box(beam,.144,2.743,-3.25,.341,.059,.059,-.45);
  });
  lights(root,({tub,oval})=>{
    tub(0xffc15a,.537,1.947,-3.12,.199,.422,.369);
    for(const s of [-1,1]) for(let i=0;i<5;i++) oval(cream,s*(2.507+.29*i),2.077+(i*3%5)*.249,-3.223,.054);
  });
  return {boards,exit};
}
