/* Runs at the start (area 2). Keep it tiny. */
import app from "../core/app.js";
app.on("toast", async ({ text, ...o }) => (await import("./index.js")).Toast(text, o));
app.on("offline", async () => (await import("./index.js")).Toast(app.t("This needs a connection. Try again in a moment.", "Esto necesita conexión. Inténtalo en un momento.")));
app.on("screen:failed", (x) => import("../screens/failed.js").then((m) => m.default(x)));
