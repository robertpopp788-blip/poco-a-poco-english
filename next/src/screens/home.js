/* The island, with today's next step on top (first simple version, area 2). */
import app from "../core/app.js";
import world from "../world/index.js";
import { el, Card, Button, Chip } from "../ui/index.js";
export default function (root, { place, at } = {}, ctx) {
  const draw = () => {
    const step = app.nextStep();
    root.replaceChildren(el("div.row", el("h2.grow", "Hi" + (app.S.settings.name ? ", " + app.S.settings.name : "")), Chip(app.streak() + " days"), Chip((app.S.eco?.carrots || 0) + " carrots")),
      el("div", { style: "flex:1;pointer-events:none" }),
      Card(step ? Button(app.t((step.again ? "Another round: " : "") + step.title, step.titleEs), () => app.go(...step.go), { wide: true, id: "next-step" }) : el("p", "Loading today's lesson…"),
        el("div.row", Button(app.t("Learn", "Aprender"), () => app.go("learn"), { kind: "soft" }), Button(app.t("Me", "Yo"), () => app.go("me"), { kind: "soft" }))));
  };
  draw(); ctx.on("content", draw); ctx.on("state", draw); ctx.on("day", draw);
  world.open(place || app.side, { at });
}
