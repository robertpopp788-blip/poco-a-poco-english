/* Your own island. Four sizes of land (eco.land.size), modelled in next/art3d/home; what you own stands on it.

   Spots: start · cottage (the door) · dock · boat · pier (fishing) · kayak · tree · mailbox · light (size 4) · tavern · bunkhouse ·
          field_1..10 (on the boardwalk beside a raft; `fieldSpot("garden")` says which) · find_1..4 · dig_1, dig_2
   Buildings you can tap: bld_cottage bld_tavern bld_bunkhouse landmark_tree raft_1..10.

   For the areas that tend it (life, story):
     home.fields()        -> [{ key, n, spot: "field_1", at, plots: [{ id, at, y, crop, stage }] }]   the farms that are open
     home.things()        -> [{ uid, id, at, turn, r, def }]     what is placed; a pen is one of them (id "coop", ...)
     home.redraw()        after something was planted, placed, fed... (it also listens to "island", POCO_CROPS and carrots spent)
     home.show(friend)    draw a friend's published island: { land, placed, fields | land.crops, coop, housing }; show(null) is yours again
     single(ctx, library(THINGS), "item_bench")   one loose thing, for carrying it while decorating (scatter.js) */
import app from "../../core/app.js";
import { landSize, farmsOf, plotAt, raft, placements, FIELD } from "./plan.js";
import { library, scatter } from "./scatter.js";

export const THINGS = "models/things.glb", CROPS = "models/crops.glb";
let friend = null, now = null;
const W = globalThis, eco = () => friend || app.eco?.() || app.S?.eco || {};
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
export const redraw = () => now?.later();

export function build(ctx) {
  const me = now = { ctx, shape: shape(), fields: [], items: [], heaps: {}, lamps: [], turn: 0 };
  const defs = new Map((W.ISLAND_CATALOG?.items || []).map((d) => [d.id, d])), species = W.POCO_FARM?.species || {};
  const animals = Object.fromEntries(Object.entries(species).map(([pen, a]) => [pen, a.animal]));
  const ground = (x, z) => { const h = ctx.height(x, z); return Number.isFinite(h) && h > 0.1 ? h : 0.75; };
  const swap = (k, heap) => { me.heaps[k]?.remove(); me.heaps[k] = heap; heap?.show(); };

  async function drawFields(turn) {
    const top = 0.635; // the soil of a raft
    me.fields = farms().map((f, i) => {
      const spot = "field_" + (i + 1), at = ctx.spot("raft_" + (i + 1))?.at; if (!at) return null;
      return { key: f.key, n: i + 1, spot, at, farm: f, plots: f.plots.map((p, n) => { const [x, z] = plotAt(f.key, n, at); return { ...p, id: p?.id || f.key + ":" + n, at: [x, z], y: top + 0.1 }; }) };
    }).filter(Boolean);
    const list = me.fields.flatMap((f) => raft(f.farm, f.at)); if (!list.length) return swap("fields", null);
    const heap = await scatter(ctx, library(CROPS), list, () => top);
    if (me !== now || turn !== me.turn) return heap.remove(); swap("fields", heap);
  }
  async function drawThings(turn) {
    const pens = friend ? friend.coop?.counts || {} : eco().farm?.pens || {};
    const p = placements(eco().placed, defs, { pens, animals }); me.items = p.items;
    ctx.block("things", p.solids);
    const heap = p.models.length ? await scatter(ctx, library(THINGS), p.models, ground) : null;
    if (me !== now || turn !== me.turn) return heap?.remove(); swap("things", heap);
    me.lamps.splice(0).forEach((l) => l.remove());
    for (const l of p.lights) me.lamps.push(ctx.lamp([l.at[0], ground(...l.at) + l.up, l.at[1]], { r: l.r, color: "#ffb765" }));
  }
  const draw = () => { const turn = ++me.turn; return Promise.all([drawThings(turn), drawFields(turn)]).catch((e) => console.warn("home", e)); };
  let timer = 0;
  me.later = () => { clearTimeout(timer); timer = setTimeout(() => { if (me !== now) return; if (shape() !== me.shape) { me.shape = shape(); ctx.world.refresh(); } else draw(); }, 60); };
  const offs = [app.on?.("island", me.later), app.on?.("state", me.later), app.on?.("day", me.later), W.POCO_CROPS?.onChange?.(me.later)];
  ctx.onClose(() => { offs.forEach((f) => typeof f === "function" && f()); clearTimeout(timer); if (now === me) now = null; });

  if (!friend) ctx.add({ id: "home:cottage", at: "cottage", radius: 1.7, hit: "bld_cottage", icon: "home", priority: 2, label: () => app.t("Your cottage", "Tu casita"), action: () => app.t("Go in", "Entrar"), run: () => ctx.world.open("house") });
  // The rules (catalog, farms, crops) load after the first screen; the island is walkable meanwhile.
  const ready = defs.size && W.POCO_CROPS ? draw() : (app.needEco?.() || Promise.resolve()).then(() => { if (me !== now) return; for (const d of W.ISLAND_CATALOG?.items || []) defs.set(d.id, d); for (const [pen, a] of Object.entries(W.POCO_FARM?.species || {})) animals[pen] = a.animal; me.later(); }).catch((e) => console.warn("home", e));
  me.ready = ready; return Promise.race([ready, new Promise((r) => setTimeout(r, 1800))]);
}
export { FIELD };
