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
import { low, nameOf, days } from "./words.js";

const t = (p) => app.t(p[0], p[1]);
export const round = () => R.list(ECO(), today(), { seed: act.seedFor, open: app.unlocked });

/* Choosing a spot by walking there needs the 3D island; without it the bag picks a free one. */
const carry = (id, uid) => app.go("decorate", { id, uid });

/* The days away are told once: kept in the save until the card has been read. */
function came() {
  if (!app.S?.eco) return;
  const r = report(ECO());
  if (r) { mine().back = merge(mine().back, r); app.save(); }
  count();
}
/* The one line for Today: coming back first, then what needs hands, then what will be ready. */
export function headline() {
  const b = mine().back;
  if (b) return { id: "back", icon: "island", hue: 4, title: t(absent(b) ? ["Welcome back", "Qué bueno que volviste"] : ["News from your island", "Noticias de tu isla"]), sub: b.quiet ? t(["The island rested while you were away.", "La isla descansó mientras no estabas."]) : t([`What happened in ${days(b.days)[0]}`, `Lo que pasó en ${days(b.days)[1]}`]), go: ["back"] };
  const list = R.groups(round(), { can: !!ECO().inv.watering_can_big, carrots: ECO().carrots }), j = list[0];
  if (j) { const l = R.groupLine(j); return { id: "round", icon: j.kind === "meal" ? "paw" : j.kind === "pick" ? "barn" : j.kind === "tax" ? "letter" : "sprout", hue: 3, title: t(l), sub: list.length > 1 ? t([`and ${list.length - 1} more on your farm`, `y ${list.length - 1} más en tu granja`]) : "", go: j.kind === "tax" ? ["taxes"] : ["farm"] }; }
  return null;
}
const ready = () => { const w = wish(); return w?.ready ? { icon: "shop", hue: 1, title: t([`You can get: ${low(w.name)[0]}`, `Ya te alcanza: ${low(w.name)[1]}`]), sub: t([`${w.price} carrots`, `${w.price} zanahorias`]), go: ["shop", { item: w.id }] } : null; };
const goal = () => { if (!app.unlocked("missions")) return null; const n = goals().ready; return n ? { icon: "goal", hue: 5, title: t([n === 1 ? "A goal is done" : `${n} goals are done`, n === 1 ? "Cumpliste una meta" : `Cumpliste ${n} metas`]), sub: t(["Take your carrots", "Recoge tus zanahorias"]), go: ["missions"] } : null; };
addNote(20, () => (globalThis.POCO_FARM && app.S?.eco ? headline() : null));
addNote(30, goal); addNote(40, ready);
function count() { setDot("island", (mine().back ? 1 : 0) + round().filter((j) => j.urgent || j.kind === "pick" || j.kind === "meal").length); }

app.on("eco:ready", came);
for (const e of ["day", "state", "wake"]) app.on(e, () => app.S && setTimeout(came, 0));
app.on("island", count);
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
app.life = { round, headline, wish, act, goals, addExtra, note, item, nameOf, world, get carry() { return world.flat ? null : carry; }, WishBar: (o) => import("./kit.js").then((k) => k.WishBar(o)) };
