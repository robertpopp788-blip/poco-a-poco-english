/* Everybody on this island, and what she knows of them. villagers { id } opens one. */
import app from "../../core/app.js";
import world from "../../world/index.js";
import { el, Page, List, Row, Button, IconButton, Icon, Card, Sheet, words } from "../../ui/index.js";
import { ofSide, person, phase, PORTRAIT } from "../people.js";
import { SPOTS } from "../spots.js";
import * as H from "../hearts.js";
import * as E from "../events.js";
import * as V from "../voice.js";
import { face, hearts, picture } from "../bar.js";
import { seek } from "../seek.js";
import "../story.css";
const t = app.t, day = (md) => new Date(`2024-${md}T12:00`).toLocaleDateString("en-US", { month: "long", day: "numeric" }), dayEs = (md) => new Date(`2024-${md}T12:00`).toLocaleDateString("es-MX", { month: "long", day: "numeric" });
const role = (p) => (app.side === "es" ? { main: p.role.es, help: p.role.en, toString: () => p.role.es } : t(p.role.en, p.role.es));

export default function (root, params, ctx) {
  const list = () => [...ofSide(app.side), ...(H.met("owl_curator") ? [person("owl_curator")] : [])];
  const draw = async () => {
    const p = params.id && person(params.id); try { await Promise.all([V.load(app.side), app.needEco()]); } catch (e) { /* offline: names and hearts still show */ } if (ctx.signal.aborted) return;
    root.replaceChildren(p ? one(p) : all());
  };
  function all() {
    const L = list(), met = L.filter((p) => H.met(p.id)), rest = L.filter((p) => !H.met(p.id)), mail = H.letters().filter((m) => person(m.from)?.side === app.side || !person(m.from)?.side);
    const fresh = mail.filter((m) => !m.read);
    const card = (p) => { const m = H.met(p.id), bday = H.birthday(p.id); return el("button.vil", { type: "button", class: m ? "" : "new", onclick: () => app.go("villagers", { id: p.id }) }, face(p.id), el("b", p.name), m ? hearts(H.hearts(p.id), { small: true }) : el("small", String(role(p))), bday && m ? el("span.vil-b", Icon("gift")) : ""); };
    return Page({ title: t("Neighbors", "Vecinos"), sub: t(`You know ${met.length} of ${L.length}`, `Conoces a ${met.length} de ${L.length}`), back: app.back, class: "story" },
      fresh.length ? List(fresh.map((m) => ({ icon: "letter", hue: 2, title: t(`A letter from ${person(m.from)?.name}`, `Una carta de ${person(m.from)?.name}`), onTap: () => read(m, draw) }))) : "",
      met.length ? el("div.vils", met.sort((a, b) => H.hearts(b.id) - H.hearts(a.id) || (H.look(b.id).points - H.look(a.id).points)).map(card)) : el("p.lead", words(t("Say hello to somebody on the island. That's how it starts.", "Saluda a alguien en la isla. Así empieza todo."))),
      rest.length ? [el("h3.title", words(t("Not met yet", "Aún no los conoces"))), el("div.vils", rest.map(card))] : "");
  }
  function one(p) {
    const n = H.hearts(p.id), met = H.met(p.id), known = (H.look(p.id)?.likes || []).map(H.item).filter(Boolean), mail = H.letters().filter((m) => m.from === p.id), r = met ? H.request(p.id) : null, pts = H.look(p.id)?.points || 0;
    const now = app.world?.whereIs?.(p.id) || p.day[phase(E.now().getHours())]?.[0].spot, at = now && SPOTS[p.side]?.[now], here = p.side === app.side;
    const next = [[4, t("a photo together", "una foto juntos")], [5, p.shop && t("10% off in the shop", "10% de descuento en la tienda")], [6, t("a letter", "una carta")], [8, t("a secret", "un secreto")], [10, t("best friends", "mejores amistades")]].filter((x) => x[1] && x[0] > n)[0];
    const find = here && Button(t(`Go and see ${p.name}`, `Ir a ver a ${p.name}`), () => seek(p.id), { icon: "walk", wide: true });
    return Page({ title: p.name, sub: role(p), back: app.back, class: "story", foot: find || null },
      el("div.vil-top", el("img", { src: app.own(PORTRAIT(p.id)), alt: "", width: 168, height: 168 }), el("div", hearts(n),
        met && pts < 100 ? el("p.dim", words(t(`${10 - (pts % 10)} more points to the next heart`, `Faltan ${10 - (pts % 10)} puntos para el siguiente corazón`))) : "",
        next && el("p", words(t(`At ${next[0]} hearts: ${next[1].main || next[1]}`, `Con ${next[0]} corazones: ${next[1].help || next[1]}`))))),
      List([
        at && { icon: "pin", hue: 3, title: t(`Now ${at[0]}`, `Ahora ${at[1]}`) }, !at && here && { icon: "home", hue: 3, title: t("At home at this hour", "En casa a esta hora") },
        met && { icon: "gift", hue: 1, title: t(`Birthday: ${day(p.birthday)}`, `Cumpleaños: ${dayEs(p.birthday)}`), sub: H.birthday(p.id) ? t("That's today!", "¡Es hoy!") : null },
        r && { icon: "bag", hue: 5, title: t(`Would love ${r.n > 1 ? r.n + " × " : ""}${r.item.en.toLowerCase()}`, `Quisiera ${r.n > 1 ? r.n + " × " : ""}${r.item.es.toLowerCase()}`), end: `${Math.min(r.have, r.n)} of ${r.n}` },
        ...mail.map((m) => ({ icon: "letter", hue: 2, title: t("A letter", "Una carta"), sub: m.read ? "" : t("Not read yet", "Sin leer"), onTap: () => read(m, draw) }))
      ]),
      known.length ? [el("h3.title", words(t("Likes", "Le gusta"))), el("div.vil-l", known.map((it) => el("span", picture(it), el("small", it.en))))] : "",
      p.shop && H.discount(p.shop) ? Card({ tone: "good" }, el("p", words(t("10% off for you in the shop. Always.", "10% de descuento para ti en la tienda. Siempre.")))) : "");
  }
  for (const e of ["heart", "letter", "state"]) ctx.on(e, draw);
  return draw();
}
export function read(m, done) {
  const l = V.letter(m), p = person(m.from);
  Sheet(el("div.letter", face(m.from), el("p", l.main), l.help && el("p.help", l.help)), { title: p?.name, width: 520 });
  if (!m.read) { m.read = true; app.save(); done?.(); }
}
