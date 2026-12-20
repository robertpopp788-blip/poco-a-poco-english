// Local trips use the same seat coordinates as live friends. All times are seconds.
import { CanvasTexture, CatmullRomCurve3, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  PlaneGeometry, SRGBColorSpace, Vector3 } from "three";
import { ridePeers } from "../multiplayer.js";

const V = (x, y, z) => new Vector3(x, y, z);
const TAU = 2 * Math.PI;
const zipYaw = Math.atan2(2.8, 12.2);
const canalZ = x => 17.15 - .55 * Math.sin(.23*x+.33);
const street = kind => kind === "bike" || kind === "cart";
const names = {
  bike: ["Bike rental", "Renta de bicis"], cart: ["Electric cart", "Carrito eléctrico"],
  carousel: ["Carousel", "Carrusel"], zipline: ["Zip line", "Tirolesa"],
  balloon: ["Balloon tour", "Viaje en globo"], trajinera: ["Trajinera", "Trajinera"],
  kayak: ["Kayak", "Kayak"]
};
const duration = { zipline: 6, carousel: 18, balloon: 48, trajinera: 20, kayak: 25 };
const fares = { balloon: 5, trajinera: 2 };
const price = kind => fares[kind] || 0;

// Offset from vehicle origin to character feet, in local XYZ.
const seats = {
  bike: [[0,.49,-.15], [0,.43,-.61]],
  cart: [[-.33,.51,-.22], [.33,.51,-.22]],
  trajinera: [[.57,.24,0], [-.57,.24,0]],
  kayak: [[0,.095,.61], [0,.095,-.61]],
  zipline: [[-.37,-1.73,0], [.37,-1.73,0]],
  carousel: [[1.52,1,0], [-1.52,1,0]],
  balloon: [[-.36,.18,0], [.36,.18,0]]
};
function offset(kind, guest, yaw) {
  const [x,y,z] = seats[kind][+guest];
  return V(x*Math.cos(yaw)+z*Math.sin(yaw),y,z*Math.cos(yaw)-x*Math.sin(yaw));
}
function sit(body, vehicle, kind, guest) {
  const yaw = vehicle.rotation.y;
  body.position.copy(vehicle.position).add(offset(kind, guest, yaw));
  body.rotation.y = yaw + (kind === "carousel" && guest ? Math.PI : 0);
}

// The original characters are rigid meshes. Bend only the lower legs in private
// geometry copies, preserving the player's colours, outfit and shared templates.
function pose(part, pedals) {
  const edits = [];
  part?.traverse(o => {
    if (!o.isMesh) return;
    const source = o.geometry, p = source.attributes.position, legs = [];
    for (let i=0; i<p.count; ++i) {
      const y = p.getY(i), x = p.getX(i);
      if (y < .226 && Math.abs(x) < .217) legs.push(i);
    }
    if (!legs.length) return;
    o.geometry = source.clone();
    edits.push({o,source,legs,p,q:o.geometry.attributes.position});
  });
  function bend(a) {
    for (const {legs,p,q} of edits) {
      for (const i of legs) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = Math.sign(x);
        const w = Math.min(1, (.24-y)/.15);
        q.setXYZ(i, x + s*w*.06, y + w*(pedals ? -.055+s*.12*Math.cos(a) : .09),
          z + w*(pedals ? .12+s*.12*Math.sin(a) : .245));
      }
      q.needsUpdate = true;
    }
  }
  bend(0);
  const y = part?.position.y, roll = part?.rotation.z;
  return {
    tick(a) {
      if (part) part.position.y = part.rotation.z = 0;
      if (pedals) bend(a);
    },
    dispose() {
      if (part) { part.position.y = y; part.rotation.z = roll; }
      for (const {o,source} of edits) { o.geometry.dispose(); o.geometry = source; }
    }
  };
}

function sign(model, name) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 100;
  const pen = c.getContext("2d");
  pen.fillStyle = "#fffae5"; pen.font = "bold 75px system-ui";
  pen.textAlign = "center"; pen.textBaseline = "middle";
  pen.fillText(Array.from(name || "Flor").slice(0,20).join(""),256,47,485);
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  const board = new Mesh(new PlaneGeometry(2,.38),new MeshBasicMaterial({map,transparent:true}));
  board.position.set(0,1.94,-.522);
  model.add(board);
  return () => { board.geometry.dispose(); board.material.dispose(); map.dispose(); };
}

// An original plucked melody and a two-tone bell. Start only from a button gesture.
function audio() {
  let ac;
  function play(notes, gap) {
    if (!window.AudioContext || window.POCO_APP?.S?.settings?.sound === false) return;
    try {
      ac ||= new AudioContext();
      if (ac.state === "suspended") ac.resume().catch(()=>{});
      notes.forEach((hz,i) => {
        const osc = ac.createOscillator(), gain = ac.createGain(), at = ac.currentTime+i*gap;
        osc.frequency.value = hz;
        gain.gain.setValueAtTime(.001,at);
        gain.gain.exponentialRampToValueAtTime(.083,at+.012);
        gain.gain.exponentialRampToValueAtTime(.001,at+.48);
        osc.connect(gain).connect(ac.destination);
        osc.start(at); osc.stop(at+.5);
      });
    } catch { /* The ride also works in silent browsers. */ }
  }
  return { bell: () => play([1397,1760],.095), music: () => play([392,494,587,784,659,587,440,494],.24),
    stop() { ac?.close().catch(()=>{}); ac = null; } };
}

// Keep Geography as the active world. Only fetch and draw the two smaller
// neighbouring islands during the flight. They share the normal GLB cache.
const flight = new CatmullRomCurve3([
  V(8,.06,0), V(8,10,-3), V(-5,12,-16), V(-18,12,-31), V(-22,11,-51),
  V(-8,12,-52), V(12,12,-51), V(21,11,-41), V(19,13,-22), V(14,11,-1),
  V(8,8,0), V(8,.06,0)
]);
const tour = ["Geography Island · Lift-off", "Geography Island · The Capitol", "North channel",
  "English Island · Grammar Workshop", "English Island · Translate", "Spanish Island · Workshop",
  "Spanish Island · Flower canal", "Geography Island · World Capitals",
  "Geography Island · Spice market", "Geography Island · Landing"];
function islands(assets, paint) {
  const group = new Group();
  group.name = "ride_tour";
  assets.forEach(({scene}, i) => {
    const model = new Group();
    for (const o of scene.children) {
      if (/^(island$|paths$|dock$|bld_|chunk_(00|01|10|11|canal|zocalo|catedral|mercado|cafe|poniente|oriente)$)/.test(o.name)) {
        model.add(o.clone());
      }
    }
    model.traverse(paint);
    model.scale.setScalar(.48);
    model.position.set(i ? 20 : -20, -.46, -49);
    group.add(model);
  });
  return group;
}

export async function install(ctx) {
  const { island, player, pet, root, camera, el, signal, two, reduce, api } = ctx;
  if (!["en","es","geo","home"].includes(island)) return;
  const { scene } = await ctx.load("life/rides.glb");
  if (signal.aborted) return;
  const materials = new Map(), stations = new Map(), peers = new Map(), clean = [];
  const group = new Group(), sound = audio(), keys = new Set();
  group.name = "rides";
  root.add(group);
  let active, neighbours, oldBoat;
  function paint(o) {
    if (!o.isMesh) return;
    const m = o.material;
    if (!materials.has(m)) materials.set(m,new MeshLambertMaterial({color:m.color,vertexColors:m.vertexColors}));
    o.material = materials.get(m);
    o.castShadow = false; o.receiveShadow = true;
  }
  function model(id) {
    const obj = scene.getObjectByName(id).clone();
    obj.traverse(paint);
    group.add(obj);
    return obj;
  }
  function stop(kind,x,y,z,yaw,height,exit) {
    const obj = model(kind);
    obj.name = "ride_"+kind;
    obj.position.set(x,y,z); obj.rotation.y = yaw;
    const s = {kind,obj,start:obj.position.clone(),exit,name:two(...names[kind])};
    stations.set(kind,s);
    const tag = () => offer(s);
    const label = kind==="bike" ? two("Bike","Bici") : kind==="cart" ? two("Cart","Carrito") : s.name;
    clean.push(ctx.tap(obj,tag,label,{height,range:kind==="zipline"?12:kind==="carousel"?6:8}));
    return s;
  }
  if (island !== "home") {
    const bike = stop("bike",-2.3,.05,3.34,-.89,1.5);
    const rack = model("rack");
    rack.position.set(-2.8,.05,3); rack.rotation.y = -.89;
    clean.push(ctx.tap(rack,()=>offer(bike)));
    // On the Spanish Island the plaza spot belongs to the piñata (es-folk): the cart waits a little further on.
    const [cx,cz] = island==="es" ? ([[1.35,4.3],[4.8,3.6],[-0.9,4.7]].find(([x,z])=>ctx.clear(x,z)) || [1.35,4.3]) : [2.75,island==="geo"?-.25:1];
    stop("cart",cx,.05,cz,.45,2.35);
  }
  if (island === "en") {
    stop("carousel",7,.05,0,0,4.8,V(5,0,2.25));
    stop("zipline",-24,0,7,zipYaw,5.65,V(-21.2,0,19.2));
  } else if (island === "es") {
    // Replace just the moored boat in the long reach between the two bridges.
    oldBoat = ctx.world.getObjectByName("idle_trajinera_1");
    if (oldBoat) oldBoat.removeFromParent();
    const s = stop("trajinera",-6.9,.068,canalZ(-6.9),0,3,V(-5,0,14.3));
    clean.push(sign(s.obj,api.name));
    // One boat system: Chuy the boatman (es-folk) offers this named tour from his own card.
    addEventListener("poco:ride", (e) => { const t = stations.get(e.detail?.kind); if (t && !active) offer(t); }, { signal });
  } else if (island === "geo") {
    stop("balloon",8,.06,0,0,3,V(6.6,0,0));
  } else {
    stop("kayak",-4,-.9,18,0,1.3,V(2,0,14.8));
  }

  const style = document.createElement("style");
  style.textContent = `
    .isl.on-ride .life-tag, .isl.on-ride .isl-help, .isl.on-ride .isl-bubble {display:none}
    .ride-tools {position:absolute; z-index:5; bottom:calc(93px + env(safe-area-inset-bottom)); left:50%;
      transform:translateX(-50%); width:max-content; max-width:94%; text-align:center; pointer-events:none}
    .ride-tools strong {display:block; margin:0 auto 7px; padding:6px 14px; border-radius:14px;
      background:#20374be8; color:#fff; font-size:14px; width:fit-content}
    .ride-tools button,.life-card [data-ride] {pointer-events:auto; border:none; border-radius:22px;
      font:inherit; font-weight:700; background:#106b66; color:white; min-height:44px; padding:9px 15px;
      margin:3px; box-shadow:0 3px 0 #16474d}
    .ride-tools [data-ring] {color:#4d2a38; background:#ffdc78; box-shadow:0 3px 0 #9b5b38}
    .life-card [data-ride]:disabled {opacity:.6}
    .life-card [data-direction] {border:0; background:#ffe2b1; color:#523546; padding:7px 11px;
      font:inherit; border-radius:14px; margin:3px}
  `;
  const hud = document.createElement("section");
  hud.className = "ride-tools"; hud.hidden = true;
  el.append(style,hud);
  function controls(s,guest) {
    hud.innerHTML = `<strong></strong>${s.kind==="bike" ? `<button data-ring>${two("Bell","Timbre")}</button>`:""}
      <button data-off>${two("Get off","Bajar")}</button>`;
    hud.querySelector("strong").textContent = guest ? two("Riding together","De paseo juntos") : s.name;
    hud.hidden = false;
    el.classList.add("on-ride");
  }
  hud.onclick = e => {
    if (e.target.closest("[data-off]")) leave();
    if (e.target.closest("[data-ring]")) { sound.bell(); ctx.say(player,two("Ring, ring!","¡Rin, rin!"),950); }
  };

  async function prepare() {
    if (neighbours) return;
    const assets = await Promise.all([ctx.load("island.glb"),ctx.load("es.glb")]);
    if (!signal.aborted && !neighbours) {
      neighbours = islands(assets,paint);
      neighbours.visible = false;
      group.add(neighbours);
    }
  }
  function offer(s,friend) {
    if (active || ctx.busy || ctx.paused) return false;
    const { kind, name } = s, fee = friend ? 0 : price(kind);
    const hint = friend ? two("Share your friend's ride.","Sube con tu acompañante.") :
      street(kind) ? two("Tap a path or use the arrow keys to steer.","Toca un camino o usa las flechas para conducir.") :
      { balloon:"Fly over Geography, English and Spanish Islands.", trajinera:"Float past the flowers with music and a personal name board.",
        kayak:two("Paddle around the cove.","Rema por la bahía."), zipline:two("Glide down to the beach.","Deslízate hasta la playa."),
        carousel:two("Take a spin at the fair.","Da una vuelta en la feria.") }[kind];
    const ticket = fee ? `${fee} carrots` : two("Free","Gratis");
    const others = [...stations.values()].filter(o=>o!==s);
    const directions = !friend && others.length ? `<hr><b>${two("Walk to","Camina a")}</b><br>`+
      others.map(o=>`<button data-direction="${o.kind}" data-action="walk">${o.name}</button>`).join("") : "";
    ctx.card(`<h2>${name}</h2><p>${hint}</p><p role="status"></p>
      <button data-ride="${kind}" data-action="ride">${friend ? two("Ride along","Acompañar") : two("Get on","Subir")} · ${ticket}</button>${directions}`,{
      walk(b,d) {
        const next = stations.get(b.dataset.direction);
        d.close(); ctx.goTo(next.start);
      },
      async ride(b,d) {
        if (b.disabled || active) return;
        const msg = d.querySelector('[role="status"]');
        const funded = () => !fee || (Number.isFinite(api.eco?.carrots) && api.eco.carrots >= fee);
        if (!funded()) { msg.textContent = "Earn more carrots in lessons first."; return; }
        b.disabled = true;
        if (kind==="balloon") {
          msg.textContent = "Preparing the islands…";
          try { await prepare(); }
          catch { msg.textContent = "Tour unavailable. Try again later."; b.disabled = false; return; }
        }
        if (signal.aborted || !d.open || active) return;
        if (!funded()) { msg.textContent = "Earn more carrots in lessons first."; b.disabled = false; return; }
        if (friend && peers.get(friend.id)!==friend) { d.close(); return; }
        if (friend && [...peers.values()].some(r=>r.trip===friend.trip && r.a.riding.guest)) {
          msg.textContent = two("Both seats are taken.","Los dos lugares están ocupados.");
          b.disabled = false;
          return;
        }
        if (fee) { api.eco.carrots -= fee; ctx.save(); }
        d.close();
        board(s,friend);
      }
    });
  }

  function vehicle(s) {
    const obj = s.kind==="zipline" ? model("harness") : s.obj.clone();
    obj.visible = true;
    obj.name = "moving_"+s.kind;
    group.add(obj);
    return obj;
  }
  function board(s,friend) {
    const {kind} = s, guest = !!friend;
    const obj = friend?.obj || vehicle(s);
    const trip = friend?.trip ?? Math.floor(Math.random()*0xffffffff);
    const seat = player.userData.riding = {kind,guest,trip,t:0,y:0};
    active = {s,obj,seat,friend,release:ctx.pause(),here:player.position.clone(),petVisible:pet.visible,
      pose:pose(player.getObjectByName(player.name+"_body"),kind==="bike" && !guest),nextNote:0,off:[]};
    if (street(kind) && !guest) {
      for (const ground of ctx.ground) active.off.push(ctx.tap(ground,hit=>{
        if (hit) ctx.walk(obj,hit.point,kind==="bike"?12:15);
      }));
    }
    if (kind==="balloon") neighbours.visible = true;
    if (kind==="trajinera") sound.music();
    ctx.sound("tap");
    controls(s,guest);
    ride(0);
  }
  function leave(landed=false) {
    if (!active) return;
    const {s,obj,off,release,here,pose,friend,petVisible} = active;
    active = null;
    delete player.userData.riding;
    keys.clear();
    for (const f of off) f();
    if (!friend) { ctx.walk(obj,null); obj.removeFromParent(); }
    pose.dispose();
    // No mid-air or over-water dismounts. A street passenger can leave at
    // the current position, even after the driver has disappeared.
    const end = street(s.kind) ? obj.position : s.kind==="zipline" && !landed ? here : s.exit;
    player.position.copy(ctx.clear(end.x,end.z) ? end : here).y = 0;
    pet.position.copy(player.position); pet.visible = petVisible;
    if (neighbours) neighbours.visible = false;
    sound.stop();
    hud.hidden = true;
    el.classList.remove("on-ride");
    release();
  }
  const directions = new Set(["w","a","s","d","arrowup","arrowleft","arrowdown","arrowright"]);
  window.addEventListener("keydown",e=>{
    if (!active || ctx.busy || el.querySelector("dialog[open]")) return;
    const key = e.key.toLowerCase();
    if (key==="escape") return leave();
    if (!active.friend && street(active.s.kind) && directions.has(key)) {
      e.preventDefault();
      keys.add(key);
      ctx.walk(active.obj,null);
    }
  },{signal});
  window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()),{signal});
  window.addEventListener("blur",()=>keys.clear(),{signal});

  function drive(obj,kind,dt) {
    const dx = +(keys.has("d")||keys.has("arrowright")) - +(keys.has("a")||keys.has("arrowleft"));
    const dz = +(keys.has("s")||keys.has("arrowdown")) - +(keys.has("w")||keys.has("arrowup"));
    if (!dx && !dz) return;
    obj.rotation.y = Math.atan2(dx,dz);
    const p = obj.position;
    // Substeps keep narrow fences solid at low frame rates.
    for (let d=dt*(kind==="bike"?12:15); d>0; d-=.15) {
      const step = Math.min(.15,d)/Math.hypot(dx,dz);
      if (ctx.clear(p.x+dx*step,p.z)) p.x += dx*step;
      if (ctx.clear(p.x,p.z+dz*step)) p.z += dz*step;
    }
  }
  function animate(obj,kind,t) {
    const part = obj.getObjectByName(kind+"_anim");
    if (!part || reduce) return;
    if (kind==="bike") part.rotation.x = t;
    if (kind==="trajinera") part.rotation.z = Math.sin(t*2.2)*.52;
    if (kind==="kayak") {
      part.rotation.z = .57*Math.sin(t*3.1);
      part.rotation.y = .39*Math.cos(t*3.1);
    }
  }
  function travel(obj,kind,t) {
    const f = t/duration[kind], p = obj.position;
    if (kind==="zipline") {
      const u = .5-.5*Math.cos(f*Math.PI);
      p.set(-24+2.8*u,5.4-3.14*u,7+12.2*u);
      obj.rotation.y = zipYaw;
    } else if (kind==="carousel") {
      obj.rotation.y = Math.PI+t*TAU/9;
    } else if (kind==="trajinera") {
      const x = -4.5-2.4*Math.cos(f*TAU);
      p.set(x,.068+(reduce ? 0 : .02*Math.sin(2*t)),canalZ(x));
      obj.rotation.y = .12*Math.cos(.23*x+.33);
    } else if (kind==="kayak") {
      // A loop off the west side of the pier, outside the largest lawn.
      const a = f*TAU;
      p.set(-9+5*Math.cos(a),-.9+(reduce ? 0 : .036*Math.sin(3*t)),18+2.3*Math.sin(a));
      obj.rotation.y = Math.atan2(-5*Math.sin(a),2.3*Math.cos(a));
    } else if (kind==="balloon") {
      flight.getPoint(f,p);
      const text = tour[Math.min(9,Math.floor(f*10))];
      if (hud.firstChild.textContent!==text) hud.firstChild.textContent = text;
    }
  }
  function ride(dt) {
    const {s,obj,seat,friend,pose} = active, {kind} = s;
    if (friend) {
      if (peers.get(friend.id)!==friend) return leave();
      seat.t = friend.a.riding.t;
    } else if (street(kind)) {
      drive(obj,kind,dt);
      if (!reduce && (keys.size || ctx.walking(obj))) seat.t += 11*dt;
    } else {
      seat.t += dt;
      if (seat.t >= duration[kind]) return leave(true);
      travel(obj,kind,seat.t);
    }
    if (kind==="trajinera" && seat.t >= active.nextNote) {
      if (active.nextNote) sound.music();
      active.nextNote = seat.t+3.1;
    }
    if (kind==="balloon" && friend) hud.firstChild.textContent = tour[Math.min(9,Math.floor(seat.t/4.8))];
    if (!friend) animate(obj,kind,seat.t);
    sit(player,obj,kind,seat.guest);
    pose.tick(seat.t);
    seat.y = +player.position.y.toFixed(3);
    pet.visible = false;
    // Lower the viewing angle under roofs, and look down past the basket on tour.
    if (kind!=="bike") {
      const air = kind==="balloon", fair = kind==="carousel", road = street(kind);
      const focus = fair ? obj.position : player.position;
      const scale = Math.max(1,Math.min(1.65,.82/camera.aspect));
      const h = air ? 9+obj.position.y*.43 : road ? 4.5 : fair ? 3.3 : 4;
      const back = air ? 16 : road ? 10 : 8;
      if (fair) camera.position.set(focus.x-8.7*scale,focus.y+h*scale,focus.z-3.1*scale);
      else camera.position.set(focus.x,focus.y+h*scale,focus.z+back*scale);
      camera.lookAt(focus.x,focus.y+(air?2:fair?1.5:.8),focus.z);
    }
  }

  // Match a passenger to a trip, never broadcast the friend's account id.
  function friends() {
    const live = ridePeers.get(player);
    for (const [id,r] of peers) {
      const a = live?.get(id);
      if (a===r.a && !a.gone && a.riding?.trip===r.trip && r.kind===a.riding.kind && r.guest===a.riding.guest) continue;
      r.pose.dispose(); r.off?.(); r.obj?.removeFromParent();
      peers.delete(id);
    }
    if (!live) return;
    for (const a of live.values()) {
      const {kind,guest,trip,t} = a.riding || {}, s = stations.get(kind);
      if (a.gone || !s || trip==null) continue;
      let r = peers.get(a.id);
      if (!r) {
        r = {kind,trip,guest,id:a.id,a,pose:pose(a.bodyPart,kind==="bike" && !guest)};
        peers.set(a.id,r);
        if (!guest) {
          r.obj = vehicle(s);
          r.off = ctx.tap(r.obj,()=>offer(s,r),two("Ride along","Acompañar"),{height:2.7,range:9});
        }
      }
      r.pose.tick(t);
      if (guest) {
        if (active?.seat.trip===trip && !active.friend && active.s===s) sit(a.body,active.obj,kind,true);
        continue;
      }
      const yaw = a.body.rotation.y;
      r.obj.rotation.y = yaw;
      r.obj.position.copy(a.body.position).sub(offset(kind,false,yaw));
      animate(r.obj,kind,t);
    }
  }

  return {
    tick(dt) {
      friends();
      if (active) {
        if (ctx.busy) leave();
        else ride(dt);
      }
      for (const s of stations.values()) {
        const close = s.start.distanceToSquared(player.position)<(s.kind==="zipline"?38:24)**2;
        s.obj.visible = close && !(s.kind==="cart" && active?.s.kind==="carousel") && (s.kind==="zipline" || (active?.s!==s &&
          ![...peers.values()].some(r=>r.kind===s.kind && r.obj?.position.distanceToSquared(s.start)<4)));
      }
    },
    dispose() {
      leave();
      for (const r of peers.values()) { r.off?.(); r.pose.dispose(); }
      for (const f of clean) f();
      if (oldBoat) ctx.world.add(oldBoat);
      for (const m of materials.values()) m.dispose();
      style.remove(); hud.remove(); group.removeFromParent();
    }
  };
}
