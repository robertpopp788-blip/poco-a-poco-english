/* Area 10: carrots, shops, wardrobe, farm, fields, kitchen, jobs, fishing, museum, missions, trophies. Keep this file tiny. */
import app from "../core/app.js";
import { system } from "../core/unlock.js";
import { SYSTEMS, addSystem } from "../screens/more.js";
import { OPENING } from "./opening.js";
OPENING.forEach(system);
const screen = (load, names, o) => names.forEach((n) => app.screen(n, { load, ...o }));
screen(() => import("./screens/farm.js"), ["farm", "fields"]);
screen(() => import("./screens/shop.js"), ["shop"]);
screen(() => import("./screens/kitchen.js"), ["kitchen"]);
screen(() => import("./screens/bag.js"), ["bag", "wardrobe", "pets"]);
screen(() => import("./screens/crew.js"), ["jobs", "taxes"]);
screen(() => import("./screens/collection.js"), ["museum", "trophies", "diary"]);
screen(() => import("./screens/goals.js"), ["missions"]);
screen(() => import("./screens/back.js"), ["back"]);
screen(() => import("./screens/fishing.js"), ["fishing", "sea"], { full: true });
screen(() => import("./screens/stove.js"), ["stove"], { full: true });
/* Twenty lists became seven, so the menu has fewer tiles. */
for (const id of ["fields", "wardrobe", "pets", "taxes", "trophies", "diary"]) { const i = SYSTEMS.findIndex((s) => s.id === id); if (i >= 0) SYSTEMS.splice(i, 1); }
addSystem({ id: "farm", icon: "barn", hue: 3, title: "Farm", titleEs: "Granja", order: 1 }); addSystem({ id: "bag", icon: "bag", hue: 1, title: "Bag", titleEs: "Bolsa", order: 3 });
addSystem({ id: "jobs", icon: "job", hue: 4, title: "Crew", titleEs: "Equipo", order: 70 }); addSystem({ id: "museum", icon: "museum", hue: 6, title: "Collection", titleEs: "Colección", order: 80 });
app.on("world", (w) => import("./world.js").then((m) => m.default(w)));
screen(() => import("./screens/decorate.js"), ["decorate"]);
