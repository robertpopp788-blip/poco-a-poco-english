/* Area 5: what you know ("reviews"), the warm-up ("warmup"), the Trouble board ("trouble", { cat }), the level check ("levelcheck", { name }). */
import app from "../../core/app.js";
import { el, Pick, addIcons } from "../../ui/index.js";
import { addSettings } from "../../screens/more.js";
addIcons({ growth: '<path class="d" d="M4 20l5.500-7 4 3L20.500 6v14z"/><path d="M3 16l6-7 4.500 3.500L20.500 4M15.500 4h5v5"/>' });
app.screen("reviews", { load: () => import("./reviews.js") });
app.screen("warmup", { load: () => import("./warmup.js"), full: true });
app.screen("trouble", { load: () => import("./troubles.js") });
app.screen("progress", { load: () => import("../progress/index.js") }); // days, growth, lessons and best scores of this side
app.screen("levelcheck", { load: () => import("./levelcheck.js"), full: true });
/* The warm-up is offered first. The service is fetched right after the first screen, together with the side's content (which is ten
   times its size), so it is there when Today asks for the next step. If it comes later all the same, Today draws itself once more. */
let memory = null, coming = null;
const service = () => (coming ||= import("./index.js").then((m) => { app.memory = { plan: m.today, decks: () => m.catalog()?.decks || [], items: () => m.catalog()?.items || {} }; return (memory = m); })); // app.memory: what the goals are chosen by
app.learnMedals = () => service().then(() => import("./medals.js")); // chip(item) and line(item) for the cards of Learn, room() for the trophies page
app.learnTrophies = () => service().then((m) => m.trophies()); // "Learning" on the trophies page
app.on("ready", () => { if (app.side) service(); });
app.on("content", async ({ side }) => { const late = !memory; await service(); memory.catalog(side); if (app.S) { app.emit("memory", {}); if (late) app.emit("dots"); } });
app.addStep(10, () => (memory && memory.ready() && app.S && app.P() !== undefined ? memory.step() : null));
addSettings("learning", () => {
  if (!memory?.ready() || !app.S) return null;
  return el("div", el("p.lead", app.t("Warm-up time a day", "Calentamiento al día")), el("p.small.dim", app.t("What doesn't fit waits for tomorrow.", "Lo que no quepa espera a mañana.")), Pick([3, 5, 10, 15].map((n) => ({ id: n, title: `${n} min` })), memory.sideRec().budget, (n) => memory.setBudget(n), { label: "Minutes a day" }));
});
