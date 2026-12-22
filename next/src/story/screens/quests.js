/* Today's favors: who asks, what about, and the way there. */
import app from "../../core/app.js";
import { el, Page, Button, Steps, Reward, words } from "../../ui/index.js";
import { person } from "../people.js";
import * as Q from "../quests.js";
import * as H from "../hearts.js";
import { SPOTS } from "../spots.js";
import { face } from "../bar.js";
import { seek } from "../seek.js";
import "../story.css";
const t = app.t, KIND = { word: ["a word to translate", "una palabra que traducir"], cap: ["a capital", "una capital"], pres: ["a president", "un presidente"], flag: ["a flag", "una bandera"] }, KINDS = { word: ["words to translate", "palabras que traducir"], cap: ["capitals", "capitales"], pres: ["presidents", "presidentes"], flag: ["flags", "banderas"] };
export default async function (root, params, ctx) {
  try { await Promise.all([app.content.load(app.side), app.needEco()]); const M = await import("../../learn/memory/index.js"); for (let i = 0; i < 40 && !M.ready(); i++) await new Promise((r) => setTimeout(r, 50)); } catch (e) { return app.emit("offline", { screen: "quests" }); }
  const draw = () => {
    const list = Q.today(), open = list.filter((q) => q.state !== "done"), n = Q.helped();
    const row = (q) => { const p = person(q.npc), done = q.state === "done", k = (q.n > 1 ? KINDS : KIND)[q.kind] || KIND.word;
      return el("li.fav", { class: done ? "done" : "" }, face(q.npc), el("div", el("b", p?.name), el("p", words(done ? t(q.right === q.n ? "All right. Thank you!" : `${q.right} of ${q.n} right. Thank you!`, q.right === q.n ? "Todo bien. ¡Gracias!" : `${q.right} de ${q.n} bien. ¡Gracias!`) : t(`Needs help with ${q.n > 1 ? q.n + " " : ""}${k[0]}`, `Necesita ayuda con ${q.n > 1 ? q.n + " " : ""}${k[1]}`))), !done && q.at ? Steps(q.at, q.n) : ""),
        done ? "" : Button(t(q.state === "started" ? "Go on" : "Show me", q.state === "started" ? "Seguir" : "Llévame"), () => seek(q.npc), { kind: q === open[0] ? "main" : "soft", small: true })); };
    root.replaceChildren(Page({ title: t("Favors", "Favores"), sub: open.length ? t(`${open.length} waiting today`, `${open.length} por hacer hoy`) : t("All done for today. New ones tomorrow.", "Ya terminaste por hoy. Mañana hay más."), back: app.back, class: "story" },
      el("ul.favs", list.map(row)), el("p.dim", words(t("Each one makes a friend, and pays a carrot when you get something right.", "Cada favor te acerca a alguien, y paga una zanahoria si aciertas algo."))), n ? el("p.dim", words(t(`You've helped ${n} ${n === 1 ? "time" : "times"} on this island.`, `Has ayudado ${n} ${n === 1 ? "vez" : "veces"} en esta isla.`))) : ""));
  };
  ctx.on("quests", draw); ctx.on("day", draw); draw();
}
