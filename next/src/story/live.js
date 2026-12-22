/* Friends on the same island, live. The transport is the old realtime.js (app.cloud.live(); silent in the preview): everybody sends on a
   private channel only their friends can read. Rooms and messages are v90's: "home|<owner>|0" outside, "|1" in the house, else the island.
     mv { k, x, z, r, m, riding }   where she is, and on what (along.js)      emo { k, key }   say { k, key }   chat { t, key }      soc { a, ... }   together.js
     decor { placed, indoor, wall, floor, coop, fields, land }   how the owner's island looks now (no key: it is theirs, wherever you stand on it)
   Everything that arrives is checked here before it is used. ?friends=1 on this machine: two pretend friends (pretend.js), for looking and tests. */
import app from "../core/app.js";
import world from "../world/index.js";
import { el } from "../ui/index.js";
import * as M from "./moves.js";
import { blocked, blockedText } from "./notes.js";
import { redecorate } from "../life/world.js";

export const PHRASES = [["Hi!", "¡Hola!"], ["Come to my island!", "¡Ven a mi isla!"], ["Let's study!", "¡A estudiar!"], ["Good job!", "¡Bien hecho!"], ["Love you", "Te quiero"]];
export const FACES = { wave: "", heart: "", laugh: "", wow: "" }; // drawn in social.js
const SEND = 160, KEEP = 3000, FAR = 6, CROWD = 4, UID = /^[0-9a-f-]{36}$/i, log = [], heard = new Set();
const num = (v, lo, hi) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null);
let RT = null, room = null, Ride = null, turn = 0; // room: { key, place, owner, friends: Map id -> { id, name, actor, pet, look, tag, at }, off: [], flood: Map }
export const on = (fn) => { heard.add(fn); return () => heard.delete(fn); };
const tell = (e) => heard.forEach((f) => { try { f(e); } catch (x) { console.error("live", x); } });
const keyOf = (l) => (!l?.w ? "" : l.w === "home" ? `home|${l.o}|${l.in ? 1 : 0}` : l.w);
export { blocked } from "./notes.js";
export const me = () => RT?.me?.() || null;
export const friends = () => (room ? [...room.friends.values()].filter((f) => f.actor && !world.actor(f.actor.id)?.gone) : []);
export const friend = (id) => room?.friends.get(id) || null;
export const send = (ev, d = {}) => !!(room && RT?.send(ev, { ...d, key: room.key }));
export const chatLog = () => log.filter((x) => x.from === "me" || !blocked(x.from));
app.friendsHere = friends;

export async function transport() {
  if (RT) return RT;
  if (new URLSearchParams(location.search).get("friends") && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return (RT = (await import("./pretend.js")).default());
  if (!app.cloud?.on || !app.cloud.user?.()) return null;
  const rt = await app.cloud.live(); return (RT = rt?.on ? rt : null);
}
export async function arrive(place) {
  leave(); if (world.flat || place === "sea") return; const n = ++turn;
  let rt; try { rt = await transport(); } catch (e) { console.warn("live", e); }
  if (!rt) return; await Promise.race([Promise.resolve(app.cloud?.blocks?.()).catch(() => {}), new Promise((r) => setTimeout(r, 4000))]); // whom she blocked on another phone: known before anybody is drawn
  if (n !== turn || world.place !== place || rt.start?.() === false) return;
  const owner = app.current()?.params?.visit || rt.me(), home = place === "home" || place === "house";
  if (!home && !["en", "es", "geo"].includes(place)) return;
  room = { place, key: home ? `home|${owner}|${place === "house" ? 1 : 0}` : place, own: home && owner === rt.me(), friends: new Map(), last: new Map(), off: [], flood: new Map(), sent: { at: -1e9 }, tags: document.body.appendChild(el("div.ftags")) };
  where();
  const r = room, frame = (dt) => step(dt); world.engine.frameSubs.add(frame);
  r.off.push(() => world.engine?.frameSubs.delete(frame), rt.listen((e) => { if (r !== room) return; if (e.type === "msg") receive(e); else if (e.type === "presence") presence(); }), app.on("me", where), app.on("save", () => { where(); decor(); }), app.on("island", () => decor()), world.on("close", leave), blocks(),
    M.onMove((k) => send("soc", { a: "act", k })));
  presence(); import("./along.js").then((m) => { if (r === room) { Ride = m; r.off.push(m.start()); } }).catch((e) => console.warn("rides", e));
}
/* Where she is and what she wears, for the friends list and for whoever stands beside her. */
let told = "";
function where() { if (!room) return; const h = room.place === "home" || room.place === "house", l = app.look(), on = Ride?.now()?.kind || null, j = JSON.stringify([room.key, l, on]); if (j === told) return; told = j; RT.here({ w: h ? "home" : room.place, o: h ? room.key.split("|")[1] : null, in: room.place === "house", riding: on }, l); }
export function leave() {
  turn++; if (!room) return; const r = room; room = null; told = ""; r.off.forEach((f) => f()); r.friends.forEach(gone); r.tags.remove(); RT?.here(null); tell({ type: "friends" });
}
function gone(f) { if (f.actor) world.hush(f.actor.id); f.actor?.remove(); f.pet?.remove(); f.offer?.(); f.offer = f.ride = null; f.tag?.remove(); f.act?.(); f.actor = f.pet = null; }

/* Somebody was blocked, here or on another phone (the list is on this device: notes.js): they are gone at once, with what they said. */
function blocks() { let was = blockedText(); const look = () => { const now = blockedText(); if (now === was) return; was = now; presence(); tell({ type: "chat" }); }, i = setInterval(look, 1000), off = app.on("blocked", look); return () => { clearInterval(i); off(); }; }

/* Her own island as it looks now, for the friends who are on it, outside or in the cottage: whenever it changed, and for whoever comes (v90's "decor").
   What a visitor does with it: life/world.js redecorate(). */
const guests = () => RT.online().filter((f) => f.loc?.w === "home" && f.loc.o === RT.me() && !blocked(f.id)).map((f) => f.id);
function decor(force) {
  const r = room; if (!r?.own) return; r.force ||= !!force; clearTimeout(r.soon);
  r.soon = setTimeout(() => {
    const e = app.S?.eco; if (r !== room || !e || !guests().length) return;
    const d = { placed: e.placed || [], indoor: e.indoor || [], wall: e.wall ?? null, floor: e.floor ?? null, coop: e.coop || { eggs: [], chickens: [] }, fields: globalThis.POCO_CROPS?.publicView(e), land: { size: e.land?.size || 1 } }, j = JSON.stringify(d);
    if ((!r.force && j === r.decor) || j.length > 60000) return; r.force = false; r.decor = j; RT.send("decor", d);
  }, 150);
}
/* Who came to her island is told how it looks, and once more a moment later: their phone may not have been listening yet. */
function welcome() { const r = room; if (!r?.own) return; const now = new Set(guests()), fresh = [...now].some((id) => !r.guests?.has(id)); r.guests = now; if (!fresh) return; decor(true); clearTimeout(r.again); r.again = setTimeout(() => r === room && decor(true), 2500); }

export function presence() {
  if (!room) return; welcome();
  const now = new Map(RT.online().filter((f) => keyOf(f.loc) === room.key && !blocked(f.id)).map((f) => [f.id, f])); let fresh = false;
  for (const [id, f] of room.friends) if (!now.has(id)) { gone(f); room.friends.delete(id); if (blocked(id)) room.last.delete(id); else app.toast(app.t(`${f.name} left`, `${f.name} se fue`)); tell({ type: "gone", id }); }
  for (const [id, f] of now) {
    const l = JSON.stringify([f.loc.p, f.loc.pk, f.loc.wear]), a = room.friends.get(id);
    if (!a) { fresh = true; room.friends.set(id, { id, name: String(f.name || "Friend").slice(0, 40), look: f.loc, l }); }
    else if (a.l !== l) { a.l = l; a.look = f.loc; if (a.actor) { a.actor.wear(world.models.make("player", { look: f.loc }), {}); body(a, true); } }
    const p = room.last.get(id); if (p && room.friends.get(id) && !room.friends.get(id).actor) step1(id, p);
  }
  if (fresh) room.sent.at = -1e9; // tell the new one where we stand
  tell({ type: "friends" });
}
function body(f, again) { // their companion, while there are only a few of us
  if (again) { f.pet?.remove(); f.pet = null; }
  if (f.pet || friends().length > 2) return;
  const [x, z] = f.actor.at; f.pet = world.engine.addActor("friendpet:" + f.id, { model: f.look.pk, wear: f.look.wear?.pet, at: world.engine.nav.nearest(x + .9, z + .6, [x, z]), solid: false, walk: 4.1, run: 7.6 }); f.pet.follow(f.actor.id, { gap: 1.25 });
}
/* A step of a friend: they walk there themselves, so it is smooth however the packets arrive. */
function step1(id, p) {
  const f = room.friends.get(id); if (!f) return; const e = world.engine;
  if (!f.actor) {
    if (friends().length >= CROWD) return;
    const w = e.player?.walker; if (w && !room.own && !w.path && Math.hypot(w.x - p.x, w.z - p.z) < .7 && (room.key.startsWith("home|") || RT.me() < id)) { const [x, z] = e.nav.beside(p.x, p.z, w.heading); w.place(x, z, w.heading); e.player.sync(); } // both came ashore at the same spot: one of the two takes a step aside
    f.actor = e.addActor("friend:" + id, { make: () => world.models.make("player", { look: f.look }), at: [p.x, p.z], turn: p.r, solid: false, name: f.name });
    f.tag = room.tags.appendChild(el("button.ftag", { type: "button", onclick: () => tell({ type: "tap", id }) }, f.name));
    f.act = world.add({ id: "friend:" + id, place: room.place, at: "friend:" + id, radius: 1.7, priority: .2, icon: "friends", label: f.name, action: app.t("Together", "Juntos"), when: () => !f.ride && !document.querySelector(".tog"), run: () => tell({ type: "tap", id }) });
    body(f); app.toast(app.t(`${f.name} is here!`, `¡${f.name} está aquí!`), { icon: "friends" }); tell({ type: "friends" });
  }
  if (Ride?.got(f, p.riding)) return e.wake();
  const w = f.actor.walker, d = Math.hypot(p.x - w.x, p.z - w.z); f.turn = p.r;
  if (d > FAR) { w.place(p.x, p.z, p.r); return; }
  if (d > .12) { if (f.actor.held) M.rest(f.actor); w.go([p.x, p.z], { run: d > 1.6 || (p.m && d > .9), face: p.m ? null : [p.x + Math.sin(p.r) * 2, p.z + Math.cos(p.r) * 2] }); } else if (!p.m) f.actor.face([w.x + Math.sin(p.r) * 2, w.z + Math.cos(p.r) * 2]);
  e.wake();
}
function receive({ from, ev, data: d }) {
  if (!room || !d || typeof d !== "object" || !UID.test(String(from)) || blocked(from)) return;
  if (ev === "mv") {
    const x = num(d.x, -80, 80), z = num(d.z, -80, 80), r = num(d.r, -50, 50); if (x === null || z === null || typeof d.k !== "string") return;
    const p = { k: d.k, x, z, r: r || 0, m: !!d.m, riding: Ride?.read(d.riding) || null }; if (d.k !== room.key) return void room.last.delete(from); room.last.set(from, p); return step1(from, p);
  }
  if (ev === "decor") { const r = room; if (r.own || r.key.split("|")[1] !== String(from)) return; r.news = d; r.draw ||= setTimeout(() => { r.draw = 0; if (r === room && !blocked(from)) redecorate(from, r.news).catch((e) => console.warn("decor", e)); }, 120); return; } // the last word counts
  const f = room.friends.get(from), t = performance.now(), fl = room.flood.get(from) || { n: 0, at: t }; if (t - fl.at > 1000) { fl.n = 0; fl.at = t; } if (++fl.n > 10) return; room.flood.set(from, fl);
  if (!f?.actor || d.key !== room.key) return;
  if (ev === "emo" && FACES[d.k] !== undefined) { say(f.actor.id, d.k, null); M.act(f.actor, FACES[d.k].pose); }
  else if (ev === "say" && PHRASES[d.k]) say(f.actor.id, null, line(d.k));
  else if (ev === "chat") { const c = globalThis.POCO_CHAT_RULES?.clean?.(d.t) || clean(d.t); if (!c.ok) return; say(f.actor.id, null, c.text); note(from, f.name, c.text); }
  else if (ev === "soc") tell({ type: "soc", from, data: d });
}
/* The same rule chat.js keeps, for when it isn't loaded: plain text, 280 characters. */
export function clean(s) { const t = String(s ?? "").replace(/\p{C}/gu, "").replace(/\s+/g, " ").trim(); return t && Array.from(t).length <= 280 ? { ok: true, text: t } : { ok: false, why: t ? "long" : "empty", text: t }; }
export const line = (i) => app.t(...PHRASES[i]);
export function say(id, face, text) { if (face) world.say(id, FACES[face].say, { ms: 2600, name: "", wait: id !== "player" }); else world.say(id, text, { name: "", wait: id !== "player" }); }
export function note(from, name, text) { log.push({ from, name, text, at: Date.now(), fresh: from !== "me" }); if (log.length > 60) log.shift(); if (from !== "me") globalThis.POCO_CHAT?.note?.({ from, name, text, fresh: true, place: room?.place }); tell({ type: "chat" }); }

/* What she says: a face, a ready phrase, or her own words (at most 20 a minute). */
let words = [];
export function speak({ face, phrase, text }) {
  if (face) { send("emo", { k: face }); say("player", face); M.act(world.actor("player"), FACES[face].pose); world.engine?.wake(); return true; }
  if (phrase !== undefined) { send("say", { k: phrase }); say("player", null, line(phrase)); return true; }
  const c = globalThis.POCO_CHAT_RULES?.clean?.(text) || clean(text), t = Date.now(); words = words.filter((x) => t - x < 60000);
  if (!c.ok) { if (c.why === "long") app.toast(app.t("That's a bit long. Two messages?", "Está un poco largo. ¿Y si son dos mensajes?")); return false; }
  if (words.length >= 20 || t - (words.at(-1) || 0) < 700) { app.toast(app.t("One moment, a little slower.", "Un momento, más despacito.")); return false; }
  words.push(t); send("chat", { t: c.text }); say("player", null, c.text); note("me", "", c.text); return true;
}
export const read = () => log.forEach((x) => { x.fresh = false; });
export const unread = () => chatLog().filter((x) => x.fresh).length;

function step() {
  const r = room, e = world.engine, p = e?.player; if (!r || !p) return;
  const t = performance.now(), s = r.sent, up = Ride?.now(), [x, z] = up ? [p.position.x, p.position.z] : p.at, moved = !!up || s.x === undefined || Math.hypot(x - s.x, z - s.z) > .02 || Math.abs(p.heading - s.r) > .05;
  if (r.friends.size && ((moved && t - s.at > (up?.s ? SEND * 2 : SEND)) || (!moved && s.m) || t - s.at > KEEP)) { RT.send("mv", { k: r.key, x: +x.toFixed(2), z: +z.toFixed(2), r: +p.heading.toFixed(2), m: moved ? 1 : 0, ...(up && { riding: up }) }); Object.assign(s, { at: t, x, z, r: p.heading, m: moved }); if (s.up !== up?.kind) { s.up = up?.kind; where(); } }
  if (r.friends.size) tags(r, e);
}
/* The names over friends' heads give way: to words, to the button, to the goal's name, to each other. Under the feet if there is room, else away. */
const BUSY = '.w-say:not(.off), .w-act[data-on="1"], .w-name:not([hidden]), .w-hand:not([hidden]) span, .w-far[data-on="1"], .hud-next, .hud-top > *, .tog, .toast, .soc-b:not([hidden]), .visit-b, .soc';
function tags(r, e) {
  const t = performance.now();
  if (!(t - r.looked < 120)) { r.looked = t; r.busy = [...document.querySelectorAll(BUSY)].filter((x) => x.checkVisibility?.({ visibilityProperty: true }) !== false).map((x) => x.getBoundingClientRect()).filter((b) => b.width); }
  const pin = e.near ? e.mark(e.near) : e.goalView?.at, [mx, my] = pin ? e.project(...pin) : [-99, -99], marks = [{ left: mx - 24, right: mx + 24, top: my - 52, bottom: my + 8 }];
  const off = document.body.matches(".talking, .camera, .on-trip"), put = [];
  for (const f of r.friends.values()) if (f.tag) {
    const a = f.actor.position, at = e.project(a.x, a.y + (f.actor.height || 1.3) + .16, a.z), feet = e.project(a.x, a.y, a.z), w = (f.wide ||= f.tag.offsetWidth) / 2 + 3, h = 34;
    const free = (x, y) => ![...r.busy, ...marks, ...put].some((b) => x - w < b.right && x + w > b.left && y - h < b.bottom && y > b.top), seen = at[2] && f.actor.model && !off && !e.hud.bubbles.has(f.actor.id) && at[0] > -40 && at[0] < innerWidth + 40;
    const spot = seen && [[at[0], at[1]], [feet[0], feet[1] + h + 8]].find((p) => free(...p));
    f.tag.style.visibility = spot ? "" : "hidden"; if (!spot) continue;
    f.tag.style.transform = `translate(-50%, -100%) translate(${spot[0].toFixed(1)}px, ${spot[1].toFixed(1)}px)`; put.push({ left: spot[0] - w, right: spot[0] + w, top: spot[1] - h, bottom: spot[1] });
  }
}
