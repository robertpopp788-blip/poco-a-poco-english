/* Area 5: what you know ("reviews"), the warm-up ("warmup"), the Trouble board ("trouble", { cat }), the level check ("levelcheck", { name }). */
import app from "../../core/app.js";
app.screen("reviews", { load: () => import("./reviews.js") });
app.screen("warmup", { load: () => import("./warmup.js"), full: true });
app.screen("trouble", { load: () => import("./troubles.js") });
app.screen("levelcheck", { load: () => import("./levelcheck.js"), full: true });
/* The warm-up is offered first. What is due is known once the side's content is here, so the service loads after it and says "memory". */
let memory = null;
app.on("content", async ({ side }) => { memory = await import("./index.js"); memory.catalog(side); if (app.S) app.emit("memory", {}); });
app.addStep(10, () => (memory && memory.ready() && app.S && app.P() !== undefined ? memory.step() : null));
