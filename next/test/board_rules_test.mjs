/* The board engine's rules: node next/test/board_rules_test.mjs */
import assert from "node:assert/strict";
import { fit, packRows, wrapLines, fitText } from "../src/learn/boards/fit.js";
import { line, drill, result, runner, mmss } from "../src/learn/boards/score.js";
let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); }, eq = (a, b, m) => { n++; assert.deepEqual(a, b, m); };
const size = (t, px) => t.length * px * 0.55;

// Whole boards on one screen: [tiles, width, height, options, must fit]
const PHONE = [358, 610], SMALL = [328, 520], LAPTOP = [1200, 610];
const pres = { ratio: 0.8, minW: 44, minH: 48 }, flag = { ratio: 1.3, minW: 46, minH: 44 };
for (const [name, k, [w, h], o] of [["47 presidents, phone", 47, PHONE, pres], ["47 presidents, small phone", 47, SMALL, pres], ["47 presidents, laptop", 47, LAPTOP, pres], ["12 presidents, phone", 12, PHONE, pres], ["44 flags, phone", 44, PHONE, flag], ["44 flags, laptop", 44, LAPTOP, flag], ["all 197 flags, laptop", 197, LAPTOP, flag]]) {
  const f = fit({ n: k, w, h, ...o });
  ok(!f.scroll, `${name} fits`); ok(f.tw >= o.minW && f.th >= o.minH, `${name}: ${Math.round(f.tw)}x${Math.round(f.th)}`); ok(f.cols * f.rows >= k); ok(f.rows * f.th + (f.rows - 1) * 6 <= h + 0.01, name + " height"); ok(f.cols * f.tw + (f.cols - 1) * 6 <= w + 0.01, name + " width");
}
ok(fit({ n: 197, w: 358, h: 610, ...flag }).scroll, "all flags scroll on a phone");
ok(fit({ n: 12, w: 1200, h: 610, ...pres }).tw > fit({ n: 47, w: 1200, h: 610, ...pres }).tw, "fewer tiles are bigger");
const big = fit({ n: 44, w: 358, h: 610, ...flag, roomy: { w: 104 } }); ok(big.scroll && big.tw >= 104);
// Families stay together
eq(packRows([3, 2, 4, 1], 5), [[0, 1], [2, 3]]); eq(packRows([6, 2], 5), null);
const fams = [3, 2, 4, 2, 5, 4, 2, 2, 2], f = fit({ n: 26, w: 358, h: 560, ...flag, packs: fams }); ok(f.cols >= 5 && f.rows === packRows(fams, f.cols).length);
// Text
eq(wrapLines("uno dos", 10, 100, size), 1); eq(wrapLines("uno dos", 10, 20, size), 2); eq(wrapLines("extraordinario", 10, 20, size), Infinity); ok(fitText(["dog", "neighborhood"], 110, 60, size) >= 15);

// A line of questions
const L = line(["a", "b", "c"]); eq(L.cur.item, "a"); L.miss(); L.skip(); eq(L.cur.item, "b"); L.place(true); L.place(true); eq([L.cur.item, L.cur.tries], ["a", 1], "misses are remembered after a skip"); eq(L.skip(), false); L.place(false); eq([L.over, L.clean, L.missed], [true, 2, ["a"]]);
// One at a time: a missed one comes back until it's right, and never counts as clean
const D = drill(["a", "b", "c", "d", "e"]); D.miss(); D.miss(); D.miss(); D.done(false); eq(D.cur.item, "b"); D.done(true); D.done(true); D.done(true); eq(D.cur.item, "a"); eq(D.done(true).first, false); D.done(true); eq([D.over, D.n, D.clean, D.missed], [true, 5, 4, ["a"]]);
const E = drill(["x"]); E.done(false); eq([E.cur.item, E.left], ["x", 1]); E.done(true); eq([E.clean, E.missed.length], [0, 1]);
// Left half way (half.js): the order, the tries and what was missed go on where they were
const by = new Map(["a", "b", "c", "d"].map((x) => [x, x])), H = line(["a", "b", "c", "d"], { q: [["c", 2], ["a", 0]], won: [["b", 1], ["d", 0]] }, by); eq([H.total, H.n, H.clean, H.missed.join(), H.cur.item, H.cur.tries], [4, 2, 1, "d", "c", 2]); H.place(false); H.place(true); eq([H.over, H.clean, H.missed.join()], [true, 2, "d,c"]);
const J = drill(["a", "b", "c", "d"], 3, { q: [["c", 0], ["a", 0, 1, 1]], won: [["b", 1], ["d", 0]] }, by); eq([J.total, J.n, J.clean, J.missed.join()], [4, 2, 1, "d,a"]); J.done(true); eq(J.done(true).first, false); eq([J.over, J.clean, J.won.map((x) => +x[1]).join("")], [true, 2, "1010"]);
// Bests as in v90
const B = {}; eq(result(B, "k", 9, 10, 60).better, true); eq(result(B, "k", 9, 10, 70).better, false); eq(result(B, "k", 9, 10, 50).better, true); eq(B.k.secs, 50); eq(result(B, "k", 10, 10, 99, false).better, false); eq([B.k.pct, mmss(125)], [90, "2:05"]);
const r = runner(); r.hit(); r.hit(); r.miss(); r.hit(); eq([r.n, r.best], [1, 2]);
console.log(`board rules: ${n} checks passed`);
