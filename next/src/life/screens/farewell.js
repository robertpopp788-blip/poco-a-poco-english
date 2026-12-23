/* A goodbye for everybody who was lost, all together: go("farewell"), opened by farewell.js when Today is open. About ten seconds on her own
   island at dusk: small mounds with a marigold and a name, a lantern burns, petals fall, heads bow, and the picture lifts to the evening sky.
   It can't be skipped, and it can't hold anybody up: the clock below ends it whatever happens to the picture. When the 3D island isn't there
   within PATIENCE seconds, or can't be, the same is drawn. Closed on the way, it comes again; only its end is written down.
   The clock is performance.now(), so changing the phone's time does nothing; it stands still while the page is out of sight. */
import { app, el, words, T } from "../kit.js";
import world from "../../world/index.js";
import { pets } from "../eco.js";
import { seen, waiting } from "../farewell.js";
import { and, nameOf } from "../words.js";
import { companion } from "../../ui/companion.js";

export const LONG = 10.4, PATIENCE = 6, WHEN = { words: 0.7, petals: 2.4, bow: 3.4, sky: 6.8, out: 9.6 }; // seconds
export const MOST = 6; // markers that fit side by side
/* An animal has its name; a companion is called what it is. */
const names = (l) => l.map((x) => (x.pet ? nameOf(x.pet) : [x.name, x.name]));
export const line = (l) => { const n = and(names(l)); return [`Goodbye, ${n[0]}.`, `Adiós, ${n[1]}.`]; };

export default async function (root, params, ctx) {
  await app.needEco(); if (ctx.signal.aborted) return;
  const all = waiting(), calm = app.calm(); if (!all.length) return void app.go("home", {}, { replace: true });
  let over = false, stage = null, t = 0, last = performance.now(), begun = false; const { signal } = ctx;
  const box = el("div.li-bye", { class: calm ? "calm" : "" }), say = el("p.bye-line", { role: "status" }), veil = el("div.bye-veil"); root.append(box); box.append(veil, say);
  // Nothing here answers: no key, no tap, no way back. (The browser's own keys, like reload, stay the browser's.)
  const deaf = (e) => { if (over || e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); };
  for (const k of ["keydown", "keyup", "keypress"]) addEventListener(k, deaf, { capture: true, signal });
  ctx.onBack(() => !over);
  const now = () => (begun ? t + (document.hidden ? 0 : Math.min(1, (performance.now() - last) / 1000)) : 0);
  const draw = () => { if (box.classList.contains("drawn")) return; stage?.end(); stage = null; box.classList.add("drawn"); box.prepend(picture(all)); };
  const begin = () => { if (begun || signal.aborted) return; begun = true; last = performance.now(); say.replaceChildren(words(T(line(all)))); if (all.length > 5) say.classList.add("long"); radio("farewell"); };
  const from = world.place; ctx.on("world:flat", () => begun && draw()); // 3D gave up on the way: the drawing goes on from the same moment

  const step = () => {
    const n = performance.now(); if (begun && !document.hidden) t += Math.min(1, (n - last) / 1000); last = n; if (!begun) return;
    for (const k in WHEN) box.classList.toggle(k, t >= WHEN[k]); stage?.awake();
    if (t >= LONG) finish();
  };
  const beat = setInterval(step, 60);
  const finish = () => {
    if (over) return; over = true; clearInterval(beat); seen(all);
    app.S?.next?.life?.back ? app.go("back", {}, { replace: true }) : app.back();
  };
  signal.addEventListener("abort", () => { over = true; clearInterval(beat); stage?.end(); if (begun) radio(app.side); if (from && from !== "home" && world.place === "home") world.open(from).catch(() => {}); });
  // The stage is set after this has returned: opening a full screen puts the world to rest (world/index.js).
  setTimeout(async () => {
    const real = world.flat ? null : await Promise.race([import("../land/farewell.js").then((m) => m.stage(all.map((x, i) => names(all)[i]).slice(0, MOST), { calm, now, signal, WHEN })).catch((e) => (console.info("the drawn goodbye", e), null)).then((s) => { if (s && begun) { s.end(); return null; } return s; }), new Promise((r) => setTimeout(r, PATIENCE * 1000, null))]);
    if (signal.aborted) return real?.end(); if (real) { stage = real; box.classList.add("real"); } else draw(); begin();
  }, 0);
}
const radio = (id) => import("../../learn/player/sound.js").then((m) => m.music.island(id)).catch(() => {});

/* ---------- the drawn one ---------- */
const byeSrc = (id) => app.own(`art/life/bye/${id}.webp`); // test/actors/grief.mjs
const NS = "http://www.w3.org/2000/svg", esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
function picture(all) {
  const list = names(all).slice(0, MOST), n = list.length, row = 3, cols = Math.min(n, row), W = Math.max(330, cols * 104 + 74), H = n > row ? 262 : 150, me = app.me === "boy" ? "boy" : "girl", pal = companion(), left = (app.S.eco.pets?.owned || []).map((p) => p.id).filter((id) => id !== pal && pets.types.get(id)).slice(0, 3);
  const flower = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="stem" d="M0 0V-26"/><path class="leaf" d="M0-9c8-2 12-8 12-12-7 0-11 5-12 12zM0-6c-8-2-12-8-12-12 7 0 11 5 12 12z"/>${[13, 9.5, 6].map((r, i) => `<path class="bloom b${i}" d="${frill(r)}" transform="translate(0 -31)"/>`).join("")}</g>`;
  const mark = ([name], i) => { const front = i >= row, x = W / 2 + ((front ? i - row : i) - ((front ? n - row : cols) - 1) / 2) * 104, size = Math.min(17, 150 / Math.max(6, name.length)); return `<g transform="translate(${x} ${front ? 104 : 0})"><path class="soil" d="M-50 124c4-26 26-32 50-32s46 6 50 32z"/>${flower(-24, 104, 1)}${flower(20, 102, 0.8)}<rect class="board" x="-46" y="108" width="92" height="32" rx="11"/><text x="0" y="${124 + size * 0.35}" font-size="${size}" text-anchor="middle">${esc(name)}</text></g>`; };
  const bed = document.createElementNS(NS, "svg"); bed.setAttribute("viewBox", `0 50 ${W} ${H - 50}`); bed.setAttribute("class", "bye-bed");
  bed.innerHTML = `<g transform="translate(${W / 2 + ((n > row ? n - row : cols) - 1) * 52 + 66} ${H - 62})"><circle class="shine" r="62" cy="26"/><path class="lamp" d="M-13 8h26v34h-26z"/><path class="glass" d="M-9 12h18v26h-18z"/><path class="lamp" d="M-16 42h32v6h-32zM-15 8 0-6 15 8zM-3-6h6v-5h-6z"/><path class="flame" d="M0 17c6 7 6 9 6 12a6 6 0 0 1-12 0c0-3 0-5 6-12z"/></g>` + list.map(mark).join("");
  const img = (s, cls) => el("img", { src: s, alt: "", class: cls, draggable: "false" });
  const petals = el("div.bye-petals", Array.from({ length: 22 }, (_, i) => el("i", { style: `left:${(i * 61.8 + 11) % 100}%;animation-delay:${(i * 0.83) % 4.4}s;--turn:${(i % 5) * 70}deg` })));
  return el("div.bye-pic", { "aria-hidden": "true" }, el("div.bye-sky", Array.from({ length: 26 }, (_, i) => el("i", { style: `left:${(i * 61 + 7) % 100}%;top:${(i * 29 + 5) % 70}%` }))),
    el("div.bye-land", el("div.bye-row", left[1] && img(byeSrc(left[1]), "pal"), left[0] && img(byeSrc(left[0]), "pal"), img(byeSrc(me), "me"), img(byeSrc(pal), "pal"), left[2] && img(byeSrc(left[2]), "pal")), el("div.bye-ground", bed)), petals);
}
const frill = (r) => { let d = ""; for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI * 2, q = i % 2 ? r : r * 0.8; d += (i ? "L" : "M") + (Math.cos(a) * q).toFixed(1) + " " + (Math.sin(a) * q).toFixed(1); } return d + "z"; };
