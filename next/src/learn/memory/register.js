/* Area 5: what you know ("reviews"), the warm-up ("warmup"), the Trouble board ("trouble", { cat }), the level check ("levelcheck", { name }). */
import app from "../../core/app.js";
app.screen("reviews", { load: () => import("./reviews.js") });
app.screen("warmup", { load: () => import("./warmup.js"), full: true });
app.screen("trouble", { load: () => import("./troubles.js") });
app.screen("levelcheck", { load: () => import("./levelcheck.js"), full: true });
/* The warm-up is offered first. The service is fetched together with the side's content (which is ten times its size), so it is there
   when home asks for the next step; if it comes later all the same, "memory" says so. */
let memory = null;
const service = import("./index.js").then((m) => (memory = m));
app.on("content", async ({ side }) => { await service; memory.catalog(side); if (app.S) app.emit("memory", {}); });
app.addStep(10, () => (memory && memory.ready() && app.S && app.P() !== undefined ? memory.step() : null));
