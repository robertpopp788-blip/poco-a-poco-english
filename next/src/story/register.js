/* Area 9: villagers, hearts, quests, events, seeing friends live. Loaded at the start, so only names and small listeners here. */
import app from "../core/app.js";
import world from "../world/index.js";
import { addSystem } from "../screens/more.js";
app.world = world; // for the console and the tests

/* ---------- models: everybody in models/actors (test: the list is cast.json's) ---------- */
const PEOPLE = "barkeep biscuit bun captain click collector dab dash dot fern flint fold gus hazel kite knot lyric mabel marco oak pearl pip pop skiff twill vera waltz wick zest alba beto cata chema chuy ines lalo licha luz lupita memo nico pili rosa sol tono valeria guide_bunny guide_parrot guide_ajo".split(" ");
const PETS = "bunny parrot ajo kitten puppy fox panda penguin hamster frog duckling redpanda koala dragon unicorn cloudsheep starjelly mushroom chispa manchas canela".split(" ");
let n = 0;
const make = (id, wear) => import("../world/actors/model.js").then((m) => m.make(m.has(id) ? id : "bunny", { wear, items: (x) => globalThis.ISLAND_CATALOG?.items.find((i) => i.id === x), seed: ++n * .37 }));
/* The player as she is now; a friend's copy gives its own look: { model: "player", look: { p, pk, wear } } */
world.models.define("player", (o) => { const l = o?.look || app.look(); return make(l.p === "boy" ? "boy" : "girl", l.wear?.player); });
for (const id of [...PEOPLE, ...PETS]) world.models.define(id, (o) => make(id, o?.wear));

/* ---------- the island's people ---------- */
const folk = world.folk = () => import("../world/actors/folk.js");
app.on("world", ({ place }) => folk().then((f) => { f.dress(); const still = (m) => world.place === place && m.start(place); import("./social.js").then(still); import("./day.js").then(still); import("./first.js").then(still); if (place === "home" || place === "house") import("./visit.js").then(still); import("../world/actors/party.js").then(still).catch((e) => console.error("party", e)); return f.arrive(place); }).catch((e) => console.error("folk", e)));
app.on("me", () => folk().then((f) => f.dress())); app.on("save", () => { if (world.place) folk().then((f) => f.dress()); });

/* ---------- her island for friends to visit ---------- */
const eco = app.on("save", () => { if (globalThis.POCO_CROPS && app.cloud.user() && !app.cloud.readOnly) { eco(); import("./publish.js").then((m) => m.soon()); } }); // from the first change on

/* ---------- screens ---------- */
for (const n of ["villagers", "quests", "calendar", "album", "mailbox"]) app.screen(n, { load: () => import(`./screens/${n}.js`) });
addSystem({ id: "villagers", title: "Neighbors" }); addSystem({ id: "quests", title: "Favors", titleEs: "Favores" });
/* A conversation with anybody, from anywhere: app.talk("owl_curator"), app.talk("marco", { game: "quiz" }) */
app.talk = (id, o) => import("./bar.js").then((m) => m.talk(id, o));
