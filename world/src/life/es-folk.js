import {
  Group,
  CircleGeometry,
  MeshBasicMaterial,
  MeshLambertMaterial,
  InstancedMesh,
  BoxGeometry,
  Object3D,
  Color,
} from "three";
import { chat, questMarkers } from "./npc.js";

// Keys match the separately painted meshes. The first four lines follow the
// civil clock. Further taps cycle through that neighbour's own stories.
const neighbors = {
  elote: [
    "Beto",
    "¿Elotito para el camino?|Corn for the road?",
    "¡Pásele! Hay elotes con limón.|Come on over! Corn with lime!",
    "Ya prendí el bracero. ¿Con chilito?|The grill’s going. A little chile?",
    "¡El último elote de la noche!|Last ear of corn tonight!",
    "Si lo quieres en vaso, pide esquites.|For corn in a cup, ask for esquites.",
    "¡Aguas! Todavía está bien caliente.|Careful! It’s still piping hot.",
    "A mi comadre le guardé el más tierno.|I saved the tenderest one for my friend.",
  ],
  tamal: [
    "Luz",
    "¡Tamales calientitos! ¿Verdes o de dulce?|Hot tamales! Green salsa or sweet?",
    "¿Te aparto uno de rajas?|Shall I save you a pepper tamal?",
    "Con este airecito se antoja un atole.|This breeze makes me crave warm atole.",
    "Mañana vuelvo con la vaporera llena.|I’ll be back with a full steamer tomorrow.",
    "Pela la hoja con cuidado, sale vapor.|Unwrap it gently. Watch the steam!",
    "El de dulce lleva pasitas y canela.|The sweet one has raisins and cinnamon.",
    "El secreto es batir bien la masa.|The trick is beating the dough well.",
  ],
  guitar: [
    "Nico",
    "¿Afinamos la vihuela juntos?|Shall we tune the vihuela together?",
    "¡Va una para la gente del mercado!|Here’s one for the market crowd!",
    "El sol se va y empieza la serenata.|The sun sets and the serenade begins.",
    "Una bajita, que ya duerme el barrio.|Something soft. The neighborhood’s asleep.",
    "¡Échale palmas! Tú llevas el ritmo.|Clap along! You set the beat.",
    "Mis cinco cuerdas ya están listas.|My five strings are ready.",
    "A ver, ¿quién se anima a bailar?|Who’s up for a dance?",
  ],
  trumpet: [
    "Inés",
    "Mi trompeta despierta hasta al gallo.|My trumpet even wakes the rooster.",
    "¡Que se oiga hasta el canal!|Let them hear us at the canal!",
    "A esta hora el eco suena padrísimo.|The echo sounds amazing right now.",
    "Toco despacito para no despertar a nadie.|I play softly so everyone can sleep.",
    "¡Agarra aire! Va la nota larga.|Take a breath! Here comes the long note.",
    "Con tres pistones hago toda la melodía.|Three valves make the whole melody.",
    "¡Ahora te toca cantar el coro!|Your turn to sing the chorus!",
  ],
  violin: [
    "Toño",
    "Le puse resina al arco. ¿Empezamos?|I rosined the bow. Ready?",
    "El violín le contesta a la trompeta.|The violin answers the trumpet.",
    "¡Una canción para la puesta de sol!|A tune for the sunset!",
    "¿Te sabes alguna canción de cuna?|Do you know a lullaby?",
    "En mi casa hasta el perro canta.|Even the dog sings in my house.",
    "Mira cómo rebota el arco en la cuerda.|See the bow bounce on the string.",
    "¡Otra vuelta, desde el principio!|One more time, from the top!",
  ],
  keeper: [
    "Lalo",
    "¿Echamos una cascarita antes de clase?|A quick game before class?",
    "¡Tú tiras y yo la paro!|You shoot and I’ll save it!",
    "Todavía hay luz para otro gol.|There’s still light for another goal.",
    "La última y nos vamos a casa.|One last play before we go home.",
    "¡Pásamela por abajo, porfa!|Keep your pass low, please!",
    "¿Viste esa atajada?|Did you see that save?",
    "¡No se vale con las manos! Bueno, yo sí.|No hands! Well, except for me.",
  ],
  striker: [
    "Pili",
    "¡Traje el balón nuevo!|I brought the new ball!",
    "¡Ándale, pégale al balón!|Go on, kick the ball!",
    "El que meta gol gana la reta.|Next goal wins the game.",
    "Mañana te toca ser portero.|Tomorrow you’re in goal.",
    "¡De taquito, mira!|A backheel pass, look!",
    "¡Uyyy, pegó en el poste!|Ooh, it hit the post!",
    "¡Te la dejo para que tires!|I’ll set you up for a shot!",
  ],
  caller: [
    "Chema",
    "¡Reparto las tablas de lotería!|I’m handing out lotería boards!",
    "¿Me ayudas a cantar las cartas?|Help me call the cards?",
    "Con la tardecita se llena la mesa.|Everyone joins the table at dusk.",
    "Una ronda más y guardo las cartas.|One more round and I’ll put the cards away.",
    "¡Corre y se va corriendo!|Here we go, the game is on!",
    "¡El nopal! Con cuidado, que pica.|The cactus! Watch those spines.",
    "Si llenas tu tabla, grita ¡lotería!|Fill your board and shout lotería!",
  ],
  player: [
    "Sol",
    "Hoy me toca la tabla azul.|I get the blue board today.",
    "¿Ya tienes tus frijolitos?|Got your beans ready?",
    "Mira, ya casi lleno mi tabla.|Look, my board’s nearly full.",
    "¡Guárdame un lugar para mañana!|Save me a seat tomorrow!",
    "Pongo un frijol en cada dibujo que sale.|I mark each picture with a bean.",
    "Me falta el sol. ¡Y así me llamo!|I need the sun. That’s my name too!",
    "No me soples, ¡ya sé cuál es!|No hints, I know this one!",
  ],
  knitter: [
    "Doña Licha",
    "¡Qué bonito amanece en el zócalo!|What a lovely morning in the square!",
    "Siéntate tantito a la sombra.|Sit in the shade for a bit.",
    "¿Ya viste las nubes color de rosa?|Did you see those pink clouds?",
    "Tejemos un ratito bajo la luna.|A little knitting under the moon.",
    "Un derecho, un revés. Así se teje.|Knit one, purl one. That’s how it goes.",
    "De niña yo también jugaba aquí.|I played here as a girl too.",
    "¿Me detienes la madeja, corazón?|Hold the yarn for me, dear?",
  ],
  singer: [
    "Doña Cata",
    "Los pájaros me enseñan a cantar.|The birds teach me to sing.",
    "Ven, te cuento un chisme del barrio.|Come hear some neighborhood gossip.",
    "¡Qué a gusto se está en esta banca!|It’s so nice on this bench!",
    "Mira cómo brilla la luna en el agua.|See the moon shining on the water.",
    "Ese mariachi tocó en mi boda.|That band played at my wedding.",
    "¡No hay fiesta sin papel picado!|There’s no party without paper banners!",
    "De aquí veo pasar a todo el pueblo.|I see the whole village go by from here.",
  ],
  boatman: [
    "Chuy",
    "¿Un paseo mañanero en trajinera?|A morning ride on a flower boat?",
    "¡Súbete, que está fresca el agua!|Hop on! The water’s nice and cool.",
    "Desde aquí se ve el cielo naranja.|You can see the orange sky from here.",
    "¿Damos la vuelta bajo las estrellas?|A ride under the stars?",
    "Con esta pértiga empujo la trajinera.|I push the boat with this pole.",
    "Las flores son de papel. ¡Yo las hice!|Paper flowers. I made them myself!",
    "Hazte para acá, que ya nos vamos.|Come this way, we’re setting off!",
  ],
  dog0: [
    "Chispa",
    "¡Guau! ¿Jugamos?|Woof! Let’s play!",
    "¿Hueles ese elote?|Smell that corn?",
    "¡Atrápame!|Catch me!",
    "Ya me dio sueño.|I’m getting sleepy.",
    "¡Ráscame la pancita!|Rub my belly!",
  ],
  dog1: [
    "Manchas",
    "¡Vamos por el balón!|Let’s get the ball!",
    "¿Me haces cariñitos?|Pet me?",
    "¡Ahí va mi manada!|There goes my pack!",
    "Shh… ¿oíste eso?|Shh… Hear that?",
    "¡Te encontré!|Found you!",
  ],
  dog2: [
    "Canela",
    "¡Salimos de paseo!|Off for a walk!",
    "¡Qué rica sombra!|Lovely shade!",
    "¡Vámonos al canal!|Let’s go to the canal!",
    "Aquí cuido la plaza.|I guard the square.",
    "¡Mira cómo muevo la cola!|Watch my tail wag!",
  ],
};

const replies = {
  guitar: ["trumpet", "¡Va que va, yo le entro!|You bet, count me in!"],
  trumpet: ["violin", "¡Y yo hago segunda!|I’ll play harmony!"],
  violin: ["guitar", "¡A la una, a las dos y a las tres!|One, two, three!"],
  keeper: ["striker", "¡Ahí te va!|Coming your way!"],
  striker: ["keeper", "¡Aquí estoy, pásala!|Over here, pass it!"],
  player: ["caller", "¡Fíjate bien en tu tabla!|Watch your board!"],
  caller: ["player", "¡Ésa sí la tengo!|I have that one!"],
  singer: ["knitter", "¡Yo me acuerdo de esa canción!|I remember that song!"],
  knitter: ["singer", "¡Qué bonitas puntadas, comadre!|Beautiful stitches, my friend!"],
  dog0: ["dog1", "¡Guau, guau!|Woof, woof!"],
  dog1: ["dog2", "¡Yo también voy!|I’m coming too!"],
  dog2: ["dog0", "¡Por acá!|This way!"],
};

const band = ["guitar", "trumpet", "violin"];
const dogs = ["dog0", "dog1", "dog2"];
const periods = (hour) => (hour < 6 || hour >= 21 ? 3 : hour < 12 ? 0 : hour < 17 ? 1 : 2);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const paint = ["#ffcc31", "#ee5387", "#18bb9d", "#6395ef", "#ff8951"];

// Move each group as a unit between its morning, midday, evening and night haunts.
// The benches are already part of chunk_zocalo. Their angles face into the plaza.
function addresses(period) {
  const bench = [
    [-4.45, -2.1, 0.98],
    [-4.4, 2.1, 2.16],
    [2.9, -4.4, -0.53],
    [4.16, 2.24, -2.12],
  ];
  const [mx, mz] = [
    [-7, 0],
    [0, -7.45],
    [-5, 13.35],
    [0, -4.33],
  ][period];
  const [fx, fz] = [
    [10, -7.83],
    [-4, 13.25],
    [11, 0.02],
    [10, -7.83],
  ][period];
  const [lx, lz] = [
    [-6, 13],
    [5.85, 4.33],
    [-7, 0.09],
    [5.85, 4.33],
  ][period];
  const [dx, dz] = [
    [-2, 8],
    [7, 0.08],
    [-3, -7.35],
    [-1.3, 9],
  ][period];
  return {
    elote: [
      [4.72, 4.14],
      [10.78, 7.52],
      [5.18, 4.4],
      [-7.74, 0.28],
    ][period],
    tamal: [
      [-5.46, 5.09],
      [-7.26, 0.28],
      [-8.89, 13.32],
      [9.18, 7.39],
    ][period],
    guitar: [mx - 1.26, mz + 0.29, 0.24],
    trumpet: [mx, mz],
    violin: [mx + 1.26, mz + 0.29, -0.24],
    keeper: [fx - 1.62, fz, 0.97],
    striker: [fx + 1.62, fz, -0.97],
    caller: [lx - 0.81, lz, 0.61],
    player: [lx + 0.81, lz, -0.61],
    knitter: bench[period % 2 ? 0 : 2],
    singer: bench[period % 2 ? 2 : 0],
    dog0: [dx, dz],
    dog1: [dx - 0.79, dz + 0.6],
    dog2: [dx + 0.73, dz + 0.78],
  };
}

// Animate just the fabric or bell vertices inside existing merged island meshes.
// Never mutate the cached island shared with later visits.
function movingTrim(ctx, name, factor) {
  const node = ctx.world.getObjectByName(name);
  if (!node?.isMesh || ctx.reduce) return;
  const original = node.geometry,
    geo = original.clone();
  const src = original.attributes.position,
    pos = geo.attributes.position,
    affected = [];
  for (let i = 0; i < src.count; i++) {
    const x = src.getX(i),
      y = src.getY(i),
      z = src.getZ(i);
    const w = factor(x, y, z);
    if (w) affected.push([i, w * Math.cos(0.64 * x), w * Math.sin(0.64 * x)]);
  }
  node.geometry = geo;
  return {
    move(t, power) {
      const a = power * Math.sin(t),
        b = power * Math.cos(t);
      for (const [i, ca, sa] of affected) pos.setZ(i, src.getZ(i) + a * ca + b * sa);
      pos.needsUpdate = true;
    },
    dispose() {
      node.geometry = original;
      geo.dispose();
    },
  };
}

function festival(ctx, model, add, speak) {
  const { world, player, reduce } = ctx;
  const chapel = world.getObjectByName("chunk_catedral"),
    paper = world.getObjectByName("chunk_papel");
  const bell = movingTrim(ctx, "chunk_catedral", (x, y, z) =>
    Math.abs(Math.abs(x) - 3.31) < 0.68 && Math.abs(z + 11.32) < 0.66 && y > 5.84 && y < 7.5 ? 7.5 - y : 0,
  );
  // Weight by distance below each sagging cord in village_es.bunting.
  // Keep the pennants attached to the cords and the posts stationary.
  const flags = movingTrim(ctx, "chunk_papel", (x, y, z) => {
    if (y < 2.2 || y >= 4) return 0;
    const d = Math.abs(x);
    const u =
      z > 10
        ? (d - 4.6) / 5.05
        : z > 3
          ? (d - 4.52) / 7.22
          : z > -3
            ? (d - 12.5) / 6.7
            : d < 4
              ? (x + 3.68) / 7.36
              : (d - 5.55) / 7.63;
    if (u < 0 || u > 1) return 0;
    const height = 4 - 3.45 * u * (1 - u) - y;
    return height > 0.04 ? height : 0;
  });
  let autoRing = false;
  let hour = Math.floor(ctx.timeOfDay().hour),
    chimes = 0,
    timer = 0,
    gust = 0,
    wind = 0;
  function ring(count, auto = false) {
    chimes = count;
    timer = 0;
    autoRing = auto;
  }
  if (chapel)
    ctx.tap(chapel, (hit) => {
      if (hit && hit.point.y < 3.8) return false;
      ring(2);
      anchor.position.copy(hit?.point || chapel.position);
      anchor.userData.lifeHeight = 0.2;
      speak(anchor, "¡Tan, tan! Son las campanas.|Ding, dong! The church bells.");
    });
  if (paper)
    ctx.tap(paper, (hit) => {
      gust = 2.2;
      ctx.sound("pop");
      // The batched flags have their origin at the plaza, so anchor at the tapped string.
      anchor.position.copy(hit?.point || paper.position);
      anchor.userData.lifeHeight = 0.3;
      speak(anchor, "¡Mira cómo baila el papel picado!|Look at the paper banners dance!");
    });
  const anchor = add(new Group());
  const post = add(model("post"), 3.64, 0, -0.14);
  const star = add(model("pinata"), 2.71, 2.69, -0.14);
  star.userData.lifeHeight = 0.24;
  const confetti = new InstancedMesh(new BoxGeometry(0.081, 0.123, 0.048), new MeshLambertMaterial(), 30);
  confetti.frustumCulled = false;
  confetti.visible = false;
  add(confetti, 2.71, 1.51, -0.14);
  for (let i = 0; i < confetti.count; i++) confetti.setColorAt(i, new Color(paint[i % paint.length]));
  const mote = new Object3D();
  let hits = 0,
    swing = 0,
    burst = 0;
  function whack() {
    if (burst > 0 || ctx.paused) return;
    hits++;
    swing = 1;
    ctx.sound(hits === 3 ? "success" : "pop");
    if (hits === 3) {
      hits = 0;
      burst = 1.5;
    }
    speak(
      star,
      ["¡Lluvia de dulces!|A shower of candy!", "¡Dale! Faltan dos.|Hit it! Two more.", "¡Una vez más!|One more time!"][
        hits
      ],
    );
  }
  ctx.tap(star, whack, "Piñata", { height: 0.2, range: 3.7 });
  ctx.tap(post, whack);
  function tick(dt, t) {
    const next = Math.floor(ctx.timeOfDay().hour);
    if (next !== hour) {
      hour = next;
      if (Math.hypot(player.position.x, player.position.z + 11) < 26 && !ctx.busy) ring(hour % 12 || 12, true);
    }
    if (chimes || timer > 0) {
      timer -= dt;
      if (timer <= 0 && chimes) {
        chimes--;
        timer = 1.05;
        // The shared Spanish ambience schedules the hourly audio itself.
        if (!autoRing || window.POCO_LIFE_SOUND?.island !== "es") ctx.sound("church_bell");
      }
      bell?.move(13 * t, Math.max(0, timer) * 0.29);
    }
    gust = Math.max(0, gust - dt);
    if (flags && t > wind && Math.abs(player.position.z) < 24) {
      wind = t + 0.067;
      flags.move(t * 2.5, 0.15 + gust * 0.14);
    }
    if (reduce) {
      burst = Math.max(0, burst - dt);
      return;
    }
    if (distance(star.position, player.position) < 14 || swing || burst) {
      swing = Math.max(0, swing - dt);
      star.rotation.z = 0.075 * Math.sin(t * 2) + 0.66 * swing * Math.sin((1 - swing) * 13);
      star.rotation.y = 0.22 * Math.sin(t * 1.7) + swing * 2;
      if (burst > 0) {
        burst = Math.max(0, burst - dt);
        star.scale.setScalar(Math.max(0.01, 1 - burst * 2.8));
        confetti.visible = burst > 0;
        const u = 1.5 - burst;
        for (let i = 0; i < confetti.count; i++) {
          const a = i * 2.4,
            d = (0.72 + (i % 5) * 0.23) * u;
          mote.position.set(Math.sin(a) * d, Math.max(-1.39, u * (2 + (i % 6) * 0.44 - 5 * u)), Math.cos(a) * d);
          mote.rotation.set(5 * u, a, 7 * u);
          mote.scale.setScalar(Math.min(1, burst * 4));
          mote.updateMatrix();
          confetti.setMatrixAt(i, mote.matrix);
        }
        confetti.instanceMatrix.needsUpdate = true;
      }
    }
  }
  return {
    tick,
    dispose() {
      flags?.dispose();
      bell?.dispose();
      confetti.dispose();
      confetti.geometry.dispose();
      confetti.material.dispose();
    },
  };
}

function canal(ctx, model, add, speak, greet) {
  const { player, pet, world } = ctx;
  // Berth 1 belongs to the separate named-boat excursion in rides.js.
  const boats = [0, 2, 3].map((i) => world.getObjectByName("idle_trajinera_" + i));
  // Travel only in open stretches of canal. The three low bridges are solid.
  const reaches = [
    [-19.68, -14.93],
    [5.93, 9.06],
    [16.93, 19.64],
  ];
  const skipper = add(model("boatman"));
  skipper.scale.setScalar(0.82);
  skipper.userData.lifeHeight = 1.67;

  const home = () => boats[[0, 1, 2, 1][periods(ctx.timeOfDay().hour)]];
  let ride,
    current = home();
  function finish() {
    if (!ride) return;
    const { boat, start, at, petAt, yaw, petYaw, petSize, release } = ride;
    boat.position.copy(start);
    boat.rotation.y = ride.heading;
    player.position.copy(at);
    player.rotation.y = yaw;
    pet.position.copy(petAt);
    pet.rotation.y = petYaw;
    pet.scale.copy(petSize);
    ride = null;
    release();
  }
  function invite(boat) {
    if (ride || ctx.paused) return;
    current = boat;
    const text = greet("boatman", skipper);
    ctx.card(
      `<h3>Chuy · Trajinera</h3><p>${text}</p>
      <button class="isl-btn" data-action="ride">Dar un paseo · Take a ride</button>
      <button class="isl-btn" data-action="tour">${ctx.two("The long tour on the boat with your name", "El paseo largo en la trajinera con tu nombre")}</button>`,
      {
        // One boat system: the named trajinera's long tour belongs to rides.js; Chuy hands it over.
        tour(_, dialog) {
          dialog.close();
          dispatchEvent(new CustomEvent("poco:ride", { detail: { kind: "trajinera" } }));
        },
        ride(_, dialog) {
          const release = ctx.pause();
          ride = {
            boat,
            release,
            start: boat.position.clone(),
            heading: boat.rotation.y,
            at: player.position.clone(),
            petAt: pet.position.clone(),
            yaw: player.rotation.y,
            petYaw: pet.rotation.y,
            petSize: pet.scale.clone(),
            elapsed: 0,
          };
          // Seat the companion below the canopy, then restore its exact scale ashore.
          pet.scale.multiplyScalar(0.52);
          dialog.close();
          ctx.sound("splash");
        },
      },
    );
  }
  for (const boat of boats) ctx.tap(boat, () => invite(boat));
  ctx.tap(skipper, () => invite(current), "Chuy", { height: 1.69, range: 4.2 });
  let period = periods(ctx.timeOfDay().hour);
  function tick(dt, t) {
    const next = periods(ctx.timeOfDay().hour);
    if (!ride && next !== period) {
      period = next;
      current = home();
    }
    const b = current;
    if (ride && ctx.busy) finish();
    if (ride) {
      ride.elapsed += dt;
      const u = Math.min(1, ride.elapsed / 8),
        [left, right] = reaches[boats.indexOf(b)];
      const start = ride.start.x,
        points = [start, right, left, start];
      const i = Math.min(2, Math.floor(u * 3)),
        f = 0.5 - 0.5 * Math.cos((3 * u - i) * Math.PI);
      const x = points[i] + (points[i + 1] - points[i]) * f;
      b.position.set(x, 0.068 + 0.025 * Math.sin(t * 3), 17.15 - 0.55 * Math.sin(0.23 * x + 0.33));
      b.rotation.y = 0.075 * Math.cos(0.23 * x + 0.33);
      player.position.set(1.8, 0.264, 0).applyQuaternion(b.quaternion).add(b.position);
      player.rotation.y = b.rotation.y - 0.14;
      pet.position.set(0.32, 0.54, 0.53).applyQuaternion(b.quaternion).add(b.position);
      pet.rotation.y = b.rotation.y;
      if (u === 1) {
        finish();
        speak(skipper, "¡Llegamos! Gracias por venir.|We’re back! Thanks for coming.");
      }
    }
    // The scenery culler can return null for a distant boat. Three only
    // skips rendering when visible is literally false.
    skipper.visible = !!b.visible && distance(b.position, player.position) < 19;
    if (!skipper.visible) return;
    skipper.position.set(-1.81, 0.261, 0.02).applyQuaternion(b.quaternion).add(b.position);
    skipper.rotation.y = b.rotation.y + 0.55;
    skipper.rotation.z = ctx.reduce ? 0 : 0.047 * Math.sin(t * 3);
  }
  return { tick, dispose: finish };
}

// Four bars of a little original call and response. Schedule on the audio clock
// so even a slow frame cannot stretch the rhythm. No radio/station changes.
function serenade(ctx) {
  let audio,
    output,
    end = 0,
    stopTime = 0;
  const mix = () => {
    const sound = window.POCO_LIFE_SOUND;
    return document.hidden || sound?.muted?.() || window.POCO_APP?.S?.settings?.sound === false
      ? 0
      : (sound?.volume?.("effects") ?? 0.7);
  };
  function play(t) {
    end = t + 5.28;
    if (!mix()) return;
    if (!window.AudioContext) return ctx.sound("fanfare");
    audio ||= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    output?.disconnect();
    output = audio.createGain();
    output.gain.value = mix();
    output.connect(audio.destination);
    const start = audio.currentTime + 0.025;
    stopTime = start + 5.5;
    function note(step, key, duration, type, volume) {
      const osc = audio.createOscillator(),
        env = audio.createGain();
      const on = start + step * 0.22,
        off = on + duration;
      osc.type = type;
      osc.frequency.value = 440 * 2 ** ((key - 69) / 12);
      env.gain.setValueAtTime(0.0001, on);
      env.gain.exponentialRampToValueAtTime(volume, on + 0.019);
      env.gain.exponentialRampToValueAtTime(0.0001, off);
      osc.connect(env).connect(output);
      osc.start(on);
      osc.stop(off + 0.01);
    }
    const melody = [72, 76, 79, 76, 74, 72, 74, 77, 81, 79, 77, 74, 71, 74, 77, 79, 83, 79, 84, 79, 76, 72];
    melody.forEach((key, i) => {
      const lead = i % 12 < 6;
      note(i, key, i === 21 ? 0.61 : 0.29, lead ? "triangle" : "sine", 0.094);
      note(i, key + 12, 0.22, "sine", lead ? 0.026 : 0.014);
    });
    [48, 53, 43, 48].forEach((key, i) => {
      for (const beat of [0, 2, 4]) {
        note(6 * i + beat, key + (beat ? 12 : 0), 0.36, "triangle", 0.079);
        note(6 * i + beat + 0.055, key + (beat ? 19 : 7), 0.26, "triangle", 0.041);
      }
    });
  }
  return {
    play,
    active(t) {
      if (output && audio) {
        output.gain.value = mix();
        if (audio.currentTime > stopTime) {
          output.disconnect();
          output = null;
        }
      }
      return t < end;
    },
    dispose() {
      output?.disconnect();
      audio?.close().catch(() => {});
    },
  };
}

export async function install(ctx) {
  if (ctx.island !== "es") return;
  const asset = await ctx.load("life/es-folk.glb");
  if (ctx.signal.aborted) return;
  const { player, reduce } = ctx;
  const material = new MeshLambertMaterial({ vertexColors: true });
  const owned = new Group();
  owned.name = "es_folk";
  ctx.root.add(owned);
  function model(key) {
    const part = asset.scene.getObjectByName(key).clone();
    part.name = "es_" + key;
    part.material = material;
    return part;
  }
  function add(obj, x = 0, y = 0, z = 0) {
    owned.add(obj);
    obj.position.set(x, y, z);
    return obj;
  }
  function text(line) {
    const [es, en] = line.split("|");
    return ctx.lang === "bi" ? ctx.two(en, es) : es + " · " + en;
  }
  const speak = (who, line) => ctx.say(who, text(line), 3900);
  const folks = {},
    turns = {},
    jumps = {},
    homes = addresses(periods(ctx.timeOfDay().hour));
  let now = 0,
    period = periods(ctx.timeOfDay().hour),
    reply,
    banter = 11,
    walkPack = 4,
    circuit = 0;
  const friendship = window.POCO_LIFE_NPC;
  const roles = {
    elote: "Elotero|Corn vendor",
    tamal: "Tamalera|Tamal vendor",
    guitar: "Vihuelista|Vihuela player",
    trumpet: "Trompetista|Trumpeter",
    violin: "Violinista|Violinist",
    keeper: "Portero|Goalkeeper",
    striker: "Delantera|Striker",
    caller: "Cantor de lotería|Lotería caller",
    player: "Jugadora de lotería|Lotería player",
    knitter: "Tejedora|Knitter",
    singer: "Cantante|Singer",
    boatman: "Trajinero|Boatman",
  };
  for (const [id, role] of Object.entries(roles)) {
    const [es, en] = role.split("|");
    const [name, ...lines] = neighbors[id];
    const topics = {};
    lines.forEach((line, i) => {
      const [es, en] = line.split("|"),
        topic = ["morning", "afternoon", "evening", "night"][i] || "greeting";
      (topics[topic] ||= []).push({ en, es });
    });
    friendship?.register({
      id: "es_" + id,
      name,
      role: { es, en },
      island: "es",
      lines: topics,
      personality: band.includes(id) ? "cheerful" : id === "knitter" ? "calm" : "curious",
    });
  }

  const BUSY = ["boatman", "caller", "player", "elote", "tamal"];
  function greet(id, who = folks[id]) {
    const [name, ...lines] = neighbors[id],
      count = turns[id] || 0;
    turns[id] = count + 1;
    // Start with a clock-specific greeting. Keep the other hours' greetings
    // out of the rotation so nobody serves breakfast on a moonlit stroll.
    const turn = count % (lines.length - 3);
    const line = lines[turn === 0 ? period : turn + 3];
    jumps[id] = now + 0.58;
    if (replies[id]) reply = { at: now + 2.75, pair: replies[id] };
    // Villagers talk through the shared friendship system (life/npc.js): hearts, gifts, their card, or a waiting quest.
    // Busy hands (the boatman, the lotería table, the food carts) keep their own card and only chat.
    if (roles[id] && friendship) return chat(ctx, who, "es_" + id, { prefix: name + " · ", ms: 3850, fallback: text(line), card: !BUSY.includes(id) }).text;
    ctx.say(who, name + " · " + text(line), 3850);
    return text(line);
  }

  const music = serenade(ctx);
  const ball = add(model("balon")),
    board = add(model("loteria"));
  const carts = { elote: add(model("corn_cart")), tamal: add(model("steamer")) };
  let kick = 0,
    call = 0;
  function loteria() {
    if (ctx.paused) return;
    const puzzle = [
      ["Me ves de día y doy calor.|You see me by day. I give warmth.", "El sol"],
      ["Tengo espinas y crezco en el cerro.|I have spines and grow on the hill.", "El nopal"],
      ["Sueno en lo alto de la torre.|I ring high up in the tower.", "La campana"],
      ["Tengo cuerdas y acompaño al mariachi.|My strings play with the mariachi.", "La vihuela"],
    ];
    const [clue, correct] = puzzle[call % 4];
    const actions = {};
    const buttons = puzzle.map(([, label], i) => {
      actions["pick" + i] = (b, dialog) => {
        if (label !== correct) {
          b.disabled = true;
          b.style.opacity = ".45";
          ctx.sound("pluck");
          dialog.querySelector("[role=status]").textContent = text("¡Casi! Prueba otra vez.|Almost! Try again.");
        } else {
          call++;
          dialog.close();
          ctx.sound("success");
          jumps.player = now + 0.6;
          speak(folks.player, "¡Lotería! ¡Le atinaste!|Lotería! You got it!");
        }
      };
      return `<button class="isl-btn" data-action="pick${i}">${label}</button>`;
    });
    ctx.card(
      `<h3>Lotería</h3><p>${text(clue)}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${buttons.join("")}</div><p role="status"></p>`,
      actions,
    );
  }
  function volley() {
    kick = now + 1.5;
    jumps.striker = now + 0.54;
    ctx.sound("ball");
  }
  ctx.tap(ball, () => {
    volley();
    speak(folks.striker, "¡Golazo!|What a goal!");
  });
  ctx.tap(board, loteria);
  for (const [id, cart] of Object.entries(carts))
    ctx.tap(cart, () => {
      if (ctx.paused) return;
      const corn = id === "elote";
      const choices = corn
        ? ["Con todo|With everything", "Sin chile|No chile"]
        : ["De salsa verde|Green salsa", "De dulce|Sweet"];
      const serve = (button, box) => {
        box.close();
        ctx.sound("eat");
        jumps[id] = now + 0.6;
        const choice = Number(button.dataset.action === "serve1");
        const [es, en] = choices[choice].split("|");
        speak(folks[id], es + ". ¡Provechito!|" + en + ". Enjoy your free sample!");
      };
      ctx.card(
        `<h3>${neighbors[id][0]} · ${corn ? "Elotes" : "Tamales"}</h3>
      <p>${greet(id)}</p><div style="display:flex;gap:8px">
      ${choices.map((s, i) => `<button class="isl-btn" data-action="serve${i}">${text(s)}</button>`).join("")}</div>`,
        { serve0: serve, serve1: serve },
      );
    });
  function react(id) {
    if (ctx.paused) return;
    greet(id);
    if (band.includes(id)) music.play(now);
    else if (dogs.includes(id)) {
      ctx.sound("dog_bark");
      const p = player.position;
      if (distance(p, folks[id].position) < 9) folks[id].walk([p.x + 0.74, p.z + 0.54], { speed: 2.9 });
    } else if (id === "keeper" || id === "striker") volley();
    else if (id === "caller" || id === "player") loteria();
    else ctx.sound("talk");
  }

  function stand([x, z, yaw = 0], seated = false) {
    if (seated || ctx.clear(x, z)) return [x, z, yaw];
    for (let r = 0.29; r < 2; r += 0.29)
      for (let i = 0; i < 12; i++) {
        const u = x + r * Math.cos(i * 0.524),
          v = z + r * Math.sin(i * 0.524);
        if (ctx.clear(u, v)) return [u, v, yaw];
      }
    return [x, z, yaw];
  }
  const seated = (id) => id === "knitter" || id === "singer";
  const kids = ["keeper", "striker", "player", "caller"];
  const people = Object.keys(homes);
  for (const id of people) {
    const dog = dogs.includes(id),
      [x, z, yaw] = stand(homes[id], seated(id));
    const size = kids.includes(id) ? 0.78 : seated(id) ? 0.95 : dog ? [1, 0.9, 0.83][dogs.indexOf(id)] : 1;
    const body = model(id);
    body.name = "es_body_" + id;
    body.scale.setScalar(size);
    const npc = ctx.npc(body, {
      id: "es_" + id,
      name: neighbors[id][0],
      label: dog || id === "trumpet" || carts[id] ? neighbors[id][0] : "",
      range: dog ? 1.67 : 2.3,
      at: [x, z],
      yaw,
      height: dog ? 0.62 : kids.includes(id) ? 1.1 : 1.53,
      onTap: () => react(id),
    });
    npc.position.y = seated(id) ? 0.118 : 0.047;
    folks[id] = npc;
  }
  questMarkers(ctx, people.filter((id) => roles[id] && !BUSY.includes(id)).map((id) => ({ id: "es_" + id, object: folks[id], height: kids.includes(id) ? 1.15 : seated(id) ? 1.45 : 1.6 })));
  // One batch of contact shadows. No second pass through the shadow camera.
  const disks = add(
    new InstancedMesh(
      new CircleGeometry(1, 12),
      new MeshBasicMaterial({ color: 0x6c4134, transparent: true, opacity: 0.22, depthWrite: false }),
      people.length + 3,
    ),
  );
  const spot = new Object3D();
  spot.rotation.x = -Math.PI / 2;
  disks.frustumCulled = false;
  function contact(obj, w, d) {
    spot.position.set(obj.position.x, 0.063, obj.position.z);
    spot.scale.set(w, d, 1);
    spot.updateMatrix();
    disks.setMatrixAt(disks.count++, spot.matrix);
  }

  const guitar = model("vihuela"),
    horn = model("horn"),
    fiddle = model("fiddle"),
    bow = model("bow");
  folks.guitar.children[0].add(guitar);
  guitar.position.set(0, 0.636, 0.318);
  folks.trumpet.children[0].add(horn);
  horn.position.set(0.168, 0.728, 0.338);
  folks.violin.children[0].add(fiddle, bow);
  fiddle.position.set(-0.028, 0.758, 0.305);
  bow.position.set(0.037, 0.727, 0.389);
  const party = festival(ctx, model, add, speak);
  const boats = canal(ctx, model, add, speak, greet);

  function routine(next) {
    period = next;
    const places = addresses(period);
    for (const id of people) {
      const [x, z, yaw] = stand(places[id], seated(id)),
        npc = folks[id];
      turns[id] = 0;
      npc.stop();
      if (seated(id) || distance(player.position, npc.position) > 16) {
        npc.position.set(x, npc.position.y, z);
        npc.rotation.y = yaw;
      } else
        npc.walk([x, z], {
          speed: dogs.includes(id) ? 2.6 : 1.64,
          onArrive() {
            npc.rotation.y = yaw;
          },
        });
      homes[id] = places[id];
    }
  }
  function tick(dt, t) {
    now = t;
    const next = periods(ctx.timeOfDay().hour);
    if (period !== next) routine(next);
    party.tick(dt, t);
    boats.tick(dt, t);
    const playing = music.active(t);
    const p = player.position;
    disks.count = 0;
    for (const id of people) {
      const npc = folks[id],
        dog = dogs.includes(id);
      npc.visible = distance(p, npc.position) < (dog ? 12 : 15);
      if (!npc.visible) continue;
      if (!seated(id)) contact(npc, dog ? 0.243 : kids.includes(id) ? 0.283 : 0.359, dog ? 0.258 : 0.212);
      if (reduce) continue;
      const body = npc.children[0],
        jump = Math.max(0, (jumps[id] || 0) - t);
      const close = distance(p, npc.position) < 2.45;
      const look = close && !npc.walking && !seated(id) && !band.includes(id);
      const yaw = look ? Math.atan2(p.x - npc.position.x, p.z - npc.position.z) - npc.rotation.y : 0;
      body.rotation.y += Math.sin(yaw - body.rotation.y) * Math.min(1, dt * 5);
      body.rotation.z = jump
        ? 0.16 * Math.sin(jump * 12)
        : dog
          ? 0.088 * Math.sin(t * 8)
          : npc.walking
            ? 0.058 * Math.sin(t * 9)
            : 0;
      if (jump) body.position.y += Math.sin(jump * 5.33) * (seated(id) ? 0.052 : 0.18);
    }
    for (const [id, cart] of Object.entries(carts)) {
      const vendor = folks[id];
      cart.visible = vendor.visible;
      cart.position.copy(vendor.position);
      cart.rotation.y = vendor.rotation.y;
      cart.translateX(0.999);
      if (cart.visible) contact(cart, 0.649, 0.389);
    }
    if (!reduce && band.some((id) => folks[id].visible)) {
      const beat = playing ? Math.sin(t * 14.28) : 0;
      guitar.rotation.z = 0.27 + 0.152 * beat;
      fiddle.rotation.z = 0.19 - 0.105 * beat;
      horn.rotation.z = playing ? 0.19 + 0.079 * beat : -0.2;
      horn.rotation.y = -0.89;
      horn.position.y = playing ? 0.912 : 0.713;
      bow.rotation.z = -0.26 + 0.19 * beat;
      bow.position.y = 0.727 + 0.19 * beat;
    }
    board.visible = folks.caller.visible && !folks.caller.walking && !folks.player.walking;
    if (board.visible) board.position.lerpVectors(folks.caller.position, folks.player.position, 0.5).z += 0.28;
    const a = folks.keeper,
      b = folks.striker;
    ball.visible = a.visible && !a.walking && !b.walking;
    if (ball.visible) {
      const active = kick > t;
      const f = reduce ? 0.5 : 0.5 + 0.372 * Math.cos(active ? (kick - t) * 8.38 : t * 1.87);
      ball.position.lerpVectors(a.position, b.position, f);
      ball.position.z += 0.218;
      ball.position.y = 0.26 + (active && !reduce ? 0.86 : 0.19) * (1 - ((f - 0.5) / 0.372) ** 2);
      ball.rotation.z = -f * 10;
      contact(ball, 0.214, 0.136);
    }
    disks.instanceMatrix.needsUpdate = true;
    if (!ctx.paused && !ctx.busy && !reduce && t > walkPack && dogs.some((id) => folks[id].visible)) {
      walkPack = t + 6;
      circuit++;
      for (const [i, id] of dogs.entries()) {
        const [x, z] = homes[id],
          angle = circuit * 1.6 + i * 0.44;
        const [u, v] = stand([x + Math.cos(angle) * 2.49, z + Math.sin(angle) * 1.45]);
        folks[id].walk([u, v], { speed: 1.45 + i * 0.27 });
      }
    }
    if (ctx.busy || ctx.paused) return;
    if (reply && t > reply.at) {
      const [id, line] = reply.pair;
      if (distance(folks[id].position, p) < 8) speak(folks[id], line);
      reply = null;
    }
    if (t > banter && !reply) {
      banter = t + 24;
      const near = people.find((id) => replies[id] && distance(p, folks[id].position) < 4.8);
      if (near) {
        speak(folks[near], neighbors[near][1 + period]);
        reply = { at: t + 3, pair: replies[near] };
      }
    }
  }
  tick(0, 0);
  return {
    tick,
    dispose() {
      boats.dispose();
      party.dispose();
      music.dispose();
      disks.dispose();
      disks.geometry.dispose();
      disks.material.dispose();
      owned.removeFromParent();
      material.dispose();
    },
  };
}
