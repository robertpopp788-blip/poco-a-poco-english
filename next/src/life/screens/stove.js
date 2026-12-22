/* The stove: three small steps with your hands, then the dish. games/stove.js decides, this draws it and listens.
   One finger, the mouse, or Space (arrows to stir). The ingredients are only used when the dish is done. go("stove", { dish }) */
import { app, el, W, Pic, Button, Icon, T, L, src } from "../kit.js";
import { Stage, StageTop, Steps } from "../../ui/index.js";
import { ECO, kitchen, mine, save } from "../eco.js";
import * as A from "../actions.js";
import { createStove, CUTS, TURNS } from "../games/stove.js";
import { days, low, nameOf } from "../words.js";
import { Stars } from "./kitchen.js";

const SAY = { chop: ["Chop when the knife is over the board", "Corta cuando el cuchillo esté al centro"], stir: ["Stir in circles", "Mueve en círculos"], heat: ["Hold, and let go in the gold", "Mantén y suelta en lo dorado"],
  blend: ["Hold to blend, let go in the gold", "Mantén para licuar y suelta en lo dorado"], pour: ["Hold to pour, let go at the mark", "Mantén para servir y suelta en la marca"], press: ["Press down, slowly", "Presiona, despacio"] };
const KEY = { stir: "→ → →" }; // on a laptop
const NS = "http://www.w3.org/2000/svg";

export default async function (root, { dish }, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const d = kitchen.recipes().find((x) => x.id === dish);
  if (!d?.ready) return app.go("kitchen", {}, { replace: true });
  const g = createStove(dish), foods = Object.entries(d.recipe).flatMap(([id, n]) => Array(Math.min(3, n)).fill(id)), svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 360 360"); svg.setAttribute("class", "li-stove"); svg.setAttribute("aria-hidden", "true");
  const say = el("h1.title", { "aria-live": "polite" }), sub = el("p.small.dim"), dots = el("div"), good = el("p.li-nice", { "aria-live": "polite" });
  const pad = el("div.li-pad", { tabindex: "0", role: "application", "aria-label": "Stove" }, svg, good);
  const stage = Stage({ top: StageTop(() => app.back(), dots, el("b", L([d.en, d.es]))), class: "li li-cook" }, el("div.li-say", say, sub), pad);
  root.append(stage);

  /* On the kitchen table of the cottage (land/cook.js) when it can be there in a moment; else drawn here. It never changes over in the middle. */
  let real = null; stage.classList.add("soon");
  try { real = await Promise.race([import("../land/cook.js").then((m) => m.open(ctx.signal)), new Promise((r) => setTimeout(r, 2600))]); } catch (e) { console.info("the drawn stove", e); }
  if (ctx.signal.aborted) return void real?.end();
  stage.classList.remove("soon"); stage.classList.toggle("out", !!real); if (real) { ctx.signal.addEventListener("abort", real.end); ctx.on("screen", real.awake); } // a full screen stops the world once it is drawn; not this one

  /* ---------- drawing: one little scene for each kind of step ---------- */
  const food = (i, x, y, w, more = "") => `<image href="${src(foods[i % foods.length])}" x="${x}" y="${y}" width="${w}" height="${w}" ${more}/>`;
  const gauge = () => { const [a, b] = g.kind === "stir" ? [0, 0] : g.zone; return `<g transform="translate(324 60)"><rect class="gauge" width="30" height="240" rx="15"/><rect class="gold" y="${240 - b * 240}" width="30" height="${(b - a) * 240}" rx="6"/><rect class="fill" id="g-lv" x="7" width="16" rx="8"/></g>`; };
  const pot = '<ellipse class="shade" cx="170" cy="316" rx="120" ry="14"/><rect class="iron" x="36" y="176" width="24" height="16" rx="8"/><rect class="iron" x="280" y="176" width="24" height="16" rx="8"/><path class="pot" d="M56 160h228v70a60 60 0 0 1-60 60H116a60 60 0 0 1-60-60z"/><rect class="rim" x="48" y="150" width="244" height="22" rx="11"/>';
  const scenes = {
    chop: () => `<rect class="shade" x="34" y="126" width="292" height="190" rx="34"/><rect class="wood" x="30" y="112" width="300" height="190" rx="34"/><circle class="hole" cx="298" cy="144" r="10"/>${food(g.i, 105, 136, 150)}<g id="cuts"></g><path class="aim" d="M180 92v230"/><g id="knife"><path class="steel" d="M168 60h26v104q-26-10-26-40z"/><rect class="iron" x="168" y="4" width="26" height="62" rx="12"/></g>`,
    stir: () => `<circle class="shade" cx="184" cy="196" r="140"/><circle class="pot" cx="180" cy="184" r="140"/><circle class="broth" cx="180" cy="184" r="114"/><g id="swirl">${foods.map((_, i) => food(i, 150 + Math.cos(i * 2.2) * 58, 154 + Math.sin(i * 2.2) * 58, 60)).join("")}</g><g id="spoon"><circle class="wood" cx="180" cy="104" r="26"/><rect class="wood" x="172" y="-40" width="16" height="140" rx="8"/></g><circle class="track" cx="180" cy="184" r="154" pathLength="1" id="g-turn"/>`,
    heat: () => `${pot}${foods.slice(0, 3).map((_, i) => food(i, 84 + i * 58, 104, 64)).join("")}<path class="pot" d="M56 172h228v14H56z"/><g id="flame"><path class="fire" d="M170 292c40 22 44 52 20 68h-40c-24-16-20-46 20-68z"/><path class="fire2" d="M170 318c18 12 20 28 8 42h-16c-12-14-10-30 8-42z"/></g>${gauge()}`,
    blend: () => `<rect class="shade" x="92" y="318" width="160" height="16" rx="8"/><path class="glass" d="M92 60h160l-18 190H110z"/><g id="swirl" style="transform-origin:172px 170px">${foods.map((_, i) => food(i, 136 + (i % 2 ? 34 : -28), 90 + i * 40, 66)).join("")}</g><path class="broth" id="juice"/><rect class="iron" x="96" y="250" width="152" height="74" rx="20"/><circle class="gold" cx="172" cy="288" r="14"/><rect class="iron" x="86" y="44" width="172" height="22" rx="11"/>${gauge()}`,
    pour: () => { const y = 290 - ((g.zone[0] + g.zone[1]) / 2) * 170; return `<rect class="shade" x="84" y="304" width="180" height="16" rx="8"/><clipPath id="cup"><path d="M84 110h180l-20 170a24 24 0 0 1-24 22H128a24 24 0 0 1-24-22z"/></clipPath><path class="glass" d="M84 110h180l-20 170a24 24 0 0 1-24 22H128a24 24 0 0 1-24-22z"/><rect class="broth" id="g-pour" x="80" width="190" height="200" clip-path="url(#cup)"/><path class="aim" d="M76 ${y}h196"/><g id="jug"><path class="pot" d="M210 8h96a16 16 0 0 1 16 16v54a24 24 0 0 1-24 24h-64q-40-30-60-34z"/></g><path class="stream" id="stream" d="M178 72v210"/>`; },
    press: () => `<ellipse class="shade" cx="170" cy="306" rx="140" ry="20"/><rect class="wood" x="26" y="250" width="280" height="50" rx="22"/><ellipse class="dough" id="dough" cx="166" cy="248" rx="60" ry="40"/><g id="plate"><rect class="iron" x="46" y="96" width="240" height="34" rx="17"/><rect class="iron" x="152" y="20" width="28" height="90" rx="14"/><circle class="gold" cx="166" cy="26" r="20"/></g>${gauge()}`
  };
  const q = (id) => svg.querySelector("#" + id);
  let shown = -1;
  function scene() {
    shown = g.i;
    svg.dataset.kind = g.kind; svg.innerHTML = real ? (["heat", "blend", "pour", "stir"].includes(g.kind) ? gauge() : "") : scenes[g.kind](); real?.step(g, foods); say.replaceChildren(L(SAY[g.kind])); sub.textContent = [app.side === "en" ? SAY[g.kind][1] : "", matchMedia("(pointer: fine)").matches ? KEY[g.kind] || "Space" : ""].filter(Boolean).join(" · ");
    dots.replaceChildren(Steps(g.i, 3)); pad.dataset.kind = g.kind;
  }
  function paint() {
    const lv = q("g-lv"); if (real) { real.draw(g, frame); if (lv && g.kind === "stir") { const h = Math.max(8, Math.min(1, g.turned / TURNS) * 236); lv.setAttribute("height", h); lv.setAttribute("y", 238 - h); return; } } if (lv) { lv.setAttribute("height", Math.max(8, g.level * 236)); lv.setAttribute("y", 238 - Math.max(8, g.level * 236)); }
    if (real) return;
    if (g.kind === "chop") { q("knife").setAttribute("transform", `translate(${g.swing * 118} ${g.held || g.settled ? 74 : 0})`); q("knife").classList.toggle("on", Math.abs(g.swing) < 0.45); }
    if (g.kind === "stir") { const a = g.angle * 360; q("spoon").setAttribute("transform", `rotate(${a} 180 184)`); q("swirl").setAttribute("transform", `rotate(${a * 0.6} 180 184)`); q("g-turn").style.strokeDasharray = `${Math.min(1, g.turned / TURNS)} 1`; }
    if (g.kind === "heat") q("flame").setAttribute("transform", `translate(170 300) scale(${0.35 + g.level * 0.95}) translate(-170 -300)`);
    if (g.kind === "blend") { const y = 236 - g.level * 150; q("juice").setAttribute("d", `M${92 + (y - 60) * 0.095} ${y}h${160 - (y - 60) * 0.19}L234 250H110z`); q("swirl").setAttribute("transform", `rotate(${g.held && !app.calm() ? g.t * 500 : 0} 172 170) scale(1)`); q("swirl").style.opacity = 1 - g.level * 0.9; }
    if (g.kind === "pour") { q("g-pour").setAttribute("y", 300 - g.level * 170); q("stream").style.opacity = g.held ? 1 : 0; q("jug").setAttribute("transform", g.held ? "rotate(-14 260 50)" : ""); }
    if (g.kind === "press") { const l = g.held || g.settled ? Math.max(g.level, g.settled ? 1 : 0) : g.level; q("plate").setAttribute("transform", `translate(0 ${l * 104})`); const w = 60 + g.n * 22 + l * 16; q("dough").setAttribute("rx", w); q("dough").setAttribute("ry", 40 - g.n * 9 - l * 6); q("dough").setAttribute("cy", 248 - Math.max(0, 6 - g.n * 2)); }
  }
  const nice = (ok, text) => { good.replaceChildren(...(ok ? [Icon("check"), text] : [text])); good.getAnimations().forEach((a) => a.cancel()); good.animate([{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0", offset: 0.25 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 750, fill: "forwards" }); };
  g.on = (what, x) => {
    if (what === "cut") { const n = g.n, c = q("cuts"); if (c) c.innerHTML += `<path class="cut" d="M${180 + g.swing * 118 - 4} 136l8 150"/>`; nice(x, x ? "Clean" : `${n} of ${CUTS}`); }
    if (what === "press") nice(x, x ? "Flat" : "A little longer"); if (what === "level") nice(x, x ? "Just right" : "Good enough");
    if (what === "done") finish();
  };

  /* ---------- hands ---------- */
  let angle = null;
  const at = (e) => { if (real) { const [x, y] = real.centre(); return Math.atan2(e.clientY - y, e.clientX - x) / (Math.PI * 2); } const r = svg.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height * 0.51, e.clientX - r.left - r.width / 2) / (Math.PI * 2); };
  pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture(e.pointerId); pad.focus({ preventScroll: true }); g.press(); angle = at(e); });
  pad.addEventListener("pointermove", (e) => { if (angle === null || g.kind !== "stir") return; const a = at(e); let dd = a - angle; if (dd > 0.5) dd -= 1; if (dd < -0.5) dd += 1; angle = a; g.turn(dd); });
  for (const ev of ["pointerup", "pointercancel"]) pad.addEventListener(ev, () => { g.release(); angle = null; });
  addEventListener("keydown", (e) => { if (g.done || e.target.closest?.("dialog,button") && e.key !== "ArrowRight") return; if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) { if (g.kind === "stir") g.turn(0.125); else g.press(); } } else if (/^Arrow/.test(e.key) && g.kind === "stir") { e.preventDefault(); g.turn(0.1); } }, { signal: ctx.signal });
  addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") g.release(); }, { signal: ctx.signal });
  let prev = performance.now(), frame = 0, raf = 0;
  const tick = (t) => { frame = Math.min(0.1, (t - prev) / 1000); g.step(frame); prev = t; if (g.done) return; if (g.i !== shown) scene(); paint(); raf = requestAnimationFrame(tick); };
  scene(); paint(); raf = requestAnimationFrame(tick); pad.focus({ preventScroll: true, focusVisible: false });
  ctx.signal.addEventListener("abort", () => cancelAnimationFrame(raf));

  /* ---------- the dish ---------- */
  function finish() {
    cancelAnimationFrame(raf);
    const r = A.cook(dish), n = g.stars, m = (mine().stars ||= {}), first = r.times === 1, best = n > (m[dish] || 0);
    if (best) m[dish] = n; save();
    if (!r.ok) return app.go("kitchen", {}, { replace: true });
    const now = kitchen.recipes().find((x) => x.id === dish), pal = ECO().pets?.active, who = pal && low(nameOf(pal))[0];
    const leave = () => app.go("kitchen", {}, { replace: true });
    stage.body.replaceChildren(el("div.li-served", !real && el("div.big", Pic(dish)), Stars(n), el("h1.display", L([d.en, d.es])), el("p.lead", first ? W("Your first one!", "¡El primero!") : W(`${now.owned} on the shelf`, `${now.owned} en el estante`))));
    const share = now.plate ? Button(T([`Share with your ${who}`, "Compartir con tu compañero"]), () => { const s = A.share(dish); if (s.ok) app.toast(T(s.text), { icon: "check" }); leave(); }, { wide: true, kind: "main", icon: Pic(pal), end: el("span.small.nowrap", days(now.plate)[0]) }) : null;
    stage.foot.replaceChildren(el("div.acts", ...[share, now.ready ? Button(T(["Cook another", "Hacer otro"]), () => app.go("stove", { dish }, { replace: true }), { wide: true, kind: share ? "soft" : "main" }) : null, Button(T(["Keep it", "Guardarlo"]), leave, { wide: true, kind: share || now.ready ? "quiet" : "main" })].filter(Boolean)));
    if (real) { real.served(src(dish), stage.foot.offsetHeight); const serve = (t) => { if (ctx.signal.aborted) return; real.draw(g, Math.min(0.1, (t - prev) / 1000)); prev = t; requestAnimationFrame(serve); }; requestAnimationFrame(serve); }
    dots.replaceChildren(Steps(3, 3)); stage.foot.querySelector(".btn").focus({ preventScroll: true, focusVisible: false });
  }
  Object.defineProperty(root, "stove", { value: g }); // the browser test plays it
}
