/* The talk bar: a conversation along the bottom of the island, with a small portrait. talk.js decides what is said; this draws it.
     await talk("en-bun")            somebody on the island: they turn to each other and the camera comes closer
     await talk("marco", { game: "quiz" })     straight into one of Geography's games
   1 to 4 pick an answer, Enter goes on, Escape and Back say goodbye. */
import app from "../core/app.js";
import world from "../world/index.js";
import { say as speak, hush } from "../core/speech.js";
import { el, Icon, Reward, Steps, List } from "../ui/index.js";
import { person, PORTRAIT } from "./people.js";
import { plain, rich } from "./script.js";
import * as T from "./talk.js";
import { src } from "../life/pic.js";
import { layer } from "../core/layers.js";
import * as H from "./hearts.js";
import * as M from "../learn/memory/index.js";
import "./story.css";

let live = null;
export const talking = () => live?.id || null;
export const stop = () => live?.end();
export const face = (id) => el("img.face", { src: app.own(PORTRAIT(id)), alt: "", width: 72, height: 72, draggable: "false" });
export const hearts = (n, { small } = {}) => el("span.hearts", { class: small ? "small" : "", role: "img", "aria-label": `${n} of 10 hearts` }, small ? [Icon("heart"), el("b.num", String(n))] : Array.from({ length: 10 }, (_, i) => el("i", { class: i < n ? "on" : "" }, Icon("heart"))));
export const picture = (it) => el("img", { src: src(it.id), alt: "", loading: "lazy", onerror: (e) => { e.target.style.visibility = "hidden"; } });
const two = (x) => [el("span", { html: rich(x.main) }), x.help && el("small", { lang: app.side === "es" ? "en" : "es", html: rich(x.help) })];

/* From beside her shoulder, on the side the camera already is, unless a tree or a roof is in the way there. The face of who speaks is always in view:
   they look at her, or, sitting, as far that way as the head turns (sits: in radians). */
function view([ax, az], [px, pz], who, sits = null) {
  const rig = world.engine.rig, half = Math.tan(rig.cam.fov * Math.PI / 360) * rig.cam.aspect * (rig.back || 1), gap = Math.hypot(ax - px, az - pz), at = [ax * .55 + px * .45, az * .55 + pz * .45], d = Math.atan2(px - ax, pz - az) * 180 / Math.PI, wrap = (v) => ((v + 540) % 360) - 180, ground = world.engine.nav.height?.(...at) || 0, extra = world.engine.above?.([[ax, az], [px, pz]]), top = (x, z) => Math.max(rig.roof?.(x, z) || -9, extra?.(x, z) ?? -9);
  let best = null;
  for (const pitch of [12, 24, 36]) for (const off of [58, -58, 46, -46, 66, -66, 34, -34, ...(sits === null ? [] : [90, -90, 120, -120, 150, -150, 180])]) {
    const dist = Math.min(9.5, Math.max(6.2, (gap * .55 * Math.abs(Math.sin(off * Math.PI / 180)) + .7) / half)) /* both fit in, on a phone too */, yaw = wrap(d + off), far = dist * (rig.back || 1), y = yaw * Math.PI / 180, q = pitch * Math.PI / 180, cam = [at[0] + Math.sin(y) * Math.cos(q) * far, at[1] + Math.cos(y) * Math.cos(q) * far], up = 1.55 + Math.sin(q) * far;
    let hid = 0;
    for (const [x, z] of [[ax, az], [px, pz]]) for (const w of [-.9, 0, .9]) for (let k = .12; k < 1; k += .06) if (top(x + (cam[0] - x) * k + Math.cos(y) * w * k, z + (cam[1] - z) * k - Math.sin(y) * w * k) - ground > 1 + (up - 1) * k) hid += w ? .4 : 1;
    for (let i = 0; i < 16; i++) if (top(cam[0] + Math.cos(i * .785) * (i < 8 ? .55 : 1.1), cam[1] + Math.sin(i * .785) * (i < 8 ? .55 : 1.1)) - ground > up - 1.2) hid += .5; // a lamp right in front of the lens
    hid += .7 * (world.engine.crowd?.(cam, [[ax, az], [px, pz]], who) || 0); // nor other people, if there is a side without them
    const turned = Math.abs(wrap(Math.atan2(cam[0] - ax, cam[1] - az) * 180 / Math.PI - (sits === null ? d : sits * 180 / Math.PI)));
    const cost = (turned > 68 ? 1000 + turned * 9 : 0) + hid * 40 + Math.abs(yaw) * .35 + Math.abs(Math.abs(off) - 58) * .5 + (pitch - 12) * 2;
    if (!best || cost < best.cost) best = { cost, at, dist, pitch, yaw, lift: innerWidth > innerHeight ? .1 : .8 };
  }
  return best;
}

export async function talk(id, { game } = {}) {
  if (live) return;
  const me = live = { id: game ? T.gameInfo(game)?.who || id : id, end: () => {} };
  world.freeze(true); world.hush();
  try { await T.ready(); } catch (e) { live = null; world.freeze(false); app.emit("offline", { screen: "talk" }); return; }
  const box = el("section.tbar", { role: "dialog", "aria-label": person(id)?.name, tabindex: "-1" }), off = [];
  let beat = null, who = null, done;
  const over = new Promise((r) => { done = r; });

  const home = (x) => { const a = x && world.actor(x); if (a) { a.busy = false; a.watch = null; } if (a?.home && !a.held) a.face(a.home); };
  /* The two of them, and the camera. A game's host may be somewhere else: then only the bar opens. */
  const stage = (x) => {
    if (x === who) return; const was = who; who = x; me.id = x;
    home(was);
    const a = world.actor(x), p = world.actor("player"); if (!a || !p) return;
    const [ax, az] = a.at, [px, pz] = p.at; if (Math.hypot(ax - px, az - pz) > 6) return;
    a.busy = true; a.walker.halt(); a.watch = "player"; const turn = () => { if (!a.held) a.face("player"); p.face(a.at); }; turn(); setTimeout(() => { if (live === me && who === x) turn(); }, 250); /* once more: she may still have taken a step */ // on the way somewhere: they stop for her (folk.js lets them be until it is over)
    world.look({ ...view(a.at, p.at, [x, "player"], a.held ? a.heading + a.gaze() : null), ms: 650, with: [x], clear: true }); // whoever and whatever is still in the way goes out of the picture
  };
  const act = (b) => {
    const a = world.actor(b.who); if (!a) return;
    a.talking = Math.min(4, .8 + b.say.main.length * .045);
    if (b.move && !app.calm()) a.play(b.move); if (b.me && !app.calm()) world.actor("player")?.play?.(b.me); if (b.mood) a.model?.mood?.(b.mood);
  };
  const fit = () => { const h = Math.round(box.getBoundingClientRect().height); world.cover("talk", { bottom: h, left: 0 }); };

  const go = (run) => {
    const n = run(); if (n === undefined) return;
    if (n?.retry) { box.querySelector(".tmsg").textContent = n.retry; box.querySelector("input")?.select(); return; }
    n ? show(n) : end();
  };
  function show(b) {
    beat = b; stage(b.who); act(b); hush();
    const p = person(b.who), main = plain(b.say.main);
    const next = b.next && el("button.press.tnext", { type: "button", onclick: () => go(b.next), "aria-label": "Next" }, Icon("next"));
    box.className = `tbar ${b.quiz ? "quiz" : ""} ${b.done ? (b.good ? "good" : "bad") : ""}`;
    box.replaceChildren(
      el("div.tsay", face(b.who),
        el("div.ttext", { "aria-live": "polite" }, el("span.tname", p?.name, H.met(b.who) && hearts(H.hearts(b.who), { small: true }), el("button.thear", { type: "button", "aria-label": "Hear it", onclick: () => speak(b.quiz && b.answer ? b.answer : main) }, Icon("sound"))),
          b.why && el("p.twhy", two(b.why)), el("p.tline", two(b.say)), b.spell && el("p.tspell", "Spelled ", el("b", b.spell)))),
      b.step ? Steps(b.step[0], b.step[1], b.step[2] || []) : "",
      b.img ? el("div.tpic", el("img", { src: app.asset(b.img), alt: "A flag" })) : "",
      b.fact ? el("div.tfact", el("b", b.fact.title), el("span", b.fact.text)) : "",
      b.rows ? List(b.rows.map((r) => ({ title: r.title, sub: r.sub, end: r.end })), { class: "trows" }) : "",
      b.card ? wanted(b.card) : "", b.reward ? reward(b) : "",
      el("div.tpicks", { class: b.flags ? "flags" : b.grid ? "gift" : b.quiz ? "four" : "" }, b.picks.map((x, i) => option(x, i, b))),
      b.typed ? typing(b) : "", el("p.tmsg", { role: "status" }),
      b.trouble ? el("button.tlink", { type: "button", onclick: (e) => { const [k, i] = M.trouble.boardOf(b.trouble); M.trouble.add(app.S, k, [i]); app.save(); e.currentTarget.replaceWith(el("p.tspell", "On your Trouble board.")); } }, Icon("flag"), "Put it on my Trouble board") : "",
      next || "");
    if (!b.picks.some((x) => !x.off) && next) next.focus({ preventScroll: true, focusVisible: false }); else box.focus({ preventScroll: true });
    requestAnimationFrame(fit);
  }
  const option = (x, i, b) => el("button.press.tpick", { type: "button", class: `${x.kind || ""} ${x.mark || ""}`, disabled: !!x.off, onclick: () => go(x.run), "aria-label": b.flags ? `Flag ${i + 1}` : null },
    x.img ? el("img.tflag", { src: app.asset(x.img), alt: b.done ? x.say.main : "A flag" }) : x.card ? el("span.tpile", picture(x.card.item), x.card.n > 1 && el("b.num.tn", "×" + x.card.n)) : x.icon ? Icon(x.icon) : "",
    b.flags ? (b.done ? el("span.tx", x.say.main) : "") : el("span.tx", two(x.say)), x.liked && Icon("heart"), x.mark === "right" && Icon("check"), x.mark === "wrong" && Icon("close"));
  const wanted = ({ item, n, have }) => el("div.tcard", picture(item), el("span", el("b", app.side === "es" ? item.es : item.en), app.side === "es" ? el("small", item.en) : app.helpOn() && app.side === "en" ? el("small", item.es) : ""), have === undefined ? "" : el("b.num", `${Math.min(have, n)} of ${n}`));
  const reward = ({ reward: r }) => el("div.treward", r.n > 1 && el("span", `${r.right} of ${r.n} right`), r.carrots ? Reward(r.carrots) : "", r.item && el("span.tgot", picture(r.item), "For your island: " + r.item.en.toLowerCase()));
  function typing(b) {
    const inp = el("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Your answer", placeholder: "Your answer" });
    const f = el("form.ttype", { hidden: true, onsubmit: (e) => { e.preventDefault(); if (inp.value.trim()) go(() => b.typed(inp.value) || undefined); } }, inp, el("button.press.tpick.main", { type: "submit" }, "Check"));
    const open = el("button.tlink", { type: "button", onclick: () => { f.hidden = false; open.remove(); box.querySelector(".tpicks").hidden = true; inp.focus(); fit(); } }, Icon("keyboard"), "I'd rather type it");
    return el("div", open, f);
  }
  function end() {
    if (live !== me) return; live = null; hush();
    off.forEach((f) => f()); home(who);
    world.look(null); world.cover("talk", null); world.freeze(false); document.body.classList.remove("talking"); app.emit("view", {});
    const gone = () => box.remove(); box.inert = true;
    if (app.calm() || !box.animate) gone(); else box.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(24px)" }], { duration: 160, easing: "ease-in", fill: "forwards" }).finished.then(gone, gone);
    document.getElementById("screen")?.lastElementChild?.focus?.({ preventScroll: true }); app.emit("talk", { id: null }); done();
  }
  me.end = end;
  const keys = (e) => {
    if (e.target.tagName === "INPUT") { if (e.key === "Escape") { e.stopPropagation(); end(); } return; }
    const n = +e.key, list = [...box.querySelectorAll(".tpicks .tpick:not(:disabled)")];
    if (e.key === "Escape") end();
    else if (n && list[n - 1]) list[n - 1].click();
    else if ((e.key === "Enter" || e.key === " " || e.key === "e") && beat.next && !e.target.closest?.("button")) go(beat.next);
    else if (/^Arrow/.test(e.key) && list.length) { const i = list.indexOf(document.activeElement); list[(i + (/Right|Down/.test(e.key) ? 1 : -1) + list.length) % list.length].focus(); }
    else return void e.stopPropagation();
    e.preventDefault(); e.stopPropagation();
  };
  addEventListener("keydown", keys, true); off.push(() => removeEventListener("keydown", keys, true));
  addEventListener("resize", fit); off.push(() => removeEventListener("resize", fit));
  off.push(world.on("close", end), app.on("screen", end), layer(end)); // Back closes the talk, and she stays on the island
  document.body.append(box); document.body.classList.add("talking"); app.emit("talk", { id });
  const first = T.open(id, { game, hour: world.engine?.clock?.time?.hour });
  if (first) { show(first); if (!app.calm()) box.animate?.([{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.3,1)" }); } else end();
  return over;
}
