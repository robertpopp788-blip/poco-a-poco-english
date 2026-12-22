/* The world's front door (area 6 owns world/). Small on purpose: it's in the first screen. The engine (three.js) loads in the
   background and calls wait for it; if it can't run (`world.flat`), the drawn backdrop takes its place and every spot becomes a button.
     world.open("en", { at })  close() pause() resume()          place: "en" | "geo" | "es" | "home" | "house" | "sea"
     world.add({ id, place, at: [x, z] | "spot name", radius, label, action, run, priority }) -> remove()
     world.actor(id)  say(actorId, text)  walkTo(id)  follow(id)
   This stub draws no 3D: it lists the things you can do here, walks "there" at once and shows the one action button. */
import app from "../core/app.js";
const things = new Map(); let place = null, near = null, box = null;
const PLACES = { en: () => import("./places/en.js"), geo: () => import("./places/geo.js"), es: () => import("./places/es.js"), home: () => import("./places/home.js"), house: () => import("./places/house.js"), sea: () => import("./places/sea.js") };
const here = () => [...things.values()].filter((x) => !x.place || x.place === place).sort((a, b) => (b.priority || 0) - (a.priority || 0));
function draw() {
  const host = document.getElementById("world"); if (!host || !place) return;
  box = box || host.appendChild(document.createElement("div")); box.className = "flat-world"; box.style.cssText = "position:absolute;inset:25% 16px 40%;display:flex;flex-wrap:wrap;gap:8px;align-content:center;justify-content:center"; box.replaceChildren();
  const b = (text, fn, cls) => { const x = document.createElement("button"); x.className = "btn " + cls; x.textContent = text; x.onclick = fn; box.append(x); return x; };
  here().forEach((x) => b(x.label, () => world.walkTo(x.id), "soft"));
  if (near) b(near.action, () => near.run(), "act").id = "action";
}
const world = {
  get place() { return place; }, flat: true,
  async open(p, o = {}) { if (p === place && !o.at) { world.resume(); return; } place = p; near = null; const m = await PLACES[p]?.().catch(() => null); m?.build?.({ world, app, place: p }); draw(); app.emit("world", { place: p }); },
  close() { place = null; near = null; box?.replaceChildren(); }, pause() {}, resume() {},
  add(o) { things.set(o.id, o); draw(); return () => { if (things.get(o.id) === o) things.delete(o.id); if (near === o) near = null; draw(); }; },
  async walkTo(id) { near = things.get(id) || null; draw(); return !!near; }, follow() {}, actor: () => null, say(id, text) { app.toast(text); }
};
app.on("screen", ({ full }) => (full ? world.pause() : world.resume()));
export default world;
