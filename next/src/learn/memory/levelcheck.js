/* The "levelcheck" screen: a short crossing by boat that finds where to start. app.go("levelcheck", { name, start })
   start: the first page was somewhere else already (welcome), so the boat leaves at once.
   A right answer takes the boat one stone on. A miss never moves it back and is never counted out loud. "New to me" is as good an answer
   as any, and someone brand new skips it all in one tap. The rules are in level.js. At the end another level can still be picked. */
import app from "../../core/app.js";
import { firstIdx, ALL_SKILLS } from "../../core/state.js";
import { say, hush, canSpeak } from "../../core/speech.js";
import { el, Stage, StageTop, Button, Choice, Row, List, Pick, IconButton, Icon } from "../../ui/index.js";
import { Figure, COMPANION } from "../../ui/figures.js";
import { levelCheck, NEED } from "./level.js";
import "./memory.css";

const CODE = { 1: "A1", 2: "A2", 3: "B1", 4: "B2" }, EN = { 1: "Beginner", 2: "Elementary", 3: "Intermediate", 4: "Upper intermediate" }, ES = { 1: "Principiante", 2: "Básico", 3: "Intermedio", 4: "Intermedio alto" };

/* The crossing: three islands, three stones before each. at = right answers so far, 0 to 12; every fourth one is an island.
   A phone sees about half of it, and the view follows the boat. */
const X = (k) => 36 + k * 27.4 + Math.floor((k - 1) / 4) * 8, LONG = 400, ripple = (y, amp, step) => `M-420 ${y}` + `q${step / 2} ${amp} ${step} 0t${step} 0`.repeat(Math.ceil(640 / step)) + "V140H-420z";
function crossing(who, ctx) {
  const isle = (k, l) => `<g transform="translate(${X(k) + 4} 94)"><g class="isle"><path class="sand" d="M-27 7C-21-6 26-6 33 7z"/><path class="hill" d="M-19 1C-15-17-4-22 2-12 7-18 15-10 16 1z"/><path class="pole" d="M14 2V-46"/><path class="flag" d="M14-46H38l-5 7 5 7H14z"/><text x="23.500" y="-35.500">${CODE[l]}</text></g></g>`;
  const stones = Array.from({ length: 12 }, (_, i) => i + 1).filter((k) => k % 4).map((k) => `<ellipse class="stone" data-k="${k}" cx="${X(k)}" cy="103" rx="8" ry="4"/>`).join("");
  const n = el("div.mm-sea", { role: "img", html: `<svg><circle class="sun far" r="24"/><circle class="sun" r="15"/><g class="cam"><path class="wave" d="${ripple(86, 7, 22)}"/><path class="water" d="${ripple(94, 5, 34)}"/>${isle(4, 1)}${isle(8, 2)}${isle(12, 3)}${stones}<g class="boat"><g class="bob"><path class="sail" d="M10-54C31-44 36-26 32-13H10z"/><path class="mast" d="M8-56V-8"/><g class="who"></g><path class="hull" d="M-25-10H35C32 4 23 9 9 9H-4C-16 9-23 3-25-10z"/></g></g><path class="front" d="${ripple(108, 5, 28)}"/></g></svg>` });
  const svg = n.firstChild, f = Figure(COMPANION[who], { x: -25, y: -39, width: 32, height: 32 }); n.querySelector(".who").append(f);
  let at = 0, w = 0;
  const bx = () => (at ? X(at) - (at % 4 ? 3 : 20) : 28);
  const aim = () => { n.querySelector(".cam").style.transform = `translate(${w < LONG ? -Math.max(0, Math.min(LONG - w, bx() - w * 0.3)) : 0}px, 0)`; };
  const fit = () => {
    const W = n.clientWidth, H = n.clientHeight; if (!W || !H) return;
    w = Math.max(215, (130 * W) / H); const h = (w * H) / W, x0 = w > LONG ? (LONG - w) / 2 : 0;
    svg.setAttribute("viewBox", `${x0} ${130 - h} ${w} ${h}`);
    svg.querySelectorAll(".sun").forEach((c) => { c.setAttribute("cx", x0 + w * 0.8); c.setAttribute("cy", 130 - h + Math.max(26, h * 0.2)); });
    aim();
  };
  const ro = new ResizeObserver(fit); ro.observe(n); ctx.signal.addEventListener("abort", () => ro.disconnect());
  n.set = (k) => {
    at = k; n.querySelector(".boat").style.transform = `translate(${bx()}px, 98px)`; aim();
    n.querySelectorAll(".stone").forEach((s) => s.classList.toggle("on", +s.dataset.k <= at));
    n.querySelectorAll(".isle").forEach((s, i) => s.classList.toggle("on", at >= (i + 1) * 4));
    n.setAttribute("aria-label", `Your boat, ${at} of 12 along the way`);
  };
  n.hop = () => { if (!app.calm()) n.querySelector(".bob").animate([{ transform: "none" }, { transform: "translateY(-16px) rotate(-7deg)", offset: 0.4 }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.3,.7,.3,1)" }); };
  n.set(0); return n;
}

export default async function (root, params, ctx) {
  const side = app.side === "geo" ? "en" : app.side, C = await app.content.load(side), t = app.t, es = side === "es", learn = es ? "es" : "en", own = es ? "en" : "es";
  const levels = Object.keys(C.levels).map(Number), sea = crossing(side, ctx), body = el("div.mm-lc"), stage = Stage({ top: StageTop(() => leave(), el("div.grow")), class: "mm-level" }, sea, body);
  let c = null, busy = false, timer = 0, keys = null, over = false;
  root.append(stage);
  /* Stopping early is fine: it keeps the place reached so far. */
  const stop = () => { if (!c || over) return false; if (c.asked > 1) result(c.stop().level); else if (params.start) return false; else first(); return true; };
  const leave = () => { if (!stop()) app.back(); };
  const put = (...kids) => { body.replaceChildren(...kids.flat().filter(Boolean)); stage.body.scrollTop = 0; if (!app.calm()) body.animate([{ opacity: 0, transform: "translateX(18px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" }); };

  function first() {
    clearTimeout(timer); c = null; keys = null; over = false; busy = false; sea.set(0); stage.classList.add("first"); body.classList.remove("scored");
    put(el("h1.display", t("Where do we start?", "¿Por dónde empezamos?")), List([
      Row({ icon: "learn", hue: 3, title: t(es ? "I'm new to Spanish" : "I'm new to English", "Soy principiante"), sub: es ? "Start with the very first words" : null, onTap: () => result(1, true) }),
      Row({ icon: "boat", hue: 1, title: t("I know some already", "Ya sé un poco"), sub: es ? "A short crossing finds your place" : null, onTap: begin }),
      Row({ icon: "level", hue: 4, title: t("I'll choose my level", "Yo elijo mi nivel"), onTap: () => result(app.P()?.level || 1, true) })
    ]));
    stage.say("");
  }
  function begin() { stage.classList.remove("first"); body.classList.remove("scored"); c = levelCheck(C, side); sea.set(0); ask(); }

  function ask() {
    const q = c.q, word = q.kind === "word"; busy = false;
    const btns = q.o.map((w, i) => Choice(w, (b) => answer(i === q.idx, b), { n: i + 1, lang: word ? own : learn })), loud = word && canSpeak;
    put(el("p.mm-ask", word ? t("What does it mean?", "¿Qué significa?") : t("Which one fits?", "¿Cuál queda?")),
      el("div.mm-q", el(word ? "p.display.big" : "p.mm-s", { lang: learn }, q.prompt.replace("___", "_____")), loud && IconButton("sound", "Listen", () => say(q.say))),
      el("div.mm-opts", { class: q.o.length === 3 || q.o.some((w) => w.length > 18) ? "one" : "" }, btns));
    stage.say("", Button(t("This is new to me", "Esto es nuevo para mí"), () => answer(null), { kind: "soft", wide: true }));
    if (loud) say(q.say);
    function answer(ok, b) {
      if (busy) return; busy = true; hush();
      const was = c.lvl, lvl = CODE[was];
      btns.forEach((x, i) => { x.disabled = true; x.mark(i === q.idx ? "right" : x === b ? "wrong" : "off"); });
      stage.foot.querySelectorAll("button").forEach((x) => (x.disabled = true));
      c.answer(ok);
      if (ok) { sea.hop(); sea.set(c.done && c.passedTop ? 12 : c.up ? (c.lvl - 1) * 4 : Math.max(1, (c.lvl - 1) * 4 + c.right)); }
      if (c.up) stage.say("good", el("p.lead", { role: "status" }, t(`You reached ${lvl}. On to ${CODE[c.lvl]}!`, `Llegaste a ${lvl}. ¡Vamos por ${CODE[c.lvl]}!`)));
      timer = setTimeout(() => (c.done ? result(c.level) : ask()), ok ? (c.up ? 1700 : 750) : 1300);
    }
    keys = (e) => {
      const b = /^[1-9]$/.test(e.key) && btns[+e.key - 1];
      if (b && !b.disabled) { e.preventDefault(); b.click(); } else if (e.key === "0") { e.preventDefault(); answer(null); }
    };
  }

  function result(level, picked) {
    clearTimeout(timer); keys = null; over = true; hush(); stage.classList.remove("first");
    let lvl = level;
    const head = el("h1.display.huge"), sub = el("p.lead"), next = el("p.dim"), right = c && !picked ? c.right : 0, known = picked ? [] : (c?.know || []).filter((q) => q.kind === "word").slice(-6);
    /* How each level went. A level without a single right answer isn't shown: someone new came to start, not to fail. */
    const scores = picked || !c ? [] : levels.filter((l) => c.scores[l]).map((l) => el("li", { class: c.scores[l] >= NEED ? "ok" : "" }, el("b", CODE[l]), el("span.mm-dots", { "aria-hidden": "true" }, Array.from({ length: c.of[l] }, (_, i) => el("i", { class: i < c.scores[l] ? "on" : "" }))), el("span", t(`${c.scores[l]} of ${c.of[l]} right`, `${c.scores[l]} de ${c.of[l]} bien`)), c.scores[l] >= NEED ? Icon("check") : el("span")));
    const show = (l) => {
      lvl = l; head.replaceChildren(CODE[l]);
      const g = C.grammar[firstIdx(C, "grammar", l)], n = t(EN[l], es ? "" : ES[l]);
      sub.replaceChildren(n.main, n.help ? el("span.help", { lang: "es" }, n.help) : ""); next.textContent = g ? `First up: ${g.topic}` : "";
      sea.set(Math.min(12, (l - 1) * 4 + (l === level ? right : 0)) || 1);
    };
    show(level); body.classList.toggle("scored", scores.length > 0);
    put(el("p.mm-ask", picked ? t("Your starting point", "Tu punto de partida") : t("This is your place", "Este es tu lugar")), head, sub, next, scores.length ? el("ul.mm-scores", { "aria-label": "How each level went" }, scores) : null,
      el("div.mm-pick", Pick(levels.map((l) => ({ id: l, title: CODE[l] })), level, show, { label: "Level" }), el("p.small.dim", c?.passedTop && !picked && levels.includes(4) ? t("You sailed past every island. Want more? Pick B2.", "Pasaste todas las islas. ¿Quieres más? Elige B2.") : t("Too easy or too hard? Change it any time.", "¿Muy fácil o muy difícil? Cámbialo cuando quieras."))),
      known.length ? el("div.mm-known", el("p.lead", t("You already know", "Ya sabes")), el("div.mm-chips", known.map((q) => el("span.chip.good", { lang: learn }, q.know)))) : null);
    stage.say("", Button(t("Start here", "Empezar aquí"), () => apply(lvl), { wide: true }));
    stage.foot.querySelector("button").focus({ preventScroll: true });
  }
  async function apply(l) {
    if (app.isNew) await app.begin({ name: params.name, level: l });
    else { const P = app.P(); ALL_SKILLS.forEach((k) => { if (P.skills[k]) P.skills[k].ptr = firstIdx(C, k, l); }); P.level = l; app.save(); } // what was learned stays; only the new material moves
    app.emit("level", { level: l });
    await app.reset("home");
  }
  addEventListener("keydown", (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) keys?.(e); }, { signal: ctx.signal });
  ctx.onBack(() => { if (stop()) return true; if (over) { params.start ? begin() : first(); return true; } return false; });
  if (params.start) begin(); else first();
  return () => { clearTimeout(timer); hush(); };
}
