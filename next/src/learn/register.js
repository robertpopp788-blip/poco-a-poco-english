/* The learning areas. Each has its own register.js so nobody edits another's file. Keep them tiny. */
import app from "../core/app.js";
import "./en/register.js";
import "./boards/register.js";
import "./geo/register.js";
import "./es/register.js";
import "./memory/register.js";
import "./nameit/register.js";
app.screen("round", { load: () => import("./round.js"), full: true }); // area 3: the round on screen (player.js)
