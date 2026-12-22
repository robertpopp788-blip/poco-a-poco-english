/* Runs at the start (area 2). Keep it tiny. */
import app from "../core/app.js";
app.on("toast", async ({ text }) => (await import("./index.js")).Toast(text));
app.on("offline", async () => (await import("./index.js")).Toast(app.t("This needs a connection. Try again in a moment.", "Esto necesita conexión. Inténtalo en un momento.")));
