// The home island and the cottage with a made-up save: ?place=home&size=1..4&farms=0..10&things=0|some|all&crew=1&stage=ready&beds=1..3&folk=1 (real people)
import app from "../../src/core/app.js";
import * as St from "../../src/core/state.js";
import world from "../../src/world/index.js";
import { homeSave } from "./save.mjs";
const q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) ? +q.get(k) : d);
localStorage.removeItem("pocoapoco.own"); /* the save of the page before: this one is somebody else */ localStorage.setItem(St.KEY, JSON.stringify(homeSave(app.today(), { size: num("size", 1), farms: num("farms", 0), things: q.get("things") || "0", crew: num("crew", 0), beds: num("beds", 1), stage: q.get("stage"), wall: q.get("wall"), floor: q.get("floor") })));
localStorage.setItem("pocoapoco.next.v1", localStorage.getItem(St.KEY)); St.load();
document.body.dataset.side = "en"; window.world = world; window.app = app;
if (!q.has("late")) await app.needEco();
if (q.has("folk")) { const M = await import("../../src/world/actors/model.js"); for (const id of Object.keys(M.CAST)) world.models.define(id, (o) => M.make(id, { wear: o?.wear })); world.models.define("player", () => M.make("girl", {})); }
const t0 = performance.now(); await world.open(q.get("place") || "home", { at: q.get("at") || undefined });
window.home = await import("../../src/world/places/home.js"); window.ready = performance.now() - t0;
