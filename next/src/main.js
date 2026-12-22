/* Starts the game. Only what the first screen needs is imported here: everything else comes through a register.js, which must stay tiny
   (names and `() => import(...)`), or through app.on("ready"). */
import app, { dress } from "./core/app.js";
import * as St from "./core/state.js";
import { start } from "./core/router.js";
import { check } from "./core/unlock.js";
import { initCloud } from "./core/cloud.js";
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
document.addEventListener("visibilitychange", () => { if (document.hidden) return; app.emit("wake"); if (day !== app.today()) { day = app.today(); app.emit("day", { day }); } });
app.on("round:end", () => setTimeout(check, 0));
app.on("day", () => check());

(async () => {
  const recovering = /type=recovery/.test(location.hash); // the "forgot password" email's link
  const cloud = initCloud(); // reads the link before the router changes the address
  check({ silent: true });
  await start(recovering ? "password" : app.isNew ? "welcome" : "home");
  document.body.classList.add("ready"); app.emit("ready");
  if (app.side) app.content.load(app.side).catch((e) => { console.error(e); app.emit("offline", {}); });
  const later = () => { if (app.S) app.needEco(); cloud.sync(); startOffline(); app.emit("idle"); };
  if (window.requestIdleCallback) requestIdleCallback(later, { timeout: 2500 }); else setTimeout(later, 1200);
})();
