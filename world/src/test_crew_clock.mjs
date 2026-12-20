import assert from "node:assert/strict";
import { crewClock } from "./crewClock.js";

globalThis.window = new EventTarget();
const phase = (phase, isNight) => window.dispatchEvent(new CustomEvent("poco:time-of-day", {
  detail: { phase, isNight }
}));
const switches = [];
const clock = crewClock({ timeOfDay: () => ({ isNight: true }) }, night => {
  assert.equal(clock.isNight, night);
  switches.push(night);
});
assert.equal(clock.isNight, true, "entered the island after dusk");
phase("night", true);
phase("dawn", false);
phase("day", false);
phase("golden", false);
phase("dusk", true);
phase("night", true);
window.dispatchEvent(new Event("poco:time-of-day"));
assert.deepEqual(switches, [false, true], "one transition per shift");
clock.stop();
phase("dawn", false);
assert.deepEqual(switches, [false, true], "the previous island stopped listening");
const early = crewClock({}, night => switches.push(night));
assert.equal(early.isNight, false);
phase("night", true);
assert.equal(early.isNight, true);
early.stop();
console.log("Crew clock initialization, dusk, night, dawn and cleanup OK");
