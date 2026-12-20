import {
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  BackSide,
  Vector3,
} from "three";
import { Batch, trophyFish } from "./charterArt.js";

const { sin, cos, PI } = Math;
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));

// No second canvas, decoder or shadow pass. The boat stays at the origin
// while the water scrolls under it and the harbour drops astern.
function ocean(scene, night) {
  const time = { value: 0 },
    drift = { value: 0 },
    wake = { value: 0 };
  const water = new Mesh(
    new PlaneGeometry(280, 280, 96, 96).rotateX(-PI / 2),
    new ShaderMaterial({
      uniforms: { time, drift, wake, night: { value: Number(night) } },
      vertexShader: `
      uniform float time, drift;
      varying vec3 p;
      void main(){
        p=position;
        p.xz*=.14+.86*abs(p.xz)/140.;
        p.y=.12*sin(p.z*1.71-drift+time)*cos(.95*p.x-time*.65)+.05*sin(p.x*2.+p.z*1.2-time);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `
      uniform float time,drift,wake,night;
      varying vec3 p;
      void main(){
        float dist=length(p.xz);
        float ridge=sin(p.z*8.-drift*3.+sin(p.x*3.-time)+.35*cos(p.x*7.+time*2.));
        float gleam=smoothstep(.83,1.,ridge)*smoothstep(.04,.16,p.y);
        float swell=clamp(.52+p.y*2.1+.042*ridge,0.,1.);
        vec3 blue=mix(vec3(.009,.165,.44),vec3(.012,.54,.72),swell);
        blue=mix(blue,vec3(.011,.16,.39),smoothstep(4.,42.,dist));
        blue=mix(blue,blue*vec3(.3,.22,.36),night);
        float trail=abs(abs(p.x)-(1.68+.175*p.z+.12*ridge));
        float foam=(1.-smoothstep(.05,.62,trail))*smoothstep(-3.,1.,p.z)*(1.-smoothstep(5.,25.,p.z));
        foam+=.45*(1.-smoothstep(.5,1.9,abs(p.x)))*smoothstep(3.,4.,p.z)*(1.-smoothstep(4.,17.,p.z));
        blue=mix(blue,vec3(.81,1.,1.),clamp(gleam*.68+foam*wake*(.77+.21*ridge),0.,1.));
        gl_FragColor=vec4(mix(blue,mix(vec3(.29,.68,.87),vec3(.055,.081,.23),night),smoothstep(54.,137.,dist)),1.);
        #include <colorspace_fragment>
      }`,
    })
  );
  const sky = new Mesh(
    new SphereGeometry(175, 32, 16),
    new ShaderMaterial({
      side: BackSide,
      uniforms: { night: { value: Number(night) } },
      vertexShader: `varying vec3 pt;
      void main(){pt=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float night; varying vec3 pt;
      void main(){
        vec3 ray=normalize(pt-cameraPosition);
        float h=smoothstep(0.,.37,ray.y);
        vec3 top=mix(vec3(.05,.5,.95),vec3(.009,.008,.067),night);
        vec3 low=mix(vec3(.78,.94,1.),vec3(.075,.117,.34),night);
        vec3 col=mix(low,top,h);
        float d=length(ray-normalize(vec3(-.54,.099,1.)));
        col+=vec3(.4,.32,.17)*exp(-d*9.);
        col=mix(col,vec3(1.,.94,.67),1.-smoothstep(.045,.048,d));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
    })
  );
  scene.add(water, sky);
  const clouds = new Batch();
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      x = 58 * sin(a),
      z = 58 * cos(a),
      y = 9 + 4 * sin(i * 4.23);
    for (let j = -1; j <= 1; j++)
      clouds.oval(night ? "#474777" : "#fff7ee", x + 3.3 * j, y, z, 4.4, j === 0 ? 2.6 : 1.35, 3.4, 7);
  }
  if (night)
    for (let i = 0; i < 240; i++) {
      const x = 35 * sin(i * 5),
        y = 2 + 17 * Math.abs(sin(i * 41)),
        z = 35 * cos(i * 5);
      clouds.face("#fff5ca", [x - 0.07, y, z], [x, y + 0.16, z], [x + 0.07, y, z], [x, y - 0.16, z]);
    }
  scene.add(clouds.mesh("horizon"));
  return { time, drift, wake };
}

function harbour() {
  const p = new Batch();
  p.oval("#ffe2a1", 0, -0.68, 0, 10, 1.2, 8, 24);
  p.oval("#8bce71", 0, -0.35, 0, 9.4, 1.18, 7.55, 24);
  p.box("#ffe2ac", 0, 2, 0, 3.6, 2.7, 3);
  p.box("#2ba68a", 0, 1.65, -1.52, 1, 1.65, 0.15);
  for (const s of [-1, 1]) {
    p.face("#ef6373", [0, 4.84, -1.94], [s * 2.36, 3.12, -1.94], [s * 2.36, 3.12, 1.94], [0, 4.84, 1.94]);
    p.oval("#ffbc55", s * 1.13, 2.1, -1.52, 0.4, 0.42, 0.1);
  }
  p.face("#ffddaa", [-2.12, 3.13, -1.92], [2.12, 3.13, -1.92], [0, 4.83, -1.92]);
  for (let i = 0; i < 11; i++) {
    const x = (i % 2 ? 1 : -1) * (2.8 + i * 0.42),
      z = 2.5 * sin(i * 2);
    p.box("#935439", x, 1.38, z, 0.4, 1.9, 0.4);
    p.oval(["#46ad6e", "#ffabbc", "#60cca4"][i % 3], x, 2.54 + sin(i), z, 1.4, 1.78, 1.3);
  }
  p.box("#ce8f57", -1.8, 0.33, -7.5, 1.35, 0.42, 6.4);
  return p.mesh("home_astern");
}

function wildlife() {
  const flock = new Batch(),
    school = new Batch(),
    foam = new Batch();
  for (let i = 0; i < 11; i++) {
    const x = 8 * cos(i * 2.5),
      z = 3 * sin(i * 4.9),
      y = 1.26 * sin(i * 4);
    for (const s of [-1, 1]) {
      flock.face("#fff9dc", [x, y, z], [x + 0.46 * s, y + 0.26, z], [x + 0.48 * s, y + 0.22, z + 0.22], [x, y, z + 0.26]);
      flock.face("#efeaff", [x + 0.46 * s, y + 0.26, z], [x + s * 0.94, y + 0.15, z], [x + 0.48 * s, y + 0.22, z + 0.22]);
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = i * 0.56,
      z = 1.24 * sin(i * 2.36),
      y = sin(i) * 0.43;
    school.oval("#73e0ed", x, y, z, 0.37, 0.09, 0.11, 7);
    for (const s of [-1, 1]) school.face("#e2f6ff", [x + 0.26, y, z], [x - 0.18, y + 0.21, z + s * 0.48], [x - 0.14, y, z]);
    school.face("#136197", [x - 0.18, y, z], [x - 0.49, y - 0.11, z], [x - 0.49, y + 0.12, z]);
  }
  for (let i = 0; i < 42; i++)
    foam.oval("#e8ffff", sin(i * 2.4), Math.abs(sin(i * 7)), cos(i * 2.4) * 0.6, 0.062, 0.13, 0.072, 4);
  return [flock.mesh("birds"), school.mesh("flying_fish"), foam.mesh("spray")];
}

export function charterScene({ boat, player, captain, night, reduce }) {
  const scene = new Scene(),
    camera = new PerspectiveCamera(43, 1, 0.075, 250);
  scene.name = "open_ocean";
  scene.fog = new Fog(night ? 0x535b89 : 0xc0efff, 32, 123);
  const sun = new DirectionalLight(night ? 0xb5cfff : 0xffedd0, night ? 1.42 : 2.02);
  sun.position.set(6, 11, 5);
  scene.add(new HemisphereLight(night ? 0xd7d6ff : 0xfffaff, 0x81bcf4, night ? 1.45 : 1.94), sun);
  const sea = ocean(scene, night),
    port = harbour(),
    [birds, fliers, spray] = wildlife();
  const deck = new Group(),
    ship = boat.clone();
  ship.rotation.set(0, 0, 0);
  ship.position.set(0, 0, 0);
  deck.add(ship, player);
  if (captain) deck.add(captain);
  const spread = new Batch();
  for (const s of [-1, 1]) {
    spread.bar("#c6f1eb", [4.55 * s, 6.34, 3.82], [6 * s, 0, 17], 0.014);
    spread.bar("#f3e2ac", [1.98 * s, 2.97, 4.11], [2.8 * s, 0, 13], 0.012);
    spread.oval("#ff6360", 6 * s, 0.08, 17, 0.074, 0.063, 0.21);
  }
  const lines = spread.mesh("trolling_lines");
  const stick = new Batch();
  stick.bar("#133451", [0, 0, 0], [0, 1.02, 1.44], 0.047, 0.029);
  stick.bar("#ee8b32", [0, 1.02, 1.44], [0, 1.24, 2.05], 0.033, 0.016);
  stick.bar("#ffc330", [-0.16, 0.29, 0.42], [0.16, 0.29, 0.42], 0.157, 0.157, 12);
  const rod = stick.mesh("fighting_rod");
  rod.position.set(-0.22, 1.88, 2.73);
  const thread = new Batch();
  thread.bar("#fffad2", [0, 0, 0], [0, 1, 0], 0.015, 0.012, 4);
  const line = thread.mesh("leader");
  deck.add(rod);
  scene.add(deck, lines, line, port, birds, fliers, spray);
  // Guide the catch over a padded sling. The captain can lower the
  // cradle back to the water for a release without injuring the fish.
  const net = new Batch();
  for (const s of [-1, 1]) {
    net.bar("#f8c054", [s * 0.84, 1.45, 3.32], [s * 0.84, 0.78, 4.43], 0.032);
    net.bar("#17776b", [s * 0.84, 0.78, 4.43], [s * 0.84, 0.74, 3.69], 0.075);
  }
  net.box("#136b79", 0, 0.727, 4.06, 2.7, 0.093, 0.72, 0.2);
  net.box("#ffbd54", 0, 0.707, 4.39, 2.6, 0.056, 0.067);
  const cradle = net.mesh("landing_sling");
  scene.add(cradle);
  const borrowed = new Set();
  deck.traverse((o) => borrowed.add(o));
  borrowed.delete(rod);
  const tip = new Vector3(),
    end = new Vector3(),
    up = new Vector3(0, 1, 0);
  let fish;
  function hook(species) {
    fish = trophyFish(species);
    scene.add(fish);
  }
  function draw(renderer, width, height, state, elapsed, dt) {
    const { phase, progress, run, cycle, held } = state;
    const time = (sea.time.value += reduce ? 0 : dt);
    const out = phase === "out",
      back = phase === "back",
      travel = out || back;
    const cruising = phase === "troll" || travel;
    const fight = phase === "fight" || phase === "strike",
      land = phase === "land";
    const photo = phase === "photo",
      release = phase === "release",
      keep = phase === "keep";
    const moving = travel ? smooth(elapsed / 4) : 0;
    const away = out ? moving : back ? 1 - moving : phase === "preview" ? 0 : 1;
    const aspect = width / height,
      narrow = clamp((1.3 - aspect) / 0.86);
    sea.drift.value += reduce ? 0 : dt * (travel ? 9 : cruising ? 5 : 0.9);
    sea.wake.value = cruising ? 1 : 0.05;
    lines.visible = cruising || phase === "strike";
    port.visible = away < 0.99;
    port.position.set(-7 - away * 12, 0, 16 + away * 77);
    deck.position.y = 0.085 * sin(time * 1.82);
    deck.rotation.set(0.019 * sin(time * 1.52), 0, 0.029 * sin(time * 1.27));
    birds.position.set(3 * cos(time * 0.63), 4.3 + 0.65 * sin(time * 2), 24);
    birds.rotation.y = time * 0.33;
    const leap = (time * 0.52) % 1;
    fliers.visible = cruising && !reduce;
    fliers.position.set(7 - 17 * leap, 6 * leap * (1 - leap) - 0.23, 9);
    fliers.rotation.z = (leap - 0.5) * 1.54;
    const portrait = photo || keep || release;
    cradle.visible = land || portrait;
    cradle.position.y = land
      ? smooth(elapsed / 1.75) - 1
      : release
        ? -smooth(elapsed / 1.6)
        : keep
          ? -smooth(elapsed / 1.35)
          : 0;
    player.position.set(portrait ? 0.61 : 0, portrait ? 1.19 : 1.39, portrait ? 3.05 : 2.38);
    player.rotation.set(fight && held ? -0.14 : 0, portrait ? -0.15 : 0, 0);
    if (captain) {
      captain.position.set(portrait ? -0.62 : 0, portrait ? 1.22 : 3.08, portrait ? 3.1 : 0.24);
      captain.rotation.y = portrait ? 0.18 : fight || land ? 0 : Math.PI - 0.42;
      captain.rotation.z = 0.04 * sin(time * 2);
    }
    rod.visible = line.visible = fight || land;
    rod.rotation.x = held ? -0.16 + 0.05 * sin(time * 13) : run ? 0.22 : 0;
    spray.visible = false;
    if (fish) {
      fish.visible = fight || land || portrait;
      const jump = run ? clamp(cycle / 1.32) : 1;
      const air = reduce ? 0 : 4 * jump * (1 - jump);
      const z = 11.8 - progress * 5.4;
      const reach = land ? smooth(elapsed / 1.75) : 0;
      fish.position.set(
        portrait ? 0.24 : -0.34 + sin(time * 1.36) * (1 - reach) * 0.64,
        portrait ? 1.13 : land ? 0.28 + reach * 0.75 : 0.15 + air * 2.08,
        portrait ? 4.1 : z + (4.1 - z) * reach
      );
      fish.rotation.set(0, portrait ? 0 : 0.19 * sin(time * 2), air * (jump - 0.48) * 2.94);
      fish.scale.setScalar(portrait ? 0.91 : 0.85 + progress * 0.1);
      if (release) {
        const u = clamp(elapsed / 1.8);
        fish.position.x = -5 * u * u;
        fish.position.y = 1.13 - 1.9 * u;
        fish.rotation.z = 0.44 * u;
      } else if (keep) {
        fish.position.z -= smooth(elapsed / 1.4) * 1.7;
        fish.position.y += sin(clamp(elapsed / 1.4) * PI) * 1.61;
      }
      const splash = release ? clamp(1 - Math.abs(elapsed - 1) * 2) : run ? Math.max(0, 1 - Math.abs(cycle - 1.28) * 3) : 0;
      spray.visible = splash > 0 && !reduce;
      spray.position.set(fish.position.x, 0, fish.position.z);
      spray.scale.set(1 + splash, 1.5 * splash, 1 + splash);
      if (line.visible) {
        rod.localToWorld(tip.set(0, 1.24, 2.05));
        fish.localToWorld(end.set(-1.4, 0, 0));
        line.position.copy(tip);
        line.scale.y = tip.distanceTo(end);
        line.quaternion.setFromUnitVectors(up, end.sub(tip).normalize());
      }
    }
    camera.aspect = aspect;
    camera.fov = 43;
    if (fight || land) {
      camera.position.set(-1.15, 3.98, 1.49);
      camera.fov = 58 + 24 * narrow;
      camera.lookAt(-0.23, 1.28, 7.5);
    } else if (portrait) {
      camera.position.set(0.16, 2.34, 11.4 + 6.6 * narrow);
      camera.lookAt(0, 1.54, 3.14);
    } else if (phase === "troll" || phase === "lost") {
      camera.position.set(10.6 + 2 * narrow, 6.6, -13.9 - 6 * narrow);
      camera.lookAt(0, 2.9 - 0.6 * narrow, 1.15);
    } else {
      // Orbit onto the bow as the island falls away.
      const a = 2.3 + away * 0.72,
        r = 19 + narrow * 6;
      camera.position.set(r * sin(a), 6.1 + narrow * 1.6, r * cos(a));
      camera.lookAt(0, 2.67 - 1.42 * narrow, 0);
    }
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function dispose() {
    scene.traverse((o) => {
      if (!o.isMesh || borrowed.has(o)) return;
      o.geometry.dispose();
      o.material.dispose();
    });
  }
  return { hook, draw, dispose, scene, camera, deck, ship, player, captain };
}
