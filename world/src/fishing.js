import { CylinderGeometry, Group, Mesh, MeshLambertMaterial, SphereGeometry } from "three";

const fish = [
  ["goby", "Bubble goby", "Gobio burbuja"], ["sardine", "Silver sardine", "Sardina plateada"],
  ["minnow", "Mint minnow", "Charal de menta"], ["puffer", "Pufferfish", "Pez globo"],
  ["clownfish", "Clownfish", "Pez payaso"], ["angel", "Angelfish", "Pez ángel"],
  ["parrotfish", "Parrotfish", "Pez loro"], ["tuna", "Starry tuna", "Atún estrellado"],
  ["koi", "Cherry koi", "Koi cereza"], ["moonfish", "Golden moonfish", "Pez luna dorado"]
].map(([id, en, es], i) => ({ id, en, es, weight: 10 - i }));

function catchFish() {
  const list = window.POCO_SHOP?.fish?.length ? window.POCO_SHOP.fish : fish;
  const weights = list.map(f => Number(f.weight ?? f.w) ||
    ({ common: 12, uncommon: 6, rare: 3, epic: 2, legendary: 1 })[f.rarity] || 12 / Math.max(1, Number(f.rarity) || 1));
  let n = Math.random() * weights.reduce((a, b) => a + b);
  for (let i = 0; i < list.length; i++) if ((n -= weights[i]) <= 0) return list[i];
  return list[0];
}

export function fishing({ el, scene, player, eco, api, reduce, pause, resume }) {
  const { two } = api;
  const panel = document.createElement("div"), alert = document.createElement("button");
  panel.className = "isle-cast"; alert.className = "isle-bite";
  alert.hidden = panel.hidden = true;
  alert.textContent = "!"; alert.setAttribute("aria-label", two("Catch", "Atrapar"));
  el.append(panel, alert);
  const rod = new Group(), stick = new Mesh(new CylinderGeometry(0.013, 0.035, 2.1, 8), new MeshLambertMaterial({ color: 0x925b3a }));
  stick.position.y = 1.05; rod.add(stick); rod.position.set(0.35, 0.6, 0.21);
  player.add(rod);
  const float = new Mesh(new SphereGeometry(0.13, 12, 8), new MeshLambertMaterial({ color: 0xff4156 }));
  const line = new Mesh(new CylinderGeometry(0.009, 0.009, 1, 6), new MeshLambertMaterial({ color: 0xfff6cf }));
  scene.add(float, line); rod.visible = float.visible = line.visible = false;
  let timer, deadline = 0, started = 0, angle;
  function stop() {
    clearTimeout(timer);
    alert.hidden = panel.hidden = true;
    rod.visible = float.visible = line.visible = false;
    deadline = 0; el.classList.remove("isle-fishing");
    player.rotation.y = angle;
  }
  function end(message) {
    stop(); resume();
    if (message) api.toast(message);
  }
  function reel() {
    if (!deadline || panel.hidden) return;
    if (performance.now() > deadline) return miss();
    const f = catchFish();
    const counts = eco.fish ||= {};
    counts[f.id] = (counts[f.id] || 0) + 1;
    api.note?.("fish"); // missions: "catch a fish"
    api.save(); end(two(`Caught! ${f.en}`, `¡Atrapado! ${f.es}`));
  }
  // Time to tap after the "!" shows: long enough for a phone tap that lands a moment late.
  const BITE_MS = 1800;
  const miss = () => end(two("It got away!", "¡Se escapó!"));
  function cast() {
    if (!panel.hidden || !eco.inv?.rod) return;
    pause(); el.classList.add("isle-fishing");
    angle = player.rotation.y; player.rotation.y = -Math.PI / 2;
    started = performance.now();
    rod.visible = true; panel.hidden = false;
    panel.innerHTML = `<span>${two("Tap when you see !", "Toca cuando veas !")}</span><button>${two("Cancel", "Cancelar")}</button>`;
    panel.querySelector("button").onclick = () => end();
    timer = setTimeout(() => {
      if (!el.isConnected) return stop();
      alert.hidden = false;
      deadline = performance.now() + BITE_MS;
      panel.innerHTML = `<button>${two("Catch!", "¡Atrapa!")}</button>`;
      panel.querySelector("button").onclick = reel;
      timer = setTimeout(miss, BITE_MS);
    }, 2000 + Math.random() * 4000);
  }
  alert.onclick = reel;
  function tick(now, project) {
    project(player.position, 1.85, alert);
    const a = reduce ? 1.12 : -0.42 + Math.min(1, (now - started) / 400) * 1.54;
    rod.rotation.x = a;
    line.visible = float.visible = a >= 1.11;
    float.position.set(player.position.x - 0.21 - 2.1 * Math.sin(a), -0.83 + (reduce ? 0 : Math.sin(now * 0.005) * 0.035), player.position.z + 0.35);
    line.scale.y = 0.6 + 2.1 * Math.cos(a) - float.position.y;
    line.position.copy(float.position); line.position.y += line.scale.y / 2;
  }
  return { cast, stop, tick, reel, get active() { return !panel.hidden; } };
}
