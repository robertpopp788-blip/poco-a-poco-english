/* Geography. The capitals, the look-alike rules and the answer checking are inside geo.js, so it is started here with the helpers its
   logic uses; everything that draws gets a do-nothing. Only use what is listed in `lib` below: the rest of geo.js is the old pages. */
import "../../../../presidents.js"; import "../../../../flags.js"; import "../../../../geo.js";
import { state, save, side } from "../state.js";
import { today, addDays } from "../dates.js";
import { normT, lev, checkTyped, deaccent } from "../answers.js";
import { INTERVALS, shuffle, pick } from "../progress.js";
import { esc } from "../i18n.js";
import { FIRST_MAX } from "../eco.js";

export function build() {
  const nothing = () => "", bag = { today, addDays, normT, lev, checkTyped, deaccent, INTERVALS, shuffle, pick, esc, FIRST_MAX, save, side, SR: null, TTS_OK: false, UI: {}, get S() { return state.S || {}; } };
  const lib = globalThis.POCO_GEO(new Proxy(bag, { get: (o, k) => (k in o ? o[k] : nothing), has: () => true, set: () => true }));
  const out = { presidents: globalThis.PRESIDENTS, flagSets: globalThis.FLAG_SETS, flagLook: globalThis.FLAG_LOOK, flagWhich: globalThis.FLAG_WHICH };
  Object.defineProperties(out, Object.getOwnPropertyDescriptors(lib));
  return out;
}
