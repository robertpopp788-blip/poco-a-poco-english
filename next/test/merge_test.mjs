/* Two copies of one progress that both went on (core/merge.js): what comes together, what is asked, and that nothing is ever paid twice. No page. */
import { load, check, finish } from "./lib.mjs";
import { oldSave } from "./old-save.mjs";
const T = "2026-12-21", { mods: [M, st, eco0, pr] } = await load(["src/core/merge.js", "src/core/state.js", "src/core/eco.js", "src/core/progress.js"], { storage: { "pocoapoco.v1": oldSave(T), "pocoapoco.side": "en" }, now: T + "T10:00", preview: false });
const cp = (x) => JSON.parse(JSON.stringify(x)), names = {};
const eco = { ...eco0, pay(t, how, acc = 1, n) { const [, lvl, k] = t.split(":"); if (how === "first") { const S = st.state.S; ((S[lvl] = S[lvl] || {}).bests ||= {})[k + ":tap"] = { pct: Math.round(acc * 100), secs: 60, at: T }; } return eco0.pay(t, how, acc, n); } }; // a board that is finished has a score, in every version
st.load(); await eco.needEco(); eco.settle(); st.save(); st.flush(); const base = cp(st.state.S);
let clock = Date.parse(T + "T10:00");
/* What a phone makes of a copy: play on it, with the real rules. */
const phone = (from, play, late = 0) => { st.replace(cp(from), { keep: true }); play(st.state.S); eco.eco(); eco.note(); st.state.S.next.by = st.state.S.savedAt = (clock += 1000) + late; return cp(st.state.S); };
const learn = (id) => (S) => { S.items[id] = { box: 1, due: T, seen: 1, right: 1, wrong: 0, last: T }; }, buy = (id, n) => (S) => { S.eco.carrots -= n; S.eco.inv[id] = (S.eco.inv[id] || 0) + 1; st.save(); };
const v90 = (S) => { const x = cp(S); x.savedAt += 5; for (const k of ["by"]) x.next[k] = base.next.by; return x; }; // v90 keeps S.next as it found it
const go = (a, b, B = base) => M.merge(cp(B), cp(a), cp(b)), pays = (S) => S.eco.carrots - base.eco.carrots;

// The judge's four
{ const A = phone(base, learn("v1-5")), B = phone(base, (S) => { learn("v1-7")(S); eco.pay("wb:c1:4", "first", 1); });
  const { S, ask } = go(B, A); check("a lesson here, a board there: both are in", !ask && S.items["v1-5"] && S.items["v1-7"] && pays(S) === 40 && S.eco.total === base.eco.total + 40, S && pays(S)); }
{ const A = phone(base, () => { eco.pay("wb:c1:4", "first", 1); eco.pay("lesson:grammar", "again"); }), B = phone(base, () => { eco.pay("wb:c1:4", "first", 0.5); eco.pay("wb:c1:5", "first", 1); eco.pay("lesson:grammar", "again"); });
  const x = go(A, B).S, y = go(B, A).S; check("the same board on both phones is paid once", [76, 81].includes(pays(x)) && [76, 81].includes(pays(y)), [pays(x), pays(y)]); check("today's one carrot stays one", x.eco.day.paid["en:lesson:grammar"] === 1);
  const again = go(x, A, base).S || go(x, A, base).ask?.mine; check("bringing them together again adds nothing", go(cp(x), cp(x)).S.eco.carrots === x.eco.carrots && go(A, x, A).S.eco.carrots === x.eco.carrots); void again; }
{ const A = phone(base, (S) => { eco.pay("wb:c1:4", "first", 1); buy("bench", 30)(S); }), B = phone(base, () => eco.pay("wb:c1:5", "first", 1));
  for (const [n, r] of [["A", go(A, B)], ["B", go(B, A)]]) check(`shopping on one, learning on the other (${n} was in the account): the shopping stays, the carrots come`, r.S && r.S.eco.inv.bench === base.eco.inv.bench + 1 && pays(r.S) === 50, r.S && pays(r.S)); }
{ const A = phone(base, buy("bench", 30)), B = phone(base, (S) => { learn("v1-9")(S); eco.pay("wb:c1:5", "first", 1); buy("table", 50)(S); }), { S, ask } = go(A, B);
  check("both went shopping: the person is asked", !S && ask); check("each island is whole", ask.theirs.eco.inv.bench === base.eco.inv.bench + 1 && ask.theirs.eco.inv.table === base.eco.inv.table && ask.mine.eco.inv.table === base.eco.inv.table + 1 && ask.mine.eco.inv.bench === base.eco.inv.bench);
  check("what was learned is in both", !!ask.mine.items["v1-9"] && !!ask.theirs.items["v1-9"]); check("and so are the carrots of learning", pays(ask.theirs) === 10 && pays(ask.mine) === -10, [pays(ask.theirs), pays(ask.mine)]); }
{ // v90 on the other phone, or left open: it names nothing
  const B = v90(phone(base, () => { eco.pay("wb:c1:5", "first", 1); })); delete B.next.did; B.next.pays = base.next.pays; B.next.did = base.next.did;
  const A = phone(base, () => eco.pay("wb:c1:4", "first", 1)); check("v90 played another board today: both are paid", pays(go(B, A).S) === 80, pays(go(B, A).S));
  const C = phone(base, () => eco.pay("wb:c1:5", "first", 1)); check("v90 played the same one: once", pays(go(B, C).S) === 40, pays(go(B, C).S)); }
{ // an old page overwrote newer work: its copy never had it
  const newer = phone(base, (S) => { learn("v1-3")(S); eco.pay("wb:c1:6", "first", 1); buy("table", 10)(S); }), old = v90(phone(base, (S) => { learn("v1-4")(S); eco.pay("wb:c1:7", "first", 1); }));
  for (const [n, r] of [["", go(old, newer, newer).S], [", also when nothing was played here since", M.decide({ base: newer, theirs: old, mine: newer }).S], [", also when nobody knows what it grew from", go(old, newer, null).S]])
    check("an old page wrote over newer work: everything of both is there and nobody is asked" + n, r && r.items["v1-3"] && r.items["v1-4"] && r.eco.inv.table === base.eco.inv.table + 1 && pays(r) === 70, r && pays(r));
  const shop = v90(phone(base, buy("bench", 20))), x = go(shop, newer); check("an old page that went shopping: the person picks", !x.S && x.ask.theirs.eco.inv.bench === base.eco.inv.bench + 1 && x.ask.mine.eco.inv.table === base.eco.inv.table + 1); }
{ // which island is only an earlier moment of the other: nobody has to choose
  const A = phone(base, buy("bench", 10)), B = phone(A, buy("table", 10)), C = phone(A, learn("v1-8")); const r = go(B, C, null).S; check("one phone is two purchases behind: it follows", r && r.eco.inv.table === base.eco.inv.table + 1 && !!r.items["v1-8"]);
  const s = phone(base, (S) => { (S.life ||= {}).shops = { day: T, stock: { x: 1 } }; S.eco.kitchen = { ...S.eco.kitchen, seen: { soup: 1 } }; }), y = go(s, phone(base, (S) => { S.life = { ...S.life, shops: { day: "2026-12-20", stock: {} } }; })); check("the shops' day and what the cookbook has seen make nobody choose", !!y.S); }
// Care: fed on either phone is fed (core/care.js)
{ const H = () => W.POCO_FARM, P = (S, k = "coop") => S.eco.farm.pens[k], hen = (stock, hunger) => (S) => { P(S).stock = stock; P(S).animals.forEach((a) => (a.hunger = hunger)); }, W = globalThis;
  const poor = phone(base, (S) => { S.eco.farm.feed = 40; hen(0, 2)(S); }), fed = phone(poor, (S) => { H().fill(S.eco, "coop"); }), shop = phone(poor, buy("bench", 10));
  for (const [n, r] of [["feeding", go(fed, shop, poor)], ["shopping", go(shop, fed, poor)]]) check(`fed on one phone, shopping on the other (${n} was in the account)`, r.S && P(r.S).stock >= P(fed).stock && r.S.eco.inv.bench === base.eco.inv.bench + 1, r.S && P(r.S));
  const days = (S, n) => { const x = cp(S); H().sync(x.eco, "2026-12-" + (21 + n)); x.next.days.n += n; x.next.days.f = x.eco.farm.date; return x; };
  const gone = phone(days(poor, 3), buy("bench", 10)); check("(the hens died there)", P(gone).animals.length === 0); const back = go(gone, fed, poor).S;
  check("starved on one phone, fed on the other: they live, and nobody mourns them", back && P(back).animals.length === P(poor).animals.length && !back.eco.farm.losses.length && !back.eco.diary.some((x) => /^In memory of/.test(x.en || "")), back && [P(back), back.eco.farm.losses]);
  const pet = (d) => (S) => { S.eco.pets.owned[0].through = d; }, m = go(phone(base, pet("2026-12-23")), phone(base, buy("bench", 10))).S; check("a meal on the other phone counts", m.eco.pets.owned[0].through === "2026-12-23" && m.eco.inv.bench === base.eco.inv.bench + 1);
  const field = phone(base, (S) => { S.eco.crops = { date: T, farms: { milpa: { plots: [{ crop: "corn", grown: 1, dry: 2, wet: null, planted: "2026-12-18" }], sprinkler: 1, since: T } }, harvested: {} }; }), wet = phone(field, (S) => { S.eco.crops.farms.milpa.plots[0].wet = "2026-12-23"; S.eco.crops.farms.milpa.plots[0].dry = 0; }), dead = phone(field, (S) => { S.eco.crops.farms.milpa.plots[0].dead = true; buy("bench", 10)(S); });
  const f = go(wet, dead, field).S?.eco.crops.farms.milpa.plots[0]; check("watered on one phone, withered on the other: it lives", f && !f.dead && f.wet === "2026-12-23" && f.dry === 0, f);
  const pub = (S, k) => { S.life.npc.people.bun = { ...S.life.npc.people.bun, ...k }; }, t = go(phone(base, (S) => pub(S, { points: 55, talked: T })), phone(base, buy("bench", 10))).S; check("an evening with a neighbor on the other phone counts", t.life.npc.people.bun.points === 55 && t.life.npc.people.bun.talked === T); }
// Learning, field by field
{ const A = phone(base, (S) => { S.items["v1-0"] = { ...S.items["v1-0"], seen: 6, right: 5, box: 4, last: T }; S.days[T] = { grammar: { c: 5, n: 6, new: 2 } }; S.a1.bests.tap = { pct: 100, secs: 50, at: T }; S.mem.decks["en:wb:a1:1"].medal = 3; S.trouble.flags.ids = ["ro"]; S.settings.rate = 1; S.level = 3; S.geo.days[T] = 2; }),
    B = phone(base, (S) => { S.items["v1-0"] = { ...S.items["v1-0"], seen: 5, wrong: 2, box: 1, last: "2026-12-20" }; S.days[T] = { speaking: { c: 1, n: 2 } }; S.es.days[T] = { vocab: 1 }; S.a1.bests.tap = { pct: 100, secs: 70, at: T }; S.a1.bests.one = { pct: 50, secs: 9, at: T }; S.trouble.flags.ids.push("fr"); S.settings.name = "Other"; });
  const { S } = go(A, B), i = S.items["v1-0"]; check("a word seen on both: counted together, as the later one left it", i.seen === 7 && i.right === 5 && i.wrong === 2 && i.box === 4 && i.last === T, i);
  check("a day has the lessons of both", S.days[T].grammar && S.days[T].speaking && S.es.days[T].vocab === 1 && S.geo.days[T] === 2); check("the better score, and every score", S.a1.bests.tap.secs === 50 && S.a1.bests.one.pct === 50); check("medals", S.mem.decks["en:wb:a1:1"].medal === 3);
  check("trouble: added in, taken out", S.trouble.flags.ids.join() === "ro,fr", S.trouble.flags.ids); check("a setting changed on each", S.settings.rate === 1 && S.settings.name === "Other" && S.level === 3); check("fields nobody knows", S.somethingNewer.kept === true); }
// Goals: taken on one phone is taken
{ const g = (n, got) => (S) => { S.mission = { friends: 1, en: { d: { date: T, list: [{ id: "ace", goal: 1, pay: 20, n, ...(got ? { done: T, got } : {}) }] } } }; if (got) { S.eco.carrots += 20; S.eco.total += 20; eco.named("goal|en|" + T + "|ace", 20); } }, A = phone(base, g(1, true)), B = phone(base, (S) => { g(1, false)(S); buy("table", 5)(S); });
  const { S } = go(A, B); check("a goal's carrots come once and the goal is taken", S.mission.en.d.list[0].got === true && pays(S) === 15, pays(S)); }
{ const wk = "w2026-12-21", g = (day) => (S) => { S.mission = { friends: 1, en: { w: { start: T, from: T, days: [], list: [{ id: "learn3", goal: 1, pay: 25, n: 1, done: day, got: true }] } } }; S.eco.carrots += 25; S.eco.total += 25; eco.named(`goal|en|${wk}|learn3`, 25); }, x = go(phone(base, g(T)), phone(base, g("2026-12-23"))).S; check("a goal of the week taken on two phones on two days pays once", pays(x) === 25, pays(x));
  st.replace(cp(base), { keep: true }); check("its name is the week's", eco.goalName("w", "learn3") === `goal|en|${wk}|learn3`, eco.goalName("w", "learn3")); eco.named(eco.goalName("w", "learn3"), 25); check("and a name that was paid is known", eco.isPaid(eco.goalName("w", "learn3"))) }
// Many random days on two phones: never more than was earned, never less than either learned
let worst = 0, less = 0, asked = 0; for (let k = 0; k < 300; k++) {
  const all = [], act = (S) => { for (let i = 0; i < 1 + Math.random() * 4; i++) { const n = Math.floor(Math.random() * 6), t = "wb:c1:" + (10 + n); if (Math.random() < 0.6) { if (S.next.pays?.some((x) => x[0] === "first|en:" + t)) continue; const p = eco.pay(t, "first", 1); all.push(["first" + t, p.amount]); } else if (Math.random() < 0.5) { const p = eco.pay("lesson:grammar", "again"); all.push(["again", p.amount]); } else learn("v1-" + (20 + n))(S); } };
  const old = Math.random() < 0.3, A0 = phone(base, act), A = old ? v90({ ...A0, next: { ...A0.next, pays: base.next.pays, did: base.next.did } }) : A0, B = phone(base, act), { S, ask } = go(A, B); if (ask) { asked++; continue; }
  const fair = [...new Map(all).values()].reduce((a, x) => a + Math.max(0, x), 0), got = pays(S); worst = Math.max(worst, got - fair - (all.some((x) => x[0] === "again" && x[1]) ? 1 : 0)); if (!old && got < Math.max(pays(A), pays(B))) less++;
  if (!M.contains(S, { ...A, eco: null }) || !M.contains(S, { ...B, eco: null })) less++;
}
check("300 random pairs: nothing paid twice", worst <= 0, worst); check("nothing learned is lost", !less, less); check("and nobody is asked when only lessons were done", !asked, asked);
// Who is who
const guest = st.newState("x", 1, null); guest.items["v1-0"] = { box: 1, seen: 1, right: 1, wrong: 0, due: T }; guest.savedAt = clock + 1e9; const blank = st.isBlank;
const geo = { ...st.newState("g", 1, null), savedAt: 5, flags: { bests: Object.fromEntries(Array.from({ length: 27 }, (_, i) => ["g" + i, { pct: 90, secs: 9, at: T }])) }, eco: { carrots: 9000, total: 9000 } }, months = { ...cp(guest), items: Object.fromEntries(Array.from({ length: 80 }, (_, i) => ["v1-" + i, { box: 1, seen: 2, right: 1, wrong: 0, due: T }])) };
check("a guest's first minutes never win over an account", M.decide({ theirs: geo, mine: guest, stranger: true, blank }).do === "take" && M.decide({ theirs: geo, mine: guest, stranger: true, blank }).aside === "mine");
const w = M.decide({ theirs: geo, mine: months, stranger: true, blank }); check("months as a guest and an account with something: the person picks", w.do === "ask" && w.whole === true, w); check("best scores and carrots count", M.size(geo) > M.size(months), [M.size(geo), M.size(months)]);
{ // bought here and saved; then an old page, open since before, writes what it has: nothing was done here since, and still it must not just be taken
  const bought = phone(base, buy("bench", 10)), old = v90(phone(base, learn("v1-6"))); old.next.did = base.next.did; old.savedAt = bought.savedAt + 9000; const r = M.decide({ base: [bought, base], theirs: old, mine: bought, blank });
  check("an old page can't undo a purchase that was already saved", r.do === "both" && r.S.eco.inv.bench === base.eco.inv.bench + 1 && !!r.S.items["v1-6"], r.do); }
{ // a page of v90 from before the switch has no S.next at all: that isn't somebody throwing it away
  const mine = phone(base, (S) => { S.next.boards = { en: [{ id: "x" }] }; S.next.learn = { met: { presidents: 1 } }; S.next.half = { en: {}, done: ["a"] }; }); mine.next.pays = []; mine.next.did = 0; /* nothing was paid by name yet: then the old copy looks like one that has everything */ const old = v90(phone(base, learn("v1-6"))); delete old.next; old.savedAt = mine.savedAt + 9000;
  for (const [n, r] of [["", go(old, mine, mine)], [", the other way round", go(mine, old, mine)], [", with nothing to compare", go(old, mine, null)]]) { const S = r.S || r.ask.mine; check("a page from before the switch doesn't take the remake's own things away" + n, S.items["v1-6"] && S.next.boards?.en?.length === 1 && S.next.learn?.met && S.next.half?.done?.length === 1 && S.next.pays?.length === mine.next.pays?.length, Object.keys(S.next)); } }
check("a new account takes what is here", M.decide({ theirs: st.newState("n", 1, null), mine: months, stranger: true, blank }).do === "keep");
const over = { ...st.newState("n", 1, null), next: { epoch: 9 } }; check("started over on another phone: here too, and what was here is kept", (({ do: d, aside }) => d === "take" && aside === "mine")(M.decide({ base, theirs: over, mine: phone(base, learn("v1-2")), blank })));
check("started over here: the account follows", M.decide({ base, theirs: base, mine: over, blank }).do === "keep");
finish();
