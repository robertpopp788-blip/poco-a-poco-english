/* Who is on the island now. Runs each time a place is on screen (story/register.js):
     your companion follows you · the guide stays on the square · the people whose day has them here at this hour, few at a time
   People come from story/people.js. They are made only when you get near, so a first visit downloads just the ones in sight.
     actor ids: "player", "pet", and each person's own id ("en-bun", "guide_bunny" ...)     whereIs(id) -> the spot they're at now, or null */
import app from "../../core/app.js";
import world from "../index.js";
import { CAST } from "./model.js";
import { ofSide, guideOf, person, phase } from "../../story/people.js";
const talk = (id) => import("../../story/bar.js").then((m) => m.talk(id));

const NEAR = 21, CROWD = 3, MOST = 4; // CROWD: people besides the guide and the shopkeepers. MOST: how many are made at once, the nearest ones; fewer when friends are here
let here = null; // { place, phase, folk: Map id -> { at, face, sit }, off: [], waved: Set }
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const petId = () => { const p = app.look().pk; return CAST[p]?.pet ? p : "bunny"; };
const E = () => world.engine;

/* Extra places to stand: the sand beside the pier, away from where the boat is boarded and the line goes out. */
const SHORE = { en: { shore_a: [[4.6, 12.9], [4.6, 18]], shore_b: [[-1.7, 12.9], [-1.7, 18]] }, geo: { shore: [[-3, 13], [-3, 18]] } };
/* A place to stand by a spot: beside it, so the way to a door stays free, and turned to whoever comes up from the shore. */
function stand(p, name, k) {
  const e = E(), s = e.spots[name], sand = SHORE[here.place]?.[name]; if (sand) return { at: e.nav.nearest(...sand[0]) || sand[0], face: sand[1], spot: name }; if (!s) return null;
  const [x, z] = s.at, l = s.look || [x, z + 1], a = Math.atan2(l[0] - x, l[1] - z), side = p.shop ? 1.25 : .95;
  for (const [d, turn] of [[side, 1.35], [side, -1.35], [side + .5, 1.2], [side + .5, -1.2], [side, Math.PI], [.6, 0]]) {
    const w = k % 2 ? -turn : turn, at = [x + Math.sin(a + w) * d, z + Math.cos(a + w) * d];
    if (e.nav.free(...at, .35) && ![...here.folk.values()].some((o) => Math.hypot(o.at[0] - at[0], o.at[1] - at[1]) < 1.1)) return { at, face: [at[0] + ((k % 7) - 3) * .3, at[1] + 2], spot: name };
  }
  return { at: s.at, face: [x, z + 2], spot: name };
}
/* The benches: how far from the spot the seat is, and which way it looks. */
const SEATS = { en: { bench_a: [-.6, .3, 1.1], bench_b: [.6, .4, -1.05], bench_pond: [0, -.5, 0], bench_hill: [.1, -.6, -.2] }, es: { knitter: [.3, -.7, -.85] } };
function seat(name) {
  const e = E(), s = e.spots[name], b = SEATS[here.place]?.[name]; if (!s || !b) return null;
  const [dx, dz, t] = b, at = [s.at[0] + dx + Math.sin(t) * .1, s.at[1] + dz + Math.cos(t) * .1];
  return { at, face: [at[0] + Math.sin(t) * 2, at[1] + Math.cos(t) * 2], spot: name, seat: true, y: e.nav.height(...s.at) };
}
/* One to a seat: who comes second stands beside it. */
const taken = (at, id, by = .9) => [...here.folk].some(([o, s]) => o !== id && Math.hypot(s.at[0] - at[0], s.at[1] - at[1]) < by);
const settle = (p, x) => { const s = x.sit && seat(x.spot); return s && !taken(s.at, p.id) ? s : settled(p, x); }, settled = (p, x) => stand(p, x.spot, hash(p.id));
/* The guide's own spot, or just beside where you arrive. */
function guideSpot(g) {
  const e = E(); if (e.spots.guide) return { at: e.spots.guide.at, face: e.spots.guide.look, spot: "guide" };
  const c = ["green", "fountain", "spawn"].find((n) => e.spots[n]);
  return stand({ shop: 1 }, c, 1) || (e.player && { at: [e.player.at[0] + 1.6, e.player.at[1] - 1], face: e.player.at, spot: "guide" });
}
/* Everybody's place at this hour. People with a favour to ask come out first. */
async function plan() {
  const me = here, side = here.place, now = phase(E().time.hour), day = app.today(); here.phase = now; here.friends = company(); const crowd = Math.max(1, CROWD - here.friends);
  let ask = [];
  try { if (app.unlocked("quests") && app.side === side) { await app.content.load(side); const Q = await import("../../story/quests.js"); ask = Q.today().filter((q) => q.state !== "done").map((q) => q.npc); } } catch (e) { console.warn("favors", e); }
  if (here !== me) return;
  const spotOf = (p, any) => { const l = p.day[now] || (any && Object.values(p.day)[0]); return l && l[hash(day + p.id) % l.length]; };
  const people = ofSide(side).filter((p) => !p.guide), rank = (p) => (ask.includes(p.id) ? 0 : 1) + (hash(day + now + p.id) % 100) / 100;
  const keepers = people.filter((p) => (p.shop || p.stand) && spotOf(p)) /* a cart in its hours is never without its vendor */, rest = people.filter((p) => !p.shop && !p.stand && spotOf(p, ask.includes(p.id))).sort((a, b) => rank(a) - rank(b)).slice(0, crowd);
  let there = null; try { there = (await import("../../story/events.js")).gathering(side); } catch (e) { console.warn("events", e); }
  if (here !== me) return; // she left while this was loading
  const free = there ? people.filter((p) => !p.shop && !p.stand).sort((a, b) => rank(a) - rank(b)).slice(0, crowd) : rest;
  const was = here.folk; here.folk = new Map(); here.on = there?.x.uid || "";
  const g = guideOf(side); if (g) { const s = guideSpot(g); if (s) here.folk.set(g.id, s); }
  for (const p of [...keepers, ...free]) { const x = there && !p.shop && !p.stand ? { spot: there.spot } : spotOf(p, true), old = was.get(p.id), s = old?.spot === x.spot && !taken(old.at, p.id) ? old : settle(p, x); if (s) here.folk.set(p.id, s); }
  here.ready = true;
  if (here.asked && !here.folk.has(here.asked)) bring(here.asked);
  look();
}
const enter = (id, s) => {
  const p = person(id), a = E().addActor(id, { model: p.model, at: s.at, face: s.face, name: p.name, exact: s.seat, y: s.y });
  a.home = s.face; if (s.seat) a.ready.then(() => { if (a.model?.hold) { a.held = "sit"; a.model.hold("sit", { h: .47 }); } });
};
const leave = (id) => world.actor(id)?.remove();
/* Now and then: who is near enough to be there, who has gone home, a wave from somebody you come up to. */
const seen = (e, at) => { const [x, y, front] = e.project(at[0], .8, at[1]); return front && x > -60 && x < e.w + 60 && y > -60 && y < e.h + 120; };
const company = () => app.friendsHere?.().length || 0;
function look() {
  const e = E(); if (!here || !e?.live || !e.player) return;
  const [px, pz] = e.player.at, far = (at) => Math.hypot(at[0] - px, at[1] - pz);
  const most = Math.max(2, MOST - company()), row = [...here.folk].sort((a, b) => far(a[1].at) - far(b[1].at));
  for (const [i, [id, s]] of row.entries()) {
    const a = world.actor(id), d = far(s.at); if (a?.led || a?.busy || a?.home === "player") continue; // on the way to her (story/first.js), or talking with her (story/bar.js)
    if (a && i >= most && id !== here.asked && (d > 7 || !seen(e, a.at))) { leave(id); continue; }
    if (!a && (i < most || id === here.asked) && d < NEAR && (here.all || d < 5 || id === here.asked || seen(e, s.at)) && (here.fresh || d > 9 || !seen(e, s.at))) { if (![...e.actors.values()].some((o) => o.held === "sit" && Math.hypot(o.at[0] - s.at[0], o.at[1] - s.at[1]) < .6)) enter(id, s); } // somebody still sits there: a little later
    else if (a && d > NEAR + 4) leave(id);
    else if (a && Math.hypot(a.at[0] - s.at[0], a.at[1] - s.at[1]) > 1 && d > 9 && !a.moving) { if (s.seat || a.held) { leave(id); enter(id, s); } else a.walkTo(s.at, { face: s.face }); }
    if (a?.model && d < 4.2 && !here.waved.has(id) && !e.player.moving && !document.body.classList.contains("talking")) { here.waved.add(id); if (!a.held) a.face("player"); if (!app.calm()) a.play("wave"); setTimeout(() => { if (!document.body.classList.contains("talking") && world.actor(id) === a && !a.held) a.face(a.home); }, 2600); }
  }
  for (const id of here.out) { // no longer out: they walk off, and are gone once nobody sees it
    const a = !here.folk.has(id) && world.actor(id), d = a && far(a.at); if (!a || a.busy) continue;
    if (d > 9 || !seen(e, a.at)) leave(id);
    else if (!a.moving && !a.held && d > 1.5 && !document.body.classList.contains("talking")) a.walkTo(e.nav.nearest(px + (a.at[0] - px) / d * 12, pz + (a.at[1] - pz) / d * 12, a.at));
  }
  here.fresh = false;
  if (phase(e.time.hour) !== here.phase || company() !== here.friends) plan();
}
/** Somebody at a certain spot, whatever the hour (tests, events). */
export function put(id, spot) { leave(id); here.folk.delete(id); const p = person(id), s = settle(p, Object.values(p.day).flat().find((x) => x.spot === spot) || { spot }); if (s) { here.folk.set(id, s); enter(id, s); } return s; }
/** She is looking for somebody: they are out, whatever the crowd. -> where they stand */
export function bring(id) {
  if (!here?.ready) return null; const p = person(id), has = here.folk.get(id); if (has) { here.asked = id; return has.at; } if (!p || p.side !== here.place) return null;
  const l = p.day[here.phase] || Object.values(p.day)[0], s = l && settle(p, l[0]); if (!s) return null; here.folk.set(id, s); here.asked = id; look(); if (!world.actor(id) && Math.hypot(s.at[0] - E().player.at[0], s.at[1] - E().player.at[1]) < NEAR) enter(id, s); return s.at;
}
export const whereIs = (id) => here?.folk.get(id)?.spot || null; world.whereIs = whereIs;

export function pet() {
  const e = E(); if (!e?.live || !e.player) return;
  const id = petId(), [x, z] = e.player.at, h = e.player.heading, at = e.nav.beside(x, z, h, 1.25);
  const a = e.addActor("pet", { model: id, wear: app.look().wear.pet, at, solid: false, walk: 4.1, run: 7.6 }); a.follow("player", { gap: 1.25 }); a.kindOf = id;
}
export function leaveAll() {
  if (!here) return; here.off.forEach((f) => f()); clearInterval(here.timer);
  here = null;
}
export async function arrive(place) {
  leaveAll(); if (world.place !== place) return; if (world.flat) return flat(place);
  const e = E(); if (!e?.live) return;
  here = { place, folk: new Map(), waved: new Set(), off: [], fresh: true, out: ofSide(place).map((p) => p.id) };
  if (place !== "sea") pet();
  if (!["en", "es", "geo"].includes(place)) return;
  here.off.push(world.on("close", leaveAll), app.on("party", () => { for (const [id, s] of here?.folk || []) if (!s.seat && !E().nav.free(...s.at, .3)) { here.folk.delete(id); leave(id); } here && (here.fresh = true, plan()); }));
  for (const p of ofSide(place)) here.off.push(world.add({ id: "talk:" + p.id, place, at: p.id, radius: 1.9, icon: "chat", get priority() { return world.actor(p.id)?.home === "player" ? .2 : 2; }, label: p.name, action: app.t("Talk", "Platicar"), when: () => !!world.actor(p.id)?.model, run: () => talk(p.id) }));
  // First whoever is in the picture; the others once the island itself is complete (each of them is a download of 25 KB).
  const me = here, rest = () => { if (here === me) me.all = true; }; if (e.spec?.later) { here.off.push(world.on("later", rest)); setTimeout(rest, 9000); } else rest();
  here.timer = setInterval(look, 450);
  await plan();
}
/* Without 3D everybody at home now is a button. */
function flat(place) {
  if (!["en", "es", "geo"].includes(place)) return;
  here = { place, folk: new Map(), off: [], out: [] }; const now = phase(new Date().getHours());
  for (const p of ofSide(place)) if (p.day[now]) here.off.push(world.add({ id: "talk:" + p.id, place, at: [0, 0], icon: "chat", label: p.name, action: app.t("Talk", "Platicar"), run: () => talk(p.id) }));
}
/* New clothes, another companion, the other character. */
let worn = "";
export function dress() {
  const l = app.look(), key = JSON.stringify(l), was = worn; worn = key; if (!was || was === key || !E()?.live) return;
  const a = JSON.parse(was), p = world.actor("player"), c = world.actor("pet");
  if (p) { if (a.p !== l.p) p.wear(E().models.make("player", {}), {}); else p.model?.wear?.(l.wear.player); }
  if (c && c.kindOf !== petId()) pet(); else c?.model?.wear?.(l.wear.pet);
}
