/* Goals: v90's daily and weekly missions, picked and paid by rules/missions.js. This file gives them the game to look at and
   their words. State: S.mission, as before. A goal is claimed with one tap and never expires unseen: it says when it ends. */
import { ECO, game, today, save, emit, items, jobs, kitchen } from "./eco.js";
import { isPaid, goalName } from "../core/eco.js";
import { root } from "./rules/links.js";
import core from "./rules/missions.js";
import { addD, monday, span } from "./rules/dates.js";

const MEDAL_DAYS = [0, 0, 7, 30, 90];
const side = () => game().side() || "en";
const store = () => { const m = (game().S.mission ||= {}); m.friends ??= null; return m; };
/* The memory side of learning (area 5): { plan() -> { fit, heavy, light, hold, suggest }, decks() -> [{ key, ... }] } */
const memory = () => root.app?.memory || root.MEM || null;
const extras = [];
/* Today's extra goal from another area (a fiesta, a quest): fn({ side, day }) -> [{ id, en, es, pay, goal, ev, icon }] */
export const addExtra = (fn) => { extras.push(fn); };

function context() {
  const sd = side(), day = today(), S = game().S, e = ECO(), M = memory();
  let plan = null, decks = null;
  const P = () => (plan ||= M?.plan?.() || { fit: [], heavy: false, light: true, hold: false });
  const mem = () => S.mem || { decks: {}, sides: {} };
  const mine = () => (decks ||= (M?.decks?.() || M?.catalog?.().decks || []).map((d) => ({ d, r: mem().decks?.[d.key] || {} })));
  const days = () => mem().sides?.[sd]?.days || {};
  const keptDay = (r) => !!(r && (r.kept || (r.rest && r.act)));
  const out = () => (e.placed || []).concat(e.indoor || []);
  const used = (id) => out().filter((p) => p.id === id).length;
  const own = () => (sd === "es" ? S.es?.days : S.days) || {};
  const lessonDay = (d) => (sd === "geo" ? !!S.geo?.days?.[d] : !!Object.keys(own()[d] || {}).length);
  const weekEnd = addD(monday(day), 6);
  return {
    side: sd, day,
    get due() { return P().fit.length; }, get kept() { return !!days()[day]?.kept; },
    get heavy() { return !!P().heavy; }, get light() { return !!P().light; }, get hold() { return !!P().hold; }, get canLearn() { return !!P().suggest; },
    get learned() { return mine().filter((x) => x.r.learned).length; },
    get learnedToday() { return mine().filter((x) => x.r.learned === day).length; },
    learnedSince: (from) => mine().filter((x) => x.r.learned && x.r.learned >= from && !x.r.boot).length,
    keptSince: (from) => span(from, day).filter((d) => keptDay(days()[d])).length,
    activeSince: (from, ds) => span(from, day).filter((d) => (ds || []).includes(d) || days()[d]?.act || lessonDay(d)).length,
    medals: () => { const o = {}; mine().forEach((x) => { if (x.r.medal) o[x.d.key] = x.r.medal; }); return o; },
    medalsUp: (base) => mine().filter((x) => (x.r.medal || 0) >= 2 && x.r.medal > Math.max(1, base[x.d.key] || 0)).length,
    get canMedal() {
      return mine().some(({ r }) => { const lv = r.medal || 0; return r.learned && lv && lv < 4 && r.next && r.next <= weekEnd && span(r.learned, weekEnd).length - 1 >= MEDAL_DAYS[lv + 1]; });
    },
    rod: !!e.inv.rod,
    get tavern() { return !!(e.jobs?.tavern && (e.jobs.workers || []).length); },
    get taxDue() { const t = jobs.tax(); return !!(t.bills.length && !t.late && !t.accountant); },
    get cook() { return !!kitchen.canCook(e); },
    get recipes() { return !!e.kitchen?.known?.length; },
    get crops() { return Object.values(e.crops?.farms || {}).some((f) => f.plots.some((p) => p && !p.dead)); },
    get spare() { return items.some((d) => d.r && !d.noPlace && (e.inv[d.id] || 0) > used(d.id)); },
    get usable() { return out().some((p) => items.find((x) => x.id === p.id)?.use); },
    friends: store().friends, account: !!(root.app?.account?.() || root.app?.cloud?.user?.()),
    get extras() { return extras.flatMap((f) => { try { return f({ side: sd, day }) || []; } catch (err) { console.error("goal extra", err); return []; } }); }
  };
}

/* [title en, title es, hint en, hint es, icon]; # is the goal, ~ a set or board, @ boards or lessons */
const TEXT = {
  checks: ["Do today's warm-up", "Haz el calentamiento de hoy", "", "", "check"],
  lessons: ["Finish # @", "Termina # lecciones", "", "", "learn"],
  learn: ["Learn something new", "Aprende algo nuevo", "A new ~ with 90% on the first try", "Algo nuevo con 90% al primer intento", "star"],
  ace: ["Get 90% on a board", "Saca 90% en un tablero", "", "", "goal"],
  best: ["Beat one of your best scores", "Supera uno de tus récords", "", "", "trophy"],
  fish: ["Catch a fish", "Pesca un pez", "From any pier", "Desde cualquier muelle", "fish"],
  place: ["Place something on your island", "Pon algo en tu isla", "", "", "home"],
  use: ["Let your companion enjoy something", "Que tu compañero disfrute algo", "Walk near your things", "Pasea cerca de tus cosas", "paw"],
  visit: ["Visit a friend's island", "Visita la isla de una amistad", "", "", "friends"],
  friend: ["Add a friend", "Agrega una amistad", "", "", "friends"],
  keep5: ["Keep up your warm-ups # days", "Al día con tu calentamiento # días", "Rest days count too", "Los días de descanso también cuentan", "calendar"],
  days5: ["Practice on # different days", "Practica # días distintos", "", "", "calendar"],
  learn2: ["Learn # new ~s", "Aprende # tableros nuevos", "90% on the first try makes it learned", "90% al primer intento lo aprende", "star"],
  medal: ["Move a ~ up a medal", "Sube un tablero de medalla", "Pass a warm-up with an older one", "Aprueba uno anterior en el calentamiento", "medal"],
  lots: ["Finish # @", "Termina # lecciones", "", "", "learn"],
  fish5: ["Catch # fish", "Pesca # peces", "", "", "fish"],
  harvest: ["Harvest something", "Cosecha algo", "", "", "sprout"],
  harvest5: ["Harvest # times", "Cosecha # veces", "", "", "sprout"],
  taxes: ["Pay your taxes on time", "Paga tus impuestos a tiempo", "", "", "letter"],
  outing: ["Take the crew out", "Invita a tu equipo", "The tavern opens at 5 pm", "La taberna abre a las 5 pm", "job"],
  cook: ["Cook a dish", "Cocina un platillo", "", "", "pot"],
  cook3: ["Cook # dishes", "Cocina # platillos", "", "", "pot"]
};
/* Where a goal's Go button leads: a screen name, or "" when it is something to do on the island. */
const GO = { checks: "reviews", learn: "learn", lessons: "learn", lots: "learn", ace: "learn", best: "learn", learn2: "learn", medal: "reviews", keep5: "reviews", days5: "learn", fish: "fishing", fish5: "fishing", harvest: "farm", harvest5: "farm",
  taxes: "taxes", outing: "jobs", cook: "kitchen", cook3: "kitchen", place: "bag", friend: "friends", visit: "friends" };
const words = (s, m) => { const geo = side() === "geo"; return s.replace("#", m.goal).replace("~", geo ? "set" : "board").replace("@", geo ? "boards" : "lessons"); };
function dress(m, n, which) {
  const T = TEXT[m.id];
  const name = m.extra ? [m.en || m.id, m.es || m.en || m.id] : T ? [words(T[0], m), words(T[1], m)] : [m.id, m.id];
  const hint = m.extra ? ["Today only", "Solo hoy"] : T?.[2] ? [words(T[2], m), T[3]] : null;
  return { id: m.id, which, name, hint, icon: m.extra ? "star" : T?.[4] || "star", n, goal: m.goal, pay: m.pay, done: !!m.done, claimed: !!m.got, go: GO[m.id] || "", extra: !!m.extra };
}
/* -> { day: [...], week: [...], ready, doneToday, hoursLeft, weekEnds } */
export function goals() {
  const c = context(), st = store();
  core.ensure(st, c);
  const s = core.status(st, c), now = new Date();
  return {
    day: s.d.map((x) => dress(x.m, x.n, "d")), week: s.w.map((x) => dress(x.m, x.n, "w")), ready: s.ready, doneToday: s.dDone,
    hoursLeft: Math.max(1, 24 - now.getHours()), weekEnds: addD(monday(today()), 7)
  };
}
export function claim(which, id) {
  if (isPaid(goalName(which, id))) { const m = store()[side()]?.[which]?.list?.find((x) => x.id === id); if (m && !m.got) { m.got = true; save({ quiet: true }); } return 0; } // taken before, by a clock that was put back
  const paid = core.claim(store(), context(), which, id, ECO());
  if (paid) { save(); emit("carrots", { n: paid, why: "goal" }); emit("goal", { type: "claim", id, which, n: paid }); }
  return paid;
}
/* Something happened: "lesson", "board", "ace", "best", "fish", "harvest", "cook", "tax", "outing", "place", "use", "visit", "friend". */
export function note(kind) {
  if (!game()?.S) return [];
  const st = store();
  core.ensure(st, context());
  const done = core.note(st, side(), kind, today());
  if (done.changed) save();
  done.forEach((m) => emit("goal", { type: "done", id: m.id, n: m.pay, name: dress(m, m.goal, "d").name }));
  return done;
}
export function friends(n) { const st = store(); if (st.friends !== n) { st.friends = n; game().save({ quiet: true }); } }
root.MISSIONS = { note, core };
