/* Area 6: the world. index.js is the small front door; the engine loads after the first screen. */
import app from "../core/app.js";
import world from "./index.js";
/* The island radio: it comes on with the island and goes with it. Rounds take over by themselves (learn/player/sound.js). */
const radio = (side) => import("../learn/player/sound.js").then((m) => m.music.island(side)).catch(() => {});
app.on("world", () => radio(app.side));
world.on("close", () => radio(null));
/* The island of her side opens as soon as the first screen has settled. Its files are asked for the moment that is there, not before: the first screen
   comes first (0.3 s of it, measured). */
app.on("ready", () => { if (app.side && app.S && !app.isNew && document.body.dataset.screen === "home") world.warm(app.side, true); });
app.world = world; // for the console and the tests
