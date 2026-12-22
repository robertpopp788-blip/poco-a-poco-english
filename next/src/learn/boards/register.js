/* Area 4: the board engine for all sides. */
import app from "../../core/app.js";
app.screen("board", { load: () => import("./board.js"), full: true }); // { set: "words" | "presidents" | "flags" ..., id, mode?, hard? }
