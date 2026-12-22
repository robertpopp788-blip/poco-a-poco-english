/* First simple version (area 2). */
import app from "../core/app.js";
import { SIDES } from "../core/state.js";
import { el, Card, Button } from "../ui/index.js";
export default function (root) {
  const pickSide = () => root.replaceChildren(el("h1", "Poco a Poco"), el("p", "What do you want to learn? ¿Qué quieres aprender?"), Card(...Object.entries(SIDES).map(([k, n]) => Button(n, async () => { await app.setSide(k, { to: null }); if (!app.isNew) return app.reset("home"); if (k === "geo") return start(1); level(); }, { wide: true, id: "side-" + k }))));
  const start = async (level) => { await app.begin({ name: root.querySelector("input")?.value.trim(), level }); app.reset("home"); };
  const level = () => root.replaceChildren(el("h1", "Your level"), Card(el("input.input", { placeholder: "Your name", "aria-label": "Your name" }), ...["Beginner", "Elementary", "Intermediate", ...(app.side === "es" ? ["Upper intermediate"] : [])].map((n, i) => Button(n, () => start(i + 1), { wide: true, id: "level-" + (i + 1) }))));
  if (app.side && app.isNew && app.S) level(); else pickSide();
}
