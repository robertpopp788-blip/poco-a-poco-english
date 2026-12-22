/* Your own island. Four sizes of land (eco.land.size), modelled in next/art3d/home; what you own stands on it.

   Spots: start · cottage (the door) · dock · boat · pier (fishing) · kayak · tree · mailbox · light (size 4) · tavern · bunkhouse ·
          field_1..10 (on the boardwalk beside a raft; `fieldSpot("garden")` says which) · find_1..4 · dig_1, dig_2
   Buildings you can tap: bld_cottage bld_tavern bld_bunkhouse landmark_tree raft_1..10.

   This file draws everything that stands still here. For the areas that tend it (life, story):
     home.fields()        -> [{ key, n, spot: "field_1", at, plots: [{ id, at, y, crop, stage }] }]   the farms that are open
     home.fieldsFor()     -> { garden: { at, stand, plots: [[x, y, z]...], soil: false } }            the same, by key
     home.things()        -> [{ uid, id, at, turn, r, def }]     what is placed; a pen is one of them (id "coop", ...)
     await home.redraw({ hide: ["garden:0", uid, "pen:coop"] })   draw again without these (a plant being picked, a thing in the hand, animals that
                          hop); done when it is on screen. `hide` stays until the next redraw that gives one. Without words: draw what changed.
                          It also listens to "island", POCO_CROPS, "day" and "state", and refreshes the place when land, a farm or a crew house is bought.
     home.show(friend)    draw a friend's published island: { land, placed, fields | land.crops, coop, housing }; show(null) is yours again
     home.redecorate(friend)   the friend changed something while you are there: drawn again, nobody moves
     single(ctx, library(THINGS), "item_bench")   one loose thing, for carrying it while decorating (scatter.js) */
import app from "../../core/app.js";
import { landSize, farmsOf, plotAt, raft, placements, FIELD } from "./plan.js";
import { library, scatter, stepOut } from "./scatter.js";
import { chase, course, moor, ride, smooth } from "./trip.js";

export const THINGS = "models/things.glb", CROPS = "models/crops.glb";
let friend = null, now = null;
const W = globalThis, eco = () => friend || (app.S ? app.eco() : {});
const housing = () => friend?.housing || W.POCO_JOBS?.housing?.() || { level: eco().inv?.bunkhouse || 0, tavern: !!eco().inv?.tavern };
const farms = () => farmsOf(eco(), friend ? null : W.POCO_CROPS?.farms?.());
const count = () => { const e = eco(); return friend ? farms().length : Object.keys(e.crops?.farms || {}).length; };

export const mood = "cozy", view = { dist: 16, pitch: 32, yaw: 0 }, spawn = { at: "start" };
export const glb = () => `models/home-${landSize(eco())}.glb`;
/* Only what this player has: rafts and the boardwalk grow with the farms, the crew's houses come when they are bought. */
export function keep(name) {
  const n = count(), h = housing(), num = +(/(\d+)/.exec(name)?.[1] || 0);
  if (/^(raft|spot_raft|spot_field)_\d/.test(name)) return num <= n;
  if (/^ground_dock_walk/.test(name)) return num * 2 - 1 <= n;
  if (/^(lamp_)?walk1_/.test(name)) return n > 0;
  if (/bunk/.test(name)) return h.level > 0;
  if (/tavern/.test(name)) return !!h.tavern;
  if (/crew1$/.test(name)) return h.level > 0 || !!h.tavern;
  if (/crew2$/.test(name)) return h.level > 0;
  return true;
}
const shape = () => [landSize(eco()), count(), housing().level > 0, !!housing().tavern].join();

export const fields = () => now ? now.fields : [];
export const fieldSpot = (key) => fields().find((f) => f.key === key)?.spot || null;
export const things = () => (now ? now.items : []);
export const show = async (who) => { friend = who || null; if (now) await now.ctx.world.refresh(); };
export const redecorate = async (who) => { if (!friend || !who) return; friend = who; if (now) await now.again(); }; // the same friend, who just changed something: she stays where she is
export const draws = true;
export const before = (o) => o.visit && import("../../life/world.js").then((m) => m.prepare("home", o.visit));
export const redraw = async (o) => { if (now) await now.again(o?.hide); };
export const fieldsFor = () => Object.fromEntries((now ? now.beds() : []).map((f) => [f.key, { at: f.at, stand: now.ctx.spot(f.spot)?.at || f.at, plots: f.plots.map((p) => [p.at[0], p.y, p.at[1]]), soil: false }]));

export function build(ctx) {
  const me = now = { ctx, shape: shape(), fields: [], items: [], heaps: {}, lamps: [], turn: 0, hide: new Set() };
  const defs = new Map((W.ISLAND_CATALOG?.items || []).map((d) => [d.id, d])), species = W.POCO_FARM?.species || {};
  const animals = Object.fromEntries(Object.entries(species).map(([pen, a]) => [pen, a.animal]));
  const ground = (x, z) => { const h = ctx.height(x, z); return Number.isFinite(h) && h > 0.1 ? h : 0.75; };
  const swap = (k, heap) => { me.heaps[k]?.remove(); me.heaps[k] = heap; heap?.show(); };

  const top = 0.635; // the soil of a raft
  me.beds = () => farms().map((f, i) => {
      const spot = "field_" + (i + 1), at = ctx.spot("raft_" + (i + 1))?.at; if (!at) return null;
      return { key: f.key, n: i + 1, spot, at, farm: f, plots: f.plots.map((p, n) => { const [x, z] = plotAt(f.key, n, at); return { ...p, id: p?.id || f.key + ":" + n, at: [x, z], y: top + 0.1 }; }) };
    }).filter(Boolean);
  async function drawFields(turn) {
    me.fields = me.beds();
    const list = me.fields.flatMap((f) => raft(f.farm, f.at)).filter((m) => !m.plot || !me.hide.has(m.plot)); if (!list.length) return swap("fields", null);
    const heap = await scatter(ctx, library(CROPS), list, () => top);
    if (me !== now || turn !== me.turn) return heap.remove(); swap("fields", heap);
  }
  async function drawThings(turn) {
    const pens = friend ? friend.coop?.counts || {} : eco().farm?.pens || {};
    const p = placements(eco().placed, defs, { pens, animals, hide: me.hide }); me.items = p.items;
    ctx.block("things", p.solids); stepOut(ctx, "start");
    const heap = p.models.length ? await scatter(ctx, library(THINGS), p.models, ground) : null;
    if (me !== now || turn !== me.turn) return heap?.remove(); swap("things", heap);
    me.lamps.splice(0).forEach((l) => l.remove());
    for (const l of p.lights) me.lamps.push(ctx.lamp([l.at[0], ground(...l.at) + l.up, l.at[1]], { r: l.r, color: "#ffb765" }));
  }
  const draw = () => { const turn = ++me.turn; return Promise.all([drawThings(turn), drawFields(turn)]).catch((e) => console.warn("home", e)); };
  me.again = (hide) => { if (hide) me.hide = new Set(hide); clearTimeout(timer); if (shape() !== me.shape) { me.shape = shape(); return ctx.world.refresh(); } return draw(); };
  let timer = 0;
  me.later = () => { clearTimeout(timer); timer = setTimeout(() => me === now && me.again(), 60); };
  const offs = [app.on?.("island", me.later), app.on?.("state", me.later), app.on?.("day", me.later), W.POCO_CROPS?.onChange?.(me.later)];
  ctx.onClose(() => { offs.forEach((f) => typeof f === "function" && f()); clearTimeout(timer); if (now === me) now = null; });

  if (!friend) ctx.add({ id: "home:cottage", at: "cottage", radius: 1.7, hit: "bld_cottage", icon: "home", priority: 2, label: () => app.t("Your cottage", "Tu casita"), action: () => app.t("Go in", "Entrar"), run: () => ctx.world.open("house") });
  const boat = ctx.spot("boat")?.at; if (boat) { moor(ctx, { at: [boat[0] + 2.6, boat[1]] }); ctx.shot({ at: boat, r: 5, yaw: -52, dist: 18.5, pitch: 23, lift: 1 }); } // from the side: the boat behind her, not in front of the view
  if (ctx.spot("kayak")) ctx.add({ id: "home:kayak", at: "kayak", radius: 1.4, icon: "play", label: () => app.t("Kayak", "Kayak"), action: () => app.t("Paddle", "Remar"), run: () => kayak(ctx) });
  // The rules (catalog, farms, crops) load after the first screen; the island is walkable meanwhile.
  const ready = defs.size && W.POCO_CROPS ? draw() : (app.needEco?.() || Promise.resolve()).then(() => { if (me !== now) return; for (const d of W.ISLAND_CATALOG?.items || []) defs.set(d.id, d); for (const [pen, a] of Object.entries(W.POCO_FARM?.species || {})) animals[pen] = a.animal; me.later(); }).catch((e) => console.warn("home", e));
  me.ready = ready; return Promise.race([ready, new Promise((r) => setTimeout(r, 1800))]);
}
/* Once around the whole island: how much of it there is by now. */
async function kayak(ctx) {
  const all = await ctx.load("models/rides.glb"), boat = all.getObjectByName("dyn_kayak"), paddle = all.getObjectByName("dyn_paddle"), [x0, z0, x1, z1] = ctx.world.engine.region;
  boat.add(paddle); ctx.root.add(boat); paddle.position.set(0, 0.74, 0.02);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rx = (x1 - x0) / 2 + 4.5, rz = (z1 - z0) / 2 + 3.5, a0 = Math.asin(Math.max(-0.9, Math.min(0.9, (2 - cx) / rx)));
  const way = course(Array.from({ length: 25 }, (_, i) => { const a = a0 - 0.16 - (Math.PI * 2 - 0.3) * i / 24; return [cx + Math.sin(a) * rx, cz + Math.cos(a) * rz]; }));
  await ride(ctx, { on: boat, seats: [[0, 0.12, -0.45], [0, 0.17, 0.7]], seconds: Math.min(44, way.length / 3.2), back: "kayak", text: app.t("Around your island", "Alrededor de tu isla"),
    move(k, o, t) { const p = way.at(way.length * (k + smooth(k)) / 2); o.position.set(p.x, 0.02 + 0.02 * Math.sin(t * 2), p.z); o.rotation.set(0, p.turn, 0.02 * Math.sin(t * 2.6)); paddle.rotation.set(0, 0.3 * Math.cos(t * 2.9), 0.42 * Math.sin(t * 2.9)); },
    view: chase({ dist: 13, pitch: 15, lift: 1 }) });
  boat.removeFromParent();
}
export { FIELD };
