/* Area 4: the board engine for all sides. */
import app from "../../core/app.js";
app.screen("board", { load: () => import("./screen.js"), full: true }); // { set: "words" | "presidents" | "flags" | "caps", id, mode?, hard? }: see screen.js
app.screen("boards", { load: () => import("./lobby.js") });             // { id? }: the word boards, to pick one
