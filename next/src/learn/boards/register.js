/* Area 4: the board engine for all sides. */
import app from "../../core/app.js";
app.screen("board", { load: () => import("./screen.js"), full: true }); // { set, id, mode?, hard? }: see screen.js
app.screen("boards", { load: () => import("./see.js") });               // { id, n }: the words of a board to look at and hear; { id }: its shelf on the Learn screen
