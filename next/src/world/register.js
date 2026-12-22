/* Area 6: the world. index.js is the small front door; the engine loads after the first screen. */
import app from "../core/app.js";
import world from "./index.js";
/* The island radio: it comes on with the island and goes with it. Rounds take over by themselves (learn/player/sound.js). */
const radio = (side) => import("../learn/player/sound.js").then((m) => m.music.island(side)).catch(() => {});
app.on("world", () => radio(app.side));
world.on("close", () => radio(null));
app.world = world; // for the console and the tests
