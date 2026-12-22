/* Area 3: the English lessons. */
import app from "../../core/app.js";
app.screen("lesson", { load: () => import("../lesson.js"), full: true }); // becomes "lesson:en"
