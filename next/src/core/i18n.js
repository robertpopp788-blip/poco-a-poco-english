/* Text. The learner's side decides the language:
     English side   English first, with a small Spanish help line when the "Spanish help" setting is on
     Geography      English only
     Spanish side   English only for the interface (the Spanish is what they are learning)
   t(en, es) -> { main, help }. Print main big and help (may be "") small, on its own line: never "English · Español" on one line.
   In a template string, `${t("Play", "Jugar")}` gives the main text. */
import "../../../util.js";
import { state, side } from "./state.js";
const U = globalThis.POCO_UTIL;
/* Spanish spoken to the player follows the character: gx("¡Bienvenid{o|a}!") */
export const gx = (s) => U.gx(s);
export const helpOn = () => side() === "en" && !!(state.S ? state.S.settings.es : true);
export function t(en, es) { const main = String(en); return { main, help: es && helpOn() ? gx(es) : "", toString: () => main }; }
export const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
