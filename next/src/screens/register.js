/* Area 2: the screens. Keep this file tiny. */
import app from "../core/app.js";
const me = () => import("./me.js");
app.screen("welcome", { load: () => import("./welcome.js"), full: true });   // title, name, level (app.isNew)
app.screen("home", { load: () => import("./home.js") });                     // the island, with Today on top
app.screen("learn", { load: () => import("./learn.js") });
for (const n of ["me", "settings", "account", "password", "friends", "chat", "overseer"]) app.screen(n, { load: me });
app.screen("missing", { load: () => import("./missing.js") });               // a screen nobody has built yet
app.on("screen", ({ full }) => { if (!full) import("./shell.js"); });        // the dock and the drawn island, whoever's screen it is
