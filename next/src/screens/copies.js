/* Your other progress (Me > Backup and more), and picking one of two copies.
     go("copies")   every copy something took the place of (core/copies.js): use it, save it as a file, throw it away
     go("which")    two copies went on apart and the person picks (cloud.choice): one of two islands, or one of two whole progresses */
import app from "../core/app.js";
import { parse, isFull } from "../core/state.js";
import * as copies from "../core/copies.js";
import { el, ask, Button, Card, Icon, words } from "../ui/index.js";
import { download } from "./settings.js";

const t = app.t, many = (n, one, more = one + "s") => `${n.toLocaleString("en")} ${n === 1 ? one : more}`, len = (o) => Object.keys(o || {}).length;
const when = (at) => { const d = new Date(+at); return isNaN(d) ? "" : d.toLocaleDateString("en", { month: "long", day: "numeric" }) + ", " + d.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" }); };
/* What is in a copy, in a line or two: enough to know which one it is. */
export function facts(S, island) {
  const e = S.eco || {}, animals = Object.values(e.farm?.pens || {}).reduce((n, p) => n + (p?.animals?.length || 0), 0), things = (e.placed?.length || 0) + (e.indoor?.length || 0), pets = e.pets?.owned?.length || 0;
  const days = new Set([...Object.keys(S.days || {}), ...Object.keys(S.es?.days || {}), ...Object.keys(S.geo?.days || {})]).size, words2 = len(S.items) + len(S.pres?.items);
  const own = [many(e.carrots || 0, "carrot"), things && many(things, "thing") + " placed", animals && many(animals, "animal"), pets > 1 && many(pets, "companion")].filter(Boolean);
  return island ? own : [many(days, "day") + " played", many(words2, "word and sentence", "words and sentences"), ...own.slice(0, 1)];
}
const line = (l) => el("p.cp-facts", l.map((x) => el("span", x)));

/* ---------- the list ---------- */
const WHY = { lost: ["Another copy went on instead", "Otra copia siguió en su lugar"], backup: ["Before you loaded another copy", "Antes de cargar otra copia"], erased: ["Before you started over", "Antes de empezar de cero"], "before-next": ["The last one from the old game", "La última del juego anterior"],
  broken: ["Couldn’t be read", "No se pudo leer"], damaged: ["Before a repair", "Antes de una reparación"], tab: ["From a second open page", "De otra página abierta"], cloud: ["Couldn’t be read, from your account", "No se pudo leer, de tu cuenta"] };
export function list(box, { ctx }) {
  const draw = () => {
    const l = copies.list();
    box.replaceChildren(el("p", words(l.length ? t("When one copy of your progress takes the place of another, the other one is kept here. Only you see it, on this device.", "Cuando una copia de tu progreso toma el lugar de otra, la otra queda aquí. Solo tú la ves, en este dispositivo.") : t("Nothing here. If one copy of your progress ever takes the place of another, you will find the other one here.", "No hay nada. Si una copia de tu progreso toma el lugar de otra, aquí encontrarás la otra."))),
      ...l.map((x) => {
        const S = parse(x.json), usable = !!S;
        const use = async () => {
          if (!await ask(t("Go on with this copy?", "¿Seguir con esta copia?"), { yes: t("Use it", "Usarla"), text: t("What you have now is kept here too, so you can change back.", "Lo que tienes ahora también queda aquí, para que puedas regresar.") })) return;
          if (!app.cloud.useCopy(parse(x.json))) return app.toast(t("There is no room to keep what you have now. Save a copy as a file first, then throw it away here.", "No hay espacio para guardar lo que tienes. Guarda una copia como archivo y luego tírala aquí."));
          copies.drop(x.id); app.toast(t("Your progress is back", "Tu progreso está de vuelta"), { icon: "check" }); app.reset(app.isNew ? "welcome" : "home");
        };
        const gone = async () => { if (await ask(t("Throw this copy away?", "¿Tirar esta copia?"), { yes: t("Throw it away", "Tirarla"), no: t("Keep it", "Dejarla"), danger: true, text: t("This can’t be undone.", "Esto no se puede deshacer.") })) { copies.drop(x.id); draw(); } };
        return el("section.cp", { "data-why": x.why }, el("h3", words(t(...(WHY[x.why] || WHY.lost)))), el("p.dim", when(S?.savedAt || x.at)), usable ? line(facts(S)) : el("p", words(t("It is kept as it was. A newer version may be able to read it.", "Está como estaba. Quizá una versión nueva pueda leerla."))),
          el("div.acts", usable && Button(t("Use this one", "Usar esta"), use, { kind: "soft", icon: "refresh" }), Button(t("Save as a file", "Guardar como archivo"), () => download(`poco-a-poco-${x.why}.json`, "application/json", x.json), { kind: "quiet", icon: "copy" }), Button(t("Throw away", "Tirar"), gone, { kind: "quiet", icon: "trash" })));
      }));
  };
  draw(); ctx.on("cloud", draw);
}

/* ---------- one of two ---------- */
export function which(box, { ctx }) {
  const c = app.cloud, draw = () => {
    const x = c.choice; if (!x) return void box.replaceChildren(el("p", words(t("All is well: there is only one copy of your progress.", "Todo bien: solo hay una copia de tu progreso."))));
    const side = (k, title, sub) => { const S = x[k]; return Card({ class: "cp-one", "data-copy": k }, el("h3", words(title)), el("p.dim", when(S.savedAt) || sub), line(facts(S, !x.whole)), Button(t("Go on with this one", "Seguir con esta"), async () => { if (await c.pick(k) === false) app.toast(t("There is no room to keep the other one. Free some space on this device and try again.", "No hay espacio para guardar la otra. Libera espacio e intenta otra vez.")); }, { kind: "soft", wide: true, id: "pick-" + k })); };
    box.replaceChildren(el("p", words(x.whole ? t("This device and your account each have progress of their own. Pick the one to go on with.", "Este dispositivo y tu cuenta tienen cada uno su progreso. Elige con cuál seguir.") : t("You played on two devices. Everything you learned is already together, but the island went on in two ways. Pick the one to go on with.", "Jugaste en dos dispositivos. Lo que aprendiste ya está junto, pero la isla siguió de dos maneras. Elige con cuál seguir."))),
      el("div.cp-two", side("mine", t("This device", "Este dispositivo")), side("theirs", t("Your account", "Tu cuenta"))),
      el("p.dim", words(t("The other one is kept in Me, under Your other progress. Until you pick, you can go on playing here; your account waits.", "La otra queda en Yo, en Tu otro progreso. Mientras eliges puedes seguir jugando aquí; tu cuenta espera."))));
  };
  draw(); ctx.on("cloud", draw);
}
/* The phone is full: said once out loud, and it stays on Today and in Me until there is room again. */
export function full(box) {
  const safe = app.cloud.user() && !app.cloud.readOnly;
  box.append(isFull() ? el("div.block", el("p.lead", words(t("This device has no room left, so what you do now can’t be saved on it.", "Este dispositivo ya no tiene espacio, y lo que haces ahora no se puede guardar en él."))),
    el("p", words(safe ? t("It is still saved to your account while you have a connection. Stay online, and free some space: photos, videos or apps you don’t use.", "Con conexión se sigue guardando en tu cuenta. No te desconectes y libera espacio: fotos, videos o apps que no uses.") : t("It will be gone when you close the game. Free some space (photos, videos or apps you don’t use), or save your progress as a file now.", "Se perderá al cerrar el juego. Libera espacio (fotos, videos o apps que no uses) o guarda tu progreso como archivo."))),
    el("div.acts", Button(t("Save as a file", "Guardar como archivo"), () => download("poco-a-poco-backup.json", "application/json", JSON.stringify(app.S)), { icon: "copy" }), Button(t("Try again", "Intentar de nuevo"), () => { app.save(); app.flush(); if (!isFull()) app.reset("home"); else app.toast(t("Still no room", "Todavía no hay espacio")); }, { kind: "soft", icon: "refresh" }))) : el("p", words(t("There is room again. Your progress is saved on this device.", "Ya hay espacio. Tu progreso se guarda en este dispositivo."))));
}
