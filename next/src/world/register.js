/* Area 6: the world. index.js is the small front door; the engine loads after the first screen. */
import app from "../core/app.js";
import world from "./index.js";
/* The island radio: it comes on with the island and goes with it. Rounds take over by themselves (learn/player/sound.js). */
const radio = (side) => import("../learn/player/sound.js").then((m) => m.music.island(side)).catch(() => {});
app.on("world", () => radio(app.side));
world.on("close", () => radio(null));
/* The island of her side opens as soon as the first screen has settled. Its files are asked for as soon as
   the save says which one it is (everything of the first screen has arrived by then), so the line is never idle; after a deep link, once Today is there. */
const warm = () => { if (app.side && app.S && !app.isNew) world.warm(app.side, true); };
app.on("loaded", () => { if (location.hash.length < 2) warm(); }); app.on("ready", () => { if (document.body.dataset.screen === "home") warm(); });
app.world = world; // for the console and the tests
