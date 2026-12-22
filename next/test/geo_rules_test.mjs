/* Geography rules against the v90 sources: node next/test/geo_rules_test.mjs */
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), read = (f) => fs.readFileSync(path.join(root, f), "utf8");
globalThis.window = globalThis;
for (const f of ["presidents.js", "flags.js", "usmap.js", "euromap.js", "africamap.js"]) vm.runInThisContext(read(f), f);
const D = await import("../src/learn/geo/data.js");
let n = 0; const flatName = (s) => s.normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase(), ok = (c, m) => { n++; assert.ok(c, m); }, eq = (a, b, m) => { n++; assert.deepEqual(a, b, m); };

eq(D.ready(), true);
// Content carried over as is
const old = read("geo.js"), str = (nm) => JSON.parse(old.match(new RegExp(`const ${nm} = ("[^"]*")`))[1]);
for (const [nm, list] of [["CAPS", D.CAPS], ["EUCAPS", D.EUCAPS], ["AFCAPS", D.AFCAPS]]) eq(list.map((c) => c.st + ":" + c.alts.join("|")).join(";"), str(nm), nm);
eq([D.CAPS.length, D.EUCAPS.length, D.AFCAPS.length, D.PRES.length], [50, 45, 54, 47]);
for (const R of Object.values(D.REGIONS)) { const M = R.map(); R.list.forEach((c) => ok(M.c[c.st], `${c.st} is on the ${R.k} map`)); eq(D.capAll(R).map((g) => D.capGroup(R, g).length).reduce((a, b) => a + b), R.list.length); }
eq(D.capAll(D.REGIONS.eu).map((g) => D.capRange(D.REGIONS.eu, g)), ["1-23", "24-45"]);
eq(D.capAll(D.REGIONS.us).map((g) => D.capRange(D.REGIONS.us, g)), ["1-10", "11-20", "21-30", "31-40", "41-50"]);
// Every capital's dot is in its own country, or right beside it (small islands, coasts)
for (const R of Object.values(D.REGIONS)) R.list.forEach((c) => { const m = R.map().c[c.st], P = m.d.match(/-?[\d.]+/g).map(Number); let near = 1e9, inside = false;
  m.d.split("M").slice(1).forEach((r) => { const q = r.match(/-?[\d.]+/g).map(Number); for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { if (q[i + 1] > m.y !== q[j + 1] > m.y && m.x < ((q[j] - q[i]) * (m.y - q[i + 1])) / (q[j + 1] - q[i + 1]) + q[i]) inside = !inside; } });
  for (let i = 0; i < P.length; i += 2) near = Math.min(near, Math.hypot(P[i] - m.x, P[i + 1] - m.y)); ok(inside || near < 5, `${c.cap} is in ${c.st} (${near.toFixed(1)})`); });
// Look-alikes: the curated families, exactly
eq(D.LOOKS.lk1.fams.map((f) => f.map((x) => x.code)), window.FLAG_LOOK.one);
eq(D.LOOKS.lk2.fams.map((f) => f.map((x) => x.code)), window.FLAG_LOOK.two);
eq(D.LOOKS.lk.list.length, [...window.FLAG_LOOK.one, ...window.FLAG_LOOK.two].flat().length);
ok(!D.SETS.some((s) => s.list.some((f) => f.code === "mc")), "Monaco is only in the look-alikes");
eq(D.flagKey(D.flagParts("af")), "af"); eq(D.flagParts("as").length, 2); eq(D.flagGroup("eu+af1").key, "eu+af1");
eq(D.flagGroup("af").name, "All Africa"); eq(D.flagGroup(D.flagKey(D.SETS)).name, "All regions");
// Pictures exist
D.PRES.forEach((p) => ok(fs.existsSync(path.join(root, D.presPic(p))), D.presPic(p)));
D.FLAGS.forEach((f) => ok(fs.existsSync(path.join(root, D.flagPic(f))), D.flagPic(f)));

// Presidents: every name, last name and other spelling is right for its own number, and nobody else's full name is
const P = (k) => D.PRES[k - 1];
D.PRES.forEach((p) => { eq(D.presNumbered(p.name, p), "ok", p.name); eq(D.presNumbered(D.lastName(p.name), p), "ok", `${p.n}: last name`); p.alt.forEach((a) => eq(D.presNumbered(a, p), "ok", a)); });
D.PRES.forEach((p) => D.PRES.forEach((q) => { if (p.name !== q.name) ok(!["ok", "close"].includes(D.presNumbered(q.name, p)), `${q.name} is not ${p.n}`); }));
eq(D.presNumbered("adams", P(2)), "ok"); eq(D.presNumbered("Adams", P(6)), "ok"); eq(D.presNumbered("John Adams", P(6)), "no"); eq(D.presNumbered("John Quincy Adams", P(2)), "no");
eq(D.presNumbered("Bush", P(41)), "ok"); eq(D.presNumbered("bush", P(43)), "ok"); eq(D.presNumbered("George Bush", P(43)), "ok"); eq(D.presNumbered("George W Bush", P(41)), "no");
eq(D.presNumbered("Rosevelt", P(26)), "close"); eq(D.presNumbered("Roosevelt", P(32)), "ok"); eq(D.presNumbered("Theodore Roosevelt", P(32)), "no");
eq(D.presNumbered("Harrison", P(9)), "ok"); eq(D.presNumbered("harrison", P(23)), "ok"); eq(D.presNumbered("Johnson", P(17)), "ok"); eq(D.presNumbered("Johnson", P(36)), "ok"); eq(D.presNumbered("Adams", P(3)), "no");
eq(D.presNumbered("", P(3)), "empty"); eq(D.presTyped("Adams", P(2)), "no", "without the number a shared last name is nobody");
ok(D.presHeard("um adams", P(6), true).end > 0); ok(!D.presHeard("adams", P(6)).end); eq(D.presHeard("john adams", P(6), true).wrong, ["John Adams"]);
ok(D.presHeard("george hw bush", P(41)).end > 0); eq(D.presHeard("george hw bush", P(43)).wrong, ["George H. W. Bush"]); ok(D.presHeard("author", P(21)).end);
// Flags
const F = (nm) => D.FLAGS.find((f) => f.name === nm);
D.FLAGS.forEach((f) => { f.ans.forEach((a) => eq(D.flagTyped(a, f), "ok", a)); ok(D.flagHeard(f.name, f).end, f.name); });
eq(D.flagTyped("Iceland", F("Ireland")), "no"); eq(D.flagTyped("Congo", F("Chad")), "Which Congo?"); eq(D.flagTyped("Romania", F("Chad")), D.TWIN_MSG); eq(D.flagTyped("nigera", F("Nigeria")), "Check the spelling?"); eq(D.flagTyped("Germny", F("Germany")), "close");
eq(D.capTyped("lome", D.AFCAPS.find((c) => c.st === "Togo")), "ok"); eq(D.capTyped("St. Paul", D.CAPS.find((c) => c.st === "Minnesota")), "ok"); eq(D.capTyped("Sacremento", D.CAPS.find((c) => c.st === "California")), "close");
// What tells the look-alikes apart: a line for every flag, never the same twice in a family, never with a name of its own family's answer
const X = await import("../src/learn/geo/tells.js"), C = await import("../src/learn/geo/cities.js");
D.LOOKS.lk.fams.forEach((fam) => { ok(X.same(fam), `${fam[0].name}'s family has a name`); eq(new Set(fam.map(X.tell)).size, fam.length, `${fam.map((f) => f.name)}: all different`); fam.forEach((f) => { ok(X.tell(f).length > 8, f.name); ok(!X.tell(f).includes(f.name), `${f.name}: the line doesn't name it`); }); });
ok(!D.LOOKS.lk.list.some((f) => f.name === "Syria") && F("Syria"), "Syria's new flag looks like nobody's: still a flag, not a look-alike");
eq([X.near(F("Chad"), F("Romania")), X.near(F("Chad"), F("Chad")), X.near(F("Chad"), F("Mali"))], [true, false, false]);
// The same names in flags and capitals, and both spellings count
{ const world = new Set(D.FLAGS.map((f) => f.name)); [...D.EUCAPS, ...D.AFCAPS].forEach((c) => ok(world.has(c.name), `${c.name} is called the same in the flags`)); }
[["Czechia", "Czech Republic"], ["Ivory Coast", "Côte d'Ivoire"], ["Cape Verde", "Cabo Verde"], ["DR Congo", "Democratic Republic of the Congo"]].forEach(([a, b]) => { ok(F(a), a); eq([D.flagTyped(a, F(a)), D.flagTyped(b, F(a))], ["ok", "ok"], `${a} and ${b}`); });
// A wrong answer that is something: what it is, never what was asked
eq([D.presWho("Nixon"), D.presWho("lincoln")].map((x) => (Array.isArray(x) ? x : [x]).map((p) => p.n ?? p)).flat().slice(0, 1), [37]); eq(D.flagWho("Iceland")?.name, "Iceland"); eq(D.flagWho("xyz") || null, null);
const cap = (st) => [...D.CAPS, ...D.EUCAPS, ...D.AFCAPS].find((c) => c.st === st), note = (v, st) => C.cityNote(v, cap(st));
ok(/capital of Portugal/.test(note("Lisbon", "Spain").text)); ok(/until 1991/.test(note("Lagos", "Nigeria").text)); ok(note("Malabo", "Equatorial Guinea").free && /2026/.test(note("Malabo", "Equatorial Guinea").text), "Malabo costs no try"); ok(!note("Lagos", "Nigeria").free); eq(note("qwerty", "Spain"), null);
[...D.CAPS, ...D.EUCAPS, ...D.AFCAPS].forEach((c) => { const R = Object.values(D.REGIONS).find((r) => r.list.includes(c)); ok(C.capHeard("um " + c.cap, c, R).end > 0, `${c.cap} is heard`); [...D.CAPS, ...D.EUCAPS, ...D.AFCAPS].forEach((o) => { if (o === c) return; const t = C.cityNote(o.cap, c)?.text || ""; if (flatName(o.cap) !== flatName(c.cap) && !c.st.includes(c.cap)) ok(!t.includes(c.cap), `${o.cap} for ${c.st} gives ${c.cap} away: ${t}`); }); });
// Last names that repeat get their first name's letters; the clues never say the name, and the ones that were wrong are right
eq([2, 6, 9, 23, 26, 32, 41, 43, 1].map((k) => D.shortName(P(k))), ["J. Adams", "J. Q. Adams", "W. H. Harrison", "B. Harrison", "T. Roosevelt", "F. D. Roosevelt", "G. H. W. Bush", "G. W. Bush", "Washington"]);
D.PRES.forEach((p) => ok(!new RegExp(`\\b${D.surname(p.name)}\\b`).test(p.clue || p.fact || ""), `${p.name}: the clue doesn't say it`));
{ const T = (k) => window.PRESIDENTS[k - 1][3]; ok(!/Cold War/.test(T(40)) && /Cold War/.test(T(41))); ok(!/oldest/i.test(T(46)) && /oldest/.test(T(47))); ok(/1914/.test(T(26))); ok(/two separate/.test(T(24)) && !/two separate/.test(T(22))); }
eq(D.span(D.capGroup(D.REGIONS.eu, 1)), "Albania to Liechtenstein");
console.log(`geo data: ${n} checks passed`);

/* ---------- progress: the same S shape and the same list of first finishes as v90 ---------- */
const T = await import("../src/learn/geo/state.js"), S = { items: {}, settings: {} }; let saves = 0; n = 0;
T.bind({ get S() { return S; }, save() { saves++; } });
const th = T.things();
eq(th.size, (4 + 1 + 2) * 2 + (8 + 2 + 1 + 3) * 5 + (6 + 3 + 4) * 4, "every game, group and mode");
["pres:1-12", "pres:type:hard", "flags:eu:one", "flags:lk1:tap:hard", "flags:af:type", "capsus:1-50", "capsus:map:hard", "capseu:map:1-23", "capsaf:37-54:hard"].forEach((k) => ok(th.has(k), k));
const R = D.REGIONS.us;
eq(T.capSel(R).key, "1-50"); T.toggleGroup(R, 1); eq(T.capSel(R).gs, [2, 3, 4, 5]); T.setGroups(R, [3, 1]); eq(T.capSel(R).key, "1-10+21-30"); eq(T.mapKey(T.capSel(R)), "map:1-10+21-30");
T.setGroups(R, [2]); eq(T.toggleGroup(R, 2), false, "one group always stays on"); T.toggleGroup(R, 1); T.toggleGroup(R, 3); T.toggleGroup(R, 4); T.toggleGroup(R, 5); eq(S.caps.groups, undefined, "all on is the default");
T.toggleRegion("af1"); eq(S.flags.group, "eu+af1"); T.toggleRegion("af2"); eq(S.flags.group, "eu+af"); T.toggleRegion("eu"); eq(S.flags.group, "af");
T.presRecord(P(1), true); eq(S.pres.items.pr1.box, 1); T.presRecord(P(1), false); eq(S.pres.items.pr1.box, 0); eq(T.presPractice((a) => a).map((q) => q.p.n).slice(0, 4), [1, 2, 3, 4]);
T.CS(D.REGIONS.eu); T.trAdd("caps:us", ["Ohio", "Iowa", "Ohio"]); eq(S.trouble["caps:us"].ids, ["Ohio", "Iowa"]); T.trSeen("caps:us", "Ohio", true); eq(T.trRun("caps:us", "Ohio"), 1); T.trRemove("caps:us", ["Ohio", "Iowa"]); eq(S.trouble["caps:us"], undefined);
S.mem = { items: { "cu:Texas": { n: 2 }, "cu:Utah": { n: 0 } } }; T.setWon(R, "Ohio", true); eq([T.won(R).Texas, T.won(R).Utah, T.won(R).Ohio, T.won(R).Iowa], [2, 1, 2, 0]);
S.pres.best["1-12"] = { pct: 90, at: "2026-01-02" }; ok(T.geoDays()["2026-01-02"]); eq(T.counts().pres, [1, 14]);
console.log(`geo progress: ${n} checks passed`);
