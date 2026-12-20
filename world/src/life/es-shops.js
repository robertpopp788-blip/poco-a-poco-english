import {
  BufferGeometry, CanvasTexture, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Raycaster, SRGBColorSpace, Vector3
} from "three";

// Centers and yaw from casa() in village_es.py. These are scenery, separate from the lesson market.
const shops = {
  panaderia: { at: [-7.68, 2.86, -.08], title: "Panadería", ink: "#a73c28",
    goods: ["bread", "oven", "ember", "basket0", "basket2"] },
  floreria: { at: [-7.7, -3.35, .25], title: "Florería", ink: "#076757",
    goods: ["roses", "marigolds", "sunflowers", "bouquet"] },
  boutique: { at: [16.48, -3.49, -.12], title: "Boutique", ink: "#793e83",
    goods: ["dresses", "mirror", "fitting", "millinery"] },
  // Canal-facing house east of the stalls, outside the Word Market card's range.
  mercado: { at: [22.54, 10.79, -.31], title: "Mercado del Sol", ink: "#25528a",
    goods: ["oranges", "limes", "spices", "chiles", "star0", "star2"] }
};
const sayings = {
  panaderia: ["Hear the crust crackle? That batch is still warm.", "¿Oyes cómo truena la costrita? Esa tanda todavía está calientita."],
  floreria: ["I can tie your bouquet with a ribbon.", "Si gustas, le pongo un listón a tu ramo."],
  boutique: ["I saved a scrap of that fabric for a bow.", "Guardé un retacito de esa tela para hacer un moño."],
  mercado: ["Which do you like better, sweet or spicy?", "¿Qué se te antoja más, algo dulce o algo picosito?"]
};
const browse = {
  bread: ["I saved you a pink concha. Feel how light it is!", "Te guardé una concha rosa. ¡Qué ligerita está!"],
  oven: ["The next tray of bolillos is almost ready.", "Ya mero sale la siguiente charola de bolillos."],
  marigolds: ["Smell the cempasúchil. A little like orange peel!", "Huele el cempasúchil. ¡Huele tantito a cáscara de naranja!"],
  roses: ["These roses smell like honey.", "Estas rosas huelen a miel."],
  sunflowers: ["A sunflower smells a bit like fresh grass.", "El girasol huele un poquito a pasto fresco."],
  mirror: ["How does the hat look? Tap the mirror to take it off.", "¿Cómo te queda el sombrero? Toca el espejo para quitártelo."],
  fitting: ["The fitting room is free. Try this hat on!", "El probador está libre. ¡Pruébate este sombrero!"],
  dresses: ["This cotton dress goes with a straw hat.", "Este vestido de algodón combina con un sombrero de palma."],
  oranges: ["Pick a heavy orange. It has more juice.", "Escoge una naranja pesadita. Tiene más jugo."],
  limes: ["A squeeze of lime for your fruit?", "¿Le pongo limoncito a tu fruta?"],
  chiles: ["These serranos pack a punch!", "¡Estos serranos sí pican!"],
  spices: ["Cinnamon, cumin and a pinch of oregano.", "Canela, comino y una pizquita de orégano."],
  star: ["Give the piñata a swing!", "¡Dale, dale a la piñata!"]
};
const aliases = { basket0: "bread", basket2: "bread", ember: "oven", bouquet: "sunflowers",
  star0: "star", star2: "star", millinery: "mirror" };
const hours = s => s.opens + ":00 – " + s.closes + ":00";

// One batch of shutters per closed shop. Cover the glow baked into the village's window shader.
function shutters(id) {
  const blueTrim = id === "panaderia" || id === "mercado";
  const vertices = [];
  function panel(x, z, w, h, side = 0, bottom = .79) {
    const at = (u,v) => side ? [side*z,v,u] : [x+u,v,z];
    const a = at(-w/2,bottom), b = at(w/2,bottom), c = at(w/2,h), d = at(-w/2,h);
    vertices.push(...a,...b,...c,...a,...c,...d);
  }
  for (const s of [-1,1]) {
    panel(s*1.22, 1.65, .78, 1.83);
    if (blueTrim) panel(0, 1.98, 1.11, 2.18, s);
  }
  // Blue doors and the bakery valance share the village's glass paint.
  if (blueTrim) panel(0, 1.68, .99, 1.87, 0, .09);
  if (id === "panaderia") {
    for (let j = 0; j < 11; j += 2) panel(-1.818+j*.364, 2.35, .369, 1.948, 0, 1.805);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  return new Mesh(geometry, new MeshBasicMaterial({ color: 0x302243, side: DoubleSide }));
}

function storefront(ctx, id, select) {
  const { at: [x,z,yaw], title, ink } = shops[id];
  const facade = new Group();
  facade.name = "door_" + id;
  facade.position.set(x, 0, z);
  facade.rotation.y = yaw;
  const step = new Vector3(0,0,2.78).applyAxisAngle(facade.up,yaw).add(facade.position);
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 160;
  const paint = canvas.getContext("2d"), map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const sign = new Mesh(new PlaneGeometry(3.38, 1.06), new MeshBasicMaterial({ map }));
  const dark = shutters(id);
  sign.position.set(0, 2.58, id === "mercado" ? 2.08 : id === "panaderia" ? 2 : 1.75);
  const door = new Mesh(new PlaneGeometry(1.35, 2), new MeshBasicMaterial({ visible: false }));
  door.position.set(0,1,1.74);
  facade.add(door, sign, dark);
  ctx.root.add(facade);
  let last, untag;
  function update(info) {
    if (info.open === last) return;
    last = info.open;
    dark.visible = !last;
    const state = last ? hours(info) : ctx.two("Closed","Cerrado");
    const color = last ? ink : "#35304c";
    paint.fillStyle = "#fff0c9"; paint.fillRect(0,0,512,160);
    paint.fillStyle = color; paint.fillRect(7,7,498,146);
    paint.fillStyle = "#fff8de"; paint.textAlign = "center";
    paint.font = "bold 68px Georgia"; paint.fillText(title,256,78,466);
    paint.font = "bold 43px sans-serif"; paint.fillText(state,256,135,460);
    for (const x of [38,474]) {
      paint.save(); paint.translate(x,109); paint.rotate(Math.PI/4);
      paint.fillStyle = last ? "#ffcb50" : "#b4b2ce"; paint.fillRect(-10,-10,20,20);
      paint.restore();
    }
    map.needsUpdate = true;
    untag?.();
    untag = ctx.tap(facade, () => select(id, step), title + " · " + (last ? ctx.two("Enter","Entrar") : state),
      { height: 3.9, range: 5.65 });
  }
  return { update, dispose() {
    untag?.();
    facade.removeFromParent();
    map.dispose();
    for (const part of facade.children) { part.geometry.dispose(); part.material.dispose(); }
  } };
}

export function install(ctx) {
  const engine = window.POCO_LIFE_SHOPS;
  if (ctx.island !== "es" || !engine) return;
  let room, target, loading = false, check = 0;
  const doors = new Map();
  function select(id, step) {
    if (ctx.paused || loading || ctx.busy) return;
    target = null;
    if (!engine.isOpen(id)) {
      const sheet = engine.open(id);
      if (sheet?.open) sheet.addEventListener("close", ctx.pause(), {once:true});
      return;
    }
    target = { id, step, remaining: 15 };
    ctx.goTo(step);
  }
  function refresh() {
    for (const info of engine.list("es")) doors.get(info.id)?.update(info);
    if (room && !engine.isOpen(room.id)) {
      leave();
      ctx.api.toast?.(ctx.two("Closing time. See you soon!", "Ya cerramos. ¡Hasta pronto!"));
    }
  }
  for (const id in shops) doors.set(id, storefront(ctx, id, select));
  refresh();
  window.addEventListener("poco:time-of-day", refresh, {signal:ctx.signal});

  function leave() {
    room?.dispose();
    room = null;
  }
  async function enter(id) {
    target = null;
    loading = true;
    const release = ctx.pause();
    const dismiss = ctx.say(ctx.player, ctx.two("Opening…", "Abriendo…"), 8000);
    try {
      const asset = await ctx.load("life/es-shops.glb");
      if (ctx.signal.aborted) return;
      const info = engine.view(id);
      if (!info.open) return engine.open(id);
      room = interior(ctx, asset.scene, info, leave, release);
      ctx.sound("door");
    } catch (error) {
      console.error("es-shops", error);
      ctx.api.toast?.(ctx.two("The shop couldn’t load. Try again.", "No se pudo abrir la tienda. Inténtalo de nuevo."));
    } finally {
      loading = false;
      dismiss();
      if (!room) release();
    }
  }
  return {
    tick(dt, now) {
      if (now >= check) { check = now + 5; refresh(); }
      if (room) return room.tick(dt, now);
      if (!target) return;
      target.remaining -= dt;
      if (ctx.busy || ctx.paused || target.remaining <= 0) target = null;
      else if (ctx.player.position.distanceToSquared(target.step) < .18) enter(target.id);
    },
    dispose() {
      leave();
      for (const door of doors.values()) door.dispose();
    }
  };
}

// Render through the island camera on an isolated layer. The main frame computes the
// outdoor camera first, so leaving restores the street on the following frame.
const layer = 22;
function interior(ctx, template, info, leave, release) {
  const { camera, scene, el, two, reduce } = ctx, { id, keeper, greeting } = info;
  const root = new Group(), parts = {}, ray = new Raycaster(), keys = new Set();
  root.name = "inside_" + id;
  const matte = new MeshLambertMaterial({vertexColors:true, fog:false});
  const embers = new MeshLambertMaterial({vertexColors:true, emissive:0xff5000, fog:false});
  const piece = name => {
    const item = template.getObjectByName(name).clone();
    item.traverse(o => {
      if (!o.isMesh) return;
      o.material = name === "ember" ? embers : matte;
      o.receiveShadow = true;
      o.castShadow = name !== "tiles" && name !== "walls";
    });
    return item;
  };
  const npc = id + "_keeper";
  for (const name of ["tiles","walls","threshold","counter",npc,...shops[id].goods]) {
    const item = parts[name] = piece(name);
    item.userData.shopPart = name;
    root.add(item);
  }
  const host = parts[npc], player = ctx.player.clone(), pet = ctx.pet.clone();
  const body = player.getObjectByName(player.name + "_body");
  if (body) { body.position.y = 0; body.rotation.z = 0; }
  player.name = "shop_player"; pet.name = "shop_pet";
  player.position.set(0,0,2.08); player.rotation.set(0, -.46, 0);
  pet.position.set(-1.23,0,2.23);
  pet.scale.multiplyScalar(.78);
  root.add(player,pet);
  const sun = new DirectionalLight(0xfff4e0, 2);
  sun.position.set(-4,10,6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:30});
  sun.shadow.normalBias = .024;
  sun.shadow.bias = -.0007;
  root.add(new HemisphereLight(0xfff2fb,0xffd4bc,1.92), sun);
  let held, reflected, wearing = false, talking = false, swing, effect = 0, goal;
  const hat = id === "boutique" && piece("tryon");
  if (hat) {
    hat.position.set(0,1.382,-.02);
    hat.visible = false;
    player.add(hat);
    // A second local avatar poses in the glass without an extra mirror render pass.
    reflected = player.clone();
    reflected.name = "shop_reflection";
    reflected.scale.multiplyScalar(.92);
    reflected.rotation.y = 0;
    reflected.position.set(0,.365,.31);
    reflected.visible = false;
    parts.mirror.add(reflected);
  }
  root.traverse(o => o.layers.set(layer));
  ray.layers.set(layer);

  const panel = document.createElement("section");
  panel.dataset.esShop = id;
  panel.style.setProperty("--shop-ink", shops[id].ink);
  panel.innerHTML = `
    <style>
      .isl:has(> [data-es-shop]) > :not(.isl-cv,[data-es-shop]) {visibility:hidden!important;pointer-events:none!important}
      .isl:has(> [data-es-shop]) {background:radial-gradient(ellipse at 50% 43%,#c0f1df,#66b6bb 62%,#38758f)!important}
      [data-es-shop] {position:absolute;inset:0;z-index:14;touch-action:none;color:#283651;text-align:center}
      [data-es-shop] button {font:inherit;font-weight:800;border:0;border-radius:18px;padding:11px 16px;background:#fff7df;color:#283651;cursor:pointer;box-shadow:0 3px 0 #28406642}
      [data-es-shop] [data-out] {position:absolute;top:max(12px,env(safe-area-inset-top));left:12px}
      [data-es-shop] h2 {display:inline-block;font-size:clamp(16px,2.5vw,24px);color:#fff7df;background:var(--shop-ink);border:3px solid #fff1cd;border-radius:18px;line-height:1.2;margin:max(12px,env(safe-area-inset-top)) 10px 0;padding:8px 20px;box-shadow:0 4px 0 #28406642}
      [data-es-shop] small {display:block;font-size:13px;margin-top:3px}
      [data-es-shop] footer {position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(94%,580px);display:flex;align-items:center;gap:12px;text-align:left;background:#fff8e7;border-radius:22px;padding:12px 15px;box-sizing:border-box;box-shadow:0 5px 0 #25496b38;font-size:15px;font-weight:600;line-height:1.28}
      [data-es-shop] footer div {flex:1}
      [data-es-shop] b {display:block;color:var(--shop-ink);margin-bottom:3px}
      [data-es-shop] [data-stock] {background:var(--shop-ink);color:white}
      @media(max-width:620px) { [data-es-shop] h2 {margin-top:max(72px,calc(env(safe-area-inset-top) + 52px))} }
      @media(max-height:540px) { [data-es-shop] h2 {display:none} [data-es-shop] footer {bottom:6px;font-size:12px;padding:6px 10px} }
    </style>
    <button data-out></button><h2><span></span><small></small></h2>
    <footer><div aria-live="polite"><b></b><span></span></div><button data-stock></button></footer>`;
  const find = s => panel.querySelector(s);
  find("h2 span").textContent = info.es;
  find("small").textContent = hours(info);
  find("[data-out]").textContent = "‹ " + two("Outside","Salir");
  find("[data-out]").onclick = leave;
  find("[data-stock]").textContent = two("Shop","Comprar");
  let sheet;
  function shop() {
    keys.clear();
    goal = null;
    sheet = window.POCO_LIFE_SHOPS?.open(id);
  }
  find("[data-stock]").onclick = shop;
  find("b").textContent = keeper.name;
  const line = find("footer span");
  line.textContent = two(greeting.en,greeting.es);
  const mask = camera.layers.mask;
  camera.layers.set(layer);
  scene.add(root); el.append(panel);
  const events = new AbortController(), options = { signal:events.signal };
  if (!reduce) panel.animate([{background:"#fff4dc"},{background:"transparent"}], {duration:300});
  function speak(words) {
    line.textContent = two(...words);
    effect = 2.7;
  }
  window.addEventListener("poco:shop", e => {
    if (e.detail?.shop === id && e.detail.type === "buy")
      speak(["Thank you! Come back soon.", "¡Muchas gracias! Aquí te esperamos."]);
  }, options);
  function tryOn() {
    wearing = !wearing;
    for (const person of [player, reflected]) {
      person.getObjectByName("tryon").visible = wearing;
      person.traverse(o => {
        if (/^wear_(beanie|sunhat|crown|bow)$/.test(o.name)) o.visible = !wearing;
      });
    }
    reflected.visible = wearing;
    player.rotation.y = wearing ? 1.05 : -.46;
    if (!wearing) speak(["Back on the stand it goes.", "Lo ponemos de vuelta en su lugar."]);
  }
  function react(name) {
    if (name === "threshold") return leave();
    if (name === "counter") return shop();
    held?.removeFromParent(); held = null;
    if (swing) swing.rotation.z = 0;
    swing = null;
    const key = aliases[name] || name;
    ctx.sound("tap");
    if (name === npc || name === "walls" || !browse[key]) {
      talking = !talking;
      return speak(talking ? sayings[id] : [greeting.en,greeting.es]);
    }
    speak(browse[key]);
    swing = parts[name];
    if (hat) return tryOn();
    if (key === "bread" || id === "floreria") {
      const flower = ["marigolds","roses","sunflowers"].indexOf(key);
      held = piece(flower < 0 ? "sample" : "sniff" + flower);
      held.traverse(o => o.layers.set(layer));
      held.position.set(.24, flower < 0 ? .68 : -.03, .4);
      player.rotation.y = -.35;
      player.add(held);
    }
  }

  // The counters, racks and stalls form a straight central aisle.
  const limit = (v,a,b) => Math.min(b, Math.max(a,v));
  const move = (x,z,name) => { goal = {x:limit(x,-1.52,1.52),z:limit(z,-.36,3.15),name}; };
  panel.addEventListener("click", e => {
    if (e.target.closest("button")) return;
    const box = panel.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera);
    const hit = ray.intersectObjects(targets,true).find(h => h.object.visible);
    if (!hit) return;
    let parent = hit.object;
    while (parent && !parent.userData.shopPart) parent = parent.parent;
    const name = parent?.userData.shopPart;
    if (name === "tiles") return move(hit.point.x,hit.point.z);
    if (name === "threshold") return move(0,3.1,name);
    if (name === npc || name === "walls") { goal = null; return react(name); }
    const part = parts[name];
    move(part.position.x, name === "counter" ? -.29 : part.position.z,name);
  });
  window.addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]")) return;
    const key = e.key.toLowerCase();
    if (key === "escape") return leave();
    if (/^(arrow(left|right|up|down)|[wasd])$/.test(key)) {
      e.preventDefault(); keys.add(key); goal = null;
    }
  },options);
  window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()),options);
  window.addEventListener("blur",()=>keys.clear(),options);
  const down = (a,b) => +(keys.has(a) || keys.has(b));
  const front = new Vector3();
  const targets = Object.values(parts);
  return { id,
    tick(dt, t) {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      const d = Math.max(6.1*h/w, 4.65*h/Math.max(.58*h,h-175)) / Math.tan(camera.fov*Math.PI/360);
      camera.position.set(0,1.4+d*.54,d*.842);
      camera.lookAt(0,1.4,0);
      const at = player.position;
      let x = down("arrowright","d")-down("arrowleft","a"), z = down("arrowdown","s")-down("arrowup","w");
      if (goal) { x = goal.x-at.x; z = goal.z-at.z; }
      const distance = Math.hypot(x,z);
      const moving = distance > .02;
      if (moving) {
        const f = Math.min(dt*4.6, distance) / distance;
        at.x = limit(at.x+x*f,-1.52,1.52);
        at.z = limit(at.z+z*f,-.36,3.15);
        player.rotation.y = Math.atan2(x,z);
        if (at.z > 2.97 && Math.abs(at.x)<.88) return leave();
      } else if (goal) {
        const {name} = goal; goal = null;
        if (name) react(name);
      }
      const walk = moving && !reduce;
      at.y = walk ? .105*Math.abs(Math.sin(13*t)) : 0;
      front.set(at.x+(at.x>=0?-1.23:1.23),0,Math.min(2.63,at.z+.15));
      pet.position.lerp(front,1-Math.exp(-dt*5));
      pet.rotation.y = moving ? Math.atan2(at.x-pet.position.x,at.z-pet.position.z) : at.x>=0 ? .53 : -.53;
      pet.position.y = walk ? .12*Math.abs(Math.sin(10*t)) : 0;
      if (effect > 0) {
        effect -= dt;
        if (effect <= 0) {
          held?.removeFromParent(); held = null;
          if (swing) swing.rotation.z = 0;
          swing = null;
        }
      }
      if (reduce) return;
      const bob = .034*Math.sin(t*3.2);
      host.position.y = .11 + bob + (effect>0 ? .12*Math.max(0,Math.sin(effect*8)) : 0);
      host.rotation.y = .17*Math.sin(t*1.7) + at.x*.14;
      if (parts.ember) {
        embers.emissiveIntensity = .88+.22*Math.sin(t*9);
        parts.ember.scale.y = 1+.16*Math.sin(t*14);
      }
      if (parts.star0) {
        parts.star0.rotation.z = .09*Math.sin(t*1.6);
        parts.star2.rotation.z = -.08*Math.cos(t*1.6);
      }
      if (swing && effect>0) swing.rotation.z = Math.sin(effect*7)*effect*(swing.name.startsWith("star") ? .21 : .025);
      if (held) held.position.y = (id === "floreria" ? -.03 : .68)+bob;
    },
    dispose() {
      if (sheet?.open) sheet.close();
      events.abort(); panel.remove(); root.removeFromParent();
      camera.layers.mask = mask;
      matte.dispose(); embers.dispose(); sun.dispose();
      release();
    }
  };
}
