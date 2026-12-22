/* The "levelcheck" screen: a short crossing by boat that finds where to start. app.go("levelcheck", { name })
   A right answer takes the boat one stone on. A miss never moves it back and is never counted out loud. "New to me" is as good an answer
   as any, and someone brand new skips it all in one tap. The rules are in level.js. At the end another level can still be picked. */
import app from "../../core/app.js";
import { firstIdx, ALL_SKILLS } from "../../core/state.js";
import { say, hush, canSpeak } from "../../core/speech.js";
import { el, Stage, StageTop, Button, Choice, Row, List, Pick, IconButton } from "../../ui/index.js";
import { levelCheck } from "./level.js";
import "./memory.css";

const CODE = { 1: "A1", 2: "A2", 3: "B1", 4: "B2" }, EN = { 1: "Beginner", 2: "Elementary", 3: "Intermediate", 4: "Upper intermediate" }, ES = { 1: "Principiante", 2: "Básico", 3: "Intermedio", 4: "Intermedio alto" };

/* The crossing: three islands, three stones before each. at = right answers so far, 0 to 12; every fourth one is an island. */
const X = (k) => 36 + k * 27.4 + Math.floor((k - 1) / 4) * 8, ripple = (y, amp, step) => `M-200 ${y}` + `q${step / 2} ${amp} ${step} 0t${step} 0`.repeat(Math.ceil(420 / step)) + "V140H-200z";
function crossing() {
  const isle = (k, l) => `<g transform="translate(${X(k) + 4} 96)"><g class="isle"><path class="sand" d="M-25 6C-20-6 20-6 25 6z"/><path class="hill" d="M-17 1C-13-17-2-22 4-12 9-18 17-10 18 1z"/><path class="pole" d="M-2-12V-44"/><path class="flag" d="M-2-44H21l-5 7 5 7H-2z"/><text x="6.500" y="-33.500">${CODE[l]}</text></g></g>`;
  const stones = Array.from({ length: 12 }, (_, i) => i + 1).filter((k) => k % 4).map((k) => `<ellipse class="stone" data-k="${k}" cx="${X(k)}" cy="102" rx="8" ry="4"/>`).join("");
  const n = el("div.mm-sea", { role: "img", html: `<svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice"><path class="wave" d="${ripple(86, 7, 22)}"/><path class="water" d="${ripple(94, 5, 34)}"/>${isle(4, 1)}${isle(8, 2)}${isle(12, 3)}${stones}<g class="boat"><g class="bob"><path class="sail" d="M2-46C19-38 23-23 20-13H2z"/><path class="sail b" d="M-2-37C-12-31-16-21-15-13H-2z"/><path class="mast" d="M0-48V-8"/><path class="hull" d="M-20-9H24C22 2 15 6 4 6H-6C-14 6-19 0-20-9z"/></g></g><path class="front" d="${ripple(107, 5, 28)}"/></svg>` });
  n.set = (at) => {
    n.querySelector(".boat").style.transform = `translate(${at ? X(at) - (at % 4 ? 3 : 25) : 12}px, 98px)`;
    n.querySelectorAll(".stone").forEach((s) => s.classList.toggle("on", +s.dataset.k <= at));
    n.querySelectorAll(".isle").forEach((s, i) => s.classList.toggle("on", at >= (i + 1) * 4));
    n.setAttribute("aria-label", `Your boat, ${at} of 12 along the way`);
  };
  n.hop = () => { if (!app.calm()) n.querySelector(".bob").animate([{ transform: "none" }, { transform: "translateY(-16px) rotate(-7deg)", offset: 0.4 }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.3,.7,.3,1)" }); };
  n.set(0); return n;
}

export default async function (root, params, ctx) {
  const side = app.side === "geo" ? "en" : app.side, C = await app.content.load(side), t = app.t, es = side === "es", learn = es ? "es" : "en", own = es ? "en" : "es";
  const levels = Object.keys(C.levels).map(Number), sea = crossing(), body = el("div.mm-lc"), stage = Stage({ top: StageTop(() => leave(), el("div.grow")), class: "mm-level" }, sea, body);
  let c = null, busy = false, timer = 0, keys = null, over = false;
  root.append(stage);
  /* Stopping early is fine: it keeps the place reached so far. */
  const stop = () => { if (!c || over) return false; if (c.asked > 1) result(c.stop().level); else first(); return true; };
  const leave = () => { if (!stop()) app.back(); };
  const put = (...kids) => { body.replaceChildren(...kids.flat().filter(Boolean)); stage.body.scrollTop = 0; if (!app.calm()) body.animate([{ opacity: 0, transform: "translateX(18px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" }); };

  function first() {
    clearTimeout(timer); c = null; keys = null; over = false; busy = false; sea.set(0);
    put(el("h1.display", t("Where do we start?", "¿Por dónde empezamos?")), List([
      Row({ icon: "learn", hue: 3, title: t(es ? "I'm new to Spanish" : "I'm new to English", "Soy principiante"), sub: es ? "Start with the very first words" : null, onTap: () => result(1, true) }),
      Row({ icon: "boat", hue: 1, title: t("I know some already", "Ya sé un poco"), sub: es ? "A short crossing finds your place" : null, onTap: begin }),
      Row({ icon: "level", hue: 4, title: t("I'll choose my level", "Yo elijo mi nivel"), onTap: () => result(app.P()?.level || 1, true) })
    ]));
    stage.say("");
  }
  function begin() { c = levelCheck(C, side); sea.set(0); ask(); }

  function ask() {
    const q = c.q, word = q.kind === "word"; busy = false;
    const btns = q.o.map((w, i) => Choice(w, (b) => answer(i === q.idx, b), { n: i + 1, lang: word ? own : learn })), loud = word && canSpeak;
    put(el("p.mm-ask", word ? t("What does it mean?", "¿Qué significa?") : t("Which one fits?", "¿Cuál queda?")),
      el("div.mm-q", el(word ? "p.display.big" : "p.mm-s", { lang: learn }, q.prompt.replace("___", "_____")), loud && IconButton("sound", "Listen", () => say(q.say))),
      el("div.mm-opts", { class: q.o.some((w) => w.length > 18) ? "one" : "" }, btns));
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
    clearTimeout(timer); keys = null; over = true; hush();
    let lvl = level;
    const head = el("h1.display.huge"), sub = el("p.lead"), next = el("p.dim"), right = c && !picked ? c.right : 0, known = picked ? [] : (c?.know || []).filter((q) => q.kind === "word").slice(-6);
    const show = (l) => {
      lvl = l; head.replaceChildren(CODE[l]);
      const g = C.grammar[firstIdx(C, "grammar", l)], n = t(EN[l], es ? "" : ES[l]);
      sub.replaceChildren(n.main, n.help ? el("span.help", { lang: "es" }, n.help) : ""); next.textContent = g ? `First up: ${g.topic}` : "";
      sea.set(Math.min(12, (l - 1) * 4 + (l === level ? right : 0)) || 1);
    };
    show(level);
    put(el("p.mm-ask", picked ? t("Your starting point", "Tu punto de partida") : t("This is your place", "Este es tu lugar")), head, sub, next,
      known.length ? el("div.mm-known", el("p.lead", t("You already know", "Ya sabes")), el("div.mm-chips", known.map((q) => el("span.chip.good", { lang: learn }, q.know)))) : null,
      el("div.mm-pick", Pick(levels.map((l) => ({ id: l, title: CODE[l] })), level, show, { label: "Level" }), el("p.small.dim", t("Too easy or too hard? Change it any time.", "¿Muy fácil o muy difícil? Cámbialo cuando quieras."))));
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
  ctx.onBack(() => { if (stop()) return true; if (over) { first(); return true; } return false; });
  if (params.go) begin(); else first();
  return () => { clearTimeout(timer); hush(); };
}
