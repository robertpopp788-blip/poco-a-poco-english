/* Area 4: Geography: presidents, flags, look-alikes, capitals and maps. The Trouble board's own page is area 5's. */
import app from "../../core/app.js";
import { isHard } from "../boards/level.js";
import { fresh, again } from "./steps.js";
app.screen("geo", { load: () => import("./atlas.js") }); // { game: "pres" | "caps" | "flags" | "looks" | "best", region?, groups?, group?, set? }
app.addStep(20, () => fresh(isHard()));
app.addStep(40, () => again(isHard()));
