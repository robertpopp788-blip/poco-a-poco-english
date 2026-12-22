/* The remake's offline worker. build.mjs fills in FILES and writes it to next/sw.js (made by the build, like dist/).
   After the switch (SWITCH.md) it stands at the root, in the old one's place, and its caches are called poco-game-*. Until then:
   it lives beside the old game's sw.js, whose scope is the whole site: the browser gives a page to the worker with the longest matching
   scope, so /next/ is ours and the rest is the old one's. Ours only ever touches caches called poco-next-*. The old one deletes every
   cache that isn't its own whenever it updates, so ours never counts on a file being there: a miss goes to the network and is saved
   again, and the page asks for a repair at each start ("check").
     poco-next-<version>   the page and the code of one build     poco-next-media   drawings, flags, voices, models, fonts: kept from build to build */
const FILES = __FILES__; // { version, first: [], later: [], assets: { path: hash } }
const PAGE = new URL("./", self.location).href, PREVIEW = /\/next\/$/.test(PAGE), HOME = new URL(PREVIEW ? "../" : "./", PAGE).href;
const MINE = PREVIEW ? "poco-next-" : "poco-game-", CODE = MINE + FILES.version, MEDIA = MINE + "media", ASSETS = "./__assets.json";
const url = (f) => new URL(f, PAGE).href;
const PHOTO = /^(art|flags|pics|voice|world\/draco|world\/life|world)\/.*\.(png|jpe?g|webp|mp3|wasm|glb|js)$/, OWN = /^(models|draco|fonts|art)\//;

/* The host has served empty files with a 200 before: those are asked for again and never saved. A chunk may really be empty (the build once
   made one, and refusing it kept the shop and the farm shut): after the last try it's passed on as it is. */
const CHUNK = /\/dist\/[ca]\/[^/]+$/, empty = (r) => r.headers.get("content-length") === "0";
async function get(u, o) {
  let last = null;
  for (let k = 0; k < 3; k++) {
    try {
      const r = await fetch(k ? u + (u.includes("?") ? "&" : "?") + "r=" + k : u, o);
      if (r.status === 404) return r;
      if (r.ok && !empty(r)) return r;
      if (r.ok && CHUNK.test(u.split("?")[0])) last = r;
    } catch (e) { if (k === 2 && !last) throw e; }
    await new Promise((ok) => setTimeout(ok, 300 * (k + 1)));
  }
  if (last) return last;
  throw new Error("empty: " + u);
}
/* Puts these files in this build's cache. A chunk's name has its hash in it, so one an older build saved is the same file. */
async function fill(files, must) {
  const cache = await caches.open(CODE);
  const one = async (f) => {
    const u = url(f);
    if (await cache.match(u)) return;
    const same = /^dist\/[ca]\//.test(f) && await caches.match(u);
    const r = same || await get(u, { cache: "no-cache" }); // what the page itself has just loaded is only confirmed, not sent again
    if (!r.ok) throw new Error(r.status + " " + f);
    if (same || !empty(r)) await cache.put(u, r);
  };
  if (must) return Promise.all(files.map(one));
  for (const f of files) await one(f).catch(() => {}); // one after the other, out of the game's way
}
/* The old drawings, flags, voices and models at the root keep their names too. dist/media.json (build.mjs) has a mark for each of them: what changed since
   the last build is thrown away and comes new. If that list can't be had now, the next start asks again. */
async function renew() {
  const media = await caches.open(MEDIA), k = url("./__media.json"), was = await media.match(k).then((r) => (r ? r.json() : null)).catch(() => null); if (was?.version === FILES.version) return;
  const now = await get(url("./dist/media.json"), { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null); if (!now) return;
  for (const f in was?.files) if (was.files[f] !== now[f]) await media.delete(new URL(f, HOME).href);
  await media.put(k, new Response(JSON.stringify({ version: FILES.version, files: now })));
}
/* What the page had loaded before this worker was there (the first visit): the island's models, their unpacker, drawings. */
async function keep(list) {
  const cache = await caches.open(MEDIA);
  for (const u of list) if (((u.startsWith(PAGE) && OWN.test(u.slice(PAGE.length))) || (u.startsWith(HOME) && (PHOTO.test(u.slice(HOME.length)) || u === HOME + "fixes.js"))) && !(await cache.match(u, { ignoreSearch: true }))) await get(u).then((r) => r.ok && cache.put(u, r)).catch(() => {});
}
const first = ["./", "manifest.json", ...FILES.first];
self.addEventListener("install", (e) => e.waitUntil(fill(first, true).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  const media = await caches.open(MEDIA), was = await media.match(url(ASSETS)).then((r) => (r ? r.json() : {})).catch(() => ({}));
  for (const f in was) if (was[f] !== FILES.assets[f]) await media.delete(url(f)); // a new model under the same name
  await media.put(url(ASSETS), new Response(JSON.stringify(FILES.assets)));
  // The build before this one stays: a page still open on it may need its chunks
  const old = (await caches.keys()).filter((k) => k.startsWith(MINE) && k !== CODE && k !== MEDIA);
  await Promise.all(old.slice(0, -1).map((k) => caches.delete(k)));
  await renew().catch(() => {}); if (!PREVIEW) await tidy();
  await self.clients.claim();
})()));
/* At the root: the preview's caches go at once, the old game's (pocoapoco-v90) after a month, in case the old game has to come back. */
const MONTH = 30 * 86400000;
async function tidy() {
  const media = await caches.open(MEDIA), k = url("./__since"), r = await media.match(k), since = r ? +(await r.text()) : Date.now(); if (!r) await media.put(k, new Response(String(since)));
  for (const c of await caches.keys()) if (c.startsWith("poco-next-") || (c.startsWith("pocoapoco-v") && Date.now() - since > MONTH)) await caches.delete(c);
}

self.addEventListener("message", (e) => {
  if (e.data === "check") e.waitUntil(fill(first, false).then(renew).then(() => (PREVIEW ? null : tidy())));
  if (e.data === "warm") e.waitUntil(fill(FILES.later, false)); // the rest of the code, for playing offline
  if (e.data === "life") e.waitUntil(keep(Object.keys(FILES.assets).filter((f) => /^(art\/(life|people)\/|models\/(reina|things|crops|home-\d|house|room)\.)/.test(f)).map(url))); // her own island, once she has one
  if (Array.isArray(e.data?.keep)) e.waitUntil(keep(e.data.keep));
});

async function saved(req, name, event) {
  const cache = await caches.open(name), hit = await cache.match(req.url, { ignoreSearch: name === MEDIA });
  if (hit) return hit;
  const r = await get(req.url, { cache: "no-cache" });
  if (r.ok && r.status === 200 && !empty(r)) event.waitUntil(cache.put(req.url, r.clone()).catch(() => {})); // a full disk doesn't stop the game
  return r;
}
/* The answers approved in the daily review (fixes.js at the root): always asked for, the last copy without a connection or when nothing comes for 5 seconds. */
async function newest(req, event) {
  const cache = await caches.open(MEDIA), k = new URL("fixes.js", HOME).href;
  try {
    const r = await Promise.race([fetch(k, { cache: "no-cache" }), new Promise((_, no) => setTimeout(no, 5000))]);
    if (r.ok && !empty(r)) { event.waitUntil(cache.put(k, r.clone()).catch(() => {})); return r; }
  } catch (err) { /* the last copy */ }
  return (await cache.match(k)) || Response.error();
}
self.addEventListener("fetch", (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== location.origin || req.headers.has("range")) return;
  const mine = u.href.startsWith(PAGE) ? u.href.slice(PAGE.length).split(/[?#]/)[0] : null, root = u.href.startsWith(HOME) ? u.href.slice(HOME.length).split(/[?#]/)[0] : "";
  if (root === "fixes.js") return e.respondWith(newest(req, e));
  if (req.mode === "navigate") {
    if (mine !== "" && mine !== "index.html") return;
    e.respondWith(caches.open(CODE).then((c) => c.match(PAGE)).then((r) => r || fetch(req).catch(() => caches.match(PAGE))).then((r) => r || Response.error()));
  } else if (mine != null && FILES.first.includes(mine)) e.respondWith(saved(req, CODE, e));
  else if (mine != null && /^dist\/[ca]\//.test(mine)) e.respondWith(caches.match(req.url).then((r) => r || saved(req, CODE, e)));
  else if ((mine != null && OWN.test(mine)) || PHOTO.test(root)) e.respondWith(saved(req, MEDIA, e));
});

/* Reminders */
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch (err) { /* a plain ping */ }
  e.waitUntil(self.registration.showNotification("Poco a Poco", { body: d.body || "Time to practice · Hora de practicar", icon: HOME + "icon-192.png", tag: "poco-reminder" }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((w) => (w[0] ? w[0].focus() : self.clients.openWindow("./"))));
});
