/* node next/test/run.mjs [name]   Runs every next/test/*_test.mjs (or those whose name contains [name]), one after the other. */
import { readdirSync } from "node:fs"; import { spawnSync } from "node:child_process"; import path from "node:path"; import { fileURLToPath } from "node:url";
const dir = path.dirname(fileURLToPath(import.meta.url)), want = process.argv[2] || ""; let bad = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith("_test.mjs") && x.includes(want)).sort()) {
  const r = spawnSync(process.execPath, [path.join(dir, f)], { encoding: "utf8", timeout: 1800000 });
  console.log(`== ${f}: ${(r.stdout + (r.status ? r.stderr : "")).trim()}`); if (r.status) bad++;
}
process.exitCode = bad ? 1 : 0;
