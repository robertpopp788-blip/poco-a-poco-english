/* The islands' people without a page: who they are, every line they say, favours, friendship, events and the album, on an old save. */
import { readFileSync, existsSync } from "node:fs";
import { load, check, finish } from "./lib.mjs";
import { oldSave, compare } from "./old-save.mjs";
const T = "2026-12-21", text = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const cast = JSON.parse(text("src/world/actors/cast.json")), reg = text("src/story/register.js"), names = [...reg.matchAll(/const (?:PEOPLE|PETS) = "([^"]+)"/g)].flatMap((m) => m[1].split(" "));
const files = { en: text("src/story/lines/en.js"), es: text("src/story/lines/es.js"), geo: text("src/story/lines/geo.js"), common: text("src/story/lines/common.js") };

for (const side of ["en", "es", "geo"]) {
  const S0 = oldSave(T), { mods: [{ default: app }, P, L, V, H, Q, E, Talk, , State], close } = await load(["src/core/app.js", "src/story/people.js", "src/story/script.js", "src/story/voice.js", "src/story/hearts.js", "src/story/quests.js", "src/story/events.js", "src/story/talk.js", "src/story/album.js", "src/core/state.js"],
    { storage: { "pocoapoco.next.v1": S0, "pocoapoco.next.side": side, "pocoapoco.next.me": "girl", "pocoapoco.next.copied": "1" }, now: T + "T10:30:00", globals: { document: undefined, getComputedStyle: undefined, matchMedia: () => ({ matches: true }), location: { search: "" } } });
  State.load(); await app.content.load(side); check(side + ": the save is open", !!app.S); if (!app.S) { close(); continue; }
  const before = JSON.parse(JSON.stringify(app.S));

  if (side === "en") { // once is enough
    check("everybody has a model, and the list in register.js is the cast's", names.every((n) => cast[n]) && Object.keys(cast).filter((n) => !/^wear_|^(girl|boy)$/.test(n) && !cast[n].wear).every((n) => names.includes(n) || cast[n].h === undefined), names.filter((n) => !cast[n]));
    check("nobody costs more than 4,000 triangles", Object.values(cast).every((c) => c.tris <= 4000));
    check("fifteen companions", names.filter((n) => cast[n].pet).length >= 15, names.filter((n) => cast[n].pet).length);
    const ids = P.PEOPLE.map((p) => p.id); check("every id once", new Set(ids).size === ids.length);
    check("v90's ids are all here", ["hazel", "gus", "mabel", "pip", "lupita", "rosa", "valeria", "chuy", "marco", "ines", "owl_curator"].every((id) => ids.includes(id)));
    check("a guide on each side, and never the model of a companion", ["en", "es", "geo"].every((s) => P.guideOf(s) && !cast[P.guideOf(s).model].pet));
    check("everybody has a portrait", P.PEOPLE.every((p) => existsSync(new URL("../" + P.PORTRAIT(p.id), import.meta.url))));
    const real = JSON.parse(text("src/world/places/layout/es.json")).spots; check("Spanish spots exist", P.ofSide("es").every((p) => Object.values(p.day).flat().every((x) => x.spot === "guide" || real[x.spot])), P.ofSide("es").flatMap((p) => Object.values(p.day).flat()).filter((x) => x.spot !== "guide" && !real[x.spot]));
    check("Geography is no language lesson: not one marked word, no \"how do you say\"", !/\*[^*]+\*|how do you say hello|where are you from|are you hungry|do you like (spicy|museums)/i.test(files.geo.split("`")[1])); const talks = [...files.geo.split("`")[1].matchAll(/^1: (.+)$/gm)].map((m) => m[1]); check("Geography: 130 conversations, each of them once", talks.length >= 130 && new Set(talks).size === talks.length, talks.length);
    for (const [s, f] of Object.entries(files)) {
      const body = f.replace(/^\/\*[\s\S]*?\*\//, ""); check(s + ": no emoji", !/\p{Extended_Pictographic}/u.test(body)); check(s + ": every brace is closed", (body.match(/{/g) || []).length === (body.match(/}/g) || []).length);
      check(s + ": the girl's and boy's Spanish has two sides", [...body.matchAll(/\{([^{}]*\|[^{}]*)\}/g)].every((m) => m[1].split("|").length === 2));
      if (s === "en" || s === "es") for (const l of body.split("\n").filter((x) => /^(>|[a-z0-9]+:)/.test(x.trim()))) { const parts = l.split(" >> "); check(`${s}: both languages: ${l.slice(0, 60)}`, parts.every((x) => x.includes(" | ")), l); }
    }
  }

  /* Everybody can hold a conversation to its end, whatever is picked. */
  await Talk.ready(side); const folk = P.ofSide(side); let beats = 0;
  for (const p of folk) { // several days in a row: always another conversation, until all of them have been
    const many = side === "geo" ? L.parse(files.geo.split("`")[1])[p.id].chats.length : 6, six = Array.from({ length: many }, () => V.chat(p.id)?.key), again = V.chat(p.id)?.key; check(`${p.id}: ${side === "geo" ? "eleven" : "six"} conversations before one comes back`, many >= (side === "geo" ? 11 : 6) && new Set(six).size === many && six[0] && six.includes(again), six);
    const own = files[side].split(/^@/m).find((x) => x.startsWith(p.id)) || ""; check(`${p.id} has secrets nobody else has`, /^h4:/m.test(own) && /^h8:/m.test(own));
  }
  for (const p of folk) for (const hour of [9, 15, 20]) for (let run = 0; run < 3; run++) {
    let b = Talk.open(p.id, { hour }), n = 0, r = run + hour;
    while (b && n++ < 60) {
      beats++; const say = b.say; if (!say?.main || /undefined|\{|\}|null/.test(say.main + say.help)) { check(`${p.id} says a whole line`, false, say); break; }
      if (side === "geo" && /\*/.test(say.main + b.picks.map((x) => x.say.main))) check("Geography: no word is marked as vocabulary", false, say);
      if (side === "geo" && say.help) check("Geography is in English only", false, say);
      if (b.picks.filter((x) => !x.off).some((x) => !(x.say.main || x.card) || /undefined|\{|\}/.test(x.say.main))) { check(`${p.id}: every answer has words`, false, b.picks.map((x) => x.say)); break; }
      const live = b.picks.filter((x) => !x.off), bye = live.find((x) => x.bye); r = (r * 7 + 3) % 1009;
      const go = b.next && (!live.length || r % 2) ? b.next : n > 25 && bye ? bye.run : live[r % live.length]?.run || b.next; if (!go) { check(`${p.id}: there is a way on`, false, b); break; }
      const x = go(); b = x?.retry ? b : x;
    }
    check(`${p.id}: the conversation ends`, n < 60, n);
  }
  check(`${side}: ${beats} beats were good`, beats > 200, beats);
  if (side === "es") for (const [id, picks, said] of [["es_elote", ["En vaso", "Sin chile"], "En vaso, sin chile. ¡Provechito!"], ["es_tamal", ["De dulce"], "De dulce. ¡Cuidado, está calientito! ¡Provechito!"]]) { // the carts of v90: made as she asks, free
    const was = JSON.stringify(app.S.eco); let b = Talk.open(id), n = 0; while (b && !b.picks.some((x) => x.icon === "pot") && n++ < 9) b = (b.next || b.picks.find((x) => !x.off && !x.bye).run)();
    b = b?.picks.find((x) => x.icon === "pot")?.run(); for (const k of picks) b = b?.picks.find((x) => x.say.main === k)?.run(); check(`${id}: made the way she asks`, b?.say.main === said && !b.picks.some((x) => x.icon === "pot"), b?.say); check(`${id}: a taste costs nothing and gives nothing`, JSON.stringify(app.S.eco) === was);
  }
  check(`${side}: everybody was met`, folk.every((p) => H.met(p.id)));

  /* Levels: at level 1 the first small talk is a level 1 one. */
  if (side !== "geo") { check("bands", [1, 2, 3, 4, 5, 6].map(L.band).join("") === "112233"); for (const p of folk.filter((x) => !x.guide)) check(`${p.id} has talk for all three levels`, [1, 2, 3].every((lv) => L.parse(files[side].split("`")[1])[p.id]?.chats.some((c) => c.lv === lv))); }

  /* Favours: the same ones all day, somebody who asks, a pay once. */
  if (Q.ready()) {
    const a = Q.today(), again = Q.today(); check(side + ": three to five favors", a.length >= 3 && a.length <= 5, a.length); check(side + ": the same ones all day", JSON.stringify(a) === JSON.stringify(again));
    const open = a.find((q) => q.state === "new"); if (open) {
      const was = app.S.eco.carrots, h = H.look(open.npc)?.points || 0; let r, k = 0; while (!r?.last && k++ < 5) { const q = Q.ask(open.q), it = q.options; check("the answer is among the options", it.length >= 2); r = Q.answer(open.q, it[0], "tap"); if (r.answer && !it.includes(r.answer)) check("the answer is among the options", false, [it, r.answer]); }
      check(side + ": a favor ends, pays at most one carrot, and makes friends", r.last && app.S.eco.carrots - was <= 1 && H.look(open.npc).points > h); check("a done favor stays done", Q.answer(open.q, "x") === null);
    }
  } else check(side + ": favors are ready", false);

  /* Friendship */
  const who = folk.find((p) => p.shop) || folk[1], inv = app.eco().inv; inv.strawberry = 2; inv.marigold = 2; inv.bench = 2; H.record(who.id).gifted = null;
  check("a bench is not a present", H.gift(who.id, "bench") === null); const n0 = inv.marigold, how = H.gift(who.id, "marigold"); check("one present a day", how && inv.marigold === n0 - 1 && H.gift(who.id, "strawberry") === "again" && inv.strawberry === 2);
  H.record(who.id).points = 49; const mail = H.letters().length; H.add(who.id, 15); check("at five hearts the shop is cheaper, at six a letter comes", H.discount(who.shop) === .1 && H.letters().length === mail + 1); const l = H.letters().at(-1); check("the letter is whole", l.en && l.es && !/[{}]|undefined/.test(l.en + l.es), l);
  H.add(who.id, 500); check("never more than ten hearts", H.hearts(who.id) === 10 && H.look(who.id).points === 100);

  /* What's on: v90's days */
  const on = (k) => E.on(k).map((x) => x.id); check("Christmas lights and Las Posadas on December 21", on(T).includes("christmas") && on(T).includes("posadas"), on(T)); check("Saturday market", on("2026-10-31").includes("market")); check("Friday fiesta", on("2026-10-30").includes("fiesta")); check("Día de Muertos", on("2026-11-01").includes("muertos"));
  const tale = E.news(side); if (tale) { check("news in two languages", tale.length === 2 && tale[0]); check("told once", JSON.stringify(E.news(side)) !== JSON.stringify(tale)); }
  const m = E.mission(side, T); check("the event's extra goal has words and a pay", !m || (m.en && m.pay > 0 && m.goal > 0), m);
  E.state(); check("old cups and seen events stay", app.S.life.events.cups.length === 1 && app.S.life.events.seen.market);

  /* Nothing old was lost (presents leave the bag, a new day starts empty) */
  const c = compare(before, app.S); check(side + ": no field of the old save is lost", !c.lost.filter((x) => !/^eco\.(inv|day)\.|^life\.quests\.sides\./.test(x)).length, c.lost);
  check("old villager kept", app.S.life.npc.people.bun.points === 45 && app.S.life.social.stats.fives === 4); close();
}

/* What a friend's phone may send while one stands on their island (life/guest.js), and what comes of it */
{
  const { mod: G, close } = await load("src/life/guest.js"), known = (id) => id !== "ghost", big = Array.from({ length: 400 }, (_, i) => ({ id: "bench", uid: "u" + i, x: 0, z: 0 }));
  const d = G.decorFrom({ placed: [{ id: "bench", uid: "a".repeat(99), x: 1, z: 2, rot: 1e9, more: 1 }, { id: "ghost", x: 1, z: 1 }, { id: "<b>", x: 1, z: 1 }, { id: "bench", x: NaN, z: 0 }, { id: "bench", x: "1", z: 0 }, { id: "bench", x: 61, z: 0 }, null, []], indoor: "x", wall: null, floor: "<i>", fields: { garden: [{ crop: "tomato", stage: "ready", x: 1 }, { crop: 7 }, null, {}], "<u>": [], berries: 4 }, coop: { counts: { coop: 99, barn: -1, pond: 1.5 } }, land: { size: 9, crops: 1 }, housing: { level: 4 }, inv: { bench: 99 } }, known);
  check("only what can be read stays", JSON.stringify(d) === JSON.stringify({ placed: [{ id: "bench", uid: "a".repeat(24), x: 1, z: 2, rot: 0 }], wall: null, fields: { garden: [{ crop: "tomato", stage: "ready" }, { crop: null, stage: "empty" }, { crop: null, stage: "empty" }, { crop: null, stage: "empty" }] }, coop: { counts: { coop: 12 } } }), d);
  check("at most 300 things, and nonsense is nothing", G.decorFrom({ placed: big }).placed.length === 300 && [null, 4, "x", [], undefined].every((x) => JSON.stringify(G.decorFrom(x)) === "{}")); check("what v90 sends is understood", G.decorFrom({ placed: [], indoor: [], wall: "wall_rose", floor: null, coop: { eggs: [], chickens: [] }, fields: {} }).wall === "wall_rose"); close();
}
/* The one who walks with her has a picture of its own, calm and glad, and a small one for the shop (the other three live on the Spanish island and walk with nobody) */
const PETS = reg.match(/const PETS = "([^"]+)"/)[1].split(" ").filter((id) => !["chispa", "manchas", "canela"].includes(id)), there = (f) => existsSync(new URL("../" + f, import.meta.url));
check("every companion has its pictures", PETS.length === 18 && PETS.every((id) => there(`art/people/${id}.webp`) && there(`art/people/${id}-happy.webp`) && there(`art/items/${id}.webp`)), PETS.filter((id) => !there(`art/people/${id}.webp`) || !there(`art/people/${id}-happy.webp`) || !there(`art/items/${id}.webp`)));
const pics = text("src/life/pictures.js"); check("and the shop uses it, not the old game's", PETS.every((id) => new RegExp(`["' ]${id}["' ]`).test(pics)), PETS.filter((id) => !new RegExp(`["' ]${id}["' ]`).test(pics)));
finish();
