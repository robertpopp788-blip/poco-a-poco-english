/* Name it (PARITY L13): the things of the island light up and you name them. go("nameit") plays where you stand, go("mywords") is the list. */
import app from "../../core/app.js";
import { addSystem } from "../../screens/more.js";
import { addIcons } from "../../ui/index.js";
addIcons({ tag: '<path class="d" d="M3.500 3.500h8l9.500 9.500-8 8-9.500-9.500z"/><path d="M3.500 3.500h8l9.500 9.500-8 8-9.500-9.500zM8 8h0"/>' });
app.screen("nameit", { load: () => import("./index.js") });
app.screen("mywords", { load: () => (app.side === "geo" ? import("./named.js") : import("./mywords.js")) });
addSystem({ id: "nameit", icon: "tag", hue: 3, title: "Name it", titleEs: "¿Cómo se dice?", order: 35 });
