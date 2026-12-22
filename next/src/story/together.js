/* Things two friends do together. The other one always says yes first. Messages are v90's "soc" ones, checked in read():
     ask / yes / no { w, to, id }     act { k, with }     hands { with }     toss { k, to, n } | { end }     toy { k }     fw { x, z, s } */
import app from "../core/app.js";
import world from "../world/index.js";
import { el, Button } from "../ui/index.js";
import * as L from "./live.js";
import * as M from "./moves.js";
import { stat } from "./album.js";
import { Fx } from "../world/actors/fx.js";

/* [what they want, in both languages; the button, in both] */
export const ASKS = { hi5: ["a high five", "chocarlas", "High five", "Chócalas"], hug: ["a hug", "un abrazo", "Hug", "Abrazo"], hands: ["to hold hands", "ir de la mano", "Hold hands", "De la mano"], sit: ["to sit together", "sentarse contigo", "Sit together", "Sentarnos juntos"],
  ball: ["to play catch", "jugar a la pelota", "Play catch", "Jugar a la pelota"], disc: ["to throw the disc", "lanzar el disco", "Flying disc", "Disco volador"], fw: ["fireworks", "fuegos artificiales", "Fireworks", "Fuegos artificiales"], photo: ["a photo of everybody", "una foto de todos", "Pose", "Posar"] };
const UID = /^[0-9a-f-]{36}$/i, num = (v, lo, hi) => (typeof v === "number" && v >= lo && v <= hi ? v : null), id8 = () => Math.random().toString(36).slice(2, 10), t = app.t;
export function read(d, me) {
  if (!d || typeof d.a !== "string") return null;
  const to = d.to === "*" ? "*" : UID.test(String(d.to)) ? d.to : null, id = typeof d.id === "string" && /^[a-z0-9]{1,12}$/.test(d.id) ? d.id : "", out = { a: d.a, to, id }, who = (x) => (UID.test(String(x)) ? x : null);
  if (to && to !== "*" && to !== me) return null;
  switch (d.a) {
    case "act": return d.k === "stop" || M.KNOWN.has(d.k) ? { ...out, k: d.k, with: who(d.with) } : null;
    case "ask": case "yes": case "no": return ASKS[d.w] && id && to ? { ...out, w: d.w } : null;
    case "hands": return { ...out, with: who(d.with) };
    case "toss": return d.end ? { ...out, end: true } : ["ball", "disc"].includes(d.k) && to ? { ...out, k: d.k, n: Math.max(0, Math.min(999, d.n | 0)) } : null;
    case "toy": return ["ball", "disc"].includes(d.k) ? { ...out, k: d.k } : null;
    case "fw": { const x = num(d.x, -80, 80), z = num(d.z, -80, 80); return x === null || z === null ? null : { ...out, x, z, s: Math.abs(d.s | 0) % 1000 }; }
  }
  return null;
}
let fx = null, asking = null, asked = null, game = null, hands = null, note = null, off = [], last = 0;
const send = (d) => L.send("soc", d), nameOf = (id) => L.friend(id)?.name || "Friend", body = (id) => L.friend(id)?.actor || null, player = () => world.actor("player");
export const night = () => { const h = world.engine?.time?.hour ?? new Date().getHours(); return h >= 19.5 || h < 5.5; };
export const doing = () => (game ? game.kind : hands ? "hands" : null);

export function start() {
  stop(); if (!world.engine?.live) return; fx = new Fx(world.engine, app.calm());
  const f = (dt) => { if (hands) follow(dt); if (asking && performance.now() > asking.until) { asking = null; pill(null); app.toast(t("No answer this time", "Sin respuesta esta vez")); } };
  world.engine.frameSubs.add(f); const e = world.engine;
  off = [() => e.frameSubs.delete(f), L.on((x) => { if (x.type === "soc") got(x.from, read(x.data, L.me())); else if (x.type === "gone") left(x.id); })];
}
export function stop() { off.forEach((f) => f()); off = []; pill(null); fx?.end(); fx = asking = asked = game = hands = null; }
function left(id) { if (game?.with === id) finish(false); if (hands?.with === id) { hands = null; pill(null); } if (asked?.from === id || asking?.to === id) { asked = asking = null; pill(null); } }

/* One line at the top with what is going on, and at most two buttons. */
function pill(text, ...buttons) {
  note?.remove(); note = null; if (!text) return;
  note = document.body.appendChild(el("div.tog", { role: "status" }, el("p", el("span", text.main || text), text.help && el("small", text.help)), el("div.tog-b", buttons.map(([label, run, kind]) => Button(label, run, { small: true, kind: kind || "main" })))));
}
export function ask(id, w) {
  if (!body(id)) return; if (w === "fw" && !night()) return app.toast(t("Fireworks come out at night.", "Los fuegos artificiales salen de noche."));
  finish(true); letGo(); asking = { id: id8(), to: id, w, until: performance.now() + 15000 }; send({ a: "ask", w, to: id, id: asking.id });
  pill(t(`Asking ${nameOf(id)}…`, `Preguntando a ${nameOf(id)}…`), [t("Never mind", "Mejor no"), () => { asking = null; pill(null); }, "quiet"]);
}
export const askAll = () => send({ a: "ask", w: "photo", to: "*", id: id8() });
function got(from, d) {
  const f = L.friend(from); if (!d || !f?.actor || !fx) return;
  if (d.a === "act") { if (d.k === "stop") M.rest(f.actor); else { M.act(f.actor, d.k); if (d.with === L.me() && M.TWO.includes(d.k)) f.actor.face("player"); } }
  else if (d.a === "ask") {
    if ((asking || game || hands || asked) && d.w !== "photo") return void send({ a: "no", w: d.w, to: from, id: d.id });
    const A = ASKS[d.w]; asked = { from, d };
    const answer = (yes) => { asked = null; pill(null); if (d.w !== "photo") send({ a: yes ? "yes" : "no", w: d.w, to: from, id: d.id }); if (yes) begin(from, d.w, false); };
    pill(d.w === "photo" ? t(`${f.name} is taking a photo of everybody!`, `¡${f.name} va a tomar una foto de todos!`) : t(`${f.name} would like ${A[0]}.`, `${f.name} quiere ${A[1]}.`), [t(A[2], A[3]), () => answer(true)], [t("Not now", "Ahora no"), () => answer(false), "quiet"]);
    setTimeout(() => { if (asked?.d === d) { asked = null; pill(null); } }, 15000);
  } else if (d.a === "yes" || d.a === "no") {
    if (!asking || asking.id !== d.id || asking.to !== from) return; asking = null; pill(null);
    d.a === "yes" ? begin(from, d.w, true) : app.toast(t(`${f.name} said not now.`, `${f.name} dijo que ahora no.`));
  } else if (d.a === "toss") {
    if (d.end) { if (game?.with === from) { app.toast(t(`${f.name} stopped playing.`, `${f.name} dejó de jugar.`)); finish(false); } fx.drop(f.actor); return; }
    if (game?.with !== from) return; f.actor.face("player"); M.act(f.actor, "point");
    fx.toss(f.actor, player(), d.k, () => { if (!game) return; game.n = d.n + 1; game.mine = true; fx.hold(player(), game.kind); M.play("cheer"); if (game.n % 5 === 0) app.toast(t(`${game.n} catches in a row!`, `¡${game.n} atrapadas seguidas!`)); score(); });
  } else if (d.a === "toy") fx.hold(f.actor, d.k);
  else if (d.a === "hands") { if (!d.with && hands?.with === from) { hands = null; pill(null); } }
  else if (d.a === "fw" && Math.hypot(d.x - f.actor.at[0], d.z - f.actor.at[1]) < 6) fire(d.x, d.z, d.s);
}
function begin(id, w, lead) {
  const f = body(id), p = player(); if (!f) return; p.face(f.at); f.face("player");
  if (w === "hi5" || w === "hug") {
    const k = w === "hi5" ? "high5" : "hug", go = () => { p.face(f.at); f.face("player"); M.act(p, k); M.act(f, k); send({ a: "act", k, with: id }); stat(w === "hi5" ? "hi5" : "hugs"); };
    if (lead) setTimeout(go, 700); else { const [x, z] = f.at, [px, pz] = p.at, d = Math.hypot(px - x, pz - z) || 1, gap = w === "hug" ? .72 : .95; d > gap + .2 ? world.walkTo([x + (px - x) / d * gap, z + (pz - z) / d * gap]).then(go) : go(); }
  } else if (w === "hands") { hands = { with: id, lead, t: 0, far: 0 }; send({ a: "hands", with: id }); pill(t(`Hand in hand with ${nameOf(id)}`, `De la mano con ${nameOf(id)}`), [t("Let go", "Soltar"), () => letGo(true), "soft"]); }
  else if (w === "sit") { const [x, z] = f.at, s = world.engine.nav.nearest(x + .75, z + .05, p.at); (lead ? Promise.resolve() : world.walkTo(s)).then(() => { p.face([p.at[0], p.at[1] + 4]); setTimeout(() => M.play("sit"), 350); }); }
  else if (w === "ball" || w === "disc") { game = { with: id, kind: w, n: 0, mine: lead }; if (lead) { fx.hold(p, w); send({ a: "toy", k: w }); } else fx.hold(f, w); score(); }
  else if (w === "fw") launch();
  else if (w === "photo") M.play("cheer");
}
function score() {
  if (!game) return; const n = nameOf(game.with), c = game.n ? ` ${game.n}!` : "";
  pill(game.mine ? t(`Your throw!${c}`, `¡Te toca!${c}`) : t(`${n} has it.${c}`, `La tiene ${n}.${c}`), ...(game.mine ? [[t("Throw", "Lanzar"), toss]] : []), [t("Stop", "Parar"), () => finish(true), "quiet"]);
}
function toss() {
  const f = body(game?.with); if (!f || !game.mine) return; game.mine = false; player().face(f.at); M.act(player(), "point"); send({ a: "toss", k: game.kind, to: game.with, n: game.n });
  fx.toss(player(), f, game.kind, () => { if (game) { fx.hold(f, game.kind); M.act(f, "cheer"); } }); score();
}
function finish(tellThem) { if (!game) return; const g = game; game = null; pill(null); if (tellThem) send({ a: "toss", end: 1, to: g.with }); fx?.drop(player()); fx?.drop(body(g.with)); if (g.n) stat("catchBest", g.n, "max"); }
function letGo(say) { if (!hands) return; hands = null; send({ a: "hands", with: null }); pill(null); if (say) world.follow(null); }
/* Two hold hands: the one who said yes walks beside the other. */
function follow(dt) {
  const f = body(hands.with), p = player(); if (!f) return letGo(); const d = Math.hypot(f.at[0] - p.at[0], f.at[1] - p.at[1]); hands.far = d > 7 ? hands.far + dt : 0; if (hands.far > 3) return letGo(true);
  const [a, b] = hands.lead ? [p, f] : [f, p], h = a.heading; // b stands at a's left
  if (hands.lead || (hands.t -= dt) > 0) return; hands.t = .25;
  const to = [a.at[0] + Math.cos(h) * .62, a.at[1] - Math.sin(h) * .62]; if (Math.hypot(to[0] - b.at[0], to[1] - b.at[1]) > .25) b.walker.go(to, { run: d > 2, face: [to[0] + Math.sin(h) * 3, to[1] + Math.cos(h) * 3] });
}
/** Her own firework, with or without company. */
export function launch() {
  if (!fx) return; if (!night()) return void app.toast(t("Fireworks come out at night.", "Los fuegos artificiales salen de noche.")); if (performance.now() - last < 2500) return; last = performance.now();
  const p = player(), x = p.at[0] + Math.sin(p.heading) * 2.2, z = p.at[1] + Math.cos(p.heading) * 2.2, s = (Math.random() * 1000) | 0; send({ a: "fw", x: +x.toFixed(2), z: +z.toFixed(2), s }); fire(x, z, s, true); stat("fireworks");
}
let recent = [];
function fire(x, z, s, mine) { const n = performance.now(); fx.firework(x, z, s, { y: world.engine.nav.height(x, z) || 0 }); recent = recent.filter((r) => n - r.n < 6000); const o = recent.find((r) => r.mine !== !!mine); recent.push({ n, mine: !!mine, x, z }); if (o) { recent = []; setTimeout(() => fx?.firework((x + o.x) / 2, (z + o.z) / 2 - 1, s + 7, { big: true }), 1300); } }
