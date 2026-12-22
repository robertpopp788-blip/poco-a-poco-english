/* The quiet daily things, started once with the first island: one line about what is on, the fishing tournament, "a letter came",
   and what the living part (area 10) may use: the shop discount of a good friend and the day's extra goal of an event. */
import app from "../core/app.js";
import world from "../world/index.js";
import * as E from "./events.js";
import * as H from "./hearts.js";
import { person, PEOPLE } from "./people.js";
import { addNote } from "../screens/more.js";
import * as Buddy from "./buddy.js";

globalThis.POCO_LIFE_NPC ||= {}; Object.assign(globalThis.POCO_LIFE_NPC, { discount: H.discount, shopped: H.shopped });
const event = ({ side, day }) => { const m = E.mission(side, day); return m ? [m] : []; };
let extra = false; const offer = () => { if (!extra && app.life?.addExtra) { extra = true; app.life.addExtra(event); } };

/* One event a day is said out loud, the first time she comes to an island where it happens. The rest is in the calendar. */
export function announce(place) {
  if (!app.S || new URLSearchParams(location.search).has("date")) return null;
  const s = E.state(), k = E.key(), x = E.active(place).filter(E.special).find((e) => !s.seen[e.uid]); if (!x) return null;
  s.seen[x.uid] = k; for (const id in s.seen) if (s.seen[id] < E.core.addDays(k, -40)) delete s.seen[id];
  app.save({ quiet: true }); app.toast(app.t(x.title[0], x.title[1]), { icon: "calendar" }); return x;
}
/* The first thing bought from a keeper each day makes friends. */
app.on("island", (e) => { const k = e?.type === "buy" && e.shop && PEOPLE.find((p) => p.shop === e.shop); if (k) H.shopped(k.id); });
/* The mailbox by the gate, hers or a friend's. */
let box = null;
function mailbox(place) {
  box?.(); box = null; if (place !== "home") return; const owner = app.current()?.params?.visit;
  box = world.add({ id: "home:mailbox", place, at: "mailbox", radius: 1.6, icon: "letter", priority: 1, label: () => app.t("Mailbox", "Buzón"), action: () => app.t("Open", "Abrir"), run: async () => { const N = owner && await import("./notes.js"), names = N && await N.names().catch(() => null); app.go("mailbox", owner ? { owner, name: names?.get(owner) } : {}); } });
}
export function start(place) { offer(); Buddy.start(place); mailbox(place); setTimeout(() => { if (globalThis.document && !document.body.classList.contains("talking")) announce(place); }, 2600); }

let queue = 0; const tell = (en, es, icon) => { queue = Math.max(queue, Date.now()); const wait = queue - Date.now(); queue += 3200; setTimeout(() => app.toast(app.t(en, es), { icon }), wait + 900); };
app.on("letter", ({ id }) => tell(`A letter from ${person(id).name}`, `Una carta de ${person(id).name}`, "letter"));
app.on("perk", ({ id, kind }) => {
  const p = person(id); if (!p) return;
  if (kind === "discount") tell(`${p.name} gives you a discount now`, `${p.name} ya te hace descuento`, "shop");
  if (kind === "photo") tell(`A photo of ${p.name} for your album`, `Una foto de ${p.name} para tu álbum`, "camera");
});
app.on("save", () => E.tournament());
addNote(40, () => { const m = H.letters().find((x) => !x.read); return m && person(m.from) ? { icon: "letter", hue: 1, title: app.t(`A letter from ${person(m.from).name}`, `Una carta de ${person(m.from).name}`), sub: app.t("It's in your mailbox.", "Está en tu buzón."), go: ["mailbox"] } : null; });
