/* A damaged save never stops the game. Every part of a full save is broken in every way, one at a time: the start, the island's missed
   days and what Today needs must go on, the rest must stay as it was, and what was taken out must be kept. No page here: see also
   damage_ui_test.mjs. */
import { load, check, finish } from "./lib.mjs";
import { oldSave, day } from "./old-save.mjs";
const T = "2026-12-21", LATER = day(T, 6);
const globals = { document: undefined, getComputedStyle: undefined, matchMedia: () => ({ matches: true }), addEventListener() {}, location: { search: "", hostname: "x" } };
const { mods, setNow, close } = await load(["src/core/app.js", "src/core/state.js", "src/core/unlock.js", "src/core/mend.js", "src/core/progress.js", "src/core/systems.js", "src/life/rules/index.js", "src/life/goals.js"], { now: LATER + "T10:00", globals, preview: false });
const [{ default: app }, St, un, M, pr, , , goals] = mods, quiet = { warn: console.warn, error: console.error }; await app.needEco().catch(() => {});
for (const s of ["en", "es", "geo"]) await app.content.load(s);
const copy = (x) => JSON.parse(JSON.stringify(x));

/* nothing right is ever taken out */
for (const [name, S] of [["the full old save", oldSave(T)], ["a new one", St.newState("x", 1, app.content.get("en"))]]) { const was = copy(S); check(`${name}: nothing to mend`, M.mend(S) === 0 && !S.next.aside, S.next); delete S.next; check(`${name}: and nothing changed`, JSON.stringify(S) === JSON.stringify(was)); }

let errors = [];
console.warn = () => {}; console.error = (...a) => { errors.push(a.map((x) => x?.stack?.split("\n").slice(0, 3).join(" < ") || x).join(" ")); };
/* What a start does with a save, on all three sides. -> the first thing that went wrong, or null */
function start(S, later = false) {
  errors = []; localStorage.setItem("pocoapoco.v1", JSON.stringify(S)); ["damaged", "others"].forEach((k) => localStorage.removeItem("pocoapoco." + k)); setNow((later ? LATER : T) + "T10:00");
  try {
    if (!St.load()) return "thrown away";
    app.content.measure(); un.adopt(); app.emit("state", app.S);
    for (const s of ["en", "es", "geo"]) {
      St.storeSide(s); if (s === "es" && !app.S.es) continue; // that side starts anew
      app.eco(); app.streak(); app.bestStreak(); app.nextStep(); un.check(); pr.doneToday("grammar"); goals.goals();
      if (s !== "geo") { for (const k of ["grammar", "translate", "speaking"]) { pr.buildQueue(k, "normal"); app.levelNow(k); } pr.boardLevel(); pr.boardNow(); pr.allBoards().filter(pr.boardDone); }
      if (s !== "geo") pr.finishLesson("grammar", { correct: 3, total: 4, newCount: 1 }); app.pay("x:" + s, "first", 1);
    }
    JSON.stringify(app.S);
  } catch (e) { return e.stack.split("\n").slice(0, 3).join(" < "); }
  return errors[0] || null;
}
{ const S = oldSave(T); S.eco.pets.owned.push({ id: "griffin", through: day(T, -9) }); S.eco.jobs = { date: T, workers: [{ pet: "griffin", job: "fisher" }, { pet: "kitten", job: "cook" }], reports: [] }; S.items["g1-0-0"] = "oops"; S.days = "oops"; S.eco.carrots = "845"; S.eco.diary.push(null, { x: 1 });
  check("a broken save starts", start(S) === null, errors);
  const N = app.S, was = Object.fromEntries((N.next.aside || []).map((x) => [x.at, x.was])), e = N.eco;
  check("a companion nobody knows waits aside, with its job", !e.pets.owned.some((p) => p.id === "griffin") && e.pets.owned.length === 2 && was["eco.pets.owned"]?.id === "griffin" && was["eco.jobs.workers"]?.pet === "griffin" && e.jobs.workers.length === 1, [e.pets, was]);
  check("what couldn't be read is kept as it was", was["items.g1-0-0"] === "oops" && was.days === "oops" && was["eco.diary"]?.x === 1, was);
  check("the rest is all there", Object.keys(N.items).length === Object.keys(oldSave(T).items).length - 1 && e.carrots > 845 && N.level === 2 && e.inv.rod === 1, e.carrots);
  check("the text as it was is kept once", JSON.parse(localStorage.getItem("pocoapoco.others")).filter((x) => JSON.parse(x.json).days === "oops").length === 1);
  const types = globalThis.POCO_PETS.types; types.set("griffin", { id: "griffin", en: "Griffin", es: "Grifo", meal: 5, price: 900 }); // a newer version
  const again = copy(N); start(again); check("a version that knows it brings it back", app.S.eco.pets.owned.some((p) => p.id === "griffin") || app.S.eco.diary.some((d) => d.pet === "griffin"), app.S.eco.pets); check("the others stay aside, once", app.S.next.aside.filter((x) => x.at === "days").length === 1, app.S.next.aside); types.delete("griffin");
  const F = globalThis.POCO_FARM, sync = F.sync; F.sync = (x) => { x.carrots -= 100; throw new Error("farm"); }; const c = oldSave(T); const r = start(c, true); check("a rule that fails takes nothing with it", /farm/.test(r) && app.S.eco.carrots >= 845 + 90, [r, app.S.eco.carrots]); F.sync = sync; }
check("the save itself starts", start(oldSave(T)) === null && start(oldSave(T), true) === null, errors);

const paths = []; (function walk(o, at) { for (const k of Object.keys(o)) { paths.push([...at, k]); if (o[k] && typeof o[k] === "object") walk(o[k], [...at, k]); } })(oldSave(T), []);
const BREAK = { "a word": () => "oops", "nothing": () => null, "a number": () => -7, "a list": () => [null, "x", 3], "a record": () => ({ oops: 1 }), "gone": undefined };
const bad = new Map(); let n = 0, put = 0;
for (const later of [false, true]) for (const p of paths) for (const [how, make] of Object.entries(BREAK)) {
  const S = oldSave(T); let o = S; for (const k of p.slice(0, -1)) o = o[k]; if (make) o[p.at(-1)] = make(); else if (Array.isArray(o)) o.splice(+p.at(-1), 1); else delete o[p.at(-1)];
  n++; const r = start(S, later); if (app.S?.next.aside) put++; if (r) { const key = r.slice(0, 260); if (!bad.has(key)) bad.set(key, []); bad.get(key).push(`${p.join(".")} = ${how}`); }
}
Object.assign(console, quiet);
for (const [r, l] of [...bad].slice(0, +process.env.SHOW || 12)) console.log(`  ${l.length}x ${l.slice(0, 4).join(" | ")}\n      ${r}`);
check("many of them had to be put aside", put > n / 3, [put, n]); check(`${paths.length} parts broken in ${Object.keys(BREAK).length} ways, today and six days later: all ${n} go on`, bad.size === 0, [...bad.values()].flat().length + " don't");
{ // counts that two tabs of an earlier build added up without end
  const S = oldSave(T), [a, b, c] = Object.keys(S.items); S.items[a] = { ...S.items[a], box: 3, seen: 4e32, right: 3e32, wrong: 1e32 }; S.items[b] = { ...S.items[b], box: 0, seen: 5e5, right: 5e5 - 2, wrong: 2 }; const was = copy(S.items[c]); M.mend(S); const n = (x) => [x.box, x.seen, x.right, x.wrong].join();
  check("a count without end becomes what the word's box says", n(S.items[a]) === "3,3,3,0" && n(S.items[b]) === "0,3,1,2", [S.items[a], S.items[b]]); check("nothing is put aside for it, and the others stay as they are", !S.next.aside && JSON.stringify(S.items[c]) === JSON.stringify(was), [S.next.aside, S.items[c]]); }
close(); finish();
