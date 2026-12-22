import app from "../core/app.js";
import { Card, Button, el } from "../ui/index.js";
export default function (root, params, ctx) { root.append(Card(el("h2", ctx.name), el("p", "This screen isn't built yet."), Button("Back", app.back))); }
