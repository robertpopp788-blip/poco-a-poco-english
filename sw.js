/* Offline cache. Bump VERSION whenever you change any file. */
const VERSION = "pocoapoco-v89";
/* Saved on install: the page, every script and style index.html lists (read from the page itself, so a new file needs no
   line here) and the pictures of the first screen. Everything else is saved the first time it's used, for this VERSION:
   pictures, portraits, flags and voices (photo), and the maps, 3D models and world chunks (asset). */
const BASE = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./art/parrot.png", "./art/parrot-happy.png", "./art/logo.png", "./art/cozy/island.jpg", "./art/cozy/bunny-happy.png"];
const LIST = "./__precache.json"; // the files saved on install (kept in the cache: the worker forgets its variables when it sleeps)
const LAZY = /\/(?:world\/(?:(?:life\/)?[\w-]+\.glb|world3d\.js|draco\/[\w-]+\.(?:wasm|js)|chunks\/[\w-]+\.js)|(?:usmap|euromap|africamap)\.js)$/;
const pageFiles = (html) => [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+\.(?:js|css))"/g)].map((m) => "./" + m[1]).filter((f) => !/^\.\/https?:/.test(f));

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const page = await fetch("./index.html", { cache: "reload" });
    const files = [...new Set(BASE.concat(pageFiles(await page.clone().text())))];
    const cache = await caches.open(VERSION);
    await cache.addAll(files.filter((f) => f !== "./" && f !== "./index.html").map((f) => new Request(f, { cache: "reload" })));
    await Promise.all([cache.put("./index.html", page.clone()), cache.put("./", page), cache.put(LIST, new Response(JSON.stringify(files)))]);
    await self.skipWaiting();
  })());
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

// The app checks sw.js for updates on launch and resume. Serve one complete release from its versioned cache
// (saved files first), adding lazy files on first use.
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
// Anything else from this site: ask the server first (never a stale browser copy), keep a copy for offline.
function fresh(req) {
  return fetch(req, { cache: "no-cache" })
    .then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    })
    .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")));
}
let saved = null; // the install list as full URLs
const savedSet = () => saved || (saved = caches.open(VERSION).then((c) => c.match(LIST)).then((r) => (r ? r.json() : BASE))
  .then((l) => new Set(l.map((f) => new URL(f, self.location).href))).catch(() => new Set()));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // fonts and the cloud: the browser's own way
  if (/\/(pics|flags|art|voice)\//.test(url.pathname)) { e.respondWith(photo(e.request)); return; }
  if (LAZY.test(url.pathname)) { e.respondWith(asset(e)); return; }
  e.respondWith(savedSet().then((s) => (s.has(url.href) ? asset(e) : fresh(e.request))));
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
