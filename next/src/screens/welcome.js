/* The title and the first minute.
     welcome                     which island? (three doors)
     welcome { step: "name" }    who are you: a name and a character
     welcome { step: "level" }   where to start: the level check, or a level picked by hand
   Someone who already plays another side and opens a new one comes straight to "level". */
import app from "../core/app.js";
import { SIDES } from "../core/state.js";
import { el, Button, Eave, IconButton, Icon, Panel, Row, List, Field, words } from "../ui/index.js";
import { Figure } from "../ui/figures.js";
import { Companion } from "../ui/companion.js";
import { Scene } from "../ui/scene.js";
import "../ui/scene.css";
import "./welcome.css";

const t = app.t;
let typed = ""; // the name, while moving between the steps
export default function (root, params, ctx) {
  const step = params.step || (app.side && app.S && app.isNew ? "level" : "pick");
  root.classList.add("wl");
  if (step === "pick" || !app.side) return pick(root);
  root.append(Scene(app.side, { grow: 2 }));
  root.append(step === "level" && app.side !== "geo" ? level() : name(ctx));
}

/* ---------- the three doors ---------- */
/* Each door speaks to the person it is for, in their language. */
const DOORS = { en: ["English", "", "Aprende inglés, un poco cada día"], geo: ["Geography", "& History", "Flags, capitals and presidents"], es: ["Spanish", "", "Mexican Spanish, a little every day"] };
function pick(root) {
  const open = async (k) => {
    if (await app.setSide(k, { to: null }) === false) return; // no connection: it says so
    if (!app.isNew) return app.reset("home");
    app.go("welcome", { step: app.S ? "level" : "name" });
  };
  root.append(el("div.wl-pick",
    el("header.wl-title", el("h1.display", "Poco a Poco"), !app.S && app.cloud?.on && Button(t("I have an account", "Ya tengo cuenta"), () => app.go("account", { mode: "in" }), { kind: "quiet", id: "sign-in" })),
    el("div.wl-doors", Object.keys(SIDES).map((k) => el("button.wl-door", { type: "button", id: "side-" + k, "data-side": k, "aria-label": SIDES[k], onclick: () => open(k) },
      Scene(k, { grow: 5, night: false }), Eave(), el("span.wl-name", el("b", DOORS[k][0], DOORS[k][1] && el("span", DOORS[k][1])), el("span.wl-line", { lang: k === "en" ? "es" : "en" }, DOORS[k][2])), el("span.wl-go", Icon("next")))))));
}

/* ---------- the two questions, asked by your companion ---------- */
function asked(question, back, ...kids) {
  const p = Panel({ class: "wl-ask" }, ...kids);
  p.append(el("div.wl-who", Companion(), el("h1", words(question))));
  return [IconButton("back", t("Back", "Volver"), back, { kind: "night", class: "wl-back" }), p];
}
const wrap = (kids) => { const f = document.createDocumentFragment(); f.append(...kids); return f; };
function name(ctx) {
  const input = Field(t("Your name", "Tu nombre"), { value: typed || app.S?.settings.name || "", autocomplete: "given-name", maxlength: 24, enterkeyhint: "go", id: "name" });
  const who = el("div.wl-chars", { role: "group", "aria-label": "Your character" }, [["girl", "Girl", "Niña"], ["boy", "Boy", "Niño"]].map(([k, en, es]) => el("button.press.wl-char", { type: "button", id: "me-" + k, "aria-pressed": String(app.me === k), onclick: (e) => { app.setMe(k); e.currentTarget.parentNode.childNodes.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); } }, Figure(k), el("span", words(t(en, es))))));
  const on = async () => {
    typed = input.input.value.trim();
    if (app.side !== "geo") return app.go("welcome", { step: "level" });
    await app.begin({ name: typed }); app.reset("home");
  };
  const form = el("form.wl-form", { onsubmit: (e) => { e.preventDefault(); on(); } }, input, el("div", el("p.lead", words(t("Your character", "Tu personaje"))), who), Button(t(app.side === "geo" ? "Start" : "Next", app.side === "geo" ? "Empezar" : "Siguiente"), null, { wide: true, id: "go-on", type: "submit" }));
  if (matchMedia("(hover: hover) and (min-width: 900px)").matches) requestAnimationFrame(() => { if (!ctx.signal.aborted) input.input.focus(); });
  return wrap(asked(t("Hi! Who are you?", "¡Hola! ¿Quién eres?"), () => app.go("welcome", { step: "pick" }, { replace: true }), form));
}
const LEVELS = [["A1", "Beginner", "Principiante", "Simple words and sentences", "Palabras y frases sencillas"], ["A2", "Elementary", "Básico", "The past, plans, daily life", "Pasado, planes, vida diaria"],
  ["B1", "Intermediate", "Intermedio", "Opinions, longer texts", "Opiniones, textos más largos"], ["B2", "Upper intermediate", "Intermedio alto", "The news, real conversations", "Noticias, conversaciones reales"]];
function level() {
  const start = async (n) => { await app.begin({ name: typed || undefined, level: n }); app.reset("home"); };
  const check = app.hasScreen("levelcheck"), rows = LEVELS.slice(0, app.side === "es" ? 4 : 3).map(([code, en, es, sub, subEs], i) => Row({ text: code, hue: [3, 2, 5, 6][i], title: t(en, es), sub: app.helpOn() ? subEs : sub, onTap: () => start(i + 1), id: "level-" + (i + 1) }));
  return wrap(asked(t("Where shall we start?", "¿Dónde empezamos?"), () => (app.S ? app.go("welcome", { step: "pick" }, { replace: true }) : app.back()),
    check && Button(t("Find my level", "Encontrar mi nivel"), () => app.go("levelcheck", { name: typed, start: true }), { wide: true, id: "level-check", icon: "level", end: el("small.wl-min", "2 min") }),
    check && el("p.lead.wl-or", words(t("Or choose it yourself", "O elígelo tú"))), List(rows)));
}
