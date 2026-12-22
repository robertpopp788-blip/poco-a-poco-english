/* Area 2: the screens. Keep this file tiny. */
import app from "../core/app.js";
import { isFull } from "../core/state.js";
import { addNote } from "./more.js";
const me = () => import("./me.js");
app.screen("welcome", { load: () => import("./welcome.js"), full: true });   // title, name, level (app.isNew)
app.screen("home", { load: () => import("./home.js") });                     // the island, with Today on top
app.screen("learn", { load: () => import("./learn.js") });
for (const n of ["me", "settings", "account", "password", "friends", "chat", "overseer", "copies", "which", "full"]) app.screen(n, { load: me });
app.screen("missing", { load: () => import("./missing.js") });               // a screen nobody has built yet
/* Two copies went on apart, or the phone is full: said when nothing is being played, and a line on Today until it's settled. */
const calm = async (go) => { while (document.body.classList.contains("full") && app.S) await new Promise((r) => setTimeout(r, 800)); go(); };
app.on("cloud:choose", () => calm(() => app.cloud.choice && app.go("which")));
app.on("save:failed", () => calm(() => isFull() && app.go("full")));
addNote(1, () => app.cloud.choice && { icon: "cloud", hue: 6, title: app.t("Two copies of your progress", "Dos copias de tu progreso"), sub: app.t("Pick the one to go on with", "Elige con cuál seguir"), go: ["which"] });
addNote(2, () => isFull() && { icon: "info", hue: 6, title: app.t("This device is full", "Ya no hay espacio"), sub: app.cloud.user() && !app.cloud.readOnly ? app.t("Your progress goes to your account only", "Tu progreso solo va a tu cuenta") : app.t("Your progress isn’t being saved", "Tu progreso no se está guardando"), go: ["full"] });
addEventListener("beforeunload", (e) => { if (isFull() && app.S && !(app.cloud.user() && app.cloud.status === "saved")) e.preventDefault(); }); // closing now would lose it
app.on("screen", ({ full }) => { if (!full) import("./shell.js"); });        // the dock and the drawn island, whoever's screen it is
