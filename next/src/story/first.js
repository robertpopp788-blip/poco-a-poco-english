/* Her very first walk. The guide comes over, says one short line, and the trail shows where the first lesson is. Only for somebody really new
   (a save that began today or yesterday); the words go at her first step, any tap or any talk. Once in the life of a save:
   S.next.story.first = 1 as soon as she has walked. Nothing opens, nothing stops her: she can walk off in the middle of the sentence.
     meet(actor)     somebody comes up to her and turns to her (also a friend at the door of their island: visit.js) */
import app from "../core/app.js";
import world from "../world/index.js";
import * as V from "./voice.js";
import { guideOf } from "./people.js";

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const strolling = () => { const c = app.current(); return c?.name === "home" && !!(c.params?.walk || c.params?.place) && !document.body.matches(".talking, .camera, .on-trip"); };

/* -> true when they stand before her */
export async function meet(a, { gap = 1.7 } = {}) {
  const e = world.engine, p = e?.player; if (!p || !a) return false;
  const [x, z] = p.at, d = Math.atan2(a.at[0] - x, a.at[1] - z), k = e.rig.heading || 0; let to = null;
  look: for (const [r, side] of [[gap, .7], [1.2, .7], [1.2, .9], [gap, 1.1]]) for (const off of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.2, -2.2, 2.8, -2.8]) { // beside her; if there is no room, before her; never between her and the lens
    const w = d + off, c = Math.cos(w - k), at = [x + Math.sin(w) * r, z + Math.cos(w) * r]; if (c > Math.min(side, .75) || c < -side || !e.nav.free(...at, .3)) continue; to = at; break look;
  }
  const far = () => Math.hypot(a.at[0] - to[0], a.at[1] - to[1]), turn = () => !a.gone && a.face("player"), late = performance.now() + 20000;
  if (to) { a.led = true; (async () => { for (let i = 0; i < 4 && a.led && !a.gone && far() > .5; i++) if (!await a.walkTo(to, { run: far() > 4 })) await wait(250); a.led = false; turn(); })(); }
  while (to && !a.gone && a.led && far() > 1.6 && performance.now() < late) await wait(120); // the last steps go with the first words
  if (a.gone) return false; if (!a.led) turn(); return true;
}

/* The door of the next lesson: [thing, English, Spanish]. */
const DOOR = {
  en: { grammar: ["en:grammar", "Grammar Workshop", "taller de gramática"], translate: ["en:translate", "Story House", "casa de los cuentos"], speaking: ["en:speaking", "Chat Café", "café de charla"] },
  es: { grammar: ["es:grammar", "workshop", "taller"], translate: ["es:reading", "Story House", "casa de los cuentos"], speaking: ["es:speaking", "café", "café"] },
  geo: { us: ["geo:maps", "Map House"], flags: ["geo:flags", "Flag Tower"], presidents: ["geo:pres", "Presidents' Hall"], eu: ["geo:world", "World Atlas"] }
};
function door(place) {
  const go = app.nextStep?.()?.go?.[1] || {}, all = DOOR[place], id = go.skill || go.set, x = all[id] || (/^lk/.test(id) ? ["geo:looks", "Look-alikes"] : Object.values(all)[0]);
  return world.thing(x[0]) ? x : null;
}
const known = () => !!app.S?.next?.story?.first || !newcomer();
/* Somebody with older days than yesterday knows how to walk, whatever the new save says. */
export function newcomer(S = app.S, today = app.today()) {
  if (!S) return false; const y = new Date(Date.parse(today + "T12:00:00Z") - 864e5).toISOString().slice(0, 10);
  return !!S.started && String(S.started).slice(0, 10) >= y && [S, S.es].every((p) => Object.keys(p?.days || {}).every((d) => d >= y));
}
const learned = () => { const n = app.S?.next; if (!n) return; (n.story ||= {}).first = 1; app.save(); };

let me = null;
export function stop() { me?.end(); }
export async function start(place) {
  stop(); const g = guideOf(place); if (!g || world.flat || known()) return;
  const run = me = { off: [], end() { if (me === run) me = null; run.over = true; run.off.forEach((f) => f()); run.hide?.(); if (run.trail) world.guide(null); back(); } };
  const back = () => { const a = run.a; if (!a || a.gone || a.home !== "player") return; a.led = false; a.home = run.home; if (Math.hypot(a.at[0] - run.from[0], a.at[1] - run.from[1]) > 1) a.walkTo(run.from, { face: run.home }); }; // to the square
  run.off.push(world.on("close", run.end));
  while (!run.over && !(strolling() && world.actor(g.id)?.model)) await wait(250);
  if (run.over) return; await V.load(place).catch(() => {}); if (run.over) return;
  const e = world.engine, x = door(place), take = () => { const a = world.actor(g.id); if (a && a !== run.a) { run.a = a; run.home = a.home; run.from = [...a.at]; a.home = "player"; } return a; }; take();
  if (x) { run.trail = true; world.guide(x[0], app.t(x[1], x[2] || "")); }
  /* Whose steps count: hers, two metres of them. Then she knows, whatever happens next. */
  if (!e.player) return run.end(); // the place is being drawn again (a field was bought)
  let way = 0, at = e.player.at; const step = () => {
    const n = e.player?.at; if (!n) return; if (e.player.moving) way += Math.hypot(n[0] - at[0], n[1] - at[1]); at = n; if (way > .25) run.hide?.();
    if (way > 2 && !run.knows) { run.knows = true; learned(); }
    const a = run.a; if (a && way > 2 && Math.hypot(n[0] - a.at[0], n[1] - a.at[1]) > 6) back();
  };
  e.frameSubs.add(step); run.off.push(() => e.frameSubs.delete(step));
  run.off.push(world.on("near", ({ id }) => { if (x && id === x[0]) { learned(); run.end(); } }), app.on("screen", ({ name }) => { if (name !== "home") { if (run.knows) run.end(); else run.hide?.(); } }));
  for (let i = 0; i < 8 && !run.over && !run.knows && !(take()?.model && await meet(run.a)); i++) await wait(400); // the square may still be getting ready for a party: then the guide is put down again
  const a = run.a; if (run.over || run.knows || way > .25 || a.gone || !strolling()) return; const [sx, sy, front] = e.project(a.at[0], (a.position?.y || 0) + 1, a.at[1]); if (!front || sx < 0 || sx > e.w || sy < 0 || sy > e.h) return; // not in the picture: nobody to say it
  const tap = () => run.hide?.(); addEventListener("pointerdown", tap, true); run.off.push(() => removeEventListener("pointerdown", tap, true), app.on("talk", tap));
  const touch = matchMedia("(pointer: coarse)").matches;
  const how = touch ? [" Tap the ground to walk.", " Toca el suelo para caminar."] : [" Click the ground to walk, or use the arrow keys.", " Haz clic en el suelo para caminar, o usa las flechas."];
  const to = x ? [` Follow the trail to the ${x[1]}!`, ` ¡Sigue el camino ${/^(café|taller)/.test(x[2]) ? "al" : "a la"} ${x[2]}!`] : ["", ""];
  a.play?.("wave"); a.talking = 2.5;
  run.hide = world.say(g.id, V.both(`Hi, I'm ${g.name}.${how[0]}${to[0]}`, `¡Hola! Soy ${g.name}.${how[1]}${to[1]}`, g.id), { ms: Infinity, name: "" });
  if (world.teach) { const l = e.hud.hand?.lastChild; if (l) { l.style.display = "none"; run.off.push(() => { l.style.display = ""; }); } world.teach(); } // a hand shows the tap; the guide says the words
}
