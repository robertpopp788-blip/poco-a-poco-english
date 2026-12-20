/* Offline cache. Bump VERSION whenever you change any file. */
const VERSION = "pocoapoco-v82";
const FILES = ["./", "./index.html", "./styles.css", "./ui-games.css", "./world/shop.css", "./words.js", "./words2.js", "./words3.js", "./data.js", "./paras.js", "./presidents.js", "./flags.js", "./usmap.js", "./euromap.js", "./africamap.js", "./boards.js", "./boards2.js", "./c1.js", "./util.js", "./config.js", "./cloud.js", "./fixes.js", "./world/catalog.js", "./app.js", "./memory.js", "./missions.js", "./life/events.js", "./life/events.css", "./shop.js", "./manifest.json", "./art/parrot.png", "./art/parrot-happy.png", "./art/logo.png", "./icon-192.png", "./icon-512.png"];

FILES.push("./world/src/hunger.js", "./world/pets.js", "./world/companions.glb");
FILES.push("./life/collect-decor.js", ..."bug_case shell_lamp fossil_bust fish_tank ship_wheel museum_bench owl_statue".split(" ").map(id => "./art/items/life_" + id + ".png"));
for (const id of "bunny parrot ajo kitten puppy fox panda penguin hamster frog duckling redpanda koala dragon unicorn cloudsheep starjelly mushroom bowl bigbowl memorial".split(" ")) {
  FILES.push("./art/items/" + id + ".png");
}
FILES.push("./friends.js", "./realtime.js", "./world/multiplayer.css", "./world/friends.css", "./world/island.css", "./art/cozy/island.jpg", "./art/cozy/bunny-happy.png");
FILES.push("./life/sound.js", "./life/sound.css"); // island sounds (life swarm)
FILES.push("./farm-state.js", ..."coop chicken egg duck rabbit sheep goat pig cow bee duckhouse hutch sheeppen goatpen pigsty barn hive feed feeder silo freshegg wool fluff milk truffle honey".split(" ").map(id => "./art/items/" + id + ".png"));
FILES.push("./crops-state.js", "./jobs.js"); // the ten farms (art for crops and produce comes with the farm design)
FILES.push("./kitchen.js", ..."salsa guacamole tamales pozole hot_chocolate cafe_de_olla fruit_cup pumpkin_pie mushroom_soup berry_jam bouquet elote nopal_salad chiles_rellenos flan honey_bread mango_smoothie corn_tortillas berry_pie herb_tea".split(" ").map(id => "./art/items/dish_" + id + ".png")); // the kitchen
FILES.push("./life/shops.js", "./life/shops.css"); // village shops (life swarm)
FILES.push(..."job_gardener job_harvester job_farmhand job_cook job_accountant job_fisher tax_collector".split(" ").map(id => "./art/items/" + id + ".png"));
FILES.push("./translate.js"); // the Translate lesson's checker
FILES.push("./ui.js", "./ui.css"); // the app shell: tabs, back, Learn's sections
FILES.push("./life/quests.js", "./life/quests.css"); // learning quests from villagers
FILES.push("./life/collect.js"); // life: collections and the museum
FILES.push("./chat.js", "./world/chat.css"); // chat between friends
FILES.push("./life/ui-life.js", "./life/ui-life.css", "./life/ui-pages.js"); // island life: shared sheets, lists, hearts, prices; its pages
FILES.push("./life/name-it-words.js", "./life/name-it.js"); // Name it: words for the things on the islands
// The Spanish side (es/content.js builds ES_CONTENT from the others)
FILES.push("./es/vocab.js", "./es/boards.js", "./es/boards_lo.js", "./es/boards_hi.js", "./es/grammar.js", "./es/speaking.js", "./es/reading.js", "./es/paras.js", "./es/content.js");
FILES.push("./life/npc.js", "./life/npc.css"); // villagers: dialogue and friendship
FILES.push("./life/social.js", "./life/social.css", "./world/life/social.glb"); // life with friends: moves, photos, guestbook
FILES.push("./life/geo-learn.js", "./life/geo-learn.css"); // life: Geography village learning spots

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

// Portraits and flags never change: use the saved copy, otherwise download it. The host has served empty (0-byte) files
// with a 200 status before, so an empty photo is never saved and is asked for again.
async function photo(req) {
  const cache = await caches.open(VERSION), hit = await cache.match(req.url);
  if (hit) return hit;
  for (let k = 0; k < 4; k++) {
    try {
      const res = await fetch(k ? req.url + "?r=" + k + "-" + Date.now() : req.url, { cache: "no-store" });
      const body = res.ok ? await res.blob() : null;
      if (body && body.size) {
        const good = new Response(body, { headers: { "Content-Type": /\.mp3$/.test(new URL(req.url).pathname) ? "audio/mpeg" : /\.png$/.test(new URL(req.url).pathname) ? "image/png" : "image/jpeg" } });
        await cache.put(req.url, good.clone());
        return good;
      }
    } catch (err) { /* offline or dropped: try again */ }
    await new Promise((r) => setTimeout(r, 300 * (k + 1)));
  }
  return Response.error();
}

// The app checks sw.js for updates on launch and resume. Serve one complete
// release from its versioned cache, adding optional 3D files on first use.
const shell = new Set(FILES.map(f => new URL(f, self.location).href));
async function asset(event) {
  const req = event.request;
  const cache = await caches.open(VERSION).catch(() => null);
  const hit = cache && await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req, { cache: "no-cache" });
  if (cache && res.status === 200) {
    // Stream to the loader while saving a copy. A full cache needn't block play.
    event.waitUntil(cache.put(req, res.clone()).catch(() => {}));
  }
  return res;
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin && /\/(pics|flags|art|voice)\//.test(url.pathname)) { e.respondWith(photo(e.request)); return; }
  if (url.origin === location.origin && (shell.has(url.href) || /\/world\/(?:(?:life\/)?[\w-]+\.glb|world3d\.js|draco\/[\w-]+\.(?:wasm|js))$/.test(url.pathname))) {
    e.respondWith(asset(e)); return;
  }
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }) // always ask the server, never a stale browser copy
      .then((res) => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html")))
  );
});

// Reminders pushed by the server
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data.json(); } catch (err) { /* plain ping */ }
  e.waitUntil(self.registration.showNotification("Poco a Poco", { body: d.body || "Time to practice · Hora de practicar", icon: "icon-192.png", tag: "poco-reminder" }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((w) => (w[0] ? w[0].focus() : self.clients.openWindow("./"))));
});
