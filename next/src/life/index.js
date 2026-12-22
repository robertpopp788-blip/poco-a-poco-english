/* Island life, for the other areas. Loaded with the rules (core/packs/rules.js), so it is ready at "eco:ready".
     app.life.round()      what needs hands today: [job, ...] (round.js)          app.life.headline()   one line about the island, or null
     app.life.wish()       what the player is saving for                          app.life.WishBar      the same as a bar (a promise of an element)
     app.life.act          every action (actions.js)                              event "island" { type, ... } after each one */
import app from "../core/app.js";
import world from "../world/index.js";
import { addNote, setDot } from "../screens/more.js";
import { ECO, mine, today, item } from "./eco.js";
import { report, merge, absent } from "./catchup.js";
import * as act from "./actions.js";
import * as R from "./round.js";
import { goals, addExtra, note, friends } from "./goals.js";
import { wish } from "./wish.js";
import { low, nameOf } from "./words.js";

const money = (n) => `${n} ${n === 1 ? "carrot" : "carrots"}`;
const t = (p) => app.t(p[0], p[1]);
export const round = () => R.list(ECO(), today(), { seed: act.seedFor, open: app.unlocked });

/* Choosing a spot by walking there needs the 3D island; without it the bag picks a free one. */
const carry = (id, uid) => app.go("decorate", { id, uid });

/* The days away are told once: kept in the save until the card has been read. */
function came() {
  if (!app.S?.eco) return;
  const r = report(ECO());
  if (r) mine().back = merge(mine().back, r);
  if (r || mine().seen !== today()) { mine().seen = today(); app.save({ quiet: true }); }
  count();
}
/* The lines for Today: coming back first, then in one line all that needs care, then the harvest or what needs hands. */
const farmGo = () => (app.unlocked("farm") ? ["farm"] : myIsland().go);
function care() {
  const c = !mine().back && R.care(round()); if (!c) return null;
  return { id: "care", first: true, icon: c.only === "tax" ? "letter" : "paw", hue: 4, title: t(c.say), sub: helped(c.say, c.only === "tax" ? null : c.late ? ["The shop is closed until the taxes are paid.", "La tienda abre cuando pagues los impuestos."] : null), go: c.only === "tax" ? ["taxes"] : farmGo() };
}
export function headline() {
  const b = mine().back;
  if (b) { const l = absent(b) ? ["Welcome back", "Qué bueno que volviste"] : ["News from your island", "Noticias de tu isla"]; return { id: "back", first: true, icon: "island", hue: 4, title: t(l), sub: helped(l, b.quiet ? ["The island rested while you were away.", "La isla descansó mientras no estabas."] : b.animals.length + b.companions.length ? ["A harvest, and some sad news too", "Una cosecha, y también una noticia triste"] : ["See what the island did meanwhile", "Mira qué hizo la isla mientras tanto"]), go: ["back"] }; }
  const list = R.groups(round(), { can: !!ECO().inv.watering_can_big, carrots: ECO().carrots }).filter((g) => !g.jobs.some((x) => x.care)), j = list[0]; // what needs care has its own line above
  if (!j) return null;
  const ripe = list.find((g) => g.jobs.some((x) => x.kind === "pick")), one = ripe && new Set(ripe.jobs.map((x) => x.crop || x.art)).size === 1 && ripe.jobs[0].name;
  if (ripe) { const l = one ? [`${one[0]}: ready to pick`, `Ya puedes cosechar: ${low(one)[1]}`] : ["Your harvest is ready", "Tu cosecha está lista"]; return { id: "round", icon: "barn", hue: 3, title: t(l), sub: helped(l, ["On your farm", "En tu granja"]), go: ["farm"] }; } // good news before chores
  // Before the farm has opened there is only a companion to feed: on the island itself, with the action button. No page for it.
  const l = R.groupLine(j), farm = app.unlocked("farm"), tax = j.kind === "tax", where = farm ? ["On your farm", "En tu granja"] : ["On your island", "En tu isla"];
  return { id: "round", icon: j.kind === "meal" ? "paw" : j.kind === "pick" ? "barn" : tax ? "letter" : "sprout", hue: 3, title: t(l), sub: helped(l, tax ? null : where), go: tax ? ["taxes"] : farmGo() };
}
/* The small second line: on the English side the same thing in Spanish, elsewhere a word more. */
const helped = (l, more) => t(l).help || (more ? t(more) : "");
const ready = () => { if (app.S.next.intro?.length) return null; const w = wish(); return w?.ready ? { icon: "shop", hue: 1, title: t([`You can get: ${low(w.name)[0]}`, `Ya te alcanza: ${low(w.name)[1]}`]), sub: helped([`You can get: ${low(w.name)[0]}`, `Ya te alcanza: ${low(w.name)[1]}`], [`${w.price} carrots`, `${w.price} zanahorias`]), go: ["shop", { item: w.id }] } : null; };
const goal = () => { if (!app.unlocked("missions") || app.S.next.intro?.includes("missions")) return null; // "New: Goals" says it already
  const n = goals().ready; return n ? { icon: "goal", hue: 5, title: t([n === 1 ? "A goal is done" : `${n} goals are done`, n === 1 ? "Cumpliste una meta" : `Cumpliste ${n} metas`]), sub: helped([n === 1 ? "A goal is done" : `${n} goals are done`, n === 1 ? "Cumpliste una meta" : `Cumpliste ${n} metas`], ["Take your carrots", "Recoge tus zanahorias"]), go: ["missions"] } : null; };
const back = () => (app.S?.eco && mine().back ? headline() : null);
addNote(-1, back); addNote(0, () => (globalThis.POCO_FARM && app.S?.eco ? care() : null)); addNote(20, () => (globalThis.POCO_FARM && app.S?.eco && !back() ? headline() : null)); // coming back is told first, before anything new
addNote(30, goal); addNote(40, ready);
/* A plain dot, never a number: something ripened, or somebody is hungry. How much is waiting is nobody's homework. */
const DOT = "\u00a0"; // the dock writes what it is given
function count() { setDot("island", mine().back || round().some((j) => j.care || ["pick", "collect", "meal"].includes(j.kind)) ? DOT : 0); }

app.on("eco:ready", came);
for (const e of ["day", "state", "wake"]) app.on(e, () => app.S && setTimeout(came, 0));
app.on("island", count);
/* Carrots never arrive without a word: which trophy, and how many. (Lessons, boards and goals say it on their own card.) */
app.on("trophies", ({ list = [], carrots = 0 } = {}) => {
  if (!list.length || !carrots) return;
  const names = list.map((x) => (typeof x.name === "string" ? [x.name, x.name] : [x.name?.main || "", x.name?.help || x.name?.main || ""])), more = names.length - 1;
  app.toast(app.t(`${more ? "Trophies" : "Trophy"}: ${names[0][0]}${more ? ` and ${more} more` : ""}. +${money(carrots)}`, `${more ? "Trofeos" : "Trofeo"}: ${names[0][1]}${more ? ` y ${more} más` : ""}. +${carrots}`), { icon: "trophy", ms: 4500, news: true });
});
/* Friends count for goals; a dish given away counts in the kitchen. ("friend" with a kind is about the neighbors.) */
app.on("visit", () => note("visit")); app.on("friend", (e) => !e?.kind && note("friend"));
/* A finished round, counted as the old game did: a lesson, or a board with "90%" and "beat your best" (area 5 counts those: S.mem.sides[side].pb). */
const LESSONS = ["lesson", "words", "sort", "paragraph"], REVIEW = ["check", "trouble", "quest", "levelcheck"], bests = () => Object.values(app.S?.mem?.sides || {}).reduce((n, x) => n + (x?.pb || 0), 0);
let best = null; app.on("screen", ({ full }) => { if (full) best = bests(); });
app.on("round:end", ({ kind, pct } = {}) => app.needEco().then(() => {
  if (LESSONS.includes(kind)) return note("lesson"); if (REVIEW.includes(kind)) return;
  note("board"); if (pct >= 90) note("ace"); const now = bests(); if (now > (best ?? now)) note("best"); best = now;
}));
/* How many friends decides which goal is offered: visit one, or find one. Asked once, after the account is there. */
let asked = false;
app.on("cloud", async () => { if (asked || !app.cloud.user() || !app.S) return; asked = true; try { const l = await (await app.cloud.api()).isl.friends(); await app.needEco(); friends((l || []).length); } catch (e) { asked = false; } });
app.on("gift:sent", (e) => globalThis.POCO_KITCHEN?.gave?.(e?.item));
/* The way to my own island, always there (Today and the menu show it): no system opens it and nothing closes it. */
const myIsland = () => ({ icon: "island", title: t(["My island", "Mi isla"]), sub: t(["Your cottage, your farm and your pier", "Tu casita, tu granja y tu muelle"]), go: ["home", { walk: true, place: "home" }] });
app.life = { round, myIsland, headline, wish, act, goals, addExtra, note, item, nameOf, world, get carry() { return world.flat ? null : carry; }, WishBar: (o) => import("./kit.js").then((k) => k.WishBar(o)) };
