/* Unit tests for life/events.js (its core runs in node without the app): the island calendar, full moons, birthdays,
   event missions and the fishing tournament. Run: node life/events_test.js   (exits 1 on any failure) */
"use strict";
const E = require("./events.js");
const M = require("../missions.js");

let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("  FAIL " + msg); } };
const section = (t) => console.log("\n" + t);
const ids = (k, o) => E.on(k, o).map((x) => x.id);
const has = (k, id, o) => ids(k, o).includes(id);

section("Weekly days");
{
  ok(E.weekday("2026-12-19") === 6 && E.weekday("2026-12-18") === 5 && E.weekday("2026-12-20") === 0, "weekday is right for 18-20 Dec 2026");
  ok(has("2026-12-19", "market") && !has("2026-12-18", "market"), "market on Saturday only");
  ok(has("2026-12-18", "fiesta") && !has("2026-12-19", "fiesta"), "fiesta on Friday only");
  ok(has("2026-12-20", "tournament") && !has("2026-12-21", "tournament"), "tournament on Sunday only");
  let n = 0; for (let i = 0; i < 28; i++) if (has(E.addDays("2027-03-01", i), "market")) n++;
  ok(n === 4, "four market days in four weeks");
  const f = E.on("2026-12-18").find((x) => x.id === "fiesta");
  ok(f.islands.join() === "es" && f.from === 18 && f.fireworks[0] === 21, "fiesta: Spanish island, from 6 pm, fireworks at 9 pm");
  ok(E.on("2026-12-19").find((x) => x.id === "market").islands.includes("geo"), "market reaches every village");
}

section("Holidays");
{
  for (const k of ["2026-10-31", "2026-11-01", "2026-11-02"]) ok(has(k, "muertos"), "Día de Muertos on " + k);
  ok(!has("2026-11-03", "muertos") && !has("2026-10-30", "muertos"), "no ofrenda outside 31 Oct to 2 Nov");
  ok(E.on("2026-11-01").find((x) => x.id === "muertos").islands.join() === "es,house", "ofrenda on the Spanish island and in the house");
  ok(has("2026-12-16", "posadas") && has("2026-12-24", "posadas") && !has("2026-12-25", "posadas") && !has("2026-12-15", "posadas"), "posadas 16 to 24 Dec");
  ok(has("2026-12-01", "christmas") && has("2027-01-06", "christmas") && !has("2027-01-07", "christmas") && !has("2026-11-30", "christmas"), "Christmas lights wrap the year: 1 Dec to 6 Jan");
  const t = (k) => E.on(k).find((x) => x.id === "christmas").title[0];
  ok(t("2026-12-24") === "Christmas Eve" && t("2026-12-25") === "Christmas Day" && t("2027-01-06") === "Three Kings' Day", "Christmas titles on the big days");
  ok(!E.on("2026-12-10").find((x) => x.id === "christmas").mission && E.on("2026-12-25").find((x) => x.id === "christmas").mission, "Christmas mission only on the big days");
  ok(has("2026-12-31", "newyear") && !has("2027-01-01", "newyear"), "New Year's Eve starts on 31 Dec");
  ok(has("2027-02-14", "friendship"), "Valentine's Day");
  for (const k of ["2027-07-01", "2027-07-04", "2027-07-14", "2027-09-07", "2027-09-15"]) {
    const x = E.on(k).find((e) => e.id === "nation");
    ok(x && x.islands.join() === "geo" && x.colors.length >= 2, "independence day on Geography Island: " + k);
  }
  ok(has("2027-09-15", "grito") && E.on("2027-09-15").find((x) => x.id === "grito").islands.join() === "es", "El Grito on the Spanish island");
  ok(!has("2027-07-02", "nation"), "no bunting on an ordinary day");
  ok(E.DEFS.every((d) => !/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(JSON.stringify(E.on("2026-12-24").concat(E.on("2026-11-01"))))), "no emojis in event text");
}

section("Times, runs past midnight and fireworks");
{
  const at = (k, h) => E.at(k, h).map((x) => x.id);
  ok(at("2026-12-18", 20).includes("fiesta") && !at("2026-12-18", 17.5).includes("fiesta"), "fiesta starts at 6 pm");
  const fw = E.at("2026-12-18", 21.1).find((x) => x.id === "fiesta");
  ok(fw && fw.fireworksNow, "fireworks at 9 pm on fiesta night");
  ok(!E.at("2026-12-18", 21.5).find((x) => x.id === "fiesta").fireworksNow, "fireworks last a quarter of an hour");
  const ny = E.at("2027-01-01", 0.1).find((x) => x.id === "newyear");
  ok(ny && ny.fireworksNow && ny.key === "2026-12-31", "New Year fireworks just after midnight, on the run that began on the 31st");
  ok(!E.at("2027-01-01", 2.5).some((x) => x.id === "newyear"), "the New Year party ends at 2 am");
  ok(E.at("2027-09-16", 12).some((x) => x.id === "nation") && !E.at("2027-09-17", 1).some((x) => x.id === "nation"), "16 September: Mexico's day runs on from the 15th's evening");
  ok(E.at("2026-12-19", 21.5).map((x) => x.id).join() === "posadas,christmas", "Saturday 21:30 in December: posadas and lights (the market is over)");
  ok(E.forIsland(E.at("2026-12-19", 10), "home").every((x) => x.islands.includes("home")), "forIsland filters by island");
}

section("Full moons and meteor showers");
{
  // Full moons of 2026 (UTC dates). The local night may be the evening before.
  const real = ["2026-01-03", "2026-02-01", "2026-03-03", "2026-04-02", "2026-05-01", "2026-05-31", "2026-06-29", "2026-07-29", "2026-08-28", "2026-09-26", "2026-10-26", "2026-11-24", "2026-12-24"];
  const nights = [];
  for (let i = 0; i < 365; i++) { const k = E.addDays("2026-01-01", i); if (has(k, "fullmoon")) nights.push(k); }
  ok(nights.length === 13, "13 full-moon nights in 2026, got " + nights.length);
  ok(real.every((r) => nights.some((k) => Math.abs((Date.parse(k) - Date.parse(r)) / 864e5) <= 1)), "each real full moon has a night within a day: " + nights.join(" "));
  let gaps = true; for (let i = 1; i < nights.length; i++) { const g = (Date.parse(nights[i]) - Date.parse(nights[i - 1])) / 864e5; if (g < 28 || g > 31) gaps = false; }
  ok(gaps, "full moons are 28 to 31 days apart");
  ok(E.moonAge(Date.parse("2026-12-24T01:28Z")) > 13.5 && E.moonAge(Date.parse("2026-12-24T01:28Z")) < 16, "moon age near 14.8 days at a full moon");
  const m = E.on("2026-08-12").find((x) => x.id === "meteors");
  ok(m && /Perseids/.test(m.title[0]) && /Perseidas/.test(m.title[1]) && m.from === 21, "Perseids on 12 Aug from 9 pm");
  ok(has("2026-12-13", "meteors") && has("2026-12-14", "meteors") && !has("2026-12-15", "meteors"), "Geminids on 13 and 14 Dec");
  ok(new Set(E.on("2026-08-11").concat(E.on("2026-08-12")).filter((x) => x.id === "meteors").map((x) => x.uid)).size === 2, "each meteor night has its own uid");
}

section("Companions' birthdays");
{
  ok(has("2027-04-02", "birthday", { pets: ["bunny"] }), "the bunny's birthday on 2 Apr");
  ok(!has("2027-04-02", "birthday", { pets: ["parrot"] }), "no party for a companion you don't have");
  const b = E.on("2027-06-05", { pets: ["bunny", "parrot"] }).find((x) => x.id === "birthday");
  ok(b && b.pet === "parrot" && b.islands.includes("house") && /parrot/i.test(b.title[0]), "the parrot's party, in the house");
  ok(E.birthdayOf("dragon") === E.birthdayOf("dragon") && /^\d\d-\d\d$/.test(E.birthdayOf("dragon")), "other companions get a steady birthday");
  ok(E.birthdayOf("dragon") !== E.birthdayOf("fox") || E.birthdayOf("cat") !== E.birthdayOf("fox"), "birthdays differ between companions");
}

section("Event missions (learning only)");
{
  const evs = ["lesson", "board", "ace", "best"];
  let all = [];
  for (let i = 0; i < 366; i++) {
    const k = E.addDays("2026-01-01", i);
    for (const side of ["en", "es", "geo"]) { const m = E.missionFor(k, side, { pets: ["bunny", "parrot", "ajo"] }); if (m) all.push([k, side, m]); }
  }
  ok(all.length > 100, "event missions on many days: " + all.length);
  ok(all.every(([, , m]) => evs.includes(m.ev)), "every event mission counts a learning event");
  ok(all.every(([, , m]) => m.pay >= 10 && m.pay <= 40 && m.goal >= 1 && m.goal <= 5), "pay 10-40 carrots, goal 1-5");
  ok(all.every(([, , m]) => m.id.startsWith("ev:") && m.en && m.es && m.tag && m.icon && m.tint), "missions carry id, text, tag, icon and colours");
  ok(all.filter(([, s]) => s === "geo").every(([, , m]) => m.ev !== "lesson"), "Geography gets boards, not lessons");
  const p = E.missionFor("2026-12-19", "geo"), q = E.missionFor("2026-12-19", "es");
  ok(!p || p.id !== "ev:posadas", "no posadas mission on the Geography side");
  ok(q && q.id === "ev:posadas", "posadas mission on the Spanish side on 19 Dec");
  ok(E.missionFor("2026-12-20", "en").id === "ev:tournament", "Sunday's tournament gives a mission on every side (it's at home)");
  // through missions.js: an extra lands as a fourth daily mission and still pays only from learning
  const c = { side: "es", day: "2026-12-19", due: 0, kept: false, heavy: false, light: true, hold: false, canLearn: true, learned: 0, canMedal: false, rod: false, spare: false, usable: false, friends: null, account: false,
    learnedToday: 0, learnedSince: () => 0, keptSince: () => 0, activeSince: () => 0, medals: () => ({}), medalsUp: () => 0, extras: [q] };
  const st = {}, s = M.ensure(st, c, () => 0);
  const x = s.d.list.find((m) => m.extra);
  ok(x && x.id === "ev:posadas" && s.d.list.length === 4, "missions.js adds the event mission to the day");
  M.ensure(st, c, () => 0);
  ok(st.es.d.list.filter((m) => m.extra).length === 1, "only once");
  const st2 = {}; M.ensure(st2, Object.assign({}, c, { extras: [] }), () => 0);
  M.ensure(st2, c, () => 0);
  ok(st2.es.d.list.filter((m) => m.extra).length === 1, "added later in the day when the event was not known at midnight");
  ok(M.extra({ id: "ev:x", ev: "fish", pay: 500 }).ev === "lesson" && M.extra({ id: "ev:x", ev: "fish", pay: 500 }).pay === 40, "extra() forces a learning event and caps the pay");
  for (let i = 0; i < x.goal; i++) M.note(st, "es", x.ev, "2026-12-19");
  const eco = { carrots: 0 };
  ok(M.claim(st, c, "d", x.id, eco) === x.pay && eco.carrots === x.pay, "claimed after the lessons are done");
}

section("Fishing tournament");
{
  const k = "2026-12-20", f = { id: "snapper", rarity: "rare" };
  ok(E.fishSize(k, f, 0) === E.fishSize(k, f, 0), "fish sizes are steady for the same catch");
  ok(E.fishSize(k, f, 0) >= 38 && E.fishSize(k, f, 0) <= 68, "a rare fish is 38-68 cm");
  let diff = false; for (let i = 1; i < 6; i++) if (E.fishSize(k, f, i) !== E.fishSize(k, f, 0)) diff = true;
  ok(diff, "later catches differ");
  const r = E.rivals(k);
  ok(r.length === 3 && r.every((x) => x.cm >= 30 && x.cm <= 72), "three rivals, 30-72 cm");
  ok(JSON.stringify(E.rivals(k)) === JSON.stringify(r) && JSON.stringify(E.rivals("2026-12-27")) !== JSON.stringify(r), "rivals change by the week, not by the reload");
  ok(E.standings(k, []).rank === 0, "no catch, no rank");
  const top = Math.max(...r.map((x) => x.cm));
  ok(E.standings(k, [{ id: "a", cm: top }]).rank === 1, "a tie with the leader goes to you");
  ok(E.standings(k, [{ id: "a", cm: 1 }, { id: "b", cm: 200 }]).best.id === "b", "your biggest fish counts");
  ok(E.standings(k, [{ id: "a", cm: 1 }]).rank === 4, "a tiny fish is fourth");
  const tour = { date: k, catches: [] };
  ok(E.observe(tour, { cod: 2 }, k, []).length === 0 && tour.base.cod === 2, "the first look only sets the baseline");
  const got = E.observe(tour, { cod: 4, eel: 1 }, k, [{ id: "eel", rarity: "epic" }]);
  ok(got.length === 3 && tour.catches.length === 3, "new catches are the difference");
  ok(got.find((x) => x.id === "eel").cm >= 52, "an epic eel is big");
  ok(E.observe(tour, { cod: 4, eel: 1 }, k, []).length === 0, "nothing new, nothing counted");
  ok(E.observe(tour, { cod: 3, eel: 1 }, k, []).length === 0, "selling a fish never counts as a catch");
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
