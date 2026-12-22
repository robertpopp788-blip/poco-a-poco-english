// Every pair of text and background the tokens promise is readable: 4.5:1 or better.   node next/test/contrast.mjs
import fs from "node:fs";
const css = fs.readFileSync(new URL("../src/ui/tokens.css", import.meta.url), "utf8");
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const PAIRS = [["ink", "paper"], ["ink", "paper-2"], ["ink-2", "paper"], ["ink-2", "paper-2"], ["ink-2", "soft"], ["on-main", "main"], ["on-night", "night"], ["on-night-2", "night"], ["on-soft", "soft"], ["on-pop", "pop"], ["on-good", "good"], ["on-bad", "bad"],
  ["on-good-soft", "good-soft"], ["on-bad-soft", "bad-soft"], ...[1, 2, 3, 4, 5, 6].map((n) => ["on-hue", "hue-" + n])];
let bad = 0;
for (const side of ["en", "geo", "es"]) {
  const v = {};
  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const own = sel.includes(`[data-side="${side}"]`), base = /:root|\[data-side\]/.test(sel);
    if (!own && !base) continue;
    for (const [, k, x] of body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)) if (own || !v[k] || !/data-side=/.test(sel)) v[k] = x;
  }
  for (const [f, b] of PAIRS) { const r = ratio(v[f], v[b]); if (r < 4.5) { bad++; console.log(`${side}: ${f} on ${b} is ${r.toFixed(2)}`); } }
}
console.log(bad ? `CONTRAST FAILS: ${bad}` : "CONTRAST OK");
process.exit(bad ? 1 : 0);
