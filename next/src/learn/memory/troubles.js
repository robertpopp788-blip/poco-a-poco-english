/* The "trouble" screen: the ones that keep slipping, on a board of their own. app.go("trouble", { cat: "caps:us" })
   Three right in a row and one is ready to go; it leaves when she takes it off (v90's rules, trouble.js). A round pays a carrot a day. */
import app from "../../core/app.js";
import { el, Page, Button, Chip, Sheet, Field, Icon } from "../../ui/index.js";
import * as M from "./index.js";
import "./memory.css";

const { trouble: T } = M;
export const NAME = { "words:en": "Words", "words:es": "Words", "caps:us": "US capitals", "caps:eu": "Europe", "caps:af": "Africa", flags: "Flags", pres: "Presidents" };
const itemOf = (key, id) => M.catalog().items[T.memIdOf(key, id)];
const front = (it) => (it.kind === "flag" ? el("img", { src: it.img, alt: "A flag" }) : el("b", it.kind === "pres" ? it.prompt.replace(" president", "") : it.prompt));
const dots = (n) => el("span.mm-dots", { role: "img", "aria-label": `${n} of ${T.GRAD} right in a row` }, Array.from({ length: T.GRAD }, (_, i) => el("i", { class: i < n ? "on" : "" })));

export default async function (root, params, ctx) {
  await app.content.load(app.side);
  const t = app.t, keys = T.BOARDS[app.side], ids = (k) => T.ids(app.S, k).filter((id) => itemOf(k, id));
  const key = keys.includes(params.cat) ? params.cat : keys.find((k) => ids(k).length) || keys[0], list = ids(key), ready = list.filter((id) => T.run(app.S, key, id) >= T.GRAD);
  const off = (some) => { T.remove(app.S, key, some); app.save(); ctx.redraw(); };
  const tile = (id) => {
    const it = itemOf(key, id), n = T.run(app.S, key, id), done = n >= T.GRAD;
    const b = el("button.press.mm-t", { type: "button", class: `${done ? "ready" : ""} ${it.kind}`, "aria-expanded": "false", onclick: () => b.setAttribute("aria-expanded", String(box.classList.toggle("open"))) },
      el("span.f", front(it)), el("span.a", { lang: app.side === "es" ? "es" : "en" }, it.answer), done ? el("span.mm-ready", Icon("check"), "ready") : dots(n));
    const box = el("div.mm-tbox", b, Button(t("Take it off", "Quitarla"), () => off([id]), { kind: "soft", small: true }));
    return box;
  };
  const cats = keys.length > 1 ? el("div.mm-cats", keys.map((k) => Chip(NAME[k] + (ids(k).length ? " " + ids(k).length : ""), { on: k === key, onTap: () => app.go("trouble", { cat: k }, { replace: true }) }))) : null;
  const add = () => adder(key, () => ctx.redraw()), many = ready.length > 1;
  const body = list.length ? [
    ready.length ? el("div.card.good.mm-grad", el("p.lead", t(many ? `${ready.length} are ready to leave the board.` : "One is ready to leave the board.", many ? `${ready.length} ya pueden salir del tablero.` : "Una ya puede salir del tablero.")), Button(many ? t("Take them off", "Quitarlas") : t("Take it off", "Quitarla"), () => off(ready), { kind: "good" })) : null,
    el("div.mm-board", list.map(tile))
  ] : el("div.mm-none", el("div.mm-empty", { "aria-hidden": "true" }, dots(1), dots(3), dots(2)), el("p.lead", t("Nothing here yet.", "Aquí no hay nada todavía.")),
    el("p", t("Put the ones that keep slipping here and practise only those. Three right in a row and one is ready to leave.", "Pon aquí las que se te escapan y practica solo esas. Con tres aciertos seguidos, una ya puede salir.")));
  const n = Math.min(20, list.length);
  /* The capitals can be found on the map or typed one after another as well: area 4's games, which count the same three in a row. */
  const way = (text, mode, icon) => Button(text, () => app.go("board", { set: "caps", id: key.slice(5), mode, trouble: true }), { kind: "soft", icon });
  root.append(Page({
    title: t("Trouble board", "Tablero de problemas"), back: () => app.back(), wide: true, class: "mm-page", end: list.length ? Button(t("Add"), add, { kind: "soft", small: true }) : null,
    foot: list.length ? el("div.mm-foot", key.startsWith("caps:") ? el("div.mm-ways", way("On the map", "map", "map"), way("Type", "type", "type")) : null, Button(t(`Practise ${n}`, `Practicar ${n}`), () => play(key, ctx), { icon: "play", wide: true })) : Button(t("Pick some", "Elegir algunas"), add, { wide: true })
  }, cats, body));
}

/* Pick what goes on the board: the ones that slipped lately first, everything else by name. */
function adder(key, done) {
  const t = app.t, on = new Set(T.ids(app.S, key)), was = new Set(on), all = M.itemsOf(key).map((m) => T.boardOf(m)[1]), fresh = M.slipping(key).map((m) => T.boardOf(m)[1]).filter((id) => !was.has(id));
  const added = () => [...on].filter((x) => !was.has(x));
  const chip = (id) => { const it = itemOf(key, id), c = Chip(it.kind === "word" ? it.answer : it.prompt || it.answer, { on: on.has(id), onTap: () => { on.has(id) ? on.delete(id) : on.add(id); c.setAttribute("aria-pressed", String(on.has(id))); count(); } }); return c; };
  const some = el("div.mm-chips"), find = Field(t("Find one", "Buscar una"), { type: "search" });
  const fill = () => {
    const q = find.input.value.trim().toLowerCase();
    some.replaceChildren(...all.filter((id) => { const it = itemOf(key, id); return !fresh.includes(id) && (!q || `${it.prompt} ${it.answer}`.toLowerCase().includes(q)); }).slice(0, q ? 40 : 24).map(chip));
  };
  find.input.addEventListener("input", fill); fill();
  const save = Button(t("Done"), () => {
    const plus = added(), minus = [...was].filter((x) => !on.has(x));
    if (plus.length) T.add(app.S, key, plus);
    if (minus.length) T.remove(app.S, key, minus);
    app.save(); s.close(true); done();
  }, { wide: true });
  const count = () => { const n = added().length; save.querySelector(".tx").textContent = n ? `Put ${n} on the board` : "Done"; };
  const s = Sheet(el("div.mm-add", fresh.length ? [el("p.lead", t("Slipping lately", "Se te escapan últimamente")), el("div.mm-chips", fresh.map(chip))] : null, find, some), { title: t("What gives you trouble?", "¿Cuáles te cuestan?"), foot: save });
}

async function play(key, ctx) {
  const [{ startRound }, { recallItem }, { geoRound }] = await Promise.all([import("../player.js"), import("./recall.js"), import("../../core/progress.js")]);
  if (ctx?.signal.aborted) return;
  const t = app.t, S = app.S;
  const items = M.rules.shuffle(T.ids(S, key).filter((id) => itemOf(key, id)), Math.random).slice(0, 20)
    .map((id) => recallItem(T.memIdOf(key, id), { board: id, land(ok, ms) { M.touched(T.memIdOf(key, id), { ok, ms }); return { run: T.seen(S, key, id, ok) }; } }));
  startRound({
    id: "trouble:" + key, kind: "trouble", title: t("Trouble board", "Tablero de problemas"), items,
    onEnd(sum) {
      const ready = T.ready(S, key), one = ready.length === 1, close = items.filter((x) => T.run(S, key, x.board) === T.GRAD - 1).length;
      if (app.side === "geo") geoRound();
      return {
        reward: app.pay("trouble:" + key, "again"),
        missed: sum.missed.map((x) => ({ text: x.mem.answer, sub: x.mem.prompt || "flag", say: x.mem.kind === "word" ? x.mem.answer : null })),
        line: ready.length ? t(`${ready.length} ${one ? "is" : "are"} ready to leave the board.`, `${ready.length} ya ${one ? "puede" : "pueden"} salir del tablero.`)
          : close ? t(`${close} need${close === 1 ? "s" : ""} one more right answer to leave.`, `A ${close} le${close === 1 ? "" : "s"} falta un acierto más para salir.`)
          : t("Three right in a row and one is ready to leave.", "Con tres aciertos seguidos, una ya puede salir."),
        next: ready.length ? { id: "grad", icon: "check", title: t(one ? "Take it off" : `Take ${ready.length} off`, one ? "Quitarla" : `Quitar ${ready.length}`), go: () => { T.remove(S, key, ready); app.save(); app.back(); } } : null,
        again: () => play(key)
      };
    }
  });
}
