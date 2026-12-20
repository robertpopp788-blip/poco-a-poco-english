import {
  BoxGeometry, CircleGeometry, Color, DirectionalLight, Group, HemisphereLight, InstancedMesh,
  Matrix4, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, OrthographicCamera, Raycaster, Scene, Vector3
} from "three";
import { terrain } from "../terrain.js";

// The village meshes batch whole streets. Locate the striped houses in village_en.py
// and the market/old town facades in village_geo.py, then snap approaches to free spots.
const facades = {
  cafe: [5.5, -8], hardware: [-9, 5], furniture: [-6, 13], petshop: [9, 5],
  souvenirs: [9.81, -4.43, -.15], maps: [6.1, -13.85, .03]
};

export function install(ctx) {
  const shops = window.POCO_LIFE_SHOPS;
  if (!shops || !["en", "geo"].includes(ctx.island)) return;
  const { two, root, player } = ctx;
  const doors = [], box = new BoxGeometry(), glass = new MeshBasicMaterial({ visible: false });
  const spots = [...ctx.spots("sidewalk"), ...ctx.spots("street"), ...ctx.spots("field")];
  let pending, room, loading, refresh = 0;
  for (const shop of shops.list(ctx.island)) {
    if (!facades[shop.id]) continue;
    const [x, z, angle = 0] = facades[shop.id];
    const forward = new Vector3(Math.sin(angle), 0, Math.cos(angle));
    const center = new Vector3(x, 0, z);
    const threshold = center.clone().addScaledVector(forward, 2.8);
    const near = spots.filter(p => p.distanceToSquared(threshold) < 3.24 && p.distanceTo(center) > 2.4);
    const at = near.sort((a,b) => a.distanceToSquared(threshold)-b.distanceToSquared(threshold))[0]
      || (ctx.clear(threshold.x, threshold.z) && threshold);
    if (!at) continue;
    const door = new Group();
    door.name = "shopDoor_" + shop.id;
    door.position.copy(center).addScaledVector(forward, ctx.island === "en" ? 1.66 : 1.44);
    door.rotation.y = angle;
    const hit = new Mesh(box, glass), lamp = new Mesh(box, new MeshBasicMaterial());
    hit.scale.set(2.7, 2.6, 1.8);
    hit.position.y = 1.3;
    lamp.scale.set(.56, .17, .08);
    // The scalloped awning would hide a lamp flush with an English door.
    if (ctx.island === "en") lamp.position.set(0, 1.93, .81);
    else lamp.position.set(0, 1.77, .04);
    door.add(hit, lamp);
    root.add(door);
    const entry = { at, door, shop, lamp };
    doors.push(entry);
    function visit() {
      if (ctx.paused || loading || room) return;
      pending = { entry, left: 18 };
      ctx.goTo(at);
    }
    function sign(open) {
      entry.unregister?.();
      lamp.material.color.set(open ? 0xffdd69 : 0x694568);
      const label = two(shop.en, shop.es) + " · " + (open ? two("Enter", "Entrar") : two("Closed", "Cerrado"));
      entry.unregister = ctx.tap(door, visit, label, { height: 3, range: 7.5 });
      entry.open = open;
    }
    entry.sign = sign;
    sign(shop.open);
  }

  async function enter({ shop, door }) {
    const { id } = shop;
    if (!shops.isOpen(id)) return shops.open(id);
    loading = true;
    const release = ctx.pause();
    const dismiss = ctx.say(door, two("Opening…", "Abriendo…"));
    try {
      const asset = await ctx.load("life/en-shops.glb");
      if (ctx.signal.aborted) return;
      if (!shops.isOpen(id)) return shops.open(id);
      room = interior(ctx, asset.scene, shops.view(id), () => {
        room.dispose();
        room = null;
        release();
      });
      ctx.sound("door");
    } catch (err) {
      console.error("Shop interior", err);
      ctx.api.toast(two("Couldn't open the door. Try again.", "No se pudo abrir la puerta. Inténtalo de nuevo."));
    } finally {
      dismiss();
      loading = false;
      if (!room) release();
    }
  }

  return {
    tick(dt, now) {
      if (room) return room.tick(dt, now);
      if (ctx.busy || ctx.paused) { pending = null; return; }
      if (now >= refresh) {
        refresh = now + 10;
        for (const entry of doors) {
          const open = shops.isOpen(entry.shop.id);
          if (entry.open !== open) entry.sign(open);
        }
      }
      if (!pending) return;
      const { entry } = pending;
      pending.left -= dt;
      if (pending.left <= 0) pending = null;
      if (player.position.distanceTo(entry.at) < .5) {
        pending = null;
        enter(entry);
      }
    },
    dispose() {
      room?.dispose();
      for (const { door, lamp, unregister } of doors) {
        unregister();
        door.removeFromParent();
        lamp.material.dispose();
      }
      box.dispose();
      glass.dispose();
    }
  };
}

// Local room coordinates, in the same units as the cottage. Each display owns a
// pick function and can have one or more circular obstacles for the walking grid.
function interior(ctx, kit, shop, leave) {
  const { id, keeper, greeting } = shop;
  const { two, reduce, el } = ctx;
  const fiesta = ctx.island === "geo";
  const scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, .1, 70);
  scene.name = "shop_" + id;
  scene.background = new Color(fiesta ? 0xffe1b0 : 0xffe6e1);
  const key = new DirectionalLight(0xfff1df, 1.95);
  key.position.set(5, 12, 7);
  scene.add(key, new HemisphereLight(0xfffaff, 0xffcebc, 1.96));
  const material = new MeshLambertMaterial({ vertexColors: true });
  const white = new MeshLambertMaterial({ color: 0xfffaf0 });
  const obstacles = [], picks = new Map(), animations = [];
  // One batch of contact shadows, including the shopper. No room shadow passes.
  const shadows = new InstancedMesh(new CircleGeometry(1, 20),
    new MeshBasicMaterial({ color: 0x6f3443, transparent: true, opacity: .16, depthWrite: false }), 24);
  shadows.count = 1;
  shadows.frustumCulled = false;
  scene.add(shadows);
  const matrix = new Matrix4(), rotation = new Matrix4().makeRotationX(-Math.PI/2);
  function shadow(x, z, w, d, i = shadows.count++) {
    matrix.makeScale(w, d, 1).premultiply(rotation).setPosition(x, .076, z);
    shadows.setMatrixAt(i, matrix);
  }
  const map = terrain({ rect: [-4.25, -3.29, 4.47, 3.46] }, obstacles);
  const guest = ctx.player.clone();
  guest.position.set(-3.08, 0, 2.17);
  guest.rotation.set(0, 1, 0);
  const body = guest.getObjectByName(guest.name + "_body");
  if (body) { body.position.y = 0; body.rotation.set(0, 0, 0); }
  scene.add(guest);
  let path = [], rest, time = 0, jump = 0, audio, sheet, zoom = 1;
  const keys = new Set();
  const panel = document.createElement("dialog");
  panel.className = "village-interior";
  panel.dataset.shop = id;
  panel.setAttribute("aria-label", two(shop.en, shop.es));
  panel.innerHTML = `<style>
    .isl:has(> .village-interior[open]) > :not(.isl-cv,.village-interior,.life-card) { visibility:hidden }
    dialog.village-interior { position:fixed; inset:0; width:100%; height:100%; max-width:none; max-height:none;
      background:none; border:0; margin:0; padding:0; overflow:hidden; touch-action:none; box-shadow:none;
      font:inherit; color:#482b43; --ink:${fiesta ? "#323787" : "#894263"} }
    .village-interior::backdrop { background:none }
    .village-interior header,.village-interior footer { position:absolute; inset-inline:12px;
      display:flex; align-items:center; justify-content:center; gap:8px; pointer-events:none }
    .village-interior header { top:max(12px,env(safe-area-inset-top)) }
    .village-interior footer { bottom:max(14px,env(safe-area-inset-bottom)); flex-wrap:wrap }
    .village-interior button,.village-interior strong,.village-interior output {
      font:inherit; font-weight:700; font-size:clamp(14px,2vw,18px); line-height:1.22; text-align:center;
      color:var(--ink); padding:10px 14px; border:0; border-radius:20px; background:#fffaf0;
      box-shadow:0 3px 0 #56293a24; max-width:460px }
    .village-interior button { cursor:pointer; pointer-events:auto; min-height:44px }
    .village-interior [data-counter] { background:var(--ink); color:white }
    .village-interior output { width:100%; margin:0 auto; display:block; box-sizing:border-box }
    .village-interior footer div { width:100% }
    .village-interior button:active { transform:translateY(2px) }
    @media(max-height:520px) { .village-interior footer div { width:auto; max-width:45% } }
  </style>
  <header><button data-exit></button><strong></strong><button data-zoom>+</button></header>
  <footer><div><output aria-live="polite"></output></div><button data-talk></button><button data-counter></button></footer>`;
  const find = selector => panel.querySelector(selector);
  const say = (en, es) => { find("output").textContent = two(en, es); };
  const talk = () => {
    jump = time;
    ctx.sound("hello");
    const chat = window.POCO_LIFE_NPC?.talk(keeper.id);
    say(keeper.name + " · " + (chat?.text || two(greeting.en, greeting.es)));
    if (chat?.card) sheet = ctx.card(chat.card);
  };
  const browse = () => { sheet = window.POCO_LIFE_SHOPS?.open(id); };
  find("strong").textContent = two(shop.en, shop.es);
  find("[data-exit]").textContent = "‹ " + two("Outside", "Salir");
  find("[data-exit]").onclick = leave;
  find("[data-counter]").textContent = two("Counter", "Mostrador");
  find("[data-counter]").onclick = browse;
  find("[data-talk]").textContent = keeper.name;
  find("[data-talk]").onclick = talk;
  const zoomButton = find("[data-zoom]");
  function zoomLabel() {
    zoomButton.textContent = zoom === 1 ? "+" : "−";
    zoomButton.setAttribute("aria-label", zoom === 1 ? two("Zoom in", "Acercar") : two("Zoom out", "Alejar"));
  }
  zoomLabel();
  zoomButton.onclick = () => { zoom = zoom === 1 ? 1.65 : 1; zoomLabel(); };
  panel.oncancel = e => { e.preventDefault(); leave(); };

  function add(name, x, z, radius, tap, y = 0, yaw = 0) {
    const obj = kit.getObjectByName(name).clone();
    obj.position.set(x, y, z);
    obj.rotation.y = yaw;
    obj.traverse(o => { if (o.isMesh) o.material = o.geometry.attributes.color ? material : white; });
    scene.add(obj);
    if (radius) {
      obstacles.push({ x, z, r: radius });
      shadow(x, z, radius*.88, radius*.66);
    }
    if (tap) picks.set(obj, tap);
    return obj;
  }
  function bar(x, z, half, r) {
    for (const dx of [-half, 0, half]) obstacles.push({ x: x+dx, z, r });
    shadow(x, z, half+r*.87, r*.84);
  }
  function label(en, es, item) {
    return () => {
      const row = item && window.POCO_LIFE_SHOPS.view(id).stock.find(s => s.id === item);
      if (row) say(two(row.en, row.es) + " · " + (row.soldOut ? two("Sold out", "Agotado") :
        two(row.price + " carrots", row.price + " zanahorias")));
      else say(en, es);
      ctx.sound("tap");
    };
  }
  function animate(name, fn) {
    if (reduce) return;
    const obj = scene.getObjectByName(name), base = obj.position.clone();
    animations.push(t => fn(obj, base, t));
  }
  function stand() {
    if (!rest) return;
    guest.position.copy(rest.at);
    guest.rotation.copy(rest.rotation);
    rest = null;
    say("Tap to walk.", "Toca para caminar.");
  }
  function sit(x, z, height, lie = false) {
    return () => {
      stand();
      path = [];
      rest = { at: guest.position.clone().setY(0), rotation: guest.rotation.clone() };
      guest.position.set(x, height, z);
      guest.rotation.set(lie ? -Math.PI/2 : -.12, lie ? 0 : .2, 0);
      say(lie ? "Time for a nap. Tap to get up." : "So comfy! Tap to stand up.",
          lie ? "Hora de la siesta. Toca para levantarte." : "¡Qué cómodo! Toca para levantarte.");
    };
  }
  const style = fiesta ? "fiesta" : "cozy";
  add(style, 0, 0, 0, label("Look at the bunting!", "¡Mira las banderitas!"));
  add(style + "_floor", 0, 0, 0, hit => {
    stand();
    path = map.route(guest.position, hit.point.clone().setY(0));
  });
  add("exit_door", -4.36, 2.16, 0, leave);
  add("counter", -2.58, -1.44, 0, browse);
  bar(-2.58, -1.44, .83, .81);
  add(keeper.id, -2.41, -2.49, .78, talk, .18, .32);
  animate(keeper.id + "_anim", (o, base, t) => {
    o.rotation.y = .19*Math.sin(t*1.35);
    o.rotation.z = .066*Math.sin(t*2.3);
    o.position.y = base.y + .032*Math.sin(t*3) + .18*Math.max(0, 1-(t-jump)*2);
  });
  add("plantpot", -3.65, .26, .66, label("A new leaf!", "¡Una hoja nueva!"));
  picks.set(guest, () => rest ? stand() : talk());

  if (id === "cafe") {
    let brew = -10;
    add("espresso", .05, -2.56, 1.12, () => {
      brew = time;
      ctx.sound("splash");
      say("A double espresso!", "¡Un espresso doble!");
    });
    for (let i = 0; i < 5; i++) {
      const puff = add("puff", .05, -2.5, 0, null, 2.6);
      animatePuff(puff, i);
    }
    function animatePuff(puff, i) {
      const steam = t => {
        const phase = (t*.65+i*.2)%1;
        puff.position.set(.05+(i%2 ? -.36 : .36)+.12*Math.sin(phase*6), 2.51+phase*.83, -2.52);
        puff.scale.setScalar((time-brew < 2 ? 1.8 : 1)*Math.sin(phase*Math.PI));
      };
      steam(0);
      if (!reduce) animations.push(steam);
    }
    add("pastry", 2.71, -2.26, 0, label("Warm muffins", "Panquecitos calientitos", "cafe_muffin"));
    bar(2.71, -2.26, .65, .88);
    for (const x of [-1.23, 2.32]) {
      const seat = sit(x-.78, .77, .39);
      add("table", x, 1.46, .89, seat);
      add("stool", x-.78, .83, .64, seat);
      add("stool", x+.82, 1.69, .64, sit(x+.82, 1.65, .39));
    }
  } else if (id === "hardware") {
    add("tools", 1.39, -3, 0, label("Hammers and screwdrivers", "Martillos y desarmadores", "toolbox"));
    bar(1.39, -2.88, 1.34, .91);
    for (const x of [1.77, 2.58]) {
      add("shovel", x-.5, -2.53, .45, label("Shovel", "Pala", "shovel"));
      add("net", x+.1, -2.31, .48, label("Bug net", "Red para insectos", "bug_net"));
    }
    add("cans", -1.03, 1.55, 0, label("Watering cans", "Regaderas", "watering_can_big"));
    bar(-1.03, 1.55, 1, .88);
    for (const x of [2.04, 3.28]) {
      add("pedestal", x, .83, .88, label("Fishing gear", "Equipo de pesca", "rod"));
      add("rod", x, .83, 0, label("Fishing rod", "Caña de pescar", x > 3 ? "golden_rod" : "rod"), .8);
    }
  } else if (id === "furniture") {
    add("sofa", .51, -2.14, 0, sit(.12, -1.91, .43));
    bar(.51, -2.14, .9, .96);
    add("bed", 3.11, -.68, 0, sit(3.11, .02, 1.13, true));
    shadow(3.11, -.68, 1.07, 1.44);
    for (const z of [-1.38, -.68, .02]) obstacles.push({ x: 3.11, z, r: 1.22 });
    add("armchair", -1.49, 1.17, 1.04, sit(-1.48, 1.39, .43));
    add("floorlamp", 1.18, 1.89, .65, label("Reading light", "Lámpara de lectura", "floorlamp"));
    animate("floorlamp_anim", (o, _, t) => { o.rotation.z = .06*Math.sin(t*2); });
  } else if (id === "petshop") {
    const words = [["Bird", "Pájaro"], ["Apple", "Manzana"], ["Dog", "Perro"], ["Happy", "Feliz"]];
    let word = 0, repeat = -10;
    add("perch", 3.09, -1.88, .74, () => {
      const [en, es] = words[word++ % words.length];
      repeat = time;
      say(en+"! "+en+"!", "¡"+es+"! ¡"+es+"!");
      audio?.pause();
      if (window.POCO_APP?.S?.settings?.sound === false) return;
      const clip = audio = new Audio("voice/" + en.toLowerCase() + ".mp3");
      clip.addEventListener("ended", () => {
        if (clip === audio) clip.play().catch(()=>{});
      }, { once: true, signal });
      clip.play().catch(()=>{});
    });
    animate("perch_anim", (o, base, t) => {
      o.rotation.z = .14*Math.sin(t*3);
      o.position.y = base.y + (t-repeat < 1.5 ? .23*Math.abs(Math.sin(t*8)) : 0);
    });
    const fish = add("aquarium", .5, -2.21, 1.36, label("Two little fish!", "¡Dos pececitos!"));
    fish.scale.setScalar(1.5);
    animate("aquarium_anim", (o, base, t) => {
      o.position.x = base.x + .18*Math.sin(t*1.82);
      o.position.y = base.y + .064*Math.cos(t*3);
    });
    add("treats", -1.25, 1.63, 0, label("Crunchy treats", "Premios crujientes", "treat_crunchy"));
    bar(-1.25, 1.63, .71, .84);
    add("toys", 1.15, 1.18, .95, label("Play fetch!", "¡Atrapa la pelota!", "toy_ball"));
    for (const z of [2.23, .25]) add("cushion", 3.21, z, 1, label("Pet bed", "Camita", "pet_cushion"));
  } else {
    let spin = 0;
    function globe(x, z) {
      const turn = () => { spin += Math.PI; say("A spin around the world!"); };
      add("pedestal", x, z, .93, turn);
      const ball = add("globe", x, z, 0, turn, .81).getObjectByName("globe_anim");
      if (!reduce) animations.push(t => { ball.rotation.y += (spin + .28*t - ball.rotation.y)*.08; });
    }
    if (id === "souvenirs") {
      add("flags", 1.23, -3, 0, label("France, Italy and Belgium"), 1.06);
      add("landmarks", 1.24, -1.98, 0, label("A step pyramid and the Eiffel Tower"));
      bar(1.24, -1.98, 1.12, .97);
      globe(-1.22, 1.49);
      globe(2.98, .97);
    } else {
      const capitals = [
        ["Mexico City", "Mexico", -99.13, 19.43], ["Ottawa", "Canada", -75.7, 45.42],
        ["Lima", "Peru", -77.04, -12.05], ["Paris", "France", 2.35, 48.86],
        ["Cairo", "Egypt", 31.24, 30.04], ["Nairobi", "Kenya", 36.82, -1.29],
        ["Tokyo", "Japan", 139.69, 35.69], ["Canberra", "Australia", 149.13, -35.28]
      ];
      const pin = add("puff", 0, 0, 0);
      pin.material = new MeshBasicMaterial({ color: 0xea005c });
      pin.visible = false;
      const chart = add("chart", 1.45, -3, 0, hit => {
        const p = chart.worldToLocal(hit.point.clone());
        const distance = ([,,lon,lat]) => Math.hypot(lon/72-p.x, 1.75+lat/72-p.y);
        const selected = capitals.sort((a,b) => distance(a)-distance(b))[0];
        const [capital, country, lon, lat] = selected;
        pin.visible = true;
        pin.position.set(chart.position.x + lon/72, 1.75+lat/72, chart.position.z+.26);
        say(capital + " · Capital of " + country);
        ctx.sound("tap");
      });
      animate("puff", (o, _, t) => o.scale.setScalar(1+.26*Math.sin(t*5)));
      globe(-1.41, 1.17);
      add("charts", 2.52, .53, 0, label("An X marks the buried treasure.", "", "map_treasure"));
      bar(2.52, .53, .84, .91);
      add("pedestal", .43, 2.32, .86, label("A pocket atlas", "", "map_atlas"));
      add("atlas", .43, 2.32, 0, label("A pocket atlas", "", "map_atlas"), .81);
    }
  }

  // Draw on the island canvas, using the same WebGL context and cached geometry.
  // The village remains mounted and its player stays at the actual outside door.
  const previous = ctx.scene.onAfterRender, visible = ctx.root.visible;
  const viewport = el.querySelector(".isl-cv");
  const ray = new Raycaster(), focus = new Vector3(), step = new Vector3();
  const yaw = .388, offset = new Vector3(Math.sin(yaw), .76, Math.cos(yaw)).multiplyScalar(18);
  const events = new AbortController(), { signal } = events;
  const targets = Array.from(picks.keys());
  function frame() {
    shadow(guest.position.x, guest.position.z, rest ? 0 : .39, .29, 0);
    shadows.instanceMatrix.needsUpdate = true;
    const w = viewport.clientWidth, h = viewport.clientHeight;
    if (!w || !h) return;
    const scale = Math.max(12.25/w, 10.1/Math.max(h*.56, h-215))/zoom;
    camera.left = -w*scale/2; camera.right = -camera.left;
    camera.top = h*scale/2 - Math.min(22,h*.035)*scale;
    camera.bottom = camera.top-h*scale;
    camera.updateProjectionMatrix();
    focus.set(0, 1.56, 0);
    if (zoom > 1) focus.lerp(guest.position, .55).setY(1.35);
    camera.position.copy(focus).add(offset);
    camera.lookAt(focus);
  }
  panel.addEventListener("click", e => {
    if (e.target.closest("button")) return;
    const rect = viewport.getBoundingClientRect();
    ray.setFromCamera({ x: (e.clientX-rect.left)*2/rect.width-1, y: 1-(e.clientY-rect.top)*2/rect.height }, camera);
    const [hit] = ray.intersectObjects(targets);
    if (!hit) return;
    let obj = hit.object;
    while (obj && !picks.has(obj)) obj = obj.parent;
    picks.get(obj)?.(hit);
  }, { signal });
  panel.addEventListener("keydown", e => {
    const key = e.key.toLowerCase();
    if (!["w","a","s","d","arrowleft","arrowright","arrowup","arrowdown"].includes(key)) return;
    e.preventDefault();
    stand();
    keys.add(key);
    path = [];
  }, { signal });
  panel.addEventListener("keyup", e => keys.delete(e.key.toLowerCase()), { signal });
  panel.addEventListener("focusout", () => keys.clear(), { signal });
  window.addEventListener("blur", () => keys.clear(), { signal });
  window.addEventListener("poco:shop", ({ detail }) => {
    if (detail.shop === id && detail.type === "buy") {
      jump = time;
      say("Thank you! Come back soon.", "¡Gracias! Vuelve pronto.");
    }
  }, { signal });
  say(id === "maps" ? "Tap the wall map to find a capital." : "Tap to walk or browse.",
      "Toca para caminar o ver los productos.");
  el.append(panel);
  panel.showModal();
  if (!reduce) panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 230 });
  ctx.root.visible = false;
  frame();
  ctx.scene.onAfterRender = function (renderer, ...args) {
    previous.call(this, renderer, ...args);
    renderer.render(scene, camera);
  };
  const held = (a,b) => Number(keys.has(a) || keys.has(b));
  return {
    tick(dt, now) {
      if (sheet?.open) return;
      time = now;
      for (const animate of animations) animate(time);
      if (!rest) {
        guest.position.y = 0;
        if (keys.size) {
          step.set(held("d","arrowright")-held("a","arrowleft"), 0, held("s","arrowdown")-held("w","arrowup"));
          step.applyAxisAngle(guest.up, yaw).normalize().multiplyScalar(4*dt);
        } else if (path.length) {
          step.subVectors(path.at(-1), guest.position);
          if (step.lengthSq() <= (4*dt)**2) path.pop();
          else step.setLength(4*dt);
        } else step.set(0,0,0);
        if (step.lengthSq()) {
          const p = guest.position;
          if (map.clear(p.x+step.x, p.z+step.z)) {
            p.add(step);
            guest.rotation.y = Math.atan2(step.x,step.z);
            if (!reduce) p.y = .074*Math.abs(Math.sin(now*10));
          } else path = [];
        }
      }
      frame();
    },
    dispose() {
      ctx.scene.onAfterRender = previous;
      ctx.root.visible = visible;
      events.abort();
      audio?.pause();
      if (sheet?.open) sheet.close();
      panel.close();
      panel.remove();
      shadows.dispose();
      shadows.geometry.dispose();
      shadows.material.dispose();
      material.dispose();
      white.dispose();
      if (id === "maps") scene.getObjectByName("puff").material.dispose();
    }
  };
}
