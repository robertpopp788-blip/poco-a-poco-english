/* node next/test/clocks.mjs [name ...]   The tests about her progress, each at every clock that could matter: hours, midnight here and in UTC, a new
   week, month and year, six days later, the tournament's Sunday, and the days the clocks change. ~1 hour. */
import { spawnSync } from "node:child_process"; import path from "node:path"; import { fileURLToPath } from "node:url";
const dir = path.dirname(fileURLToPath(import.meta.url)), want = process.argv.length > 2 ? process.argv.slice(2) : ["merge", "save", "damage", "damage_ui", "cloud", "devices", "switch"];
const AT = (process.env.CLOCKS || "2026-12-22T07:40 2026-12-22T00:05 2026-12-22T15:59:40 2026-12-22T23:59:40 2026-12-27T13:00 2026-12-27T23:59:40 2026-12-28T12:00 2026-12-31T23:59:40 2027-01-31T15:59:40 2027-03-14T01:59:40 2027-11-07T01:59:40").split(" "); let bad = 0;
for (const at of AT) for (const f of want) {
  const r = spawnSync(process.execPath, [path.join(dir, f + "_test.mjs")], { encoding: "utf8", timeout: 900000, env: { ...process.env, CLOCK: at } });
  console.log(`${at} ${f}: ${(r.stdout + (r.status ? r.stderr : "")).trim()}`); if (r.status) bad++;
}
console.log(bad ? `${bad} FAILED` : "all fine"); process.exitCode = bad ? 1 : 0;
