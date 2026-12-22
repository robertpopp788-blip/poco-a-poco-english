/* Offline play and updates (sw.src.js -> next/sw.js, for /next/ only; the root's sw.js after the switch). On the dev server it stays off, unless the address has ?sw. */
import { current } from "./router.js";
import { on, emit } from "./bus.js";
import { state } from "./state.js";
import { unlocked } from "./unlock.js";
export function startOffline() {
  const sw = navigator.serviceWorker;
  if (!sw || !/^https?:/.test(location.protocol)) return;
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]sw\b/.test(location.search)) return;
  const had = !!sw.controller && sw.controller.scriptURL === new URL("sw.js", document.baseURI).href;
  let stale = false;
  // A new version is in: change over when she comes back to the app, never in the middle of something.
  sw.addEventListener("controllerchange", () => { if (had) { stale = true; emit("update"); } });
  on("wake", () => { if (stale && !current()?.full) location.reload(); });
  sw.register("sw.js", { scope: "./", updateViaCache: "none" }).then(async (reg) => {
    on("wake", () => reg.update().catch(() => {}));
    const r = await sw.ready; if (r !== reg) return;
    reg.active?.postMessage("check");
    setTimeout(() => {
      reg.active?.postMessage("warm"); if (state.S && unlocked("shop")) reg.active?.postMessage("life");
      reg.active?.postMessage({ keep: performance.getEntriesByType("resource").map((x) => x.name).filter((x) => x.startsWith(location.origin)) });
    }, 8000);
  }).catch((e) => console.warn("offline", e));
}
