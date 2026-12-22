// No 3D on this device: the drawn picture stays and every thing to do is a button.
import "./hud.css";
import { el, Button } from "../../ui/index.js";

let box;
const text = x => typeof x === "function" ? x() : x;
export function draw({ host, things, place, inset }) {
  box ||= el("div.w-flat"); if (!box.isConnected) host.append(box);
  box.style.inset = `${inset.top + 72}px ${inset.right}px ${inset.bottom + 90}px ${inset.left}px`;
  const list = [...things.values()].filter(t => (!t.place || t.place === place) && (!t.when || t.when())).sort((a, b) => (b.priority || 0) - (a.priority || 0));
  box.replaceChildren(...list.slice(0, 24).map(t => Button(text(t.label) || text(t.action), () => t.run?.(t), { kind: "soft" })));
}
