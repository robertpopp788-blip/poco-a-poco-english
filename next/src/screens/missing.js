import app from "../core/app.js";
import { Button, Page, el } from "../ui/index.js";
export default function (root, params, ctx) { root.append(Page({ title: ctx.name, back: app.back }, el("p", "This part isn't built yet."), el("p", Button("Back", app.back, { kind: "soft" })))); }
