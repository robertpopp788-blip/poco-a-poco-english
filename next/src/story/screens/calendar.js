/* The month: what happens on the islands, birthdays, and the fishing cups. */
import app from "../../core/app.js";
import { el, Page, List, Row, Card, Chip, Icon, IconButton, Button, addIcons, words } from "../../ui/index.js";
import * as E from "../events.js";
import * as H from "../hearts.js";
import { face } from "../bar.js";
import "../story.css";
import { size } from "../../ui/units.js";
const t = app.t, NAMES = { en: ["English Island", "Isla de Inglés"], es: ["Spanish Island", "Isla de Español"], geo: ["Geography Island", "Isla de Geografía"], home: ["your island", "tu isla"], house: ["your house", "tu casa"] };
const HUE = { market: 3, fiesta: 1, tournament: 2, fullmoon: 6, meteors: 6, birthday: 1, muertos: 3, christmas: 4, posadas: 3, newyear: 6, nation: 2, friendship: 1 };
addIcons(Object.fromEntries(Object.entries(E.core.ICONS).map(([k, d]) => ["ev-" + k, `<path d="${d}"/>`])));
const long = (k, o, es) => { if (!/^\d{4}-\d/.test(k)) return ""; const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(es ? "es-MX" : "en-US", o); };
const when = (x) => (x.from === 0 && x.to === 24 ? t("All day", "Todo el día") : t(`${E.clock(x.from)} to ${E.clock(x.to)}`, `De ${E.clock(x.from, true)} a ${E.clock(x.to, true)}`));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function (root, params, ctx) {
  const now = E.key(); let [y, m] = now.split("-").map(Number), sel = now;
  const event = (x) => { const isles = x.islands.filter((i) => i !== "house"), on = E.active(isles.includes(app.side) ? app.side : isles[0]).some((a) => a.uid === x.uid);
    return el("li.ev", el("span.badge", { "data-hue": HUE[x.icon] || 1 }, Icon("ev-" + x.icon)), el("div", el("b", words(t(cap(x.title[0]), cap(x.title[1])))), el("p", words(t(x.about[0], x.about[1]))), el("p.dim", words(when(x))), el("div.chips", on && x.key <= now ? Chip(t("On now", "Ahora"), { tone: "good" }) : "", isles.length < 4 ? isles.map((i) => Chip(cap(NAMES[i][0]))) : Chip(t("Everywhere", "En todas partes")), x.fireworks ? Chip(t(`Fireworks at ${E.clock(x.fireworks[0])}`, `Fuegos a las ${E.clock(x.fireworks[0], true)}`), { tone: "pop" }) : ""))); };
  const bdays = (k) => E.birthdays(k).filter((p) => H.met(p.id)).map((p) => el("li.ev", face(p.id), el("div", el("b", words(t(`${p.name}'s birthday`, `Cumpleaños de ${p.name}`))), el("p", words(t("Presents count double today.", "Hoy los regalos valen doble."))))));
  const day = (k) => [...E.on(k).map(event), ...bdays(k)];
  function draw() {
    const first = `${y}-${String(m).padStart(2, "0")}-01`, lead = (E.core.weekday(first) + 6) % 7, n = new Date(y, m, 0).getDate(), list = day(sel);
    const cells = Array.from({ length: n }, (_, i) => { const k = first.slice(0, 8) + String(i + 1).padStart(2, "0"), ev = E.on(k).filter(E.special), b = E.birthdays(k).filter((p) => H.met(p.id));
      return el("button.cal-d", { type: "button", class: k === now ? "now" : k < now ? "past" : "", "aria-pressed": String(k === sel), "aria-label": `${long(k, { month: "long", day: "numeric" })}${ev.length || b.length ? ": " + [...ev.map((x) => x.title[0]), ...b.map((p) => p.name + "'s birthday")].join(", ") : ""}`, onclick: () => { sel = k; draw(); root.querySelector('.cal-d[aria-pressed="true"]')?.focus({ preventScroll: true }); } }, el("b", String(i + 1)), el("span", ev.slice(0, 3).map((x) => el("i", { "data-hue": HUE[x.icon] || 1 })), b.length ? el("i.b") : "")); });
    const move = (d) => { m += d; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } draw(); };
    const page = Page({ title: t("Calendar", "Calendario"), back: app.back, class: "story" },
      el("div.cal-h", IconButton("back", "Month before", () => move(-1), { kind: "bare" }), el("h2.title", words(t(long(first, { month: "long", year: "numeric" }), cap(long(first, { month: "long", year: "numeric" }, true))))), IconButton("next", "Next month", () => move(1), { kind: "bare" })),
      el("div.cal", ["M", "T", "W", "T", "F", "S", "S"].map((d) => el("span.cal-w", d)), Array.from({ length: lead }, () => el("span")), cells),
      el("h3.title", words(sel === now ? t("Today", "Hoy") : t(long(sel, { weekday: "long", month: "long", day: "numeric" }), cap(long(sel, { weekday: "long", month: "long", day: "numeric" }, true))))),
      list.length ? el("ul.evs", list) : el("p", words(t("A quiet day on the islands.", "Un día tranquilo en las islas."))), cups());
    const at = root.firstChild?.body?.scrollTop || 0; root.replaceChildren(page); page.body.scrollTop = at;
  }
  function cups() {
    const s = app.S?.life?.events || {}, live = s.tour && s.tour.date === app.today() && !s.tour.done ? E.core.standings(s.tour.date, s.tour.catches) : null, won = (s.cups || []).slice(-6).reverse(); if (!live && !won.length) return "";
    const C = { 1: ["gold", "oro"], 2: ["silver", "plata"], 3: ["bronze", "bronce"] };
    return [el("h3.title", words(t("Fishing tournament", "Torneo de pesca"))), live ? el("ol.tour", live.rows.map((r) => el("li", { class: r.you ? "you" : "" }, el("span", r.you ? "You" : r.name[0]), el("b.num", size(r.cm))))) : "", won.length ? List(won.map((c) => ({ icon: "trophy", hue: c.rank === 1 ? 3 : 2, title: C[c.rank] ? t(`${cap(C[c.rank][0])} cup`, `Copa de ${C[c.rank][1]}`) : t("Ribbon", "Listón"), sub: long(c.date, { month: "long", day: "numeric", year: "numeric" }), end: `${c.cm} cm` }))) : ""];
  }
  draw(); for (const e of ["day", "state"]) ctx.on(e, draw);
}
