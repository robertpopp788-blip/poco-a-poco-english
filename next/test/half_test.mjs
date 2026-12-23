/* Boards left half way (learn/boards/half.js) and the save: two devices, an old page of v90, damage, size. In node, with the real merge, mend and eco. */
import { load, check, finish } from "./lib.mjs"; import { oldSave } from "./old-save.mjs";
const T = "2026-12-21", NOW = Date.parse(T + "T10:00"), { mods: [M, st, eco, H, mend, app0], storage } = await load(["src/core/merge.js", "src/core/state.js", "src/core/eco.js", "src/learn/boards/half.js", "src/core/mend.js", "src/core/app.js"], { preview: false, storage: { "pocoapoco.v1": oldSave(T), "pocoapoco.side": "en" }, now: T + "T10:00" }); void storage;
const cp = (x) => JSON.parse(JSON.stringify(x)), app = app0.default, N = "words|a1|1||tap", of = (S, n = N) => S?.next?.half?.en?.[n];
st.load(); await eco.needEco(); eco.settle();
const board = (id, won, at = NOW, total = 24) => ({ id, x: { set: "words", mode: "tap", title: "A1 First words", titleEs: "", pics: [] }, params: { set: "words", id: "a1", n: 1 }, hard: false, total, q: Array.from({ length: total - won }, (_, i) => ["q" + i, 0]), won: Array.from({ length: won }, (_, i) => ["w" + i, 1]), at });
let clock = NOW; const phone = (from, play) => { st.replace(cp(from), { keep: true }); play(st.state.S); eco.eco(); eco.note(); st.state.S.next.by = st.state.S.savedAt = clock += 1000; return cp(st.state.S); };
const S0 = phone(st.state.S, () => H.keep(N, board("one", 10), "en")), paid = (S) => S.eco.total - S0.eco.total, both = (a, b, B = S0) => [M.merge(B && cp(B), cp(a), cp(b)), M.merge(B && cp(B), cp(b), cp(a))].map((r) => r.S || r.ask.mine);
const end = (S) => { H.drop(N, "one"); (S.a1 ||= {}).bests = { ...S.a1.bests, "x:tap": { pct: 100, secs: 60, at: T } }; eco.pay("wb:a1:1x", "first", 1); };
check("kept in the save", of(S0)?.won.length === 10 && !!app.S);

const done = phone(S0, end), more = phone(S0, () => H.keep(N, board("one", 15, NOW + 9e6), "en")), pay = paid(done);
check("finished on one, untouched on the other: gone", both(done, S0).every((S) => !of(S)));
check("finished on one, played on later on the other: gone too", both(done, more).every((S) => !of(S))); check("and paid once", pay > 0 && both(done, more).every((S) => paid(S) === pay), [pay, both(done, more).map(paid)]);
check("also when nobody knows what both grew from", both(done, more, null).every((S) => !of(S)));
const done2 = phone(more, end); check("finished on both before they met: gone, and paid once", both(done, done2).every((S) => !of(S) && paid(S) === pay), both(done, done2).map(paid));
const again = phone(done, () => H.keep(N, board("two", 3), "en")); check("begun anew after that: the new one stays", both(again, more).every((S) => of(S)?.id === "two"));
const over = phone(S0, () => { H.drop(N, "one"); H.keep(N, board("three", 1, NOW - 5e6), "en"); }); check("started over on one: the old one doesn't win, however far it got", both(over, more).every((S) => of(S)?.id === "three"));
check("the same one on both: the farther one", both(phone(S0, () => H.keep(N, board("one", 12, NOW + 99e6), "en")), more).every((S) => of(S)?.won.length === 15));
const word = phone(S0, (S) => { S.items["v1-5"] = { box: 1, due: T, seen: 1, right: 1, wrong: 0, last: T }; }); check("something else was learned on the other: the board stays", both(more, word).every((S) => of(S)?.won.length === 15 && S.items["v1-5"]));
st.replace(cp(both(done, more)[0]), { keep: true }); H.keep(N, board("one", 16), "en"); check("still open here when it was finished elsewhere: not kept again", !of(app.S) && !H.half(N));

// v90 carries S.next along as it found it, and writes its old copy over what is there
const v90 = (S, f) => { const x = cp(S); f?.(x); x.savedAt += 5e5; return x; }, old = v90(S0, (x) => { x.items["v1-9"] = { box: 1, due: T, seen: 1, right: 1, wrong: 0, last: T }; });
check("an old page writes its copy over it: a finished one stays away", both(old, done).every((S) => !of(S) && S.items["v1-9"] && paid(S) === pay), both(old, done).map((S) => [!!of(S), paid(S)]));
check("and one that is still going isn't set back", both(old, more).every((S) => of(S)?.won.length === 15));
const never = v90(S0, (x) => { delete x.next.half; }); check("a copy from before there were any: nothing is lost", both(never, more).every((S) => of(S)?.won.length === 15) && both(never, S0).every((S) => of(S)?.won.length === 10));

// It stays small
const many = (from, k) => phone(S0, () => { for (let i = 0; i < 9; i++) H.keep("b" + (from + i), board(k + i, 5, 0), "en"); }); check("six on a side at most", Object.keys(many(0, "a").next.half.en).length === 6); check("also when two devices kept others", both(many(0, "a"), many(20, "b")).every((S) => Object.keys(S.next.half.en).length === 6));
st.replace(cp(S0), { keep: true }); for (let i = 0; i < 200; i++) H.drop("x", "id" + i); check("the list of finished ones is short, the newest stay", app.S.next.half.done.length === 60 && app.S.next.half.done.at(-1) === "id199"); H.drop("nothing"); check("nothing there: nothing to note", app.S.next.half.done.length === 60);

// Damaged, or huge
for (const [k, v] of [["packs", "x"], ["packs", { 0: 3 }], ["marks", 7], ["marks", "x"], ["cells", "x"]]) { const S = cp(S0); Object.assign(S.next.half.en[N], { [k]: v }); st.replace(S, { keep: true }); check(`${k} that are no list (${JSON.stringify(v)}): not offered`, !H.half(N) && !H.halves().length); }
{ const S = cp(S0); Object.assign(S.next.half.en[N], { packs: [3, 2], marks: [1], cells: ["w0"] }); st.replace(S, { keep: true }); check("with lists it is, and without them too", !!H.half(N) && (st.replace(cp(S0), { keep: true }), !!H.half(N))); }
const big = { ...board("big", 5), q: Array.from({ length: 5000 }, (_, i) => ["q" + i, 0]) }, load1 = (half) => { const S = cp(S0); S.next.half = half; delete S.next.aside; let err = ""; try { mend.mend(S); st.replace(S, { keep: true }); H.halves(); H.half(N); H.keep("new", board("n", 1), "en"); H.drop("new", "n"); } catch (e) { err = String(e.stack); } return { S: app.S, err }; };
for (const [name, h] of Object.entries({ "a number": 5, "a list": [1], text: "x", "sides that are none": { en: 7, es: null, geo: [] }, "boards that are none": { en: { a: 1, b: null, c: [], d: "x" } }, "without its lists": { en: { [N]: { id: "a", at: NOW } } }, "without its pictures": { en: { [N]: { ...board("a", 3), x: { title: "x" } } } }, "a broken list of ids": { en: {}, done: 7 }, "ids that are none": { done: [1, null, {}, "ok", "y".repeat(9999)] }, "a time that is none": { en: { [N]: { ...board("a", 3), at: "soon" } } }, huge: { en: { [N]: big } }, "a hundred": { en: Object.fromEntries(Array.from({ length: 100 }, (_, i) => ["b" + i, board("c" + i, 3)])) } })) {
  const { S, err } = load1(h), size = JSON.stringify(S.next.half || {}).length; check(`${name}: the game goes on, nothing big stays, nothing is put aside`, !err && size < 6 * 2000 && !S.next.aside, [err, size, S.next.aside?.length]);
  let bad = ""; for (const X of [done, more, S0]) for (const [a, b] of [[X, 0], [0, X]]) { const Y = cp(S0); Y.next.half = h; try { M.merge(cp(S0), a ? cp(a) : cp(Y), b ? cp(b) : cp(Y)); } catch (e) { bad = String(e.stack); } } check(`${name}, straight from another device: it still comes together`, !bad, bad);
}
finish();
