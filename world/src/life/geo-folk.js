// Geography Island's residents and visitors. XZ positions follow village_geo.py
// (Blender south is positive Z here). The five game doors stay free.
import { Group, CircleGeometry, InstancedMesh, MeshBasicMaterial, Matrix4 } from "three";
import { chat, questMarkers } from "./npc.js";

const people = {
  snap: {
    name: "Click", role: "Photographer", at: [-.35,-2.18], yaw: .35, prop: "camera",
    stops: [[-4,-5],[-8.1,-10.2],[-12.2,-11.6],[-8.1,-10.2],[-4,-5],[-.35,-2.18]],
    lines: ["Hold still! The fountain looks like a crown on your head.", "One more. A pigeon blinked.", "If I crouch here, the Capitol fits in your paw!"]
  },
  map: {
    name: "Fold", role: "Map collector", at: [2.22,-.19], yaw: -.4, prop: "atlas",
    stops: [[-3.5,4],[-7.8,6.7],[-9.4,9],[-7.8,6.7],[-3.5,4],[2.22,-.19]],
    lines: ["Each fold is a street I walked. This one still smells of corn.", "I drew a little duck by the lake. Now I need room for six more.", "I found Flag Tower. Now where did I put north?"]
  },
  chef: {
    name: "Pop", role: "Corn cook", at: [-7.57,12.74], yaw: -.4,
    lines: ["Listen for the tiny pops. That means the corn is ready!", "The lime goes on last. Want to try? Tap the cart.", "I save the little ears for the little paws."]
  },
  music: {
    name: "Waltz", role: "Accordionist", at: [4.55,-10.78], yaw: -.37, prop: "bellows",
    lines: ["The clock plays the first note. I make up the rest!", "One, two, hop! One, two, hop!", "Hear the echo? My duet partner lives across the square."]
  },
  loom: {
    name: "Twill", role: "Cloth trader", at: [13.61,-.12], yaw: .44, prop: "bolts",
    lines: ["I wove the market square into this pattern. See the little sun?", "A strip of blue for the sea, a thread of gold for the sand.", "Pick a colour. I can weave it into a sail."]
  },
  spice: {
    name: "Zest", role: "Spice trader", at: [18.25,-.49], yaw: -.5, prop: "saffron",
    lines: ["This golden hill fits in a bowl. A pinch turns a whole pot of rice yellow.", "Cinnamon curls up like a tiny scroll. Smell that?", "A little ginger for the crew. They like a kick in their tea."]
  },
  master: {
    name: "Knot", role: "Harbour master", at: [5.89,28.53], yaw: .53,
    lines: ["Two flags up means the quay is open for the day.", "Pull the rope with me. Ready? Heave!", "I learned my knots on a shoelace."]
  },
  keeper: {
    name: "Flint", role: "Lighthouse keeper", at: [-8.18,28.65], yaw: .48, prop: "lantern",
    lines: ["I polish the glass until I see two of me.", "The foghorn has a very low voice. I sing along.", "I count the boats out, then I count them home."]
  }
};

const clamp = x => Math.max(0, Math.min(1, x));
const turn = (a,b,t) => a + Math.atan2(Math.sin(b-a), Math.cos(b-a))*t;
const sunUp = c => c.hour >= c.sunrise && c.hour < c.sunset;

export async function install(ctx) {
  if (ctx.island !== "geo") return;
  const { scene } = await ctx.load("life/geo-folk.glb");
  if (ctx.signal.aborted) return;
  const { player, reduce } = ctx;
  const folk = {}, locals = [], passengers = [];
  const part = name => scene.getObjectByName(name).clone();
  const near = (obj,r) => obj.position.distanceToSquared(player.position) < r*r;
  const root = new Group();
  root.name = "geo_folk";
  ctx.root.add(root);

  function local(model,x,y,z,r=17) {
    model.position.set(x,y,z);
    root.add(model);
    locals.push({ model,r });
    return model;
  }

  // Named taps open the shared friendship panel when present. The models
  // themselves always have their own in-world response, even without that panel.
  const friends = window.POCO_LIFE_NPC;
  let clock = 0, quiet = 5, daytime = sunUp(ctx.timeOfDay()), reply, dismiss;
  function speak(who, line, ms=3500) {
    dismiss?.();
    dismiss = ctx.say(who, line, ms);
  }
  function interrupt() {
    quiet = 12;
    reply = null;
    dismiss?.();
  }
  for (const [key,p] of Object.entries(people)) {
    const id = "geo_" + key, body = part(key);
    const prop = p.prop && part(p.prop);
    body.position.y = .09;
    if (prop) {
      prop.position.set(0,.59,.409);
      prop.rotation.x = -.24;
      body.add(prop);
    }
    if (key === "keeper") prop.position.set(.39,.388,.31);
    friends?.register({ id, name:p.name, role:{en:p.role}, island:"geo",
      personality:p.stops ? "curious" : key === "keeper" ? "calm" : "cheerful",
      lines:{intro:[p.lines[0]], greeting:p.lines.slice(1),
        night: key === "master" ? ["Flags down for the night. The light will guide you in."] : key === "keeper" ? ["Two flashes, then a pause. That's our light!"] : []} });
    const npc = ctx.npc(body, { id, name:p.name, at:p.at, yaw:p.yaw, height:1.97, range:3.35,
      onTap: (actor,hit) => {
        const f = folk[key];
        react(f);
        let line = p.lines[f.line++ % p.lines.length];
        if (key === "master") {
          tug = 1;
          if (!daytime) line = "Flags down for the night. The light will guide you in.";
        }
        if (key === "keeper" && !daytime) line = "Two flashes, then a pause. That's our light!";
        if (key === "chef") heat = 1;
        // Hearts, gifts, the villager card or a waiting quest (life/npc.js, life/quests.js); their own line without it.
        if (!friends) return speak(actor,line);
        dismiss?.();
        dismiss = chat(ctx, actor, id, { fallback: line }).dismiss;
      }
    });
    const f = folk[key] = { npc, body, prop, p, key, line:0, beat:0, step:0, wait:key === "map" ? 14 : 10 };
    passengers.push(f);
  }
  questMarkers(ctx, Object.values(folk).map((f) => ({ id: "geo_" + f.key, object: f.npc, height: 2.05 })));

  function react(f) {
    interrupt();
    f.npc.stop();
    f.beat = 2.8;
    f.wait = 6;
    ctx.sound(({music:"chime",snap:"camera",map:"rustle",master:"bell"})[f.key] || "talk");
  }
  const arm = part("haul"), note = part("note");
  arm.position.set(.28,.689,.02);
  folk.master.body.add(arm);
  folk.music.body.add(note);
  const lamp = folk.keeper.prop;
  lamp.material = lamp.material.clone();
  lamp.material.emissive.setHex(0xffa126);

  // Shadows are one unlit draw. No extra scene lights or shadow-map casters.
  const shade = new InstancedMesh(new CircleGeometry(.42,10).rotateX(-Math.PI/2),
    new MeshBasicMaterial({ color:0x68402a, transparent:true, opacity:.19, depthWrite:false }),
    passengers.length);
  shade.frustumCulled = false;
  shade.name = "geo_shadows";
  root.add(shade);
  const matrix = new Matrix4();

  // The cart is beside the lane to Flag Tower. Samples are just for tasting.
  const cart = local(part("grill"),-8.54,.052,12.02);
  cart.rotation.y = .19;
  const steam = part("steam");
  cart.add(steam);
  let heat = 0;
  ctx.tap(cart, () => {
    interrupt();
    ctx.sound("pop");
    heat = 1;
    const serve = (box,text) => {
      box.close();
      heat = 1;
      react(folk.chef);
      speak(folk.chef.npc,text);
    };
    ctx.card(`<h2>Pop’s corn cart</h2><p>Hot off the grill! How would you like your sample?</p>
      <button class="btn cta" data-action="lime">Lime and salt</button>
      <button class="btn" data-action="chilli">Smoky chilli</button>`, {
        lime: (_,box) => serve(box,"Squeeze the lime while it's hot. Hear it sizzle?"),
        chilli: (_,box) => serve(box,"A little heat! Here's a cold drink, too.")
      });
  });

  // Both signal flags ride the same halyard. Use local solar time, including
  // when the island opens halfway through a day or comes back from sleep.
  // East of the pier, across the square from the daily geography quiz flag.
  const pole = local(part("mast"),6.59,.02,28.16);
  const flags = [part("colors"),part("colors")];
  pole.add(...flags);
  let hoist = daytime ? 1 : 0, tug = 0;
  function signal(raised) {
    if (daytime === raised) return;
    daytime = raised;
    if (near(pole,9)) {
      react(folk.master);
      speak(folk.master.npc,raised ? "Morning watch! Up go the colours!" : "Sun's down. Lower away!");
    }
  }
  ctx.tap(pole, () => {
    tug = 1;
    react(folk.master);
    speak(folk.master.npc,daytime ? "A good breeze today. Look at them fly!" : "All snug until sunrise.");
  });
  function watch(dt) {
    signal(sunUp(ctx.timeOfDay()));
    const end = daytime ? 1 : 0;
    hoist = reduce || !pole.visible ? end : hoist + Math.sign(end-hoist)*Math.min(Math.abs(end-hoist),dt*.33);
    tug = Math.max(0,tug-dt*.7);
    if (!pole.visible) return;
    for (let i=0;i<2;i++) {
      const flag = flags[i], wave = reduce ? 0 : Math.sin(5*clock+i);
      flag.position.y = 2.03 + hoist*2 - .84*i + (reduce ? 0 : Math.sin(Math.PI*tug)*.13*(daytime ? -1 : 1));
      flag.rotation.y = wave*(.18+tug*.37);
      flag.scale.set(i ? .75 : 1,1,.91+wave*.16);
    }
    const hauling = !reduce && (hoist !== end || tug > 0);
    arm.rotation.x = hauling ? -1.08+.91*Math.sin(clock*8) : 0;
    if (hauling) {
      folk.master.body.rotation.z = .17*Math.sin(clock*8);
      folk.master.npc.rotation.y = .64;
    }
  }

  // Sculpture inside the reflecting pool and the two fountain finials. They
  // already have solid footprints, so no new obstacle cuts across a route.
  const bronze = local(part("statue"),-12.6,.215,-13.93);
  const birds = [];
  for (const [x,y,z] of [[-12.45,2.425,-13.87],[2.65,1.936,-4.21],[.45,1.861,-13.27]]) {
    const bird = local(part("pigeon"),x,y,z,14);
    const wings = [-1,1].map(s => {
      const wing = part("wing");
      wing.position.set(.118*s,.255,0);
      wing.scale.x = s;
      bird.add(wing);
      return wing;
    });
    const b = { bird, wings, x,y,z, flight:0, phase:birds.length*2 };
    birds.push(b);
    bird.userData.lifeHeight = .83;
    const flush = () => {
      interrupt();
      b.flight = 3.6;
      ctx.sound("bird");
      speak(bird, b === birds[0] ? "Coo! My bronze cousin never blinks." : "Rrrroo! My fountain!", 2600);
    };
    ctx.tap(bird,flush);
    if (b === birds[0]) ctx.tap(bronze,flush);
  }

  // Sweep a complete flight line at a time. Choose its latitude only while
  // off the island so the airship never tracks the player or jumps in view.
  const ship = part("airmail"), propeller = part("propeller");
  root.add(ship);
  ship.add(propeller);
  propeller.position.x = 1.79;
  ship.scale.setScalar(.58);
  ship.userData.lifeHeight = .53;
  let fly = -27, latitude = player.position.z+4, salute = 0, mail = 0;
  ctx.tap(ship, () => {
    interrupt();
    salute = 1;
    ctx.sound("chime");
    speak(ship, ["Air mail! A postcard from the clouds.", "Special delivery for the lighthouse!", "Next stop, the market square."][mail++%3]);
  });

  // Nearby partners trade a short call and answer. Keep the lane clear for
  // a player's tap to interrupt either voice and restart the quiet interval.
  const exchanges = [
    ["snap","map","Which way is north?","Turn your picture upside down!"],
    ["spice","loom","Can you weave a sunset?","Only if you lend me some of that gold."],
    ["loom","spice","I need a name for this red.","How about cinnamon sunrise?"],
    ["map","chef","Is that a street on my map?","That's a streak of butter!"]
  ];
  let next = 0;
  function chatter(dt) {
    quiet -= dt;
    if (ctx.busy || ctx.paused || quiet > 0) return;
    if (reply) {
      if (near(reply.actor,7)) speak(reply.actor,reply.line,3000);
      reply = null;
      quiet = 29;
      return;
    }
    quiet = 3;
    for (let j=0;j<exchanges.length;j++) {
      const [a,b,call,answer] = exchanges[next++%exchanges.length];
      const actor = folk[a].npc, partner = folk[b].npc;
      if (!near(actor,6) || !near(partner,7) || actor.position.distanceToSquared(partner.position)>36) continue;
      speak(actor,call,2700);
      reply = { actor:partner, line:answer };
      quiet = 2.9;
      break;
    }
  }

  function animate(f,dt) {
    const {npc,body,prop,key,p} = f;
    f.beat = Math.max(0,f.beat-dt);
    const pulse = reduce ? 0 : clamp(f.beat*2)*Math.sin(clock*8);
    const active = f.beat>0;
    if (p.stops && !npc.walking && !active && (f.wait-=dt)<=0) {
      npc.walk(p.stops[f.step++%p.stops.length],{speed:1.12});
      f.wait = 5.5;
    }
    if (!npc.walking) {
      const dx = player.position.x-npc.position.x, dz = player.position.z-npc.position.z;
      const yaw = active && dx*dx+dz*dz > .12 ? Math.atan2(dx,dz) : p.yaw;
      npc.rotation.y = turn(npc.rotation.y,yaw,reduce ? 1 : Math.min(1,dt*5));
    }
    body.rotation.z = .084*pulse;
    if (key === "snap") {
      const lift = reduce ? 0 : active ? Math.min(1,f.beat*2) : Math.max(0,Math.sin(clock*1.12)*4-3);
      prop.position.y = .59+.56*lift;
      prop.position.z = .41+.16*lift;
    } else if (key === "music") {
      prop.scale.x = reduce ? 1 : 1+.17*Math.sin(clock*3.6)+.18*pulse;
      body.rotation.z += reduce ? 0 : .073*Math.sin(clock*3.6);
      const rise = reduce ? .5 : (clock*1.36)%1;
      note.visible = active;
      note.position.set(.63+.11*pulse,1.04+.84*rise,0);
      note.scale.setScalar(Math.sin(rise*Math.PI));
    } else if (key === "keeper") {
      prop.rotation.z = reduce ? 0 : .23*Math.sin(clock*2.45);
      prop.position.y = .38+(active ? .44 : 0)+.13*pulse;
      prop.scale.setScalar(daytime ? 1 : 1.24);
      const flash = clock%3 < .25 || (clock%3 > .6 && clock%3 < .85);
      lamp.material.emissiveIntensity = daytime ? 0 : reduce || !flash ? .18 : .8;
    } else if (prop) {
      prop.position.y = .59+.086*pulse;
      prop.rotation.z = pulse*.19;
    }
  }

  return {
    tick(dt) {
      clock += dt;
      for (const {model,r} of locals) model.visible = near(model,r);
      let count = 0;
      for (const f of passengers) {
        f.npc.visible = near(f.npc,17);
        if (!f.npc.visible) {
          if (f.npc.walking) f.npc.stop();
          continue;
        }
        const pos = f.npc.position;
        shade.setMatrixAt(count++,matrix.makeTranslation(pos.x,.086,pos.z));
        animate(f,dt);
      }
      shade.count = count;
      shade.instanceMatrix.needsUpdate = true;
      chatter(dt);
      watch(dt);
      heat = Math.max(0,heat-dt*.6);
      if (cart.visible) {
        const rise = reduce ? .34 : (clock*.72)%1;
        steam.position.set(.091*Math.sin(6*rise),1.19+.443*rise,.21);
        steam.scale.setScalar(.36+.68*Math.sin(Math.PI*rise)+.4*heat);
      }
      for (const b of birds) {
        const {bird,wings,x,y,z,phase} = b;
        if (!bird.visible && !b.flight) continue;
        b.flight = Math.max(0,b.flight-dt);
        const a = reduce ? 0 : b.flight*Math.PI/1.8, bob = reduce ? 0 : Math.sin(clock*3+phase);
        const lift = 1-Math.cos(a);
        bird.position.set(x+Math.sin(a)*1.72,y+lift+.019*bob,z+lift*.87);
        bird.rotation.y = a ? -a+Math.PI/2 : bob*.58;
        wings[0].rotation.z = a ? Math.sin(clock*22)*.91 : .99;
        wings[1].rotation.z = -wings[0].rotation.z;
      }
      if (fly > 51) {
        fly = -45;
        latitude = player.position.z+4;
      }
      fly += dt*(reduce ? 1.3 : 2.45);
      salute = Math.max(0,salute-dt*.55);
      ship.position.set(fly,7.5+(reduce ? 0 : .31*Math.sin(clock*2)),latitude);
      ship.visible = near(ship,22);
      if (ship.visible && !reduce) {
        propeller.rotation.x = clock*19;
        ship.rotation.z = .045*Math.cos(clock*2)+salute*.28*Math.sin(clock*8);
      }
    },
    dispose() {
      root.removeFromParent();
      lamp.material.dispose();
      shade.geometry.dispose();
      shade.material.dispose();
      shade.dispose();
    }
  };
}
