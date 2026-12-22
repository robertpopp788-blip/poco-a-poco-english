/* What's on: Saturday market, Friday fiesta, full moons, Día de Muertos, Las Posadas, birthdays ... The days, the texts, the
   tournament and the saved S.life.events are v90's own (life/events.js, run as it is); here they get the new islands.
     today() active(place) month(y, m) upcoming()      occurrences { id, uid, title: [en, es], about, islands, from, to, fireworks, colors }
     mission(side)   the day's extra goal, for area 10       news(place)   once a day, something people here talk about
   ?date=2026-12-24 and ?time=20:00 show another day; nothing is earned or saved for it. */
import app from "../core/app.js";
import { hash } from "./dice.js"; // first: the old file needs its helpers
import core from "../../../life/events.js?core";
import { ofSide } from "./people.js";
import { size } from "../ui/units.js";

export { core };
export const seed = hash;
const pad = (n) => String(n).padStart(2, "0"), q = () => new URLSearchParams(globalThis.location?.search || "");
/** The moment the islands show. */
export function now() {
  const d = new Date(), [, date] = /^(\d{4}-\d\d-\d\d)$/.exec(q().get("date") || "") || [], [, h, m] = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(q().get("time") || "") || [];
  if (date) { const [y, mo, da] = date.split("-").map(Number); d.setFullYear(y, mo - 1, da); }
  if (h) d.setHours(+h, +m, 0, 0);
  return d;
}
export const key = (d = now()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hour = (d = now()) => d.getHours() + d.getMinutes() / 60;
export function state() { const life = app.S.life = app.S.life || {}, s = life.events = life.events || {}; s.seen ||= {}; s.cups ||= []; return s; }

function pets() {
  const S = app.S || {}, out = new Set(["bunny"]); if (S.es) out.add("ajo"); if (S.pres || S.flags || S.caps || S.geo) out.add("parrot");
  (S.eco?.pets?.owned || []).forEach((p) => p?.id && out.add(p.id)); return [...out];
}
const opts = () => ({ pets: pets(), side: app.side });
/* The bunny who follows you isn't the only animal any more: the names of the companions as the game says them now. */
export const on = (k) => core.on(k, opts());
export const today = () => on(key());
export const active = (place) => core.forIsland(core.at(key(), hour(), opts()), place);
export const upcoming = (days = 30) => core.upcoming(core.addDays(key(), 1), days, opts()).filter(special);
/* Holiday lights run for five weeks: on a list only their own days count. */
export const special = (x) => x.id !== "christmas" || ["12-01", "12-24", "12-25", "01-06"].includes(x.key.slice(5));
export const birthdays = (k) => ofSide(app.side).filter((p) => p.birthday === k.slice(5));
export const mission = (side = app.side, day = app.today()) => core.missionFor(day, side, { pets: pets() });
export const clock = (h, es) => { h = ((h % 24) + 24) % 24; const m = Math.round((h % 1) * 60); return es ? `${Math.floor(h)}:${pad(m)}` : h === 0 ? "midnight" : h === 12 ? "noon" : `${Math.floor(h) % 12 || 12}${m ? ":" + pad(m) : ""} ${h < 12 ? "am" : "pm"}`; };

/* Which side's people talk about it, and what they say: what is on now, then what comes later today, then tomorrow. */
export function news(place) {
  const k = key(), told = ((app.S.next.story ||= {}).news ||= {}), pick = (x, say) => ({ x, say, id: x.uid + ":" + place });
  const list = [
    ...active(place).flatMap((x) => (x.say || []).map((s) => pick(x, s))),
    ...core.forIsland(on(k), place).filter((x) => hour() < x.from).map((x) => pick(x, [`${x.title[0]} today, from ${clock(x.from)}!`, `¡Hoy, ${x.title[1]}, desde las ${clock(x.from, true)}!`])),
    ...core.forIsland(on(core.addDays(k, 1)), place).filter(special).map((x) => pick(x, [`Tomorrow: ${x.title[0]}. Will you come?`, `Mañana: ${x.title[1]}. ¿Vienes?`]))
  ].filter((n) => told[n.id] !== k);
  if (!list.length) return null;
  for (const id in told) if (told[id] < core.addDays(k, -9)) delete told[id];
  told[list[0].id] = k; return list[0].say;
}

/* ---------- the Sunday tournament: biggest fish of the day, a cup and never carrots. Watched through saves, on the real clock (so the saves here are quiet: the fish were saved already). ---------- */
const fishes = () => globalThis.POCO_SHOP?.fish || [];
export function tournament(d = new Date()) {
  if (!app.S?.eco) return;
  const k = key(d), h = hour(d), s = state(), live = on(k).some((x) => x.id === "tournament") && h >= 7 && h < 17, was = JSON.stringify(s.tour || null);
  if (s.tour && !s.tour.done && (s.tour.date !== k || h >= 17)) {
    const t = s.tour, r = core.standings(t.date, t.catches); t.done = true;
    if (r.rank) { s.cups.push({ date: t.date, rank: r.rank, id: r.best.id, cm: r.best.cm }); app.toast(r.rank <= 3 ? app.t(`Fishing tournament: the ${["", "gold", "silver", "bronze"][r.rank]} cup is yours!`, `Torneo de pesca: ¡la copa de ${["", "oro", "plata", "bronce"][r.rank]} es tuya!`) : app.t("The tournament is over. A ribbon for taking part!", "Terminó el torneo. ¡Un listón por participar!"), { icon: "trophy", news: true }); }
  }
  if (live) {
    if (s.tour?.date !== k) s.tour = { date: k, catches: [] };
    if (!s.tour.done) {
      const got = core.observe(s.tour, app.S.eco.fish, k, fishes());
      if (got.length) { const big = got.reduce((a, c) => (c.cm > a.cm ? c : a)), r = core.standings(k, s.tour.catches); setTimeout(() => app.toast(app.t(`Tournament: ${size(big.cm)}. You're number ${r.rank}!`, `Torneo: ${size(big.cm)}. ¡Vas en el lugar ${r.rank}!`), { icon: "fish" }), 2700); }
    }
  }
  if (JSON.stringify(s.tour || null) !== was) app.save({ quiet: true });
}
/** What stands on the island because of today (world/actors/party.js draws it), and where people meet. */
export const GATHER = { es: { fiesta: "mariachi", posadas: "pinata", grito: "church", muertos: "church" }, en: { market: "stage", friendship: "stage" }, geo: { nation: "flagpole" } };
export const gathering = (place) => { for (const x of active(place)) { const s = GATHER[place]?.[x.id]; if (s) return { spot: s, x }; } return null; };
