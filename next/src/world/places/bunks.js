/* The bunkhouse, from the inside (next/art3d/inn): every bed with the name of who sleeps in it. From ten to six they are in it.
   Who has which bed is v90's rule (jobs.beds()): the one in charge first, then whoever has worked longest. Without a bed: a mat on the floor.
   Spots: door · start · middle · bed_1..3. */
import app from "../../core/app.js";
import { el } from "../../ui/index.js";
import { outside, tags, windowView } from "./rooms/room.js";

export const glb = "models/bunks.glb", mood = "indoor", spawn = { at: "start" };
export const bounds = [[-4.55, -3.05], [4.55, -3.05], [4.55, 3.05], [-4.55, 3.05]];
export const view = { dist: 12.2, pitch: 30, yaw: 16, lift: 0.5 };
export const shots = (innerHeight > innerWidth ? [0] : [0, 1]).map(() => ({ at: [0, 0], r: 30, look: [0, -0.5] }));
const BUNK = [-2.95, 0.05, 3.05], Z = -2.38, LOW = 0.46, HIGH = 1.62, MATS = [1.55, 2.65, 3.75]; // art3d/inn
const asleep = (h) => h >= 22 || h < 6, main = (t) => t.main ?? t;

export async function build(ctx) {
  const { world } = ctx, lie = []; let shut = false; ctx.onClose(() => { shut = true; }); outside(ctx, "bunkhouse");
  await app.needEco?.(); const [{ jobs }, { nameOf }, { Pic }, A] = await Promise.all([import("../../life/eco.js"), import("../../life/words.js"), import("../../life/kit.js"), import("../../life/actions.js")]); if (shut || !app.S?.eco) return;
  const house = () => jobs.housing();
  ctx.add({ id: "bunks:crew", at: "middle", radius: 1.7, icon: "job", label: () => app.t("Your crew", "Tu equipo"), action: () => app.t("See their work", "Ver su trabajo"), run: () => app.go("jobs") });
  ctx.add({ id: "bunks:more", get at() { return "bed_" + Math.min(3, house().level + 1); }, radius: 1.3, priority: 2, icon: "moon", when: () => house().nextPrice !== null && house().used < house().crew,
    label: () => app.t(`${house().nextBeds} beds, ${house().nextPrice} carrots`, `${house().nextBeds} camas, ${house().nextPrice} zanahorias`), action: () => app.t("Build more beds", "Poner más camas"),
    run() { const r = A.buildBunks(); app.toast(app.t(...[].concat(r.ok ? r.text : r.why))); } });
  if (world.flat) return;
  windowView(ctx); const names = tags(ctx), show = (n, on) => { const o = ctx.node(n); if (o) o.visible = on; };
  /* Somebody lying on their back, the head on the pillow: to the west in a bed, to the north on a mat. */
  function sleeper(id, x, y, z, north) {
    const a = ctx.cast("bed:" + id, { model: id, at: [x, z], exact: true, y: 0, solid: false, turn: 0 }); lie.push(a);
    a.ready.then(() => {
      const o = a.model?.object; if (!o || a.gone) return; const h = Math.min(1.45, a.height || 1); o.rotation.order = "YXZ"; o.rotation.set(-Math.PI / 2, north ? 0 : Math.PI / 2, 0);
      o.position.set(north ? 0 : h - 0.95, y + (north ? 0.16 : 0.2), north ? h / 2 : 0); a.model.mood?.("sleep"); ctx.dirty();
    });
  }
  function draw() {
    if (shut || !app.S?.eco) return; lie.splice(0).forEach((a) => a.remove()); names.clear();
    const h = house(), night = asleep(ctx.light().hour), all = jobs.beds(), team = jobs.team().workers, solids = [];
    BUNK.forEach((x, i) => { show("dyn_bunk" + (i + 1), i < h.level); if (i < h.level) solids.push({ box: [x, Z, 2.35, 1.2] }); });
    const does = (c) => { const w = team.find((q) => q.pet === c.pet); return c.role === "manager" ? app.t("Walks with you", "Camina contigo") : w ? app.t(w.en, w.es) : ""; };
    const tag = (c, at, extra) => { const n = nameOf(c.pet); names.add(el("button.room-tag", { type: "button", onclick: () => app.go("jobs", c.role === "manager" ? {} : { pet: c.pet }) }, Pic(c.pet), el("b", app.side === "es" ? n[1] : n[0]), el("small", extra || main(night && c.role !== "manager" ? app.t("Asleep", "Durmiendo") : does(c)))), at); };
    for (let i = 0; i < 6; i++) {
      const c = all.find((q) => q.bed === i), x = BUNK[i >> 1], y = i % 2 ? HIGH : LOW, there = i < h.beds, inBed = !!(there && c && night && c.role !== "manager"); show("dyn_quilt" + (i + 1), inBed);
      if (!there) continue; const at = [x + 0.1, y + 0.62, Z + 0.5];
      if (c) tag(c, at); else names.add(el("span.room-tag.free", main(app.t("Free bed", "Cama libre"))), at);
      if (inBed) sleeper(c.pet, x, y, Z);
    }
    const out = all.filter((c) => c.bed === null).slice(0, 3);
    MATS.forEach((x, i) => { const c = out[i]; show("dyn_mat" + (i + 1), !!c); if (!c) return; solids.push({ box: [x, 1.75, 0.8, 1.7] }); tag(c, [x, 0.6, 0.9 + (i % 2) * 1.7], main(app.t("No bed yet", "Aún sin cama"))); if (night && c.role !== "manager") sleeper(c.pet, x, 0.07, 1.75, true); });
    ctx.block("bunks", solids); ctx.dirty();
  }
  draw(); for (const e of ["day", "island"]) { const off = app.on(e, draw); if (typeof off === "function") ctx.onClose(off); }
  let was = null; ctx.on("time", () => { const n = asleep(ctx.light().hour); if (was !== null && n !== was) draw(); was = n; });
}
