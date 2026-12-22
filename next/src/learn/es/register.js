/* Area 5: the Spanish lessons: app.go("lesson", { skill, mode? }), skill: grammar translate speaking vocab reading gender verbs. */
import app from "../../core/app.js";
app.screen("lesson:es", { load: () => import("./lesson.js"), full: true });
