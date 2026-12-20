import { MeshLambertMaterial, Vector3 } from "three";
import { stories } from "./en-lines.js";
import { chat, questMarkers } from "./npc.js";

// Village coordinates, in walking order. Each column is a morning, afternoon
// or after-dark round. The clock, rather than elapsed play time, sets the shift.
const oven = [4.82, -5.29],
  clock = [-5.25, -5.32],
  market = [12.5, 9.12],
  quay = [2, 27.5];
const square = [-1.82, -1.9],
  west = [-14, 0],
  east = [14, 0],
  pier = [2.46, 31.36];
const routes = {
  Bun: [
    [oven, [5.28, -5.08]],
    [oven, [4, -2.4], [3, 0], [7, 0]],
    [
      [6, -5.35],
      [3, -2],
      [4.8, -5.37],
    ],
  ],
  Dash: [
    [clock, [0, -10], [0, -15.9], [8, -16], east],
    [[-5, 0.65], clock, oven, east, market, [0, 10], west],
    [[-3.87, 1], west, [-14, -9], clock, [0, -5], oven],
  ],
  Pip: [
    [
      [1, -2],
      [3, 1],
      [1, 3.22],
      [-1.52, 0.49],
    ],
    [
      [1, 3.22],
      [-1.52, 0.49],
      [1, -2],
      [3, 1],
    ],
    [
      [-6, 9],
      [-1, 9],
      [0, 6.53],
    ],
  ],
  Dot: [
    [
      [3, 1],
      [1, 3.22],
      [-1.52, 0.49],
      [1, -2],
    ],
    [
      [-1.52, 0.49],
      [1, -2],
      [3, 1],
      [1, 3.22],
    ],
    [
      [-4, 9],
      [0, 6.53],
      [0, 9.5],
    ],
  ],
  Skiff: [
    [pier, [2.46, 30.71]],
    [pier, [2.46, 30.42]],
    [pier, [2.46, 30.27]],
  ],
  Lyric: [
    [square, [1.58, -1.6]],
    [square, [-0.45, -3.48]],
    [[1.75, -0.07], square],
  ],
  Fern: [
    [-3.2, -2.28],
    [-3.76, 5.32],
    [-4.42, 2.14],
  ].map((p, i) => [p, i === 1 ? [3.1, 5.46] : [-2.31, -3.74], [-1.1, -6.7]]),
  Kite: [
    [
      [-7, 23],
      [-12, 22],
      [2, 23],
    ],
    [
      [3.7, 23],
      [10, 23],
      [14.7, 19],
    ],
    [
      [7, 22.6],
      [2, 20.7],
      [2, 23],
    ],
  ],
  Wick: [
    [[-10, 22.88], [-6, 23], quay],
    [[-9.1, 22.87], [-6, 23], quay],
    [
      [-1.2, 2.76],
      [0, 10],
      [2, 17],
      [-6, 23],
      [-10, 22.87],
    ],
  ],
  Dab: [
    [
      [-9.49, -8.56],
      [-13, -9],
    ],
    [
      [16.45, -3.46],
      [14, -7.38],
    ],
    [
      [-3.37, -5.08],
      [0, -4],
      [-1, -2],
    ],
  ],
};
const chats = [
  [
    "Pearl",
    "Oak",
    ["Did you bring the seeds?", "¿Trajiste las semillas?"],
    ["Check your other pocket, dear.", "Busca en tu otra bolsa, cariño."],
  ],
  ["Pip", "Dot", ["Tag! You’re it!", "¡Ahora tú las traes!"], ["Only if you catch me!", "¡Solo si me atrapas!"]],
  [
    "Dash",
    "Bun",
    ["Any mail for me? Just kidding!", "¿Hay correo para mí? ¡Es broma!"],
    ["Just a roll with your name on it.", "Solo un pan con tu nombre."],
  ],
  [
    "Lyric",
    "Dash",
    ["One more song before you go?", "¿Otra canción antes de que te vayas?"],
    ["Play the one about the missing stamp!", "¡Toca la de la estampilla perdida!"],
  ],
  [
    "Skiff",
    "Wick",
    ["How many boats are out?", "¿Cuántos barcos faltan?"],
    ["One little blue sail left.", "Solo falta una velita azul."],
  ],
  [
    "Dab",
    "Lyric",
    ["Could you play something blue?", "¿Podrías tocar algo azul?"],
    ["Sky blue or deep sea blue?", "¿Azul cielo o azul marino?"],
  ],
];
const shift = (clock) => (clock.isNight ? 2 : clock.hour < 12 ? 0 : 1);
const seats = ["Pearl", "Oak"];
const kids = ["Pip", "Dot"];
const seatFor = (name, period) => [
  [-21, 21, 10][period] + (name === "Pearl" ? -0.536 : 0.536),
  [-2.57, -2.57, 14.1][period],
];
const routeFor = (name, period) => (seats.includes(name) ? [seatFor(name, period)] : routes[name][period]);
const distance = (a, b) => a.position.distanceTo(b.position);
const face = (a, b) => Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);

export async function install(ctx) {
  if (ctx.island !== "en") return;
  const { scene } = await ctx.load("life/en-folk.glb");
  if (ctx.signal.aborted) return;
  const { player, two, reduce } = ctx;
  const material = new MeshLambertMaterial({ vertexColors: true });
  function clone(name) {
    const model = scene.getObjectByName(name).clone();
    model.traverse((o) => {
      if (o.isMesh) o.material = material;
    });
    return model;
  }
  let period = shift(ctx.timeOfDay()),
    time = 0,
    nextChat = 6,
    reply,
    chatIndex = 0,
    talking,
    follower;
  const people = {},
    birds = [],
    target = new Vector3();
  const tray = clone("Tray");
  tray.position.set(6.35, 0.03, -5.4);
  ctx.root.add(tray);
  ctx.tap(tray, () => talk(people.Bun));
  const homePoint = ([x, z]) => {
    // Keep routing robust if a future neighbourhood edit moves a collider.
    if (ctx.clear(x, z)) return [x, z];
    for (let r = 0.3; r < 3; r += 0.3)
      for (let j = 0; j < 12; j++) {
        const a = x + r * Math.cos((j * Math.PI) / 6),
          b = z + r * Math.sin((j * Math.PI) / 6);
        if (ctx.clear(a, b)) return [a, b];
      }
    return [0, 0];
  };
  function talk(c) {
    const { name, body, lines } = c;
    if (talking) talking();
    reply = null;
    nextChat = time + 7;
    c.wave = time + 1.8;
    c.wait = time + 4;
    body.stop();
    if (!c.seated) body.rotation.y = name === "Skiff" ? 0.65 : face(body, player);
    const line = lines[c.count === 0 ? period + 1 : 4 + ((c.count - 1) % 3)];
    c.count = (c.count + 1) % 4;
    const job = two(...lines[0]);
    // Friendship, gifts and quests (life/npc.js, life/quests.js): the line comes from the shared villager system, which
    // knows this neighbour's own story lines (registered below); a waiting quest opens its card.
    talking = chat(ctx, body, c.id, { prefix: name + " · " + job + "\n", ms: 4300, fallback: two(...line) }).dismiss;
    if (name === "Lyric") ctx.sound("guitar");
    if (c.seated) c.feed = time;
    if (!c.seated && name !== "Skiff" && name !== "Bun") {
      follower = c;
      c.until = time + 7.4;
      c.nextStep = time + 1.45;
    }
    // Let dialogue, quest and friendship modules attach without taking over a second tap target.
    window.dispatchEvent(
      new CustomEvent("poco:npc-talk", { detail: { id: body.name, name, job, island: "en", object: body } }),
    );
  }
  for (const [name, lines] of Object.entries(stories)) {
    const kid = kids.includes(name),
      seated = seats.includes(name),
      model = clone(name);
    const c = (people[name] = {
      name,
      lines,
      kid,
      seated,
      model,
      arm: model.getObjectByName(name + "_anim"),
      path: routeFor(name, period),
      index: 0,
      count: 0,
      wave: 0,
      feed: -10,
      near: false,
      wait: kid ? 1.5 : name === "Dash" ? 2 : name === "Bun" ? 8 : 11 + Math.random() * 8,
    });
    const id = (c.id = "en-" + name.toLowerCase());
    const pair = ([en, es]) => ({ en, es });
    window.POCO_LIFE_NPC?.register({
      id, name, island: "en", role: pair(lines[0]),
      personality: kid ? "cheerful" : seated ? "calm" : name === "Dash" ? "curious" : "cheerful",
      lines: { morning: [pair(lines[1])], afternoon: [pair(lines[2])], evening: [pair(lines[3])], night: [pair(lines[3])], greeting: lines.slice(4).map(pair) },
    });
    const body = (c.body = ctx.npc(model, {
      id,
      name,
      at: seated ? c.path[0] : homePoint(c.path[0]),
      height: kid ? 1.67 : 2.17,
      range: kid ? 3.1 : 4.5,
      onTap: () => talk(c),
    }));
    body.userData.npc = { id, name, job: two(...lines[0]) };
    if (kid) body.scale.setScalar(0.745);
    if (seated) body.position.y = 0.278;
    body.rotation.y = name === "Skiff" ? 1.12 : seated ? (name === "Oak" ? -0.19 : 0.19) : 0;
  }
  questMarkers(ctx, Object.values(people).map((c) => ({ id: c.id, object: c.body, height: 2.1 })));
  for (let i = 0; i < 3; i++) {
    const bird = clone("Crumb");
    birds.push(bird);
    ctx.root.add(bird);
    ctx.tap(bird, () => {
      people.Pearl.feed = time;
      ctx.say(bird, two("Coo!", "¡Currú!"), 1450);
    });
  }
  function chatter() {
    if (reply && time >= reply.when) {
      talking = reply.body.say(two(...reply.line), 2450);
      reply = null;
    }
    if (time < nextChat || ctx.busy || ctx.paused) return;
    nextChat = time + 1;
    for (let i = 0; i < chats.length; i++) {
      const index = (chatIndex + i) % chats.length,
        [one, twoName, question, answer] = chats[index];
      const a = people[one],
        b = people[twoName];
      if (distance(a.body, player) > 5 || distance(a.body, b.body) > 4.3) continue;
      for (const c of [a, b]) {
        c.body.stop();
        c.wait = time + 5.5;
        if (!c.seated) c.body.rotation.y = face(c.body, c === a ? b.body : a.body);
      }
      talking = a.body.say(two(...question), 2400);
      reply = { body: b.body, line: answer, when: time + 2.55 };
      nextChat = time + 26;
      chatIndex = index + 1;
      break;
    }
  }
  function changeShift(next) {
    period = next;
    for (const c of Object.values(people)) {
      c.path = routeFor(c.name, period);
      c.index = -1;
      c.wait = time;
      c.count = 0;
      c.body.stop();
      if (c.seated) {
        const [x, z] = c.path[0];
        c.body.position.set(x, 0.278, z);
      }
    }
  }
  function update(c) {
    const { body, name, kid, seated, model, arm } = c;
    const d = distance(body, player);
    body.visible = d < 15;
    if (body.visible && d < 3 && !c.near && !ctx.busy) {
      c.wave = time + 1.34;
      c.near = true;
    } else if (d > 4.5) c.near = false;
    if (follower === c && (time > c.until || d > 9)) {
      follower = null;
      body.stop();
    }
    if (follower === c && time > c.nextStep && d > 2) {
      target.copy(body.position).sub(player.position).setY(0).setLength(1.29).add(player.position);
      c.nextStep = time + 0.51;
      body.walk(target, { speed: kid ? 4.8 : 3.3 });
    } else if (!body.walking && !seated && follower !== c && time >= c.wait) {
      c.index = (c.index + 1) % c.path.length;
      const wait = kid
        ? 0.24
        : name === "Dash"
          ? 1.7
          : name === "Bun" && c.index === 0
            ? 19
            : 6 + Math.random() * 7;
      c.wait = time + wait;
      body.walk(homePoint(c.path[c.index]), {
        speed: kid ? (period === 2 ? 1.45 : c === chaser ? 4.4 : 3.15) : name === "Dash" ? 2.05 : 1.24,
        onArrive: () => {
          c.wait = time + wait;
          body.rotation.y = name === "Skiff" ? 1.12 : 0;
        },
      });
    }
    if (!body.visible || reduce) return;
    const beat = Math.sin(time * 3 + c.index);
    const wave = c.wave > time;
    if (wave && !seated && name !== "Skiff" && !body.walking) body.rotation.y = face(body, player);
    if (name === "Skiff" && !body.walking && !wave) body.rotation.y += (1.12 - body.rotation.y) * 0.09;
    if (seated && time - c.feed > 6 && d < 7) c.feed = time;
    const toss = seated ? Math.max(0, 1 - Math.abs(time - c.feed - 0.56) * 1.9) : 0;
    arm.rotation.z = wave
      ? 1.83 + 0.4 * Math.sin(time * 13)
      : name === "Lyric"
        ? -0.55 + 0.26 * Math.sin(time * 11)
        : 0.085 * beat;
    arm.rotation.x = toss * -1.27 + (body.walking ? 0.44 * Math.sin(time * 9) : -0.11);
    model.rotation.z = body.walking ? 0.046 * Math.sin(time * 9) : name === "Lyric" ? 0.075 * beat : 0.024 * beat;
    model.rotation.x = name === "Fern" && !body.walking ? 0.18 + 0.14 * beat : name === "Skiff" ? 0.06 * beat : 0;
    if (seated) model.position.y = 0;
  }
  // Alternate who chases. The faster child tags the other and pauses
  // briefly so the new runner gets a head start.
  let chaser = people.Pip, tagAfter = 2;
  function tag() {
    if (period === 2 || time < tagAfter || follower?.kid) return;
    const runner = chaser === people.Pip ? people.Dot : people.Pip;
    if (distance(chaser.body, runner.body) > 1.03 || !chaser.body.walking) return;
    chaser.wave = time + 0.65;
    chaser = runner;
    chaser.body.stop();
    chaser.index = (chaser.index + chaser.path.length - 1) % chaser.path.length;
    chaser.wait = time + 0.72;
    tagAfter = time + 2.6;
  }
  const residents = Object.values(people);
  return {
    tick(dt) {
      time += dt;
      const clock = ctx.timeOfDay(),
        next = shift(clock);
      if (next !== period) changeShift(next);
      tray.visible =
        period !== 2 &&
        clock.hour >= 6 &&
        clock.hour < 17 &&
        tray.position.distanceToSquared(player.position) < 210;
      for (const c of residents) update(c);
      tag();
      const p = people.Pearl.body.position;
      const feed = time - Math.max(people.Pearl.feed, people.Oak.feed);
      for (const [i, bird] of birds.entries()) {
        bird.visible = people.Pearl.body.visible;
        if (!bird.visible) continue;
        const a = reduce ? 0 : time * 4 + i,
          hop = reduce ? 0 : Math.max(0, Math.sin(a)) ** 6;
        const approach = reduce ? 0 : Math.max(0, 1 - Math.abs(feed - 2) * 0.44);
        bird.position.set(
          p.x - 0.35 + i * 0.88 + 0.13 * Math.sin(a * 0.27),
          0.046 + 0.133 * hop,
          p.z + 1.81 - approach * 0.71 + 0.29 * Math.sin(a * 0.31),
        );
        bird.rotation.set(reduce ? 0 : 0.55 * Math.max(0, Math.cos(a * 2)), Math.PI + (i - 1) * 0.43, 0);
      }
      chatter();
    },
    dispose() {
      for (const node of [tray, ...birds]) node.removeFromParent();
      material.dispose();
    },
  };
}
