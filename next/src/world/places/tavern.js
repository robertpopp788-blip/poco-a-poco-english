/* Moonrise Tavern, from the inside (next/art3d/inn): the bar, the jukebox, darts and pool. Whoever works for you sits here from five o'clock.
   Spots: door · start · bar · keeper · jukebox · darts · pool · seat_0..3. The games are in rooms/. */
import app from "../../core/app.js";
import { outside, windowView } from "./rooms/room.js";

export const glb = "models/tavern.glb", mood = "indoor", spawn = { at: "start" };
export const bounds = [[-4.95, -3.75], [4.95, -3.75], [4.95, 3.75], [-4.95, 3.75]];
export const view = { dist: 13.6, pitch: 32, yaw: 22, lift: 0.5 };
export const shots = (innerHeight > innerWidth ? [0] : [0, 1]).map(() => ({ at: [0, 0], r: 30, look: [0, -0.2] }));

const LINES = { // what the one behind the bar says when there is nothing to pour
  crew: ["Bring your crew one evening. The first round is worth it.", "Trae a tu equipo una tarde. La primera ronda vale la pena."],
  early: ["I open the taps at five. The darts are free all day.", "Abro la barra a las cinco. Los dardos son gratis todo el día."],
  done: ["What an evening! They're still humming that song.", "¡Qué noche! Siguen tarareando esa canción."]
};
export async function build(ctx) {
  const { world } = ctx, add = (id, o) => ctx.add({ id: "tavern:" + id, at: id, radius: 1.3, ...o }); let shut = false; ctx.onClose(() => { shut = true; });
  outside(ctx, "tavern");
  add("jukebox", { hit: "jukebox", icon: "sound", label: () => app.t("Jukebox", "Rocola"), action: () => app.t("Pick a record", "Elegir un disco"), run: () => import("./rooms/jukebox.js").then((m) => m.jukebox(ctx)) });
  add("bar", { hit: "bar", icon: "chat", priority: 1, label: () => app.t("The bar", "La barra"), action: () => app.t("Order a round", "Pedir una ronda"), run: order });
  if (world.flat) return;
  add("darts", { hit: "dartboard", icon: "play", label: () => app.t("Darts", "Dardos"), action: () => app.t("Play", "Jugar"), run: () => import("./rooms/darts.js").then((m) => m.darts(ctx)) });
  add("pool", { hit: "dyn_pool", icon: "play", label: () => app.t("Pool", "Billar"), action: () => app.t("Play", "Jugar"), run: () => import("./rooms/pool.js").then((m) => m.pool(ctx)) });
  windowView(ctx);
  const at = ctx.spot("keeper")?.at; if (at) { const k = ctx.cast("keeper", { model: "barkeep", at, exact: true, face: [at[0], 3], solid: false }); k.ready.then(() => k.model?.object.position.setY(0.18)); } // on a step, to look over the bar

  async function order() {
    const { jobs } = await import("../../life/eco.js"), why = jobs.outingWhy("beer"), k = world.actor("keeper"); k?.face("player");
    if (LINES[why]) { if (!k) return app.toast(app.t(...LINES[why])); k.play("nod"); return world.say("keeper", app.t(...LINES[why]), { ms: 5200 }); }
    (await import("../../life/screens/outing.js")).outing();
  }
  /* The crew, once their day is done. */
  const sat = [];
  async function company() {
    await app.needEco?.(); const { jobs, ECO } = await import("../../life/eco.js"); if (shut || !app.S?.eco) return;
    sat.splice(0).forEach((a) => a.remove()); const h = ctx.light().hour; if (h < jobs.core.OPENS || h >= 22) return;
    jobs.team().workers.filter((w) => w.pet !== ECO().pets?.active).slice(0, 4).forEach((w, i) => {
      const s = ctx.spot("seat_" + i); if (!s) return;
      const a = ctx.cast("crew:" + w.pet, { model: w.pet, at: s.at, exact: true, y: 0, face: s.look, solid: false }); sat.push(a); a.ready.then(() => { a.model?.hold?.("sit", { h: 0.45 }); a.model?.mood?.("happy"); });
    });
  }
  company().catch((e) => console.warn("tavern", e)); let was = null;
  ctx.on("time", () => { const h = Math.floor(ctx.light().hour); if (was !== null && h !== was) company(); was = h; });
}
