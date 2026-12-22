/* A made-up save with something in every corner v90 has. oldSave("2026-12-21") -> S. Nobody's real progress. */
const D = 86400000;
export const day = (t, n) => new Date(Date.parse(t) + n * D).toISOString().slice(0, 10);
export function oldSave(t) {
  const d = (n) => day(t, n), item = (box, due, n = 3) => ({ box, due: d(due), seen: n + 1, right: n, wrong: 1, last: d(-2) }), done = { c: 5, n: 6, new: 3 };
  const skill = (ptr, load) => ({ ptr, load, good: 1, hist: [0.8, 1] });
  const skills = () => ({ vocab: skill(40, 5), grammar: skill(12, 5), reading: skill(3, 1), speaking: skill(8, 3), translate: skill(2, 1) });
  const three = { grammar: done, translate: { c: 1, n: 1, new: 1 }, speaking: done }, sc = (pct, secs = 60) => ({ pct, secs, at: d(-3) });
  return {
    v: 1, started: d(-40), level: 2, savedAt: Date.parse(d(0)) - 3600000, revSeen: 3,
    settings: { name: "Test", es: true, sound: true, buzz: false, every: 2, from: 8, to: 20, times: ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"], rate: 0.85, voice: "Some Voice", voiceEs: "Otra Voz", island: false, islandGeo: false, islandEs: true, weather: false, remindersSet: true, gameMusic: true, answerSounds: false },
    skills: skills(), items: { "v1-0": item(3, 4), "v1-1": item(1, -1), "g1-0-0": item(2, -1), "g1-0-1": item(4, 9), "g1-1-0": item(0, 0), "s1-0": item(2, -2), "t1-0": item(1, 2), tp0: item(2, 5), "r1-0": item(1, -9), "ev1-0": item(3, 3), "eg1-0-0": item(2, -1), "es1-0": item(1, -1), etp0: item(1, 1) },
    days: { [d(-3)]: three, [d(-2)]: three, [d(-1)]: { grammar: done, vocab: done } }, sorted: { b1: 3 }, para: { p1: { best: 80 } },
    wbLevel: "a2", wbNum: { b2: 3 }, a1: { bests: { tap: sc(100, 80), "one:hard": sc(70) }, hard: true }, a2: { bests: {}, hard: false }, b2: { bests: { tap: sc(88), "3:tap": sc(92), "3:type": sc(60) } }, c1: { bests: { tap: sc(75) } },
    es: { started: d(-20), level: 3, skills: skills(), days: { [d(-1)]: three }, sorted: {}, para: {}, wbLevel: "b1", wbNum: { b1: 7 }, b1: { bests: { tap: sc(90) } }, "b1-7": { bests: { tap: sc(95), one: sc(80) }, hard: true } },
    pres: { items: { pr1: item(4, 6), pr2: item(1, -1), pr16: item(0, 0) }, best: { "1-12": sc(100, 140), "13-24:hard": sc(80), type: sc(64, 300), rand: sc(90) }, hard: false },
    flags: { group: "eu", look: "lk2", hard: true, bests: { "eu:one": sc(96), "eu:tap": sc(100), "as1:type:hard": sc(70), "lk1:one": sc(85) } },
    caps: { groups: [1, 3], hard: true, bests: { "1-50": sc(72, 400), "1-10+21-30": sc(90), map: sc(66), "map:1-10:hard": sc(80) } }, capsEu: { bests: { "1-23": sc(81) } }, capsAf: { groups: [2], bests: { "19-36": sc(55) } },
    geo: { days: { [d(-5)]: 2, [d(-1)]: 4 } }, trouble: { flags: { ids: ["ro", "td"], run: { ro: 2 } }, pres: { ids: ["pr8"], run: {} } },
    mem: { v: 1, items: { "we:a1:1:apple": { s: 12.5, t: d(-4), l: 1, n: 4 }, "f:fr": { s: 30, t: d(-9), l: 0, n: 5 }, pr1: { s: 5, t: d(-2), l: 0, n: 3 } },
      decks: { "en:wb:a1:1": { side: "en", medal: 2, wob: 0, checks: 3, learned: d(-30), last: d(-6), next: d(20) }, "geo:pres:1-12": { side: "geo", medal: 1, wob: 1, checks: 1, learned: d(-12), last: d(-4), next: d(2) } },
      sides: { en: { budget: 5, days: { [d(-1)]: { act: 1, kept: 1 } }, ach: { "k:7": d(-10) }, spi: 6, pb: 2, quick: 1, comeback: 0, bestKeep: 9 }, geo: { budget: 10, days: {}, ach: {}, spi: 5, pb: 0, quick: 0, comeback: 0, bestKeep: 1 } } },
    mission: { friends: 1, en: { d: { date: d(-1), list: [{ id: "lessons", goal: 3, pay: 15, n: 3, ev: "lesson", done: d(-1), got: true }] }, w: { start: d(-30), from: d(-30), days: [d(-30)], list: [] } } },
    eco: {
      carrots: 845, total: 2310, inv: { coop: 1, chicken: 2, egg: 4, rod: 1, bowl: 1, bench: 2, tomato: 5, honey: 1, bed: 1, floorlamp: 1, table: 1, rug: 1, dish_salsa: 1, hat_sun: 1, farm_salsa: 1 },
      placed: [{ uid: "p1", id: "bench", x: 2, z: 1.5, rot: 0.5 }], indoor: [{ uid: "quilt", id: "bed", x: -3, z: -2, rot: 0 }], wall: "wall_mint", floor: null, diary: [{ id: "bench", date: d(-6), en: "We sat.", es: "Nos sentamos." }], fish: { goby: 3, koi: 1 },
      wear: { player: { hat: "hat_sun" }, pet: { neck: "bow" } }, coop: { eggs: [], chickens: [{ color: "white", born: d(-20) }, { color: "gold", born: d(-9) }] }, land: { size: 3 }, day: { date: d(-1), earned: 60, runs: { "en:lesson:grammar": 2 }, paid: { "en:wb:a1:1": 1 } },
      pets: { starter: "bunny", owned: [{ id: "bunny", through: d(1), lastMeal: d(-1) }, { id: "kitten", through: d(2) }], active: "bunny", stones: 1 }
    },
    life: { npc: { people: { bun: { met: d(-9), points: 45, talked: d(-1), gifted: null, recent: ["o1"], likes: ["honey"], request: null, done: null, unlocked: ["photo"] } }, mail: [{ from: "bun", date: d(-3), read: true }], discounts: { bun: 10 } },
      quests: { v: 1, day: d(-1), sides: { en: { list: [] } }, count: { en: 7 } }, collect: { bag: { "beach:conch": 1 }, found: { "beach:conch": d(-4) }, donated: { "beach:olive": d(-3) }, pieces: { trex: [0, 2] }, rewards: {} },
      social: { v: 1, album: [], stats: { fives: 4 } }, events: { seen: { market: d(-9) }, cups: [{ date: d(-8), place: 1 }] }, geoLearn: { flag: {}, quiz: { streak: 1, best: 6, rounds: 2 }, who: { best: 4, rounds: 1 }, tour: { best: 2, rounds: 1 }, seen: { france: 1 }, globe: { spins: 3 } }, nameIt: { seen: { tree: 1 }, right: { tree: 2 }, rounds: 1 } },
    somethingNewer: { kept: true } // a field no version here knows: it must survive too
  };
}
/* Every path of `was` that `now` lost or changed: { lost: [...], changed: [[path, was, now], ...] } */
export function compare(was, now, at = "", out = { lost: [], changed: [] }) {
  if (was && typeof was === "object") {
    if (!now || typeof now !== "object" || Array.isArray(was) !== Array.isArray(now)) { out.lost.push(at); return out; }
    for (const k of Object.keys(was)) if (k in now) compare(was[k], now[k], at ? at + "." + k : k, out); else out.lost.push(at ? at + "." + k : k);
  } else if (was !== now) out.changed.push([at, was, now]);
  return out;
}
