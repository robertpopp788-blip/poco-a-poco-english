/* A made-up save with as much of an island as asked for. Nobody's real progress. */
import { oldSave, day } from "../old-save.mjs";
const CROP = { garden: ["tomato", "lettuce", "pumpkin"], orchard: ["apple", "orange", "mango"], berries: ["strawberry", "blueberry"], flowers: ["sunflower_cut", "tulip", "marigold"], mushrooms: ["mushroom_button", "mushroom_oyster", "mushroom_golden"], pond: ["tilapia", "koi", "golden_carp"], agave: ["nopal", "prickly_pear", "agave_heart"], milpa: ["corn", "beans", "squash"], greenhouse: ["chile", "tomatillo", "cilantro"], cacao: ["cacao_pod", "coffee_cherry", "vanilla"] };
const MAX = { garden: 9, orchard: 6, berries: 8, flowers: 9, mushrooms: 6, pond: 6, agave: 6, milpa: 9, greenhouse: 8, cacao: 6 }, ORDER = ["flowers", "garden", "berries", "mushrooms", "agave", "milpa", "pond", "greenhouse", "orchard", "cacao"];
const SOME = [["bench", 3.4, 1.4, -0.6], ["lantern", 0.9, 4.6, 0], ["coop", -4.2, 3.2, 0.2], ["flowerbed", 4.6, -0.4, 0], ["carrots", 5.1, 3.2, 0]];
const ALL = [["bench", 3.6, 1.2, -0.6], ["lantern", 0.8, 4.6, 0], ["coop", -3.6, 3.2, 0.2], ["flowerbed", 4.6, -0.7, 0], ["carrots", 6.6, 1.6, 0], ["sheeppen", -8.6, 2.6, 0], ["goatpen", -8.6, 6.1, 0], ["pigsty", -5.6, 6.6, 0], ["barn", -2.6, 9.0, 0], ["duckhouse", 4.8, 9.2, 0], ["hutch", -1.6, 5.9, 0],
  ["fountain", 5.4, 4.0, 0], ["windmill", 10.2, 0.8, 0], ["pond", -8.0, -3.6, 0], ["campfire", -11.2, -1.4, 0], ["hammock", 6.0, -8.4, 0], ["hottub", 10.0, 6.4, 0], ["piano", 9.0, -4.0, 0], ["telescope", 6.2, -5.0, 0], ["trampoline", -5.4, -8.8, 0], ["swing", -12.0, 1.4, 0.4], ["slide", 10.9, -8.0, 0], ["easel", 12.4, -2.2, 0], ["picnic", 0.4, 8.6, 0.3], ["umbrella", 7.0, 10.0, 0], ["kite", -5.2, 10.4, 0], ["banner", 4.4, 6.6, 0], ["mailbox", 3.4, 2.6, 0], ["cherry", -10.8, 5.6, 0], ["sunflower", 5.9, 0.4, 0], ["sunflower", 6.3, 0.5, 1], ["life_owl_statue", -2.4, 0.6, 0], ["life_shell_lamp", 2.9, 0.1, 0], ["life_ship_wheel", 3.4, 11.0, 0], ["life_museum_bench", 8.2, 3.4, 0], ["life_fossil_bust", -4.4, -5.2, 0], ["life_fish_tank", -2.8, -6.4, 0]];
const ROOM = [["bed", -3.25, -2.75, 0], ["floorlamp", -4.25, -0.75, 0], ["table", 1.75, -0.5, 0], ["rug", 0, 0.25, 0]];
const MORE = [["sofa", 0.4, 2.9, Math.PI], ["bookshelf", 1.0, -3.9, 0], ["plantpot", 4.3, 3.8, 0], ["armchair", 3.6, 1.6, -1.2], ["dresser", -1.6, 3.9, Math.PI], ["beanbag", -1.9, 1.6, 0.6], ["picture", 2.6, -4.5, 0], ["portrait_flower", -5, 0.2, 0], ["clock", -2.6, -4.5, 0]];
const put = (l) => l.map(([id, x, z, rot], i) => ({ uid: "t" + i, id, x, z, rot }));
export function homeSave(today, { size = 1, farms = 0, things = "0", crew = 0, beds = 1, stage, wall = null, floor = null } = {}) {
  const S = oldSave(today), e = S.eco, d = (n) => day(today, n), at = stage ? [stage] : ["seed", "sprout", "growing", "ready", "ready", "growing"], out = {};
  ORDER.slice(0, farms).forEach((k, f) => { out[k] = { sprinkler: f % 3 === 1 ? 3 : 1, plots: Array.from({ length: MAX[k] }, (_, n) => {
    if (stage === "empty") return null; const s = at[(n + f) % at.length], crop = CROP[k][k === "milpa" ? Math.floor(n / 3) % 3 : n % CROP[k].length], grown = { seed: 0, sprout: 1, growing: 2, ready: 9 }[s];
    return { crop, planted: d(-3), grown, dry: 0, water: n % 2 ? d(0) : d(-1), watered: d(0) }; }) }; });
  e.crops = { date: today, farms: out, harvested: {} }; e.land = { size };
  const list = things === "all" ? ALL : things === "some" ? SOME : []; e.placed = put(list); e.inv = { ...e.inv }; for (const [id] of list) e.inv[id] = (e.inv[id] || 0) + 1;
  e.indoor = put(things === "all" ? [...ROOM, ...MORE] : ROOM); e.wall = wall; e.floor = floor;
  const pens = { coop: 4, duckhouse: 3, hutch: 3, sheeppen: 3, goatpen: 3, pigsty: 3, barn: 1 }, farm = { date: today, pens: {}, next: 1, feed: 12, collected: {}, losses: [] };
  for (const p in pens) if (e.inv[p]) farm.pens[p] = { limit: 3, stock: 9, ready: 1, animals: Array.from({ length: pens[p] }, () => ({ id: farm.next++, name: "Clover", hunger: 0, born: d(-20) })) };
  e.farm = farm; e.coop = { eggs: [], chickens: [] };
  if (crew) { e.inv.bunkhouse = 1; e.jobs = { ...(e.jobs || {}), tavern: true, house: beds }; e.inv.tavern = 1; }
  if (crew > 1) { // as many at work, in the order they were hired
    const who = ["fox", "panda", "penguin", "koala", "duckling", "hamster"].slice(0, crew - 1), jobs = ["cook", "gardener", "farmhand", "fisher", "harvester", "accountant"];
    e.inv.rod = 1; e.pets = { ...(e.pets || {}), active: e.pets?.active || "bunny" }; e.pets.owned = [{ id: e.pets.active }, ...who.filter((id) => id !== e.pets.active).map((id) => ({ id }))].map((p, i) => ({ name: "", born: d(-30), ...(S.eco.pets?.owned || []).find((q) => q.id === p.id), through: today, ...p }));
    e.jobs.workers = e.pets.owned.slice(1).map((p, i) => ({ pet: p.id, job: jobs[i], since: d(-9 + i), morale: 70, last: today, today: "worked", paid: 12 })); e.jobs.date = today;
  }
  return S;
}
export { ORDER, ALL, MAX };
