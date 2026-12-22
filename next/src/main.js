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

St.load();
dress();
let day = app.today();
const newDay = () => { if (day !== app.today()) { day = app.today(); app.emit("day", { day }); } };
document.addEventListener("visibilitychange", () => { if (document.hidden) return; app.emit("wake"); newDay(); });
setInterval(newDay, 60000); // left open past midnight
app.on("round:end", () => setTimeout(check, 0));
app.on("state", () => adopt());

(async () => {
  const recovering = /type=recovery/.test(location.hash); // the "forgot password" email's link
  await initCloud(recovering);
  adopt();
  await start(recovering ? "password" : app.isNew ? "welcome" : "home");
  document.body.classList.add("ready"); app.emit("ready");
  if (app.side) app.content.load(app.side).catch((e) => { console.error(e); app.emit("offline", {}); });
  const later = () => { if (app.S) app.needEco().catch(() => {}); startCloud(); startOffline(); app.idle = true; app.emit("idle"); };
  if (window.requestIdleCallback) requestIdleCallback(later, { timeout: 2500 }); else setTimeout(later, 1200);
})();
