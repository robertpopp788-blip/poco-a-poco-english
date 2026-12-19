// Builds africamap.js (window.AF_MAP) for the Africa capitals map, in the same shape as euromap.js:
// { w, h, bg, c: { Country: { d, x, y } } }. bg is every other country in view; x, y is a point well inside the
// country's largest piece (the dot to tap). Natural Earth 1:50m countries from world-atlas, Lambert azimuthal
// equal-area centred on Africa. Island nations keep their small shapes; their dots make them easy to tap.
// Run from a folder with world-atlas@2, d3-geo@3 and topojson-client@3 installed:
//   node build_africamap.mjs <path to repo>/africamap.js
import fs from "fs";
import path from "path";
import { createRequire } from "module";
const require = createRequire(path.join(process.cwd(), "x.js"));
const topo = require("topojson-client"), d3 = require("d3-geo");
const atlas = JSON.parse(fs.readFileSync(require.resolve("world-atlas/countries-50m.json"), "utf8"));
const out = process.argv[2];
if (!out) { console.error("usage: node build_africamap.mjs <out file>"); process.exit(1); }

// Natural Earth name -> the name the game uses (keep in step with AFCAPS in app.js)
const NAMES = {
  "Algeria": "Algeria", "Angola": "Angola", "Benin": "Benin", "Botswana": "Botswana", "Burkina Faso": "Burkina Faso", "Burundi": "Burundi",
  "Cabo Verde": "Cabo Verde", "Cameroon": "Cameroon", "Central African Rep.": "Central African Republic", "Chad": "Chad", "Comoros": "Comoros",
  "Dem. Rep. Congo": "DR Congo", "Congo": "Republic of the Congo", "Côte d'Ivoire": "Côte d'Ivoire", "Djibouti": "Djibouti", "Egypt": "Egypt",
  "Eq. Guinea": "Equatorial Guinea", "Eritrea": "Eritrea", "eSwatini": "Eswatini", "Ethiopia": "Ethiopia", "Gabon": "Gabon", "Gambia": "Gambia",
  "Ghana": "Ghana", "Guinea": "Guinea", "Guinea-Bissau": "Guinea-Bissau", "Kenya": "Kenya", "Lesotho": "Lesotho", "Liberia": "Liberia", "Libya": "Libya",
  "Madagascar": "Madagascar", "Malawi": "Malawi", "Mali": "Mali", "Mauritania": "Mauritania", "Mauritius": "Mauritius", "Morocco": "Morocco",
  "Mozambique": "Mozambique", "Namibia": "Namibia", "Niger": "Niger", "Nigeria": "Nigeria", "Rwanda": "Rwanda", "São Tomé and Principe": "São Tomé and Príncipe",
  "Senegal": "Senegal", "Seychelles": "Seychelles", "Sierra Leone": "Sierra Leone", "Somalia": "Somalia", "Somaliland": "Somalia", "South Africa": "South Africa",
  "S. Sudan": "South Sudan", "Sudan": "Sudan", "Tanzania": "Tanzania", "Togo": "Togo", "Tunisia": "Tunisia", "Uganda": "Uganda", "Zambia": "Zambia", "Zimbabwe": "Zimbabwe"
};
const geoms = atlas.objects.countries.geometries;
const byName = {};
geoms.forEach((g) => { const n = NAMES[g.properties.name]; if (n) (byName[n] = byName[n] || []).push(g); });
const feats = Object.entries(byName).map(([name, gs]) => ({ type: "Feature", properties: { name }, geometry: gs.length > 1 ? topo.merge(atlas, gs) : topo.feature(atlas, gs[0]).geometry }));
if (feats.length !== 54) throw new Error("expected 54 countries, got " + feats.length);

const W = 975, PAD = 16;
// Frame a fixed box (26 W to 60 E, 35.5 S to 38 N), so far outlying islands (Rodrigues, Prince Edward) don't stretch the map.
const box = []; for (let i = 0; i <= 20; i++) { const t = i / 20; box.push([-26 + 86 * t, 38], [-26 + 86 * t, -35.5], [-26, 38 - 73.5 * t], [60, 38 - 73.5 * t]); }
const frame = { type: "MultiPoint", coordinates: box };
const proj = d3.geoAzimuthalEqualArea().rotate([-17, -2]).fitWidth(W - 2 * PAD, frame);
const [[x0, y0], [x1, y1]] = d3.geoPath(proj).bounds(frame);
const H = Math.ceil(y1 - y0 + 2 * PAD);
proj.translate([proj.translate()[0] + PAD - x0, proj.translate()[1] + PAD - y0]).clipExtent([[-30, -30], [W + 30, H + 30]]);
const r1 = (v) => Math.round(v * 10) / 10;
// One decimal, no repeated points.
function pathOf(geo) {
  const raw = d3.geoPath(proj)(geo) || "";
  return raw.replace(/-?\d+\.?\d*(e-?\d+)?/g, (m) => String(r1(+m))).replace(/L([\d.-]+),([\d.-]+)(?=L\1,\2(?![\d.]))/g, "");
}
// A point well inside the largest piece: the inside grid point farthest from any edge.
function inner(geo) {
  const polys = geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates;
  const ring = (r) => r.map((p) => proj(p)).filter(Boolean);
  const area = (r) => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  let best = null, ba = -1;
  polys.forEach((poly) => { const rs = poly.map(ring); const a = area(rs[0] || []); if (a > ba) { ba = a; best = rs; } });
  const inside = (x, y) => { let c = false; best.forEach((r) => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } }); return c; };
  const segD = (x, y) => { let m = 1e9; best.forEach((r) => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [ax, ay] = r[j], [bx, by] = r[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - ax - t * dx, y - ay - t * dy)); } }); return m; };
  const xs = best[0].map((p) => p[0]), ys = best[0].map((p) => p[1]);
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys), N = 60;
  let pt = [(bx0 + bx1) / 2, (by0 + by1) / 2], pd = -1;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const x = bx0 + ((bx1 - bx0) * i) / N, y = by0 + ((by1 - by0) * j) / N;
    if (!inside(x, y)) continue;
    const dd = segD(x, y); if (dd > pd) { pd = dd; pt = [x, y]; }
  }
  return pt;
}
const c = {};
feats.sort((a, b) => a.properties.name.localeCompare(b.properties.name)).forEach((f) => { const [x, y] = inner(f.geometry); c[f.properties.name] = { d: pathOf(f.geometry), x: r1(x), y: r1(y) }; });
const others = geoms.filter((g) => !NAMES[g.properties.name]).map((g) => topo.feature(atlas, g));
const bg = others.map((f) => pathOf(f.geometry)).filter((d) => d && /\d/.test(d)).join("");
fs.writeFileSync(out, "window.AF_MAP = " + JSON.stringify({ w: W, h: H, bg, c }) + ";\n");
console.log(`AF_MAP ${W}x${H}, ${Object.keys(c).length} countries, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
