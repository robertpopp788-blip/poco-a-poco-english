import { Group, Vector3 } from "three";
import { paint } from "../jobArt.js";

// Small built-ins live with the room, never in the player's inventory. Each is
// a single vertex-coloured batch. Only curtains and transient effects move.
const wood=0x995334, honey=0xf2994a, gold=0xffce47, cream=0xfff5d7, ink=0x412940;
const mint=0x44c3a6, blue=0x83e3ef, teal=0x146876, rose=0xe5576b;
const fixtures = {
  tv({box,tub,oval}) {
    box(wood,0,0,0,1.86,1.26,.31);
    box(honey,0,0,.16,1.78,1.17,.09);
    box(ink,-.17,0,.23,1.28,.98,.12);
    box(blue,-.17,0,.3,1.15,.84,.04);
    box(teal,-.17,-.29,.33,1.15,.25,.03);
    oval(gold,-.49,.19,.342,.127,.127,.03);
    box(cream,-.09,.026,.35,.041,.377,.035);
    box(rose,-.18,.105,.36,.2,.12,.03);
    oval(wood,-.09,-.153,.35,.285,.082,.03);
    for (const y of [.3,.05]) tub(cream,.64,y,.24,.097,.111,.097,0,Math.PI/2);
    for (let i=0;i<4;i++) box(wood,.647,-.16-i*.069,.23,.263,.038,.03);
  },
  music({box,oval}) {
    box(teal,0,-.41,0,1.69,.58,.25);
    for(let i=0;i<10;i++) {
      const x=-.72+.16*i;
      box(cream,x,-.41,.162,.143,.431,.1);
      if (![2,6,9].includes(i)) box(ink,x+.08,-.325,.226,.073,.266,.06);
    }
    for(const x of [-.69,.69]) box(gold,x,.21,.035,.083,.39,.158);
    // Three strings across a little parlor guitar.
    oval(wood,-.449,.349,.16,.364,.35,.14);
    oval(honey,-.12,.349,.16,.259,.261,.127);
    box(wood,.371,.349,.15,.8,.146,.106);
    box(honey,.691,.349,.155,.253,.214,.118);
    oval(ink,-.299,.349,.29,.114,.114,.015);
    for (const y of [.295,.349,.403]) box(cream,.103,y,.31,1.28,.012,.02);
  },
  vanity({box,oval,tub}) {
    oval(wood,0,.31,0,.572,.676,.13);
    oval(gold,0,.31,.08,.515,.61,.106);
    oval(blue,0,.31,.127,.468,.562,.091);
    for (const x of [-.2,.01]) box(cream,x,.42,.221,.049,.36,.017,-.58);
    box(mint,0,-.433,.105,1.38,.266,.54);
    oval(cream,0,-.474,.413,.59,.216,.451);
    oval(blue,0,-.331,.405,.455,.096,.35);
    tub(honey,0,-.175,.242,.061,.382);
    box(gold,0,0,.369,.128,.102,.389);
    for (const x of [-.39,.39]) tub(rose,x,-.211,.165,.103,.19);
  },
  petbed({oval,tub}) {
    tub(0x645797,0,.097,0,.695,.188,.61);
    tub(0xb49bf0,0,.189,0,.718,.13);
    oval(cream,0,.24,0,.611,.079,.611);
    oval(rose,0,.311,0,.175,.018,.152);
    for(const x of [-1,0,1]) oval(rose,x*.189,.307,-.204+Math.abs(x)*.072,.074,.016,.081);
  }
};

function curtain(parent, x, y, z, width, height, side) {
  const cloth=paint(parent,"house_curtain",({box,oval})=>{
    for(let i=0;i<7;i++) {
      const u=side*(i+.5)*width/7;
      const c=i%2 ? 0xf77f82 : rose;
      box(c,u,0,i%2*.024,width/7+.01,height,.07);
      oval(c,u,-height/2,.01,width/12,.09,.063);
      oval(cream,u,height*.34,.06,.046,.046,.024);
      box(gold,u,-height*.4,.068,width/7+.01,.045,.016);
    }
  });
  cloth.position.set(x,y,z);
  return cloth;
}

const books = [
  [["The borrowed moon","La luna prestada"],["A frog kept the moon in a bucket. At dawn he tipped it back into the pond so the stars could find it tonight.",
    "Una rana guardó la luna en una cubeta. Al amanecer la devolvió al estanque para que las estrellas la encontraran esta noche."]],
  [["A letter to the sea","Una carta al mar"],["A fox wrote a letter in the sand. The tide took it away and left a shell. Inside was the sound of an answer.",
    "Un zorrito escribió una carta en la arena. La marea se la llevó y dejó una concha. Adentro se escuchaba la respuesta."]],
  [["The last seed","La última semilla"],["A bird planted her last seed next to the bakery. By summer the sunflower was tall enough to peek at the bread.",
    "Una pajarita sembró su última semilla junto a la panadería. En verano el girasol ya era tan alto que podía asomarse a ver el pan."]],
  [["Pocket lighthouse","Faro de bolsillo"],["A firefly landed on a paper boat. For one whole evening, even the smallest puddle had a lighthouse.",
    "Una luciérnaga se posó en un barquito de papel. Por una noche, hasta el charco más pequeño tuvo un faro."]]
];
const tunes = [
  [["Ferry bells","Campanas del muelle"],[0,2,4,7,4,2,1,0]],
  [["Mango waltz","Vals de mango"],[3,5,7,5,2,4,6,4,1,3,2,0]],
  [["Rain dance","Baile de lluvia"],[7,5,6,4,5,3,1,2,0]]
];
const notes=[262,294,330,349,392,440,494,523];

// Instrument pitches are chosen by the player. Use one audio graph per visit.
function instruments() {
  let audio;
  const timers=new Set();
  function play(seq, guitar=false, step=.215) {
    if (window.POCO_APP?.S?.settings?.sound===false) return;
    // Use the island mixer (including its mute and effects sliders) when installed.
    const mixer=window.POCO_LIFE_SOUND;
    if (mixer?.note) {
      seq.forEach((n,i)=>{
        const id=setTimeout(()=>{
          timers.delete(id);
          mixer.note((guitar?48:60)+[0,2,4,5,7,9,11,12][n],guitar?"guitar":"piano");
        },i*step*1000);
        timers.add(id);
      });
      return;
    }
    if (!window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state==="suspended") audio.resume();
    seq.forEach((n,i)=>{
      const oscillator=audio.createOscillator(), volume=audio.createGain();
      const at=audio.currentTime+i*step;
      oscillator.type=guitar ? "triangle" : "sine";
      oscillator.frequency.value=notes[n]*(guitar ? .5 : 1);
      volume.gain.setValueAtTime(0,at);
      volume.gain.linearRampToValueAtTime(.097,at+.009);
      volume.gain.exponentialRampToValueAtTime(.0001,at+.69);
      oscillator.connect(volume).connect(audio.destination);
      oscillator.start(at); oscillator.stop(at+.7);
    });
  }
  return {play, dispose(){timers.forEach(clearTimeout);audio?.close();}};
}

const cardStyle = `
.hl{line-height:1.36;text-align:left;color:#493044;font-size:15px;overflow-wrap:anywhere}
.hl h3{font-size:19px;line-height:1.24;margin:0 44px 14px 0;min-height:38px}
.hl p{margin:8px 0}
.hl .row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}
.hl button{flex:1 1 112px;min-height:44px;border:0;border-radius:15px;font:inherit;font-weight:800;font-size:14px;background:#ffe0b0;color:#532d39;padding:9px;box-shadow:inset 0 -3px #b975453d;cursor:pointer}
.hl button:first-child{background:#126f71;color:#fff}
.hl button:active{translate:0 1px}
.hl .paper{border-radius:5px 15px 15px 5px;background:#fff2cd;border-left:8px solid #c35a55;padding:15px;box-shadow:0 4px #eccd9b;font:600 16px/1.48 Georgia,serif}
.hl .paper p+p{border-top:1px dashed #bb856c;padding-top:10px;color:#704640}
.hl output{display:block;text-align:center;font-weight:700;padding:6px}
.hl svg,.hl canvas{display:block;max-width:100%;max-height:28vh;margin:auto;border-radius:16px}
.hl .score{display:block;width:100%;padding:0;background:none!important;box-shadow:none;touch-action:manipulation}
.hl .note{flex:1 0 19%;font-size:17px}
.hl .stock{display:flex;gap:8px;align-items:center;margin:5px 0;font-weight:700}
.hl .stock img{width:42px;height:42px;object-fit:contain}
.hl .stock b{margin-left:auto}
@media(prefers-reduced-motion:no-preference){
  .hl .drift{animation:hl-drift 4s ease-in-out infinite alternate}
  @keyframes hl-drift{from{transform:translate(-42px,3px)}to{transform:translate(44px,-3px)}}
}`;

function menu(ctx,audio,onDismiss) {
  const {two,api}=ctx, catalog=window.ISLAND_CATALOG;
  const guest={};
  const state=()=>ctx.visit?guest:((window.POCO_APP.S.life ??= {})["house-life"] ??= {});
  const button=(id,label)=>`<button type="button" data-action="${id}">${label}</button>`;
  let dialog, cleanup;
  function show(title,body,actions={},onClose) {
    cleanup?.();
    cleanup=onClose;
    const box=ctx.card(`<style>${cardStyle}</style><section class="hl"><h3>${title}</h3>${body}</section>`,actions);
    dialog=box;
    box.addEventListener("close",()=>{
      if(dialog===box) {cleanup?.(); cleanup=null; dialog=null; onDismiss();}
    });
    return box;
  }
  const row=(...buttons)=>'<div class="row">'+buttons.join("")+'</div>';
  function story(i=state().story || 0) {
    const [title,text]=books[i%books.length];
    const turn=dir=>{
      const next=(i+dir+books.length)%books.length;
      state().story=next;
      if(!ctx.visit) ctx.save();
      ctx.sound("page"); story(next);
    };
    show(two(...title),`<div class="paper"><p>${text[0]}</p>${ctx.lang==="bi" ? '<p lang="es">'+text[1]+'</p>' : ""}</div>`+
      row(button("back",two("Previous","Anterior")),button("next",two("Next story","Otro cuento"))),
      {back:()=>turn(-1), next:()=>turn(1)});
  }
  function pantry() {
    const items=catalog.items, stock=api.eco.inv;
    const ingredients=new Set(items.flatMap(it=>Object.keys(it.recipe || {})));
    const list=filter=>items.filter(it=>stock[it.id]>0 && filter(it)).map(it=>
      `<div class="stock"><img alt="" src="art/items/${it.id}.png">${two(it.en,it.es)} <b>×${Number(stock[it.id])}</b></div>`).join("");
    const dishes=list(it=>it.cat==="dish"), produce=list(it=>it.cat==="produce" || ingredients.has(it.id));
    show(two("Pantry","Despensa"),`<b>${two("Dishes","Platillos")}</b>${dishes || '<p>'+two("Nothing cooked yet.","Todavía no hay platillos.")+'</p>'}
      <b>${two("Ingredients","Ingredientes")}</b>${produce || '<p>'+two("Bring in a harvest.","Trae algo de la cosecha.")+'</p>'}`+
      row(button("cook",two("Cook","Cocinar"))),{cook:(_,box)=>{box.close(); api.kitchen();}});
  }
  function keyboard(guitar=false) {
    const names=guitar ? ["Am","C","Dm","F","G","Em"] : ["Do","Re","Mi","Fa","Sol","La","Si","Do’"];
    const chords=[[5,0,2],[0,2,4],[1,3,5],[3,5,7],[4,6,1],[2,4,6]];
    const keys=names.map((name,n)=>`<button class="note" data-action="key" data-n="${n}">${name}</button>`).join("");
    const played=[];
    show(guitar?two("Guitar","Guitarra"):two("Piano","Piano"),
      '<output>'+two("Play a tune","Toca una melodía")+'</output>'+row(keys)+
      row(button("again",two("Replay","Repetir")),button("swap",guitar?two("Piano","Piano"):two("Guitar","Guitarra"))),{
        key:(b,box)=>{
          const n=Number(b.dataset.n);
          if(played.length===8) played.shift();
          played.push(n);
          audio.play(guitar ? chords[n] : [n],guitar,.045);
          box.querySelector("output").textContent=played.map(n=>names[n]).join(" · ");
        },
        again:()=>played.length ? audio.play(guitar?played.flatMap(n=>chords[n]):played,guitar,guitar?.105:.31) : audio.play(tunes[0][1],guitar),
        swap:()=>keyboard(!guitar)
      });
  }
  function radio(jukebox=false) {
    const actions={};
    const choices=tunes.map(([name,seq],i)=>{
      actions["track"+i]=(_,box)=>{
        audio.play(seq,i===1);
        box.querySelector("output").textContent=two(...name);
        box.querySelector(".dial").setAttribute("x1",65+i*84);
        box.querySelector(".dial").setAttribute("x2",65+i*84);
      };
      return button("track"+i,two(...name));
    });
    show(jukebox?two("Jukebox","Rocola"):two("Island radio","Radio de la isla"),
      `<svg viewBox="0 0 300 78"><rect width="300" height="78" fill="#844252"/><rect x="16" y="14" rx="7" width="268" height="50" fill="#ffdf98"/>
      <path d="M30 35H270" stroke="#6a4135" stroke-width="11" stroke-dasharray="2 10"/><path d="M30 48H270" stroke="#bc7441" stroke-width="2"/>
      <line class="dial" x1="65" x2="65" y1="18" y2="60" stroke="#ce3549" stroke-width="4"/></svg>
      <output>${two("Pick a record","Elige un disco")}</output>`+row(...choices),actions);
  }
  function tv(i=0) {
    const scenes=[
      [two("Harbor news","Noticias del puerto"),two("The ferry is carrying a whole garden of flowers today.","Hoy el ferry lleva todo un jardín de flores."),
        '<path d="M98 74H194L177 91H114Z" fill="#c54d49"/><path d="M114 74V58H171V74M148 58V36" stroke="#754248" stroke-width="4" fill="#fff8d7"/><path d="M149 35L176 41L149 48Z" fill="#f57563"/><path d="M112 66H178" stroke="#fbba41" stroke-width="11" stroke-dasharray="9 4"/>'],
      [two("Moon patrol","Patrulla lunar"),two("A little whale sings the moon to sleep.","Una ballenita le canta a la luna para que se duerma."),
        '<path d="M183 82Q164 48 128 59Q101 65 106 88Q158 108 189 89L207 66Q182 66 183 82" fill="#4d8ad2"/><circle cx="123" cy="74" r="4" fill="#201938"/><path d="M139 55Q127 30 118 40M139 55Q144 26 160 39" stroke="#b8f7ff" fill="none" stroke-width="5"/>']
    ];
    const [title,line,art]=scenes[i];
    show(title,`<svg viewBox="0 0 300 120" aria-hidden="true"><rect width="300" height="120" fill="${i?"#322b68":"#96ddeb"}"/>
      <circle cx="245" cy="32" r="19" fill="#ffdc8b"/><path d="M0 85L57 40L94 85L226 76L277 53L300 85" fill="#457b84"/>
      <rect y="82" width="300" height="38" fill="#158994"/><g class="drift">${art}</g><path d="M0 95H300M20 108H300" stroke="#b5e3dc" stroke-dasharray="19 14" stroke-width="3"/></svg><p>${line}</p>`+
      row(button("channel",two("Next show","Otro programa")),button("radio",two("Radio","Radio"))),{
        channel:()=>tv(1-i),radio:()=>radio()
      });
  }
  function photos(i=0) {
    const e=api.eco;
    // Offshore fishing stores a species and weight, not image bytes. Combine
    // illustrated catch cards with actual local photos from the social album.
    const gallery=(window.POCO_LIFE_SOCIAL?.album?.list?.() || [])
      .filter(p=>/^data:image\/jpeg;base64,/.test(p?.thumb));
    const fish=catalog.offshore.filter(f=>e.offshore?.records?.[f.id]);
    const total=fish.length+gallery.length, snapshot=gallery[i-fish.length];
    const f=fish[i], record=f && e.offshore.records[f.id];
    const photo=f ? `<svg viewBox="0 0 270 130"><rect width="270" height="130" fill="${record.night?"#252950":"#67caca"}"/>
      <circle cx="219" cy="24" r="16" fill="#ffd273"/><path d="M0 93Q79 76 144 95T270 87V130H0" fill="#186a8f"/>
      <g class="drift"><path d="M178 69L218 42L206 70L218 96Z M96 59Q108 18 158 56" fill="${f.back}"/>
      <path d="M50 72Q102 19 191 68Q133 119 50 72" fill="${f.flank}"/><path d="M50 72Q104 13 191 68Q110 50 50 72" fill="${f.back}"/>
      <circle cx="82" cy="66" r="5" fill="#262137"/></g></svg><output>${two(f.en,f.es)} · ${Number(record.kg)} kg</output>` :
      '<p>'+two("Bring a catch back from the deep sea to fill this frame.","Trae una captura de alta mar para llenar este cuadro.")+'</p>';
    const frame=snapshot ? '<img class="snapshot" style="display:block;margin:auto;max-width:100%;max-height:29vh;border:7px solid white;box-shadow:0 3px 8px #643b3233" alt="">'+
      '<output>'+(snapshot.with?.length ? two("With friends","Con amigos"):two("Island photo","Foto de la isla"))+'</output>' : photo;
    const box=show(two("Island memories","Recuerdos de la isla"),frame+row(
      total>1 ? button("next",two("Next picture","Otra foto")) : "",
      button("album",two("Album","Álbum")),button("friends",two("Friends","Amistades"))),{
        next:()=>photos((i+1)%total),album:(_,box)=>{
          box.close();
          if(snapshot && window.POCO_LIFE_SOCIAL?.page) window.POCO_LIFE_SOCIAL.page();
          else window.POCO_SHOP.album();
        },
        friends:(_,box)=>{box.close();api.friends();}
      });
    if(snapshot) box.querySelector(".snapshot").src=snapshot.thumb;
  }

  function sketch() {
    const box=show(two("Drawing desk","Escritorio de dibujo"),
      '<canvas width="630" height="295" style="background:#ffefcd;touch-action:none;width:100%"></canvas>'+
      row(button("ink",two("Change color","Cambiar color")),button("clear",two("Erase","Borrar"))),{
        ink:b=>{pen.strokeStyle=colors[++i%colors.length]; b.style.background=pen.strokeStyle;},
        clear:()=>pen.clearRect(0,0,630,295)
      });
    const canvas=box.querySelector("canvas"),pen=canvas.getContext("2d"),colors=["#11676b","#bc3654","#764da2","#97510c"];
    let i=0;
    pen.lineWidth=9; pen.lineCap="round"; pen.strokeStyle=colors[i];
    function point(e) {
      const r=canvas.getBoundingClientRect();
      return [(e.clientX-r.left)*630/r.width,(e.clientY-r.top)*295/r.height];
    }
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId);
      pen.beginPath(); pen.moveTo(...point(e)); pen.lineTo(...point(e)); pen.stroke();
    };
    canvas.onpointermove=e=>{ if(canvas.hasPointerCapture(e.pointerId)) {pen.lineTo(...point(e)); pen.stroke();} };
  }

  function game(pool) {
    let total=0, throws=0, frame=0;
    const title=pool?two("Corner pocket","Buchaca de la esquina"):two("Three darts","Tres dardos");
    const help=pool?two("Tap the far rail to aim the white ball. Sink the red one!","Toca la banda de enfrente para apuntar con la blanca. ¡Mete la roja!"):
      two("Tap the bullseye three times.","Toca el centro tres veces.");
    const art=pool?`<rect x="6" y="6" width="288" height="142" rx="15" stroke="#844538" stroke-width="12" fill="#157874"/>
      <path d="M30 109L137 80" stroke="#fff8d1" stroke-width="2" stroke-dasharray="4 6"/>
      <circle cx="281" cy="22" r="16" fill="#27172d"/><circle fill="#fff6dd" class="cue" cx="30" cy="109" r="10"/>
      <circle fill="#ee4555" class="red" cx="155" cy="75" r="10"/>`:
      `<rect width="300" height="154" rx="18" fill="#1b5859"/>
      ${[69,54,40,27,14].map((r,i)=>`<circle cx="150" cy="77" r="${r}" fill="${i%2?"#ffefce":"#ce4252"}"/>`).join("")}
      <path d="M150 9V145M82 77H218" stroke="#5f273777"/>`;
    const box=show(title,`<p>${help}</p><button class="score" data-action="aim" aria-label="${title}"><svg viewBox="0 0 300 154">${art}</svg></button>
      <output aria-live="polite">0 / ${pool?1:30}</output>`+row(button("reset",two("Play again","Otra partida")),button("return",two("Tavern","Cantina"))),
      {reset:()=>game(pool),return:tavern,aim:(b,box,e)=>{
        const svg=b.querySelector("svg"),out=box.querySelector("output");
        const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        if(!e.detail) {p.x=pool?280:150; p.y=pool?41:77;}
        if(!pool) {
          const d=Math.hypot(p.x-150,p.y-77);
          total+=d>69?0:Math.max(2,10-2*Math.floor(d/14));
          svg.insertAdjacentHTML("beforeend",`<g transform="translate(${p.x} ${p.y})"><path d="M0 0L19 -18" stroke="#412538" stroke-width="4"/><path d="M12 -12L14 -25L28 -25L26 -13Z" fill="#ffba29"/></g>`);
          out.textContent=++throws+" / 3 · "+total+" / 30";
          b.disabled=throws===3;
          ctx.sound("tap");
          return;
        }
        // First intersection of the cue ray and the target ball (two radii).
        const a=Math.atan2(p.y-109,Math.max(1,p.x-30)),dx=Math.cos(a),dy=Math.sin(a);
        const along=125*dx-34*dy, cross=125*dy+34*dx;
        const hit=along>0 && Math.abs(cross)<20;
        const dist=hit?along-Math.sqrt(400-cross*cross):Math.min(248/dx,dy>0?22/dy:-88/dy);
        const x=30+dist*dx,y=109+dist*dy;
        const ux=(155-x)/20,uy=(75-y)/20;
        const travel=hit?Math.min(ux>0?126/ux:-133/ux,uy>0?57/uy:-53/uy):0;
        const win=hit && Math.hypot(155+travel*ux-281,75+travel*uy-22)<19;
        b.disabled=true;
        const start=performance.now();
        function roll(now) {
          const t=ctx.reduce?2:Math.min(2,(now-start)/380);
          for(const [selector,cx,cy] of [[".cue",30+(x-30)*Math.min(t,1),109+(y-109)*Math.min(t,1)],
            [".red",155+ux*travel*Math.max(0,t-1),75+uy*travel*Math.max(0,t-1)]]) {
            const ball=svg.querySelector(selector);
            ball.setAttribute("cx",cx);ball.setAttribute("cy",cy);
          }
          if(t<2) frame=requestAnimationFrame(roll);
          else {
            if(win) svg.querySelector(".red").remove();
            out.textContent=win?two("In the pocket!","¡A la buchaca!"):two("Try a different angle.","Prueba otro ángulo.");
            ctx.sound(win?"success":"tap");
          }
        }
        roll(start);
      }},()=>cancelAnimationFrame(frame));
  }
  function tavern() {
    show(two("Moonrise tavern","Cantina Luna Nueva"),row(
      button("juke",two("Jukebox","Rocola")),button("darts",two("Darts","Dardos")),button("pool",two("Pool","Billar")),
      button("crew",two("Crew outings","Salidas del equipo"))),{
        juke:()=>radio(true), darts:()=>game(false),pool:()=>game(true),
        crew:(_,box)=>{box.close();window.POCO_JOBS.page();}
      });
  }
  return {show,row,button,story,sketch,tv,keyboard,radio,pantry,photos,tavern,state,dispose(){cleanup?.();cleanup=null;}};
}

function restorePose(obj) {
  const position=obj.position.clone(),rotation=obj.rotation.clone(),scale=obj.scale.clone();
  return ()=>{obj.position.copy(position); obj.rotation.copy(rotation); obj.scale.copy(scale);};
}

export function install(ctx) {
  const {island,root,api,player,pet,reduce,two}=ctx;
  if(!["home","tavern","house","bunkhouse"].includes(island)) return;
  let seat;
  function stand() {seat?.();seat=null;}
  const audio=instruments(), ui=menu(ctx,audio,stand);
  const {show,button,row}=ui;
  const dispose=()=>{ui.dispose(); audio.dispose();};
  if(island==="home" || island==="tavern") {
    // The open-front tavern can be bought or rebuilt after the lawn mounts.
    const buildings=root.getObjectByName("crew_buildings");
    if(!buildings) return;
    let bar,off,check=0;
    function sync(){
      const next=buildings.getObjectByName("tavern");
      if(next===bar) return;
      off?.(); bar=next;
      if(bar) off=ctx.tap(bar,ui.tavern);
    }
    sync();
    return {tick(dt){if((check-=dt)<=0){sync(); check=.7;}},dispose};
  }

  const art=new Group(), curtains=[], registrations=[];
  art.name="house_life";
  root.add(art);
  const bunks=island==="bunkhouse";
  const entries=bunks?[]:ctx.furniture.entries;
  let clockNight=ctx.timeOfDay().isNight, shut=clockNight, action;
  let lastEntries=[], lastBeds, lamp,counter,unregisterCounter,hush,checkCounter=0;
  const tap=(obj,fn,hidden=false)=>registrations.push(ctx.tap(obj,(hit)=>{action?.stop();return fn(hit);},"",{hidden}));
  function speaker(obj,en,es) {
    hush?.();
    hush=ctx.say(obj,two(en,es),2100);
  }
  const roomLight=root.children.find(c=>c.isPointLight);
  const noLightsOff={};
  const lights=()=> (ctx.visit?ui.state():window.POCO_APP.S.life?.["house-life"])?.off || noLightsOff;
  function switchLight(id,obj) {
    const saved=ui.state(),off=saved.off ??= {};
    if(off[id]) delete off[id]; else off[id]=true;
    if(!ctx.visit) ctx.save();
    ctx.sound("tap");
    speaker(obj,...(off[id]?["Lights out","Luces apagadas"]:["Lights on","Luces encendidas"]));
  }
  function chime(obj) {
    const hour=Math.round(ctx.timeOfDay().hour*60)%1440;
    audio.play([4,2,0],false,.28);
    hush?.();
    hush=ctx.say(obj,Math.floor(hour/60)+":"+String(hour%60).padStart(2,"0")+" · "+two("Ding dong!","¡Din don!"));
  }
  function tidy() {
    for(const off of registrations.splice(0)) off();
    for(const m of art.children){m.geometry.dispose();m.material.dispose();}
    art.clear(); curtains.length=0;
  }
  function hold(obj,duration,animate,finish) {
    action?.stop();
    const release=ctx.pause(), restore=restorePose(obj);
    const parent=obj.parent;
    let elapsed=0;
    function stop(){
      // Room transitions reparent both actors and provide their new spawn points.
      const p=obj.parent!==parent && obj.position.clone();
      restore(); if(p) obj.position.copy(p);
      finish?.();release();action=null;
    }
    action={stop,tick(dt,t){
      elapsed+=dt;
      if(elapsed>=duration || ctx.busy) return stop();
      animate(elapsed,t);
    }};
  }
  function rest(obj,def) {
    const sleep=def.use==="sleep",height=sleep?1.19:def.seat;
    // Keep navigation frozen until the actor is back at the pre-seat position.
    // Otherwise the first free frame can re-arm the exit while we're in bed.
    const release=ctx.pause(),restore=restorePose(player);
    player.position.copy(obj.localToWorld(new Vector3(0,height,sleep?.62:.16)));
    player.rotation.set(sleep?-Math.PI/2:-.13,obj.rotation.y,0,"YXZ");
    player.scale.y*=sleep?.85:.77;
    seat=()=>{restore();release();};
    if(!sleep) {
      show(two("Make yourself at home","Ponte a gusto"),
        row(button("tv",two("Watch TV","Ver la tele")),button("radio",two("Listen to the radio","Escuchar la radio")),button("read",two("Read","Leer"))),
        {tv:()=>ui.tv(),radio:()=>ui.radio(),read:()=>ui.story()});
    } else {
      audio.play([4,2,0]);
      const box=show(two("A little nap","Una siestita"),row(button("wake",two("Wake up","Despertar"))),{wake:(_,b)=>b.close()});
      const fx=api.sleepEffect(player,1.05);
      const fade=document.createElement("div");
      fade.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:2;background:#241a59;opacity:.2";
      ctx.el.append(fade);
      if(!reduce) fade.animate([{opacity:0},{opacity:.58},{opacity:0}],{duration:3400});
      const start=performance.now(),off=ctx.onTick((dt,t)=>{
        fx.tick(t);
        if(performance.now()-start>3500) box.close();
      });
      box.addEventListener("close",()=>{off();fx.dispose();fade.remove();},{once:true});
    }
  }
  function burst(at,color) {
    if(reduce) return;
    const splash=paint(art,"house_splash",({oval})=>{
      for(let i=0;i<9;i++) oval(i%3?color:cream,Math.sin(i*2.4)*.46,.3+Math.cos(i)*.21,Math.cos(i*2.4)*.43,.055,.091,.055);
    });
    splash.position.copy(at);
    let age=0;
    const off=ctx.onTick(dt=>{
      age+=dt;
      if(age>.9 || !splash.parent) {
        off();
        if(splash.parent){splash.removeFromParent();splash.geometry.dispose();splash.material.dispose();}
        return;
      }
      splash.scale.set(age*1.6,1-age,age*1.6);
      splash.position.y=at.y+Math.sin(age*3.5)*.74;
    });
  }
  function petTime(obj,sleep=false) {
    if(!pet.visible) return speaker(obj,"Your companion is with the crew.","Tu compañero está con el equipo.");
    const end=obj.position.clone().setY(0);
    if(!sleep) {
      const best=ctx.map.route(pet.position,end)[0];
      if(best) end.copy(best);
      else end.copy(pet.position);
    }
    const ball=!sleep && paint(art,"toy_ball",({oval,loop})=>{
      oval(rose,0,0,0,.17);loop(gold,0,0,0,.168,.028,Math.PI/2);
    });
    const fx=sleep && api.sleepEffect(pet,1.02);
    const cancel=reduce ? null : ctx.walk(pet,end,{speed:4});
    let landing,landedAt;
    const hidden=ctx.room.book?.visible;
    if(hidden) ctx.room.book.visible=false;
    speaker(obj,...(sleep?["Time to curl up.","Hora de acurrucarse."]:["Catch!","¡Atrápala!"]));
    hold(pet,6,(age,t)=>{
      const moving=ctx.walking(pet);
      if(reduce) pet.position.copy(end);
      if(moving) pet.position.y=reduce?0:.13*Math.abs(Math.sin(t*12));
      else if(sleep) {
        // A narrow gap between two colliders can stop a ground route short of
        // the cushion. Hop the last stretch before starting the sleep effect.
        if(!landing) {landing=pet.position.clone();landedAt=age;}
        const progress=reduce?1:Math.min(1,(age-landedAt)/.42);
        pet.position.lerpVectors(landing,end,progress);
        if(progress<1) {
          pet.position.y+=.28*progress+.66*Math.sin(Math.PI*progress);
          return;
        }
        pet.position.y=.28;pet.scale.y=.68+(reduce?0:.02*Math.sin(t*3));
        pet.rotation.set(.18,.45,-.28,"YXZ");fx.tick(t);
      } else {
        pet.rotation.set(.05,.59,reduce?0:.12*Math.sin(t*8),"YXZ");
        pet.position.y=reduce?0:.32*Math.abs(Math.cos(t*4));
      }
      if(ball) ball.position.set(pet.position.x+.31,.54+(reduce?.26:.88*Math.abs(Math.sin(t*4))),pet.position.z+.32);
    },()=>{
      cancel?.();if(fx) fx.dispose();
      if(hidden && pet.parent===root) ctx.room.book.visible=true;
      if(ball){ball.removeFromParent();ball.geometry.dispose();ball.material.dispose();}
    });
  }
  function wash(obj,mirror=false) {
    if(mirror) return window.POCO_SHOP.wardrobe();
    const splash=()=>{burst(obj.localToWorld(new Vector3(0,-.2,.49)),blue);ctx.sound("splash");};
    splash();
    show(two("Washstand","Lavabo"),row(button("splash",two("Splash","Salpicar")),button("mirror",two("Mirror","Espejo")),button("bath",two("Bubble bath","Baño de burbujas"))),{
      mirror:(_,box)=>{box.close();window.POCO_SHOP.wardrobe();},
      splash, bath:(_,box)=>{
        box.close();ctx.sound("splash");
        for(let i=0;i<4;i++) burst(player.position.clone().add(new Vector3(Math.sin(i)*.35,i*.25,.14)),i%2?cream:blue);
        speaker(player,"So many bubbles!","¡Cuántas burbujas!");
      }
    });
  }
  function use(e) {
    const {root:obj,def,item}=e;
    if(def.use==="sleep" || def.use==="sit") return rest(obj,def);
    switch(def.id) {
      case "floorlamp": return switchLight("lamp-"+item.uid,obj);
      case "bookshelf": return ui.story();
      case "fridge": return ui.pantry();
      case "stove": return api.kitchen?.();
      case "dresser": return window.POCO_SHOP.wardrobe();
      case "toybox": return petTime(obj);
      case "clock": return chime(obj);
      case "picture": case "portrait_flower": return ui.photos();
      case "desk": return ui.sketch();
      case "aquarium":
        burst(obj.position.clone().setY(1.1),blue);
        return ui.photos();
      case "plantpot":
        burst(obj.position.clone().setY(.6),blue);ctx.sound("splash");
        return speaker(obj,"A drink for my fern.","Agüita para mi helecho.");
      case "rug": case "pondrug":
        audio.play([0,2,4,7,5,4,2,0]);
        speaker(obj,"Dance break!","¡A bailar!");
        return hold(player,2.3,(s)=>{
          player.position.copy(obj.position);
          player.position.y=reduce?.05:.05+.23*Math.abs(Math.sin(s*9));
          if(!reduce) player.rotation.y=s*5;
        });
      case "table":
        return show(two("Tea for two","Té para dos"),row(button("tea",two("Pour tea","Servir té")),
          button("food",two("Pantry","Despensa")),button("read",two("Read together","Leer juntos"))),{
          tea:(_,b)=>{b.close();burst(obj.position.clone().setY(.8),cream);speaker(obj,"Careful, it’s hot!","¡Cuidado, está caliente!");},
          food:ui.pantry,read:()=>ui.story()
        });
      default: return ctx.say(obj,two(def.en,def.es));
    }
  }

  function windowTap() {
    shut=!shut;ctx.sound("tap");
    speaker(player,...(shut?["Curtains closed","Cortinas cerradas"]:["Curtains open","Cortinas abiertas"]));
  }
  function addDrapes(x,y,z,w,h) {
    for(const side of [-1,1]){
      const mesh=curtain(art,x-side*w,y,z,w,h,side);
      curtains.push(mesh);
      mesh.scale.x=shut?1:.08;
      tap(mesh,windowTap);
    }
  }
  function extras() {
    // Mount only on free stretches of wall. Decorated rooms can also reach
    // every built-in through the room menu on the wallpaper.
    const occupied=entries.filter(e=>e.def.hang);
    const walls=[[2.15,-4.5],[3.96,-4.5],[-5,-1.46],[-5,.29],[-5,-3.46],[-3.91,-4.5]];
    for(const name of ["tv","vanity","music"]) {
      const at=walls.findIndex(([x,z])=>occupied.every(e=>Math.hypot(x-e.item.x,z-e.item.z)>e.def.r+.86) &&
        entries.every(e=>!["bookshelf","fridge"].includes(e.def.id) || Math.hypot(x-e.item.x,z-e.item.z)>1.48));
      if(at===-1) break;
      const [x,z]=walls.splice(at,1)[0];
      const mesh=paint(art,"house_"+name,fixtures[name]);
      mesh.position.set(x,2.48,z);
      mesh.rotation.y=x===-5?Math.PI/2:0;
      if(name==="tv") tap(mesh,hit=>mesh.worldToLocal(hit.point.clone()).x>.47?ui.radio():ui.tv());
      else if(name==="vanity") tap(mesh,hit=>wash(mesh,hit.point.y>2.38));
      else tap(mesh,hit=>ui.keyboard(hit.point.y>2.46));
    }
    const spot=[[3.73,-3.27],[3.81,3.47],[-2.05,-.84],[-1.31,3.34],[2.23,3.48],[-3.92,-.52],[-.36,-3.42],[3.92,-.64],[-2.96,.65]]
      .find(([x,z])=>ctx.map.allowed(x,z,{r:.77}) && entries.every(e=>!e.def.rug || Math.hypot(x-e.item.x,z-e.item.z)>e.def.r+.5));
    if(spot) {
      const mat=paint(art,"house_petbed",fixtures.petbed);
      mat.position.set(spot[0],.012,spot[1]);
      tap(mat,()=>petTime(mat,true));
    }
  }
  function houseMenu() {
    show(two("In the cottage","En la casita"),row(
      button("light",two("Lights","Luces")),button("curtains",two("Curtains","Cortinas")),button("wash",two("Wash up","Lavarse")),
      button("tv",two("TV","Tele")),button("radio",two("Radio","Radio")),button("music",two("Play music","Tocar música")),
      button("fridge",two("Pantry","Despensa")),button("frame",two("Photos","Fotos")),button("book",two("Stories","Cuentos"))),{
      light:(_,box)=>{box.close();switchLight("room",player);},
      curtains:(_,box)=>{box.close();windowTap();},
      wash:()=>wash(art.getObjectByName("house_vanity") || player),tv:()=>ui.tv(),radio:()=>ui.radio(),music:()=>ui.keyboard(),
      fridge:ui.pantry,frame:()=>ui.photos(),book:()=>ui.story()
    });
  }
  function refresh(){
    action?.stop(); tidy();
    if(bunks) {
      addDrapes(-3.127,2.53,-3.09,.94,1.62);
      addDrapes(3.127,2.53,-3.09,.94,1.62);
      const wall=root.getObjectByName("pine_panelling");
      lamp=root.getObjectByName("lanterns");
      tap(wall,({point:p})=>{
        if(Math.abs(p.x)>4.35 && p.z>-1) {burst(p,blue);return speaker(player,"Fresh water for the plants.","Agua fresca para las plantas.");}
        if(Math.abs(p.x)>1.38) return windowTap();
        if(p.y>2.25) return chime(player);
        if(p.y>1.25) return switchLight("bunks",player);
        return window.POCO_SHOP.wardrobe();
      });
      tap(lamp,({point:p})=>Math.abs(p.x)>1.4?windowTap():switchLight("bunks",player));
      lastBeds=ctx.room.beds.children[0];
      tap(ctx.room.beds,hit=>{
        let bed=hit.object;
        while(bed.parent && bed.parent!==ctx.room.beds) bed=bed.parent;
        const n=ctx.room.beds.children.indexOf(bed);
        const occupant=window.POCO_JOBS.beds().find(c=>c.bed===n);
        const type=window.POCO_PETS.types.get(occupant?.pet);
        const title=type?two(type.en,type.es):two("Free bed","Cama libre");
        show(title,row(button("lullaby",two("Lullaby","Canción de cuna")),button("jobs",two("Room and board","Casa y comida"))),{
          lullaby:(_,b)=>{b.close();audio.play([7,4,4,5,3,3,2,1,0],false,.32);burst(bed.position.clone().setY(.9),gold);},
          jobs:(_,b)=>{b.close();window.POCO_JOBS.page();}
        });
      });
    } else {
      lastEntries=entries.slice();
      for (const e of entries) tap(e.root,()=>use(e),true);
      syncCounter();
      addDrapes(-.85,2.44,-3.99,1.48,1.95);
      tap(root.getObjectByName("window"),hit=>{
        if(hit.point.y<1.9 && hit.point.x<-1.36) return ui.story();
        windowTap();
      });
      tap(root.getObjectByName("woodwork"),hit=>{
        if(hit.point.y>3.68) return switchLight("room",player);
        if(hit.point.y<1.08 || hit.point.x<-4.6 && Math.abs(hit.point.z-2.25)<1.1) return false;
        houseMenu();
      });
      extras();
    }
  }
  // The kitchen model streams in separately. Register it in the same distance
  // sort as other furniture so taps cannot pass through it to the rug or wall.
  function syncCounter() {
    if(ctx.visit || !api.kitchen || counter?.parent) return;
    const next=root.getObjectByName("kitchen_counter");
    if(next!==counter) {
      unregisterCounter?.();
      counter=next;
      unregisterCounter=next && ctx.tap(next,()=>api.kitchen());
    }
  }
  refresh();
  const bulbs=[];
  root.getObjectByName("woodwork")?.traverse(o=>{
    if(o.material?.name==="m#fff2ade") bulbs.push(o.material);
  });
  function lighting() {
    const off=lights(), dim=off[bunks?"bunks":"room"];
    if(roomLight) {
      const d=ctx.timeOfDay().darkness;
      roomLight.intensity=dim?0:bunks?6+5*d:5.5-4.6*d;
    }
    if(lamp) lamp.visible=!dim;
    for(const m of bulbs) m.emissiveIntensity=dim?0:1;
    for(const e of entries) if(e.lights.length && off["lamp-"+e.item.uid]) {
      for(const m of e.lights) m.emissiveIntensity=0;
    }
  }
  return {
    tick(dt,t){
      action?.tick(dt,t);
      if(ctx.busy){art.visible=false; return;}
      art.visible=true;
      if(bunks ? lastBeds!==ctx.room.beds.children[0] :
        entries.length!==lastEntries.length || entries.some((e,i)=>e!==lastEntries[i])) refresh();
      if(!bunks && !counter?.parent && (checkCounter-=dt)<=0) {syncCounter();checkCounter=.5;}
      const night=ctx.timeOfDay().isNight;
      if(clockNight!==night) shut=clockNight=night;
      lighting();
      for(const c of curtains) c.scale.x+=((shut?1:.08)-c.scale.x)*(reduce?1:1-Math.exp(-9*dt));
    },
    dispose(){
      action?.stop(); stand(); tidy(); art.removeFromParent(); dispose();
    }
  };
}
