/* The games every side can use. Pick, build and type load with the player; the others when a round first needs them. */
import { registerExercise } from "../player.js";
import pick from "./pick.js";
import build from "./build.js";
import type from "./type.js";
import { rule, meet } from "./cards.js";
registerExercise("pick", pick); registerExercise("choice", { ...pick, check: (item, v) => ({ ok: v === item.answer, answer: item.answer }) }); registerExercise("build", build); registerExercise("type", type);
registerExercise("rule", rule); registerExercise("meet", meet);
registerExercise("spot", { load: () => import("./spot.js") }); // which sentence is right
registerExercise("say", { load: () => import("./say.js") });
registerExercise("talk", { load: () => import("./talk.js") });
registerExercise("lines", { load: () => import("./lines.js") });
registerExercise("sort", { load: () => import("./sort.js") });
registerExercise("dash", { load: () => import("./dash.js") });
