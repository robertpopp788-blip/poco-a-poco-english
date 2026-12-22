/* The "board" screen: every game of this area that is played opens here. { set, id, mode, hard, only }
     words       id "a1", "b1-3" (n: the board of that level)   mode "tap" | "one"
     presidents  id "1-12"                                       mode "find" | "order" | "random" | "practice"
     flags       id "eu", "eu+as", "all", "lk1"                  mode "tap" | "type" | "one"
     caps        id "us", "eu", "af"  groups [1, 2]              mode "type" | "map" */
import { app } from "./deps.js";
import { bind } from "../geo/state.js";
const SETS = { words: () => import("./words.js"), presidents: () => import("../geo/presidents.js"), flags: () => import("../geo/flags.js"), caps: () => import("../geo/capitals.js") };
export default async function (host, params) {
  const set = SETS[params.set] ? params.set : app.side === "geo" ? "presidents" : "words";
  const [mod] = await Promise.all([SETS[set](), app.content.load(app.side)]);
  bind(app);
  await mod.open(params);
}
