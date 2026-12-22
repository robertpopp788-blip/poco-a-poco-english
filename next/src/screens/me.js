/* First simple version (area 2). */
import app from "../core/app.js";
import { SIDES } from "../core/state.js";
import { el, Card, Button } from "../ui/index.js";
export default function (root) {
  root.append(el("div.row", Button("Back", app.back, { kind: "soft" }), el("h1", "Me")),
    Card(el("h3", "Side"), ...Object.entries(SIDES).map(([k, n]) => Button(n, () => app.setSide(k), { wide: true, kind: k === app.side ? "main" : "soft", id: "to-" + k }))),
    Card(el("h3", "Character"), el("div.row", ...["girl", "boy"].map((k) => Button(k, () => { app.setMe(k); app.go("me", {}, { replace: true }); }, { kind: app.me === k ? "main" : "soft" })))),
    app.PREVIEW && Card(el("p.help", "This is the preview. It plays on a copy of your progress and saves nothing to your account."), Button("Copy my progress again", async () => { (await import("../core/state.js")).copyReal(true); location.reload(); }, { kind: "soft" })));
}
