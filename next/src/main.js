/* Starts the game. Only what the first screen needs is imported here: everything else comes through a register.js, which must stay tiny
   (names and `() => import(...)`), or through app.on("ready"). */
import app, { dress } from "./core/app.js";
import * as St from "./core/state.js";
import { start } from "./core/router.js";
import { check, adopt } from "./core/unlock.js";
import { initCloud, startCloud } from "./core/cloud.js";
import { startOffline } from "./core/offline.js";
import "./core/systems.js";
import "./ui/register.js";
import "./screens/register.js";
import "./learn/register.js";
import "./world/register.js";
import "./story/register.js";
import "./life/register.js";

const part = (name, f) => { try { return f(); } catch (e) { console.error("start: " + name, e); } }; // one part that fails doesn't stop the others
part("load", St.load);
part("dress", dress);
const visited = St.visited() ? import("./core/tabs.js").then(() => { St.save({ quiet: true }); St.flush(); }).catch((e) => console.error("start: old page", e)) : null; // an old page of v90 wrote here: first the two come together
let day = app.today();
const newDay = () => { if (day !== app.today()) { day = app.today(); app.emit("day", { day }); } };
document.addEventListener("visibilitychange", () => { if (document.hidden) return; app.emit("wake"); newDay(); });
setInterval(newDay, 60000); // left open past midnight
for (const e of ["round:end", "island"]) app.on(e, () => setTimeout(check, 0)); // a round, or a harvest that makes the first dish possible
app.on("state", () => part("adopt", adopt));

/* The lessons (English 51 KB, Spanish 131) leave the line to the island behind Today and come when it is there, or as soon as she touches anything. Whoever
   needs them sooner just calls content.load: a lesson, a board, the island's own places. */
const picture = () => (document.body.dataset.screen !== "home" || app.side === "geo" /* there Today has nothing to offer without them, and the island asks for them itself */ ? Promise.resolve() : new Promise((ok) => { setTimeout(ok, 8000); app.on("world", ok); for (const e of ["pointerdown", "keydown"]) addEventListener(e, ok, { once: true, capture: true }); }));

(async () => {
  const recovering = /type=recovery/.test(location.hash); // the "forgot password" email's link
  try { await initCloud(recovering); } catch (e) { console.error("start: account", e); }
  await visited; part("adopt", adopt);
  await start(recovering ? "password" : app.isNew ? "welcome" : "home");
  document.body.classList.add("ready"); app.emit("ready");
  if (app.side) picture().then(() => app.content.load(app.side)).catch((e) => { console.error(e); app.emit("offline", {}); });
  const later = () => { if (app.S) app.soonEco().catch((e) => console.error("start: island", e)); part("cloud", startCloud); part("offline", startOffline); import("./core/tabs.js").catch((e) => console.error("start: tabs", e)); app.idle = true; app.emit("idle"); };
  if (window.requestIdleCallback) requestIdleCallback(later, { timeout: 2500 }); else setTimeout(later, 1200);
})();
