/* Area 10: carrots, shops, wardrobe, farm, fields, kitchen, jobs, fishing, museum, missions, trophies. Keep this file tiny. */
import app from "../core/app.js";
import { SYSTEMS, addNote, addSystem } from "../screens/more.js";
import { early } from "./early.js";
addNote(-1, () => (globalThis.POCO_FARM && app.life ? null : early())); // until the rules are there and say it themselves (index.js)
/* A day on which the farm couldn't be loaded or shown is written down here (S.next.life.faults) and doesn't count as unfed: excuse.js. Seen
   after all on the same day: then nothing was wrong. */
const fault = (kind, bad) => { const S = app.S; if (!S) return; const n = (S.next ||= {}), l = (n.life ||= {}), day = app.today(), had = l.faults?.[day]?.[kind]; if (!!had === bad) return; if (bad) ((l.faults ||= {})[day] ||= {})[kind] = 1; else { delete l.faults[day][kind]; if (!Object.keys(l.faults[day]).length) delete l.faults[day]; } app.save({ quiet: true }); };
const farm = (name, params) => ["farm", "fields", "back"].includes(name) || (name === "home" && params?.place === "home");
let broke = "";
const care = () => app.soonEco().then(() => fault("load", false), () => fault("load", true));
app.on("idle", care); app.on("wake", care); app.on("day", care);
app.on("life:fault", ({ kind }) => setTimeout(() => fault(kind, true), 0));
app.on("screen:failed", ({ name }) => { broke = name; if (farm(name, app.current()?.params)) fault("show", true); });
app.on("offline", ({ screen } = {}) => { if (farm(screen) || (screen === "world" && app.current()?.params?.place === "home")) fault("show", true); });
app.on("screen", ({ name, params }) => { if (broke !== name && farm(name, params) && name !== "home") fault("show", false); broke = ""; });
const screen = (load, names, o) => names.forEach((n) => app.screen(n, { load, ...o }));
screen(() => import("./screens/farm.js"), ["farm", "fields"]);
screen(() => import("./screens/shop.js"), ["shop"]);
screen(() => import("./screens/kitchen.js"), ["kitchen"]);
screen(() => import("./screens/bag.js"), ["bag", "wardrobe", "pets"]);
screen(() => import("./screens/crew.js"), ["jobs", "taxes"]);
screen(() => import("./screens/collection.js"), ["museum", "trophies", "diary"]);
screen(() => import("./screens/goals.js"), ["missions"]);
screen(() => import("./screens/back.js"), ["back"]);
screen(() => import("./screens/farewell.js"), ["farewell"], { full: true });
screen(() => import("./screens/fishing.js"), ["fishing", "sea"], { full: true });
screen(() => import("./screens/stove.js"), ["stove"], { full: true });
/* Twenty lists became seven, so the menu has fewer tiles. */
for (const id of ["fields", "wardrobe", "pets", "taxes", "trophies", "diary"]) { const i = SYSTEMS.findIndex((s) => s.id === id); if (i >= 0) SYSTEMS.splice(i, 1); }
addSystem({ id: "farm", icon: "barn", hue: 3, title: "Farm", titleEs: "Granja", order: 1 }); addSystem({ id: "bag", icon: "bag", hue: 1, title: "Bag", titleEs: "Bolsa", order: 3 });
addSystem({ id: "jobs", icon: "job", hue: 4, title: "Crew", titleEs: "Equipo", order: 70 }); addSystem({ id: "museum", icon: "museum", hue: 6, title: "Collection", titleEs: "Colección", order: 80 });
app.on("world", (w) => import("./world.js").then((m) => m.default(w)));
screen(() => import("./screens/decorate.js"), ["decorate"]);
