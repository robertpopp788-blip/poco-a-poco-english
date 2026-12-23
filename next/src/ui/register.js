/* Runs at the start (area 2). Keep it tiny. */
import app from "../core/app.js";
let ui = null; const kit = () => (ui ||= import("./index.js")); // one promise: what is said first is shown first
app.on("toast", async ({ text, ...o }) => (await kit()).Toast(text, o));
app.on("screen", () => document.querySelector(".toast") && kit().then((m) => m.turned()));
app.scene = async (node, o) => (await kit()).Scene(node, o); // plays to its end, see there
app.on("offline", async () => (await kit()).Toast(app.t("This needs a connection. Try again in a moment.", "Esto necesita conexión. Inténtalo en un momento.")));
app.on("screen:failed", (x) => import("../screens/failed.js").then((m) => m.default(x)));
