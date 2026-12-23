/* American spelling in everything a player reads. Looks at the text in quotes, not at comments. The answers that are accepted from a player
   (learn/player/check.js, idea.js, samewords.js, spoken.js) may be British. */
import { readdirSync, readFileSync, statSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { check, finish } from "./lib.mjs";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src"), files = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? files(p) : p.endsWith(".js") ? [p] : []; });
const BRITISH = /\b(practis(e|es|ed|ing)|colour\w*|neighbour\w*|favour\w*|honour\w*|flavour\w*|harbour|cos(y|ier)|centres?|theatres?|grey|travell(ed|er|ers|ing)|jewellery|pyjamas|aeroplane|metres?|kilometres?|litres?|organis\w+|realis(e|es|ed|ing)|recognis\w+|apologis\w+|programme|cheque|tyres?|moustache|storeys?|ploughs?)\b/i;
const bad = [];
for (const f of files(root)) {
  if (/player[\\/](check|idea|samewords|spoken)\.js$/.test(f)) continue;
  const code = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "");
  for (const [, a, b, c] of code.matchAll(/"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`|'((?:[^'\\\n]|\\.)*)'/g)) for (const line of String(a ?? b ?? c).replace(/\$\{[^}]*\}/g, "0").split(/\n|\|/)) if (BRITISH.test(line.replace("grey-box", "")) && /\s/.test(line.trim()) && !/^[.#<M]|[{};]|var\(/.test(line.trim())) bad.push(`${path.relative(root, f)}: ${line.trim().slice(0, 90)}`);
}
check("American spelling everywhere", !bad.length, bad.slice(0, 12).join("\n")); finish();
