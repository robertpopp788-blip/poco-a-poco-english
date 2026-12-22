/* What stands there when a screen couldn't be drawn: never a blank page, always a way on. */
import app from "../core/app.js";
import { Button, Page, el, words } from "../ui/index.js";
const t = app.t;
export default function failed({ el: root, name }) {
  const home = name === "home";
  root.replaceChildren(Page({ class: "failed" },
    el("h1.display.big", words(t("This page didn’t open", "Esta página no se abrió"))), el("p.lead", { style: { "margin-top": "12px" } }, words(t("Your progress is safe.", "Tu progreso está a salvo."))),
    el("div", { style: { display: "flex", "flex-wrap": "wrap", gap: "14px", "margin-top": "22px" } }, Button(t("Try again", "Intentar de nuevo"), () => location.reload(), { icon: "refresh" }),
      home ? Button(t("Go to Learn", "Ir a Aprender"), () => app.go("learn"), { kind: "soft", icon: "learn" }) : Button(t("Back", "Volver"), () => app.reset("home"), { kind: "soft", icon: "back" }),
      home && app.S && Button(t("Copy my backup", "Copiar mi progreso"), async () => { try { await navigator.clipboard.writeText(JSON.stringify(app.S)); app.toast(t("Copied. Paste it somewhere safe.", "Copiado. Pégalo en un lugar seguro.")); } catch (e) { app.toast("That didn't work"); } }, { kind: "quiet", icon: "copy" }))));
}
