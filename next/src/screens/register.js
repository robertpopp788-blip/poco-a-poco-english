/* Area 2: the screens. Keep this file tiny. */
import app from "../core/app.js";
app.screen("welcome", { load: () => import("./welcome.js"), full: true });   // title, side, name, level (app.isNew)
app.screen("home", { load: () => import("./home.js") });                     // the island with today's step on top
app.screen("learn", { load: () => import("./learn.js") });
app.screen("me", { load: () => import("./me.js") });
app.screen("missing", { load: () => import("./missing.js") });               // a screen nobody has built yet
