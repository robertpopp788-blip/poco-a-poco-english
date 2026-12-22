/* Geography's learning spots, hosted by the people there: today's flag, Presidents' Walk, the capitals tour, the quiz stand, the globe and
   the signposts. The rules, the questions and the saved S.life.geoLearn are v90's own (life/geo-learn.js, run as it is); here they are
   only asked inside the talk bar. A finished round pays one carrot, once a day for each game. */
import app from "../core/app.js";
import content from "../core/content.js";
import { geoRound } from "../core/progress.js";
import { hash } from "./dice.js";
import old from "../../../life/geo-learn.js?core";
import * as M from "../learn/memory/index.js";

const T = { CATS: Object.fromEntries(M.trouble.BOARDS.geo.map((k) => [k, 1])), has: (k, id) => M.trouble.has(app.S, k, id), add: (k, ids) => M.trouble.add(app.S, k, ids) };
export const game = old.create({
  S: () => app.S, save: app.save, today: app.today, round: geoRound, trouble: () => T,
  data: () => { const g = content.get("geo"); return g ? { pres: g.PRES, flags: g.FLAGS, flagSets: g.FLAG_SETS, caps: g.CAPREG, flagPic: g.flagPic } : null; },
  seen: (g, raw, o) => M.seen(g, raw, o), pay: (thing, acc) => app.pay(thing, "again", acc).amount || ""
});
/* spot: where on the island · who: hosts it · ask: what the host offers · say: the first words */
export const GAMES = {
  flag: { spot: "flagpole", who: "geo_master", icon: "flag", name: "Today's flag", action: "Raise it", ask: "Raise today's flag", say: "One flag a day goes up here. You choose, I pull.", one: true },
  who: { spot: "walk", who: "guide_parrot", icon: "star", name: "Presidents' Walk", action: "Who am I?", ask: "Who am I?", say: "I'll be a president, you guess which. Five of them, in order. No feathers, promise." },
  tour: { spot: "balloon", who: "geo_snap", icon: "camera", name: "The capitals tour", action: "Take the tour", ask: "The capitals tour", say: "Five capitals, one photo each. Tell me where we've landed!" },
  quiz: { spot: "quiz", who: "marco", icon: "trophy", name: "The quiz stand", action: "Play", ask: "A quick quiz", say: "Five questions, all mixed up. Ready? I've already lost a feather from the excitement." },
  globe: { spot: "world", who: "geo_map", icon: "world", name: "The big globe", action: "Spin it", ask: "Spin the globe", say: "Give it a spin and see where it stops.", one: true },
  signs: { spot: "signs", who: "ines", icon: "map", name: "The signposts", action: "Read", ask: "Read the signposts", say: "Every arm points to a capital. The numbers say how far it is from Washington, D.C." }
};
export const hostOf = (id) => Object.keys(GAMES).find((k) => GAMES[k].who === id) || null;
export const seed = hash; // keeps the dice loaded before the old file
/* The flag on the pole: today's, once it has been asked. -> { name, pic } or null */
export function flagUp() {
  const f = app.S?.life?.geoLearn?.flag, g = f?.day === app.today() && content.get("geo"), x = g && g.FLAGS.find((y) => y.code === f.code);
  return x ? { name: x.name, pic: g.flagPic(x) } : null;
}
/* A statue answered on the walk (n = 0 is the first president) counts like any other question. */
export const statue = (n, ok) => { const p = content.get("geo").PRES[n]; return p && game.answer({ game: "pres", raw: p.id, answer: 0 }, ok ? 0 : 1, 0); };
/* What a round asks: a list of { prompt, sub, img, choices: [{ t, img, alt }], answer } */
export const round = (k) => (k === "who" ? game.whoAmI() : k === "tour" ? game.tour() : k === "quiz" ? game.quiz() : []);
