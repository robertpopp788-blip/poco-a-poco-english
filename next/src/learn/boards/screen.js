/* The "board" screen: every game of this area that is played opens here. { set, id, mode, hard, only }   without hard, the switch of its kind decides (level.js)
     words          id "a1", "b1-3" (n: the board of that level)   mode "tap" | "one" | "see" (look at the words first)
     presidents     id "1-12"                                       mode "find" | "order" | "random" | "practice"
     flags, looks   id "eu", "eu+as", "all", "lk1"                  mode "tap" | "type" | "one" | "see"
     us, eu, af     id "1-50", "11-20", "1-10+21-30"                mode "type" | "map" | "see"        (or set: "caps", id: "us", groups: [1, 2]) */
import { app } from "./deps.js";
import { isHard } from "./level.js";
import { bind } from "../geo/state.js";
import { REGIONS, capAll, capRange } from "../geo/data.js";
const SETS = { words: () => import("./words.js"), presidents: () => import("../geo/presidents.js"), flags: () => import("../geo/flags.js"), caps: () => import("../geo/capitals.js") };
export default async function (host, params) {
  let p = params.set === "looks" ? { ...params, set: "flags" } : params;
  const R = REGIONS[p.set];
  if (R) { const want = String(p.id || "").split("+"); p = { ...p, set: "caps", id: R.k, groups: capAll(R).filter((g) => want.includes(capRange(R, g))) }; if (!p.groups.length) p.groups = capAll(R); }
  const set = SETS[p.set] ? p.set : app.side === "geo" ? "presidents" : "words";
  if (p.hard === undefined) p = { ...p, hard: isHard(set) };
  if (p.mode === "see" && set !== "words") return app.go("geo", { presidents: { game: "pres" }, caps: { game: "caps", region: p.id, groups: p.groups }, flags: params.set === "looks" ? { game: "looks", set: p.id } : { game: "flags", group: p.id } }[set], { replace: true });
  const [mod] = await Promise.all([SETS[set](), app.content.load(app.side)]);
  bind(app);
  await mod.open(p, host);
}
