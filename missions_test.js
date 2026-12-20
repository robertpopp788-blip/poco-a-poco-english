/* Unit tests for missions.js (its core runs in node without the app): picking, progress, refresh and claims.
   Run: node missions_test.js   (exits 1 on any failure) */
"use strict";
const M = require("./missions.js");

let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log("  FAIL " + msg); } };
const section = (t) => console.log("\n" + t);
const D0 = "2026-12-14"; // a Monday
const day = (n) => M.addD(D0, n);

// A context like the app builds: the person's state as plain values and functions.
function ctx(o) {
  o = o || {};
  const c = {
    side: "en", day: D0, due: 0, kept: false, heavy: false, light: true, hold: false, canLearn: true, learned: 0, canMedal: false,
    rod: false, spare: false, usable: false, friends: null, account: false,
    learnedToday: 0, learnedSince: () => 0, keptSince: () => 0, activeSince: (from, days) => (days || []).length, medals: () => ({}), medalsUp: () => 0
  };
  return Object.assign(c, o);
}
const ids = (list) => list.map((m) => m.id || m);
const rng0 = () => 0, rng9 = () => 0.99;

section("Weeks start on Monday");
{
  ok(M.weekStart("2026-12-14") === "2026-12-14", "a Monday is its own week start");
  ok(M.weekStart("2026-12-20") === "2026-12-14", "Sunday belongs to the week that began on Monday");
  ok(M.weekStart("2026-12-21") === "2026-12-21", "the next Monday starts a new week");
  ok(M.weekStart("2027-01-01") === "2026-12-28", "weeks cross the new year");
}

section("Daily picks follow the review/learn balance");
{
  const due = M.pickDaily(ctx({ due: 3, light: false }), rng0);
  ok(due[0] === "checks", `checks due come first: ${due}`);
  ok(due.length === 3, "three a day");
  const heavy = M.pickDaily(ctx({ due: 6, heavy: true, light: false }), rng0);
  ok(heavy[0] === "checks" && !heavy.includes("learn"), `over budget: clear the checks, nothing new (${heavy})`);
  const light = M.pickDaily(ctx({ due: 1, light: true }), rng0);
  ok(light[0] === "checks" && light[1] === "learn", `light day: checks then something new (${light})`);
  const kept = M.pickDaily(ctx({ due: 2, kept: true }), rng0);
  ok(!kept.includes("checks"), "checks already cleared today: not offered");
  const none = M.pickDaily(ctx({ due: 0 }), rng0);
  ok(none[0] === "learn" && !none.includes("checks"), `nothing due: learn something new first (${none})`);
  const hold = M.pickDaily(ctx({ due: 0, hold: true }), rng0);
  ok(!hold.includes("learn"), "three heavy days in a row: hold off on new sets");
  const nothing = M.pickDaily(ctx({ canLearn: false }), rng0);
  ok(!nothing.includes("learn") && nothing.length === 3, `nothing left to learn: ${nothing}`);
  ok(new Set(M.pickDaily(ctx({ due: 2 }), Math.random)).size === 3, "no mission twice");
}

section("Island missions only when they can be done");
{
  const bare = M.pickDaily(ctx({ account: true, friends: null }), rng0);
  ok(!bare.some((id) => ["fish", "place", "use", "visit", "friend"].includes(id)), `no rod, no spare items, friends unknown: learning only (${bare})`);
  ok(!M.pickDaily(ctx({ rod: false, spare: true }), rng0).includes("fish"), "no fishing without a rod");
  ok(M.pickDaily(ctx({ rod: true }), rng0).includes("fish"), "with the rod: fishing");
  const lonely = M.pickDaily(ctx({ friends: 0, account: true }), rng0);
  ok(lonely.includes("friend") && !lonely.includes("visit"), `no friends yet: add a friend, not visit (${lonely})`);
  ok(!M.pickDaily(ctx({ friends: 0, account: false }), rng0).includes("friend"), "no account: no friend missions");
  const social = M.pickDaily(ctx({ friends: 2, account: true }), rng0);
  ok(social.includes("visit") && !social.includes("friend"), `with friends: visit (${social})`);
  const all = M.pickDaily(ctx({ rod: true, spare: true, usable: true, friends: 1, account: true }), rng9);
  ok(all.filter((id) => ["fish", "place", "use", "visit"].includes(id)).length === 1, `one island mission a day (${all})`);
  ok(M.pickDaily(ctx({ usable: true }), rng0).includes("use"), "something placed the companion can use: companion mission");
}

section("Weekly picks");
{
  const fresh = M.pickWeekly(ctx({ learned: 0 }), rng0);
  ok(fresh[0] === "days5" && fresh.length === 3, `nothing learned yet: practice days (${fresh})`);
  const vet = M.pickWeekly(ctx({ learned: 4, canMedal: true }), rng9);
  ok(vet[0] === "keep5" && vet.includes("medal"), `learned sets: keep up and move up a medal (${vet})`);
  const heavy = M.pickWeekly(ctx({ learned: 4, heavy: true }), rng9);
  ok(!heavy.includes("learn2") || heavy.indexOf("learn2") > heavy.indexOf("lots"), `over budget: new sets only as a last resort (${heavy})`);
  ok(M.pickWeekly(ctx({ rod: true, learned: 1 }), () => 0.1).includes("fish5"), "with the rod, sometimes a fishing week");
  ok(new Set(M.pickWeekly(ctx({ learned: 1, canMedal: true, rod: true }), Math.random)).size === 3, "no weekly mission twice");
}

section("Rewards are in range");
{
  const c = ctx({ due: 3, heavy: true, rod: true, spare: true, usable: true, friends: 0, account: true, learned: 2, canMedal: true });
  Object.keys(M.DEFS).forEach((id) => {
    const m = M.make(id, c), D = M.DEFS[id];
    if (D.t === "d") ok(m.pay >= 10 && m.pay <= 40, `${id}: daily pay ${m.pay} in 10-40`);
    else ok(m.pay >= 50 && m.pay <= 120, `${id}: weekly pay ${m.pay} in 50-120`);
  });
  ok(M.make("lots", ctx({ side: "geo" })).goal === 8 && M.make("lots", ctx({ side: "es" })).goal === 12, "a big week: 8 boards on Geography, 12 lessons on a language side");
  ok(M.make("lessons", ctx({ side: "geo" })).ev === "board" && M.make("lessons", ctx({ side: "en" })).ev === "lesson", "Geography counts boards, the language sides count lessons");
}

section("Progress from events");
{
  const st = {}, c = ctx({ rod: true });
  const s = M.ensure(st, c, rng0);
  ok(s.d.list.length === 3 && s.w.list.length === 3, "three today, three this week");
  const lessons = s.d.list.find((m) => m.id === "lessons");
  ok(!!lessons, "a lessons mission");
  let done = M.note(st, "en", "lesson", D0);
  ok(lessons.n === 1 && !lessons.done && !done.length && done.changed, "one lesson: 1/2");
  done = M.note(st, "en", "lesson", D0);
  ok(lessons.n === 2 && lessons.done === D0 && done.includes(lessons), "two lessons: done");
  M.note(st, "en", "lesson", D0);
  ok(lessons.n === 2, "progress stops at the goal");
  ok(M.note(st, "geo", "lesson", D0).length === 0 && lessons.n === 2, "another side's events don't count here");
  ok(s.w.days.includes(D0), "a lesson marks a practice day this week");
  const fishD = s.d.list.find((m) => m.id === "fish");
  ok(fishD && M.note(st, "en", "fish", D0).includes(fishD), "a fish finishes the fishing mission");
  ok(!M.note(st, "en", "place", D0).changed, "an event with no mission changes nothing");
}

section("Progress read from memory.js state");
{
  const st = {};
  let c = ctx({ due: 2, light: false });
  const s = M.ensure(st, c, rng0);
  const checks = s.d.list.find((m) => m.id === "checks");
  ok(M.progress(checks, c, s.d) === 0, "checks not cleared: 0/1");
  c = ctx({ due: 0, kept: true });
  ok(M.progress(checks, c, s.d) === 1 && checks.done === D0, "checks cleared: done");
  c = ctx({ kept: false });
  ok(M.progress(checks, c, s.d) === 1, "never goes back once done");

  const st2 = {}, c2 = ctx({ learnedToday: 1 });
  const s2 = M.ensure(st2, c2, rng0), learn = s2.d.list.find((m) => m.id === "learn");
  ok(learn && learn.b === 1, "learn: counts from the decks already learned today");
  ok(M.progress(learn, ctx({ learnedToday: 1 }), s2.d) === 0, "nothing new yet");
  ok(M.progress(learn, ctx({ learnedToday: 2 }), s2.d) === 1, "a new deck to Learned: done");

  const st3 = {}, c3 = ctx({ learned: 3, canMedal: true, medals: () => ({ a: 1, b: 2 }) });
  const s3 = M.ensure(st3, c3, rng9), medal = s3.w.list.find((m) => m.id === "medal");
  ok(medal && medal.mb.a === 1 && medal.mb.b === 2, "medal: remembers the medals at the start");
  ok(M.progress(medal, ctx({ medalsUp: (b) => (b.a === 1 ? 1 : 0) }), s3.w) === 1, "one set moved up: done");
  const keep = s3.w.list.find((m) => m.id === "keep5");
  ok(M.progress(keep, ctx({ keptSince: (from) => (from === D0 ? 3 : 0) }), s3.w) === 3, "keep5 counts kept days since the week's missions came");
}

section("Refresh at midnight and on Monday");
{
  const st = {};
  const s = M.ensure(st, ctx({ rod: true }), rng0);
  const fishD = s.d.list.find((m) => m.id === "fish");
  M.note(st, "en", "fish", D0);
  ok(fishD.done, "done today");
  const w0 = s.w;
  M.ensure(st, ctx({ day: day(1) }), rng0);
  ok(st.en.d.date === day(1) && !st.en.d.list.some((m) => m.done), "next day: a fresh daily list (yesterday's unclaimed reward is gone)");
  ok(st.en.w === w0, "same week: the weekly list stays");
  M.ensure(st, ctx({ day: day(6) }), rng0);
  ok(st.en.w === w0, "Sunday: still the same week");
  M.ensure(st, ctx({ day: day(7) }), rng0);
  ok(st.en.w !== w0 && st.en.w.start === day(7), "Monday: new weekly missions");
  ok(M.note(st, "en", "fish", day(6)).length === 0, "an event dated before the refresh doesn't touch the new lists");
  M.ensure(st, ctx({ side: "geo", day: day(7) }), rng0);
  ok(!!st.geo && !!st.en, "each side keeps its own missions");
}

section("Claims");
{
  const st = {}, c = ctx({ rod: true }), eco = { carrots: 5, total: 50, day: { earned: 150 } };
  const s = M.ensure(st, c, rng0);
  ok(M.claim(st, c, "d", "fish", eco) === 0 && eco.carrots === 5, "not done yet: nothing to claim");
  M.note(st, "en", "fish", D0);
  ok(M.status(st, c).ready === 1, "one reward ready");
  const paid = M.claim(st, c, "d", "fish", eco);
  ok(paid === 10 && eco.carrots === 15 && eco.total === 60, `claimed: +${paid} into the wallet and lifetime total`);
  ok(eco.day.earned === 150, "outside the daily lesson cap (a capped day still pays)");
  ok(M.claim(st, c, "d", "fish", eco) === 0 && eco.carrots === 15, "a mission pays once");
  ok(M.status(st, c).ready === 0, "no rewards left");
  ok(s.d.list.find((m) => m.id === "fish").got, "marked claimed");

  // Unclaimed but done: claimable all day, gone after midnight.
  const st2 = {}, eco2 = { carrots: 0, total: 0 };
  M.ensure(st2, ctx({ rod: true }), rng0);
  M.note(st2, "en", "fish", D0);
  ok(M.status(st2, ctx({ rod: true, day: D0 })).ready === 1, "still claimable later the same day");
  ok(M.claim(st2, ctx({ day: day(1) }), "d", "fish", eco2) === 0, "after midnight the old daily reward can't be claimed");

  // Weekly claim, derived progress.
  const st3 = {}, eco3 = { carrots: 0, total: 0 };
  const s3 = M.ensure(st3, ctx({ learned: 0 }), rng0);
  ok(s3.w.list[0].id === "days5", "practice-days week");
  const c3 = ctx({ day: day(4), activeSince: () => 5 });
  ok(M.claim(st3, c3, "w", "days5", eco3) === 80 && eco3.carrots === 80, "5 practice days: +80 on Friday");
  ok(M.status(st3, ctx({ day: day(5) })).w.find((x) => x.m.id === "days5").m.got, "claimed stays claimed for the week");
}

section("Picks are the same all day");
{
  const a = {}, b = {};
  M.ensure(a, ctx({ rod: true, spare: true, usable: true, friends: 2, account: true }));
  M.ensure(b, ctx({ rod: true, spare: true, usable: true, friends: 2, account: true }));
  ok(ids(a.en.d.list).join() === ids(b.en.d.list).join(), "seeded by side and date");
}

section("Farm harvests");
{
  ok(!M.pickDaily(ctx({ crops: false }), rng0).includes("harvest"), "nothing growing: no harvest mission");
  ok(M.pickDaily(ctx({ crops: true }), rng0).includes("harvest"), "something growing: a harvest mission");
  ok(M.pickWeekly(ctx({ crops: true, learned: 1 }), () => 0.1).includes("harvest5"), "something growing: sometimes a harvest week");
  ok(!M.pickWeekly(ctx({ crops: true, rod: true, learned: 1 }), () => 0.1).includes("harvest5"), "never a fishing week and a harvest week together");
  const st = {};
  M.ensure(st, ctx({ crops: true }));
  const h = st.en.d.list.find((m) => m.id === "harvest");
  ok(h && h.pay === 10 && M.note(st, "en", "harvest", D0).includes(h), "a harvest finishes the harvest mission");
}

section("Taxes");
{
  ok(!M.pickDaily(ctx({}), rng0).includes("taxes"), "no bill: no tax mission");
  ok(M.pickDaily(ctx({ taxDue: true }), rng0).includes("taxes"), "a bill to pay on time: a tax mission");
  const st = {};
  M.ensure(st, ctx({ taxDue: true }));
  const m = st.en.d.list.find((x) => x.id === "taxes");
  ok(m && m.pay === 10 && M.note(st, "en", "tax", D0).includes(m), "paying the bill finishes it");
}

section("Treat your crew");
{
  ok(!M.pickDaily(ctx({}), rng0).includes("outing"), "no tavern: no outing mission");
  ok(M.pickDaily(ctx({ tavern: true }), rng0).includes("outing"), "a tavern and a crew: treat them");
  const st = {};
  M.ensure(st, ctx({ tavern: true }));
  const m = st.en.d.list.find((x) => x.id === "outing");
  ok(m && m.pay === 10 && M.note(st, "en", "outing", D0).includes(m), "a night out finishes it");
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
