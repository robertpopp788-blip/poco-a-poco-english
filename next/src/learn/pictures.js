/* Pictures for lesson words: the word boards' drawings (art/a1 ... at the repo root) and ours (art/words, drawn by art3d/words/draw.mjs).
   A word gets a drawing only when its English AND its Spanish both agree, so "charge / cobrar" never gets the woman who carries
   (cargar), and "watch / mirar" never the wrist watch.
     pictureOf("bus", "camión / autobús")  ->  the address of the drawing, or "" */
import { allBoards } from "../core/progress.js";
import { asset, own } from "../core/asset.js";
import { deaccent } from "../core/answers.js";
import content from "../core/content.js";
import { side } from "../core/state.js";
import { DRAWN } from "./wordart.js";

const terms = (s, art) => String(s || "").replace(/\([^)]*\)/g, "").split(/[/,;]/).map((x) => deaccent(x).trim().replace(art, "").trim()).filter(Boolean);
const enTerms = (s) => terms(s, /^(to|a|an|the) /), esTerms = (s) => terms(s, /^(el|la|los|las|un|una) /);
/* Another word for the same picture: [english, spanish, the word whose drawing says it]. Read one by one, not found by a rule. */
export const ALSO = [["loud", "ruidoso", "noisy"], ["ashamed", "avergonzado", "embarrassed"], ["embarrassed", "apenado", "embarrassed"], ["embrace", "abrazar", "hug"], ["hug", "abrazo", "hug"], ["weary", "cansado", "tired"],
  ["puzzled", "desconcertado", "bewildered"], ["weep", "llorar", "cry"], ["trust", "confiar", "trust"], ["regret", "arrepentirse", "regret"], ["laugh", "reirse", "laugh"], ["spicy", "picoso", "spicy"], ["stubborn", "necio", "stubborn"]];
export const pairsOf = (en, es) => enTerms(en).flatMap((a) => esTerms(es).map((b) => a + "|" + b));

let from = null, map = null;
function pictures() {
  const now = content.now(); if (map && from === now) return map;
  from = now; map = new Map(); const word = new Map(), put = (en, es, url) => { enTerms(en).forEach((w) => word.has(w) || word.set(w, url)); pairsOf(en, es).forEach((k) => map.has(k) || map.set(k, url)); };
  allBoards().forEach((B) => B.list.forEach((w) => w.pic && (side() === "es" ? put(w.es, w.en, asset(w.pic)) : put(w.en, w.es, asset(w.pic))))); // on the Spanish side a board's `en` is the Spanish word
  DRAWN.forEach(([file, en, es]) => put(en, es, own(`art/words/${file}.svg`)));
  ALSO.forEach(([en, es, w]) => word.has(w) && put(en, es, word.get(w)));
  return map;
}
export function pictureOf(en, es) { const m = pictures(), k = pairsOf(en, es).find((x) => m.has(x)); return k ? m.get(k) : ""; }
