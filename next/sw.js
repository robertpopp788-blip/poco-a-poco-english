/* Stands at /next/sw.js after the switch, in the place of the preview's worker, which would otherwise show the old preview for ever from its own
   files. Every installed preview asks for this file when it opens: it takes over, throws the preview's files away and goes. See next/SWITCH.md. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("poco-next-")) await caches.delete(k);
  await self.clients.claim();
  const pages = await self.clients.matchAll({ type: "window" });
  await self.registration.unregister();
  for (const p of pages) if (/\/next\/([?#]|$)/.test(p.url)) await p.navigate(p.url).catch(() => {}); // now from the network: the page that says where the game is
})()));
