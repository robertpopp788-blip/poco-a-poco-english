/* How the villagers' lines are written (story/lines/*.js) and read.
     @en-bun                             whose lines follow (the id saved in S.life.npc.people)
     intro: Hello! I'm Bun. | ¡Hola!     what it says | the same in the helping language (Geography has no second part)
     1: Would you like some *bread*? | … a small conversation for level 1, 2 or 3 (see band()). *The word to notice.*
     > Yes, please! | … >> Here you are. | …     an answer to pick >> what the villager says to that
     morning: afternoon: evening: night: something small for that time of day
     h2: h6: h10:                        told once that friendship has that many hearts
     letter:                             sent at six hearts
     anything else:                      a topic of its own (lines/common.js: greet, love, like, ask, thanks …)
   {player} {item} {npc} {streak} {words} {capitals} are filled in. Spanish that speaks to the player: perdid{o|a}, {amigo|amiga}. */
import { gx, esc } from "../core/i18n.js";

const pair = (s) => { const [a, b = ""] = s.split(" | "); return [a.trim(), b.trim()]; };
export function parse(text) {
  const out = {}; let who = null, chat = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim(); if (!line) continue;
    if (line[0] === "@") { who = out[line.slice(1)] = { chats: [], topics: {} }; chat = null; continue; }
    if (line[0] === ">") { const [say, back] = line.slice(1).split(" >> "); chat.picks.push({ say: pair(say), back: pair(back) }); continue; }
    const i = line.indexOf(":"), key = line.slice(0, i), say = pair(line.slice(i + 1));
    if (/^[123]$/.test(key)) who.chats.push(chat = { key: key + "." + who.chats.filter((c) => c.lv === +key).length, lv: +key, say, picks: [] });
    else (who.topics[key] ||= []).push(say);
  }
  return out;
}
/* The learner's level (1 to 6) to the three levels of the villagers' talk. */
export const band = (level) => (level <= 2 ? 1 : level <= 4 ? 2 : 3);

/* {player} and the others, then the girl's or boy's Spanish. */
export function fill(s, vars = {}, spanish = false) {
  const t = String(s).replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : vars[k]));
  return spanish ? gx(t) : t;
}
export const plain = (s) => String(s).replace(/\*/g, "");
/* The word to notice stands out. */
export const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<b class="key">$1</b>');
