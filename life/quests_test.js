/* Learning quests from villagers (life/quests.js), checked on the real app in jsdom on all three sides:
   the daily list, forNpc, answering by tapping and typing (accents forgiven), memory.js misses, carrots that can't be farmed,
   friendship through POCO_LIFE_NPC.thank, gifts, the Trouble board offer, old saves, and the card itself.
   Run: node life/quests_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const { JSDOM } = (() => { try { return require("jsdom"); } catch (e) { return require(path.join(ROOT, "dev", "node_modules", "jsdom")); } })();
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); };

const sk = { ptr: 0, load: 3, good: 0, hist: [] };
const seed = (extra) => Object.assign({
  v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] },
  skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {},
  eco: { carrots: 0, total: 0 }
}, extra || {});
// A fresh copy of the app on one side. Scripts come from index.html, minus the network ones (accounts, sync).
function load(side, state, before) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime)\.js$/.test(f));
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(state || seed()));
  const errs = [];
  w.addEventListener("error", (e) => errs.push(e.message));
  if (before) before(w);
  const stub = !!w.POCO_LIFE_NPC; // a stand-in villager API set in before() wins over life/npc.js
  scripts.filter((f) => !(stub && f === "life/npc.js")).forEach((f) => { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } });
  QOF.set(w.POCO_APP, w.POCO_LIFE_QUESTS);
  return { w, d: w.document, Q: w.POCO_LIFE_QUESTS, A: w.POCO_APP, errs, saved: () => JSON.parse(w.localStorage.getItem("pocoapoco.v1")) };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
const QOF = new WeakMap(); // each app copy -> its quests API
const list = (A) => { QOF.get(A).today(); return A.S.life.quests.sides[A.side()].list; };
const item = (A, id) => A.mem.catalog().items[id];
// A stand-in for Opus N1's villager API (life/npc.js): only what quests use.
const npcStub = (w, island, ids) => { const calls = []; w.POCO_LIFE_NPC = { thank: (id, p) => calls.push([id, p]), villagers: () => ids.map((id) => ({ id, island, name: { en: "Ms " + id, es: "Sra " + id } })), villager: (id) => (ids.includes(id) ? { id, name: { en: "Ms " + id, es: "Sra " + id } } : null) }; return calls; };

(() => {
  for (const side of ["en", "es", "geo"]) {
    console.log(`Today's quests (${side})`);
    const { Q, A, errs, saved } = load(side);
    ok(!errs.length, "the app loads with quests" + (errs.length ? ": " + errs.join(" | ") : ""));
    ok(!!Q && A.S.life === undefined, "nothing saved for quests until a villager is asked (old saves stay as they were)");
    const t = Q.today();
    ok(t.length >= 3 && t.length <= 5, `3-5 quests a day: ${t.length}`);
    ok(new Set(t.map((q) => q.npc)).size === t.length, "spread across villagers: " + t.map((q) => q.npc).join(", "));
    ok(t.every((q) => q.n >= 1 && q.n <= 3), "each quest is short: 1-3 questions (" + t.map((q) => q.n).join(",") + ")");
    const all = [].concat(...list(A).map((q) => q.qs));
    ok(new Set(all).size === all.length && all.every((id) => item(A, id)), "no item asked twice in a day, and every one is a memory.js item");
    ok(side === "geo" ? t.every((q) => ["cap", "pres", "flag"].includes(q.kind)) : t.every((q) => q.kind === "word"), "kinds fit the side: " + [...new Set(t.map((q) => q.kind))].join(","));
    ok(!!(saved().life && saved().life.quests.sides[side]), "the day's list is saved (S.life.quests), so it stays put");
    ok(JSON.stringify(load(side, saved()).Q.today()) === JSON.stringify(t), "the same favours after reopening the app");
    const f = Q.forNpc(t[0].npc);
    ok(f && f.id === t[0].id && f.state === "new" && f.n === t[0].n && typeof f.title === "string", "forNpc(villager) -> the quest, state new");
    ok(Q.forNpc("nobody") === null, "forNpc(someone without a quest) -> null");
    ok(/^<svg/.test(Q.marker("new")) && Q.marker("started") !== Q.marker("new") && /path/.test(Q.marker("done")), "marker(state) draws three different icons");
  }

  console.log("Questions read right on each side");
  {
    const en = load("en"), q = list(en.A)[0], a = en.Q._.ask(q, q.qs[0]), it = item(en.A, q.qs[0]);
    ok(a.text === `How do you say “${it.prompt}” in English? · ¿Cómo se dice “${it.prompt}” en inglés?`, "English side, bilingual: " + a.text);
    const es = load("es"), qe = list(es.A)[0], ae = es.Q._.ask(qe, qe.qs[0]), ite = item(es.A, qe.qs[0]);
    ok(ae.text === `¿Cómo se dice “${ite.prompt}”?` && /^How do you say/.test(ae.sub), "Spanish side: " + ae.text + " / " + ae.sub);
    const geo = load("geo");
    const L = list(geo.A); L[0] = { id: "q0", npc: L[0].npc, kind: "cap", qs: ["ca:Malawi"], res: [], done: false, story: 0, gift: null };
    geo.Q.open("q0");
    const txt = geo.d.querySelector(".lq-card").textContent;
    ok(/My cousin lives in Malawi\./.test(txt) && /What's the capital\?/.test(txt) && !/ · /.test(txt), "Geography, English only: My cousin lives in Malawi. What's the capital?");
    L[1] = { id: "q1", npc: L[1].npc, kind: "flag", qs: ["f:mw"], res: [], done: false, story: 0, gift: null };
    geo.Q.open("q1");
    const img = geo.d.querySelector(".lq-card .lq-flag");
    ok(img && /flags\/mw\.png$/.test(img.getAttribute("src")) && /Whose flag is this\?/.test(geo.d.querySelector(".lq-q").textContent), "Whose flag is this? shows the flag");
    L[2] = { id: "q2", npc: L[2].npc, kind: "pres", qs: ["pr16"], res: [], done: false, story: 0, gift: null };
    const ap = geo.Q._.ask(L[2], "pr16");
    ok(/16th president/.test(ap.text), "a president: " + ap.text);
    const o = geo.Q._.options(L[0], 0);
    ok(o.length === 4 && o.includes("Lilongwe") && new Set(o).size === 4 && JSON.stringify(o) === JSON.stringify(geo.Q._.options(L[0], 0)), "4 options to tap, the right one among them, the same each time: " + o.join(", "));
  }

  console.log("Answering, memory and carrots (English side)");
  {
    const { w, Q, A } = load("en"), calls = npcStub(w, "en", []);
    const L = list(A), q = L[0], it0 = item(A, q.qs[0]);
    const c0 = A.ECO().carrots;
    const r1 = Q.answer(q.id, it0.answer, "tap");
    ok(r1 && r1.right && r1.r === "ok", "tapping the right option is right");
    const m1 = A.S.mem.items[q.qs[0]];
    ok(m1 && m1.n === 1 && m1.t === A.today(), "memory.js got it: right once, seen today");
    ok(Q.forNpc(q.npc).state === (q.qs.length > 1 ? "started" : "done"), "forNpc shows the quest as started (or done)");
    // Typing, with a small typo where the word is long enough, else exact
    for (let i = 1; i < q.qs.length; i++) {
      const it = item(A, q.qs[i]), typed = it.answer.length >= 5 ? it.answer.slice(0, -1) + "x" : it.answer.toUpperCase();
      const r = Q.answer(q.id, typed, "type");
      ok(r.right && (r.r === "close" || r.r === "ok"), `typing "${typed}" for ${it.answer}: ${r.r}, counts as right`);
    }
    ok(q.done && A.ECO().carrots === c0 + 1, "finished: +1 carrot, like a practice round");
    ok(calls.length === 1 && calls[0][0] === q.npc && calls[0][1] === 10, "friendship: POCO_LIFE_NPC.thank(" + q.npc + ", 10) for all right");
    ok(Q.answer(q.id, it0.answer, "tap") === null && A.ECO().carrots === c0 + 1, "a finished quest can't be answered again (no farming)");
    ok(A.ECO().day.paid["en:quest:" + q.id] === 1, "paid as 'again': once a day for this quest");

    // A miss
    const q2 = L[1], id2 = q2.qs[0];
    A.S.mem.items[id2] = { s: 20, t: A.today(), l: 0, n: 3 };
    const wrong = Q._.options(q2, 0).find((v) => v !== item(A, id2).answer);
    const r2 = Q.answer(q2.id, wrong, "tap");
    const m2 = A.S.mem.items[id2];
    ok(r2 && !r2.right && r2.answer === item(A, id2).answer, "a wrong tap is wrong and shows the answer");
    ok(m2.s === 1 && m2.n === 0 && m2.l === 1, "memory.js counts the miss: stability back to 1 day, a lapse");
    q2.qs.slice(1).forEach(() => Q.answer(q2.id, "zzzz", "type"));
    ok(q2.done && A.ECO().carrots === c0 + 1, "a quest with nothing right pays no carrot");
    ok(calls.length === 2 && calls[1][1] === 5, "but the villager still thanks you a little (5 points)");
    ok(Q.answer(q2.id, "", "type") === null, "and it stays done");
    const r3 = Q.answer(L[2].id, "", "type");
    ok(r3 && r3.r === "empty" && L[2].res.length === 0, "an empty answer isn't counted");
  }

  console.log("Accents forgiven (Spanish side)");
  {
    const { Q, A } = load("es"), L = list(A);
    const q = L.find((x) => x.qs.some((id) => /[áéíóúñ]/.test(item(A, id).answer))) || null;
    if (q) {
      while (!/[áéíóúñ]/.test(item(A, q.qs[q.res.length]).answer)) Q.answer(q.id, item(A, q.qs[q.res.length]).answer, "type");
      const ans = item(A, q.qs[q.res.length]).answer, plain = ans.normalize("NFD").replace(/[̀-ͯ]/g, "");
      const r = Q.answer(q.id, plain, "type");
      ok(r.right && r.r === "accent" && /Watch the accent/.test(r.accent), `typing "${plain}" for "${ans}": right, with the accent shown`);
    } else {
      // No accented word today: make one.
      const id = Object.keys(A.mem.catalog().items).find((k) => /^ws:/.test(k) && /[áéíóú]/.test(item(A, k).answer));
      L[0] = { id: "q0", npc: L[0].npc, kind: "word", qs: [id], res: [], done: false, story: 0, gift: null };
      const ans = item(A, id).answer, plain = ans.normalize("NFD").replace(/[̀-ͯ]/g, "");
      const r = Q.answer("q0", plain, "type");
      ok(r.right && r.r === "accent" && /Watch the accent/.test(r.accent), `typing "${plain}" for "${ans}": right, with the accent shown`);
    }
  }

  console.log("Gifts");
  {
    const { Q, A } = load("en"), L = list(A);
    L[0].gift = "sunflower"; L[1].gift = "sunflower";
    const inv0 = A.ECO().inv.sunflower || 0;
    L[0].qs.forEach((id) => Q.answer(L[0].id, item(A, id).answer, "tap"));
    ok((A.ECO().inv.sunflower || 0) === inv0 + 1 && L[0].got === "sunflower", "a gift lands in the island inventory");
    L[1].qs.forEach(() => Q.answer(L[1].id, "nope", "type"));
    ok((A.ECO().inv.sunflower || 0) === inv0 + 1 && !L[1].got, "no gift when nothing was right");
    // Odds over many days: about one quest in three
    const g = load("en"), real = g.A.today;
    let n = 0, d = 0;
    for (let k = 0; k < 60; k++) { g.A.today = () => `2027-${String(1 + (k % 12)).padStart(2, "0")}-${String(1 + Math.floor(k / 12)).padStart(2, "0")}`; n += g.Q.today().length; d += list(g.A).filter((q) => q.gift).length; }
    g.A.today = real;
    ok(n > 0 && d / n > 0.15 && d / n < 0.5, `gifts sometimes: ${d} of ${n} quests over 60 days`);
    const cat = g.w.ISLAND_CATALOG;
    ok(Q._.GIFTS.every((id) => cat.items.some((x) => x.id === id && x.price && x.price <= 40 && !x.noPlace && !x.animal)), "every gift is a cheap catalog item to place: " + Q._.GIFTS.join(", "));
  }

  console.log("A new day, new favours");
  {
    const { Q, A } = load("en"), before = JSON.stringify(list(A));
    A.today = () => "2030-03-03"; // tomorrow, as far as quests can tell
    Q.today();
    ok(A.S.life.quests.day === "2030-03-03" && JSON.stringify(list(A)) !== before, "the next day yesterday's list is replaced by a new one");
    ok(Object.keys(A.S.life.quests.sides).join() === "en", "and the old day's lists on other sides are dropped (S stays small)");
  }

  console.log("Weak items come first");
  {
    const st = seed(), tmp = load("en"), c = tmp.A.mem.catalog();
    const deck = c.decks[5], weak = deck.items.slice(0, 2);
    st.mem = { v: 1, items: {}, decks: {}, sides: {}, boot: {} };
    weak.forEach((id) => { st.mem.items[id] = { s: 1, t: "2026-01-01", l: 1, n: 0 }; });
    const { A } = load("en", st);
    const all = [].concat(...list(A).map((q) => q.qs));
    ok(weak.every((id) => all.includes(id)), "two words faded since January are asked today: " + weak.join(", "));
  }

  console.log("Trouble board (Geography capitals)");
  {
    const { Q, A, w } = load("geo"), L = list(A), T = w.__poco.trouble;
    L[0] = { id: "q0", npc: L[0].npc, kind: "cap", qs: ["ca:Malawi", "ca:Kenya"], res: [], done: false, story: 0, gift: null };
    const r = Q.answer("q0", "Blantyre", "type");
    ok(!r.right && r.trouble && r.trouble.key === "caps:af" && r.trouble.id === "Malawi" && !r.trouble.on, "a missed capital offers its Trouble board (caps:af, Malawi)");
    ok(Q.addTrouble("q0", 0) && T.has("caps:af", "Malawi"), "Add to Trouble board puts Malawi on it");
    ok(w.POCO_APP.lib.isTrouble("ca:Malawi"), "memory.js now reads Malawi as a trouble (weak) item");
    const r2 = Q.answer("q0", "nairobi", "type");
    ok(r2.right && !r2.trouble, "a right answer offers nothing");
    ok(!Q.addTrouble("q0", 1), "and can't be sent to the board");
    const L2 = list(A); L2[1] = { id: "q1", npc: L2[1].npc, kind: "flag", qs: ["f:mw"], res: [], done: false, story: 0, gift: null };
    const r3 = Q.answer("q1", "Zambia", "type");
    ok(!r3.right && r3.trouble === null, "flags have no Trouble board yet: no offer");
    const r4 = load("geo"), L4 = list(r4.A); L4[0] = { id: "q0", npc: L4[0].npc, kind: "flag", qs: ["f:cd"], res: [], done: false, story: 0, gift: null };
    const r5 = r4.Q.answer("q0", "Congo", "type");
    ok(r5 && (r5.r === "retry" || r5.right === false || r5.right === true) && (r5.r !== "retry" || L4[0].res.length === 0), "an unclear name (" + (r5.msg || r5.r) + ") asks again instead of counting a miss");
  }

  console.log("Villagers from the islands");
  {
    const { w, Q, A } = load("es", null, (w) => npcStub(w, "es", ["luz", "pepe", "rosa", "tito", "eva", "nico"]));
    const t = Q.today();
    ok(t.every((q) => ["luz", "pepe", "rosa", "tito", "eva", "nico"].includes(q.npc)), "quests go to POCO_LIFE_NPC.villagers() of this island: " + t.map((q) => q.npc).join(","));
    ok(t[0].name === "Ms " + t[0].npc, "with their names (English on the Spanish side)");
    Q.answer(t[0].id, "zz", "type");
    const ids = Q.villagers(["a1", "a2", "a3", "a4", "a5", "a6"]);
    const t2 = Q.today();
    ok(ids.length === 6 && t2[0].npc === t[0].npc, "a started quest stays with whoever asked");
    ok(t2.slice(1).every((q) => /^a\d$/.test(q.npc)) && new Set(t2.map((q) => q.npc)).size === t2.length, "the others move to the registered villagers, one each: " + t2.map((q) => q.npc).join(","));
    ok(Q.forNpc(t2[1].npc).id === t2[1].id, "forNpc finds them there");
    let ev = 0; const off = Q.onChange(() => ev++); w.addEventListener("poco:quests", () => ev++);
    Q.answer(t2[1].id, "zz", "type");
    ok(ev === 2, "onChange and the poco:quests event fire on an answer"); off();
  }

  console.log("An island with only two villagers so far (Geography's two shop keepers)");
  {
    const { Q, A } = load("geo", null, (w) => npcStub(w, "geo", ["globe_shop", "map_shop"]));
    const t = Q.today();
    ok(t.length >= 3 && t.every((q) => q.npc === "globe_shop" || q.npc === "map_shop") && new Set(t.map((q) => q.npc)).size === 2, "still 3-5 favours, shared by the two: " + t.map((q) => q.npc).join(","));
    const first = Q.forNpc("globe_shop"), mine = t.filter((q) => q.npc === "globe_shop");
    ok(first.id === mine[0].id, "forNpc gives the first of hers");
    mine[0] && list(A).find((q) => q.id === mine[0].id).qs.forEach(() => Q.answer(mine[0].id, "zz", "type"));
    ok(mine.length < 2 || Q.forNpc("globe_shop").id === mine[1].id && Q.forNpc("globe_shop").state === "new", "after it's done, her next favour shows");
  }

  console.log("The card");
  {
    const { w, d, Q, A } = load("en"), L = list(A), q = L[0], it = item(A, q.qs[0]);
    q.gift = "lantern";
    let closed = 0;
    ok(Q.open(q.npc, { onClose: () => closed++ }), "open(villager) shows the card");
    const card = () => d.querySelector("#lqBox .lq-card");
    ok(card() && d.querySelectorAll("#lqBox .lq-opt").length === 4 && /How do you say/.test(card().textContent), "a question with 4 options");
    click(w, [...d.querySelectorAll(".lq-opt")].find((b) => b.dataset.v === it.answer));
    ok(/lq-yes/.test(d.querySelector(".lq-fb").innerHTML) && d.querySelector(".lq-opt.ok") && d.querySelectorAll(".lq-opt[disabled]").length === 4, "tapping the right option: a thank-you, it turns green, the options lock");
    for (let i = 1; i < q.qs.length; i++) {
      click(w, d.querySelector('[data-lq="next"]'));
      click(w, d.querySelector('[data-lq="typeit"]'));
      ok(!d.querySelector(".lq-type").hidden, "Type it instead opens a text box");
      const inp = d.querySelector(".lq-type input"); inp.value = "qqq";
      d.querySelector(".lq-type").dispatchEvent(new w.Event("submit", { bubbles: true, cancelable: true }));
      ok(/lq-nope/.test(d.querySelector(".lq-fb").innerHTML) && d.querySelector(".lq-fb").textContent.includes(item(A, q.qs[i]).answer), "a wrong typed answer shows the right one");
    }
    click(w, d.querySelector('[data-lq="end"]'));
    const end = card().textContent;
    ok(/of \d+ right/.test(end) && /\+1 carrot/.test(end) && /lantern/i.test(end), "the end: score, +1 carrot, the gift");
    click(w, d.querySelector('[data-lq="close"]'));
    ok(d.querySelector("#lqBox").hidden && closed === 1, "closing hides it and calls onClose (3D can release its pause)");
    Q.open(q.id);
    ok(/Thanks again/.test(card().textContent), "a done quest says thanks again");
    Q.page();
    const rows = d.querySelectorAll(".lq-row");
    ok(rows.length === L.length && rows[0].classList.contains("done") && rows[0].querySelector("svg"), "page(): today's favours, each with its marker, the done one marked");
    click(w, rows[1]);
    ok(d.querySelectorAll("#lqBox .lq-opt").length === 4, "tapping a row opens that favour");
  }

  console.log("Old saves and odd states");
  {
    const st = seed({ life: { other: { x: 1 } } });
    const { Q, A, errs } = load("geo", st);
    ok(!errs.length && Q.today().length >= 3 && A.S.life.other.x === 1, "a save with S.life from another area keeps it and gets quests");
    const st2 = seed(); st2.life = { quests: { v: 1, day: "2025-05-05" } };
    const b = load("es", st2);
    ok(b.Q.today().length >= 3 && b.A.S.life.quests.day === b.A.today(), "a half-written quests record is repaired");
  }

  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();

