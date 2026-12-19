# Island clock

Every island uses the device’s local date, clock and daylight-saving offset. The calendar estimates the sunrise hour angle at 35° N with local noon as the reference. This is a seasonal approximation. It has no GPS, permission prompt, stored location or network lookup.

Open the app with `?time=21:30` to hold a local hour and minute for the current date. Remove the parameter and reload to follow the clock again. Invalid times fall back to the clock. The override affects only the island simulation. Saved progress, wages and rewards continue to use the real calendar.

## Integration

- Read `api.timeOfDay()` when an island system starts. The object contains `phase`, `isNight`, decimal local `hour`, `sunrise`, `sunset`, and continuous `darkness` and `warmth` factors in [0, 1].
- Subscribe on `window` to `poco:time-of-day`. Its `detail` is that same snapshot. One event fires on the first frame and one at each phase change. Compare `isNight` before restarting a route. Dusk and night are both bedtime. Dawn starts about 39 minutes before estimated sunrise. The other phases are `day` and `golden`.
- The renderer samples wall time once per second while running. The first frame after a long background pause catches up without replaying missed hours.
- `api.sleepEffect(root,height)` returns a label. Call `tick(t)` while asleep and `dispose()` on wake or removal. All sleepers share a single draw. When `life.crew.managesPet` is true the crew controls the manager. The ordinary home routine handles the other resting companions. The crew, bunkhouse and jobs engine are separate integrations.
- The lantern locations and string curves in `nightSky.js` follow the village builders. The lights are untextured billboards and vertex-colour masks. Update these anchors and the glass colour in `daylight.js` if those props change.

## Verification

Use `node world/src/test_day_night.mjs` to check both solstices, local-time parsing, minute-to-minute continuity, phase events, walking home and waking. Use `node world/src/test_world.mjs` for island navigation. The Chrome performance harness accepts `ISLAND_TIME=21:30 node world/src/perf.mjs night`. Set `PERF_ROOT` to a reference build for comparison.
