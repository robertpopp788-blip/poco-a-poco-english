/* Runs v90's own rule tests against the ported modules in next/src/life/rules.
   node next/test/old-rules.cjs   (exits 1 when any fails)
   Each old test file runs unchanged in its own process; a require hook hands it the port instead of the old module. */
"use strict";
const path = require("path"), fs = require("fs"), Module = require("module");
const ROOT = path.resolve(__dirname, "../.."), RULES = path.join(ROOT, "next/src/life/rules");
const PORTS = { "farm-state.js": "farm.js", "crops-state.js": "crops.js", "jobs.js": "jobs.js", "kitchen.js": "kitchen.js", "missions.js": "missions.js",
  "life/shops.js": "shops.js", "world/pets.js": "pets.js", "world/src/hunger.js": "hunger.js" };

if (process.env.POCO_PORTS) {
  globalThis.__POCO_LINKS__ = globalThis;
  const load = Module._load;
  Module._load = function (request, parent) {
    if (request.startsWith(".") && parent && parent.filename) {
      const rel = path.relative(ROOT, path.resolve(path.dirname(parent.filename), request)).replace(/\\/g, "/");
      if (PORTS[rel]) { console.log("# port: " + rel); return load.call(this, path.join(RULES, PORTS[rel]), parent).default; }
    }
    return load.apply(this, arguments);
  };
  // collect_test.js reads its script as text and runs it in a vm: give it the port as a plain script.
  const read = fs.readFileSync;
  fs.readFileSync = function (file, ...a) {
    if (path.resolve(String(file)) !== path.join(ROOT, "life", "collect.js")) return read.call(this, file, ...a);
    console.log("# port: life/collect.js");
    const src = read.call(this, path.join(RULES, "collect.js"), "utf8").replace(/^import .*$/gm, "").replace(/^export default .*$/gm, "").replace(/^export /gm, "");
    return `(function () { "use strict"; const root = window, U = window.POCO_LIFE_U;\n${src}\n})();`;
  };
} else {
  const { spawnSync } = require("child_process");
  const TESTS = ["farm_test.js", "crops_test.js", "jobs_test.js", "kitchen_test.js", "missions_test.js", "life/shops_test.js", "world/src/pets_test.js", "life/collect_test.js"];
  let bad = 0;
  for (const t of TESTS) {
    const r = spawnSync(process.execPath, ["-r", __filename, t], { cwd: ROOT, encoding: "utf8", env: { ...process.env, POCO_PORTS: "1", NODE_OPTIONS: "", NODE_NO_WARNINGS: "1" } });
    const out = r.stdout + r.stderr, ports = (out.match(/# port: /g) || []).length;
    const ok = r.status === 0 && ports > 0;
    const n = (out.match(/^ℹ pass (\d+)|^# pass (\d+)/m) || []).slice(1).find(Boolean) || (out.match(/(\d+) (?:passed|passes|ok)/) || [])[1] || "";
    console.log(`${ok ? "ok  " : "FAIL"} ${t}  (${ports} ported modules${n ? ", " + n + " passed" : ""})`);
    if (!ok) { bad++; console.log(out.split("\n").filter((l) => /FAIL|not ok|✖|Error|expected|actual/.test(l)).slice(0, 30).join("\n") || out.slice(-1500)); }
  }
  process.exit(bad ? 1 : 0);
}
