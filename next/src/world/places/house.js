/* Inside the cottage: the room (next/art3d/house) and the furniture in eco.indoor, where v90 put it.
   Spots: door · start · window · middle · kitchen (the counter, when there is room for it).
   house.things() and await house.redraw({ hide: [uid] }) as in home.js (this file draws the furniture);
   the button at the kitchen is island life's; house.room = { rect, solids } to check where a thing fits. */
import app from "../../core/app.js";
import { placements, counterAt, solidOf } from "./plan.js";
import { library, scatter, stepOut } from "./scatter.js";

export const FURNITURE = "models/room.glb";
export const room = { rect: [-5, -4.5, 5, 4.5], solids: [[-5, 2.25, 0.73]], window: [-0.85, -4.5, 2.08], hang: 2.55 };
export const glb = "models/house.glb", mood = "indoor", spawn = { at: "start" };
export const bounds = [[-4.95, -4.45], [4.95, -4.45], [4.95, 4.45], [-4.95, 4.45]];
export const view = { dist: 15.6, pitch: 33, yaw: 30, lift: 0.5 };
// the picture stays on the room, not on her: two pulls towards the middle
export const shots = [0, 1].map(() => ({ at: [0, 0], r: 30, look: [-0.4, 0.3] }));
const HOURS = { night: "#4b5596", golden: "#ffc9a0", day: "#ffffff" };
const PAPER = "#ffd9bd", BOARDS = "#f0bd8c";
let friend = null, now = null;
const W = globalThis, eco = () => friend || (app.S ? app.eco() : {});
export const things = () => (now ? now.items : []);
export const redecorate = async (who) => { if (!friend || !who) return; friend = who; if (now) await now.again(); }; // the same friend, who just changed something: she stays where she is
export const draws = true;
export const before = (o) => o.visit && import("../../life/world.js").then((m) => m.prepare("house", o.visit));
export const redraw = async (o) => { if (now) await now.again(o?.hide); };
export const show = async (who) => { friend = who || null; if (now) await now.ctx.world.refresh(); };

export function build(ctx) {
  const me = now = { ctx, items: [], heap: null, lamps: [], turn: 0, hide: new Set() }, defs = new Map();
  const learn = () => { for (const d of W.ISLAND_CATALOG?.items || []) defs.set(d.id, d); };
  // wallpaper and floor: white in the model, tinted here
  const tint = (node, id, plain) => { const o = ctx.node(node), c = (id && defs.get(id)?.color) || plain; o?.traverse((m) => { if (!m.isMesh) return; if (!m.userData.own) { m.material = m.material.clone(); m.userData.own = true; } m.material.color.set(c); }); };
  async function draw() {
    const turn = ++me.turn, e = eco(), p = placements(e.indoor || W.ISLAND_CATALOG?.starter, defs, { hide: me.hide }), models = p.models, solids = p.solids;
    me.items = p.items; tint("dyn_wall", e.wall, PAPER); tint("dyn_floor", e.floor, BOARDS);
    const c = counterAt(p.items, room), spots = ctx.world.engine?.spots; if (spots) delete spots.kitchen;
    if (c) {
      models.push({ model: "item_counter", at: [c.at[0], c.at[1] - 0.42 * c.scale], turn: 0, scale: c.scale }); solids.push(solidOf({ id: "counter", r: 1.28 }, c.at[0], c.at[1] - 0.42 * c.scale, 0, c.scale));
      if (spots) spots.kitchen = { at: [c.at[0], c.at[1] + 0.75 * c.scale], look: c.at };
    }
    ctx.block("things", solids); stepOut(ctx, "start");
    const heap = await scatter(ctx, library(FURNITURE), models, () => 0);
    if (me !== now || turn !== me.turn) return heap.remove();
    me.heap?.remove(); me.heap = heap; heap.show();
    me.lamps.splice(0).forEach((l) => l.remove());
    for (const l of p.lights) me.lamps.push(ctx.lamp([l.at[0], l.up, l.at[1]], { r: l.r, color: "#ffc27a" }));
  }
  // the window: what the hour is outside
  const outside = () => { const l = ctx.light(), moon = ctx.node("dyn_moon"); tint("dyn_view", null, l.darkness > 0.6 ? HOURS.night : l.warmth > 0.4 ? HOURS.golden : HOURS.day); if (moon) moon.visible = l.darkness > 0.6; ctx.dirty?.(); };
  outside(); ctx.on("time", outside);
  let timer = 0;
  me.again = (hide) => { if (hide) me.hide = new Set(hide); clearTimeout(timer); return draw().catch((e) => console.warn("house", e)); };
  me.later = () => { clearTimeout(timer); timer = setTimeout(() => me === now && draw().catch((e) => console.warn("house", e)), 60); };
  const offs = [app.on?.("island", me.later), app.on?.("state", me.later)];
  ctx.onClose(() => { offs.forEach((f) => typeof f === "function" && f()); clearTimeout(timer); if (now === me) now = null; });
  ctx.add({ id: "house:door", at: "door", radius: 1.4, hit: "bld_door", icon: "door", priority: 1, label: () => app.t("Outside", "Afuera"), action: () => app.t("Go out", "Salir"), run: () => ctx.world.open("home", { at: "cottage" }) });
  learn(); tint("dyn_wall", null, PAPER); tint("dyn_floor", null, BOARDS);
  const ready = (defs.size ? Promise.resolve() : (app.needEco?.() || Promise.resolve()).then(learn)).then(() => me === now && draw()).catch((e) => console.warn("house", e));
  return Promise.race([ready, new Promise((r) => setTimeout(r, 1800))]);
}
