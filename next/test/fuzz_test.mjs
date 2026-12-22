/* Sixty of the random lives of fuzz.mjs (devices with wrong clocks, lost answers, v90 left open): nothing learned, paid or fed is lost, nothing is paid twice.
   Thousands of them:  node next/test/fuzz.mjs 5000 */
import { check, finish } from "./lib.mjs"; import { game } from "./fuzz.mjs";
let things = 0, fed = 0; for (let i = 1; i <= 60; i++) { const r = await game(i); things += r.must; fed += r.fed; if (r.bad.length || r.errors.length) check("game " + i, false, [r.bad, r.errors.slice(0, 1)]); }
check("sixty random lives", things > 300 && fed > 50, [things, fed]); finish();
