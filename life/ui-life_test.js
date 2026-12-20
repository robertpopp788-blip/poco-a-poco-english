/* Island life UI (life/ui-life.js, life/ui-pages.js), checked on the real app in jsdom: the shared pieces (hearts, price,
   list, sheet) and the life pages with stand-in modules and without them.
   Run: node life/ui-life_test.js   (needs jsdom, from NODE_PATH or dev/node_modules; exits 1 on any failure) */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const { JSDOM } = (() => { try { return require("jsdom"); } catch (e) { return require(path.join(ROOT, "dev", "node_modules", "jsdom")); } })();
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else fails++; console.log((cond ? "  ok   " : "  FAIL ") + msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const sk = { ptr: 0, load: 3, good: 0, hist: [] };
const seed = () => ({
  v: 1, started: "2026-01-01", level: 1, settings: { name: "", es: true, sound: false, every: 3, times: ["09:00"] },
  skills: { vocab: { ...sk }, grammar: { ...sk }, reading: { ...sk }, speaking: { ...sk } }, items: {}, days: {}, sorted: {}, para: {},
  eco: { carrots: 40, total: 40 },
  life: { collect: { bag: { "bug:ladybug": 2, "beach:scallop": 1 }, found: { "bug:ladybug": "2026-12-01", "beach:scallop": "2026-12-01", "bug:honeybee": "2026-12-02" },
    donated: { "bug:honeybee": "2026-12-02" }, pieces: { trex: ["skull", "tail"] }, rewards: { "t:first": "2026-12-02", "title:junior": "2026-12-02" }, title: "junior" } }
});
// Stand-ins shaped like the contract in life/ui-pages.js.
const today = new Date(), iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const MODS = (w) => {
  w.POCO_LIFE_NPC = { list: () => [
    { id: "rosa", name: "Rosa", role: "Baker", roleEs: "Panadera", island: "en", hearts: 3.5, likes: ["bread", "music"], birthday: "03-14" },
    { id: "tomas", name: "Tomás", role: "Fisher", roleEs: "Pescador", island: "es", friendship: 40 }] };
  w.POCO_LIFE_SHOPS = { list: () => [
    { id: "bakery", name: "Bakery", es: "Panadería", island: "en", keeper: "Rosa", hours: [0, 24], stock: [{ id: "roll", name: "Sweet roll", es: "Concha", price: 12 }, { id: "cake", name: "Cake", es: "Pastel", price: 90 }] },
    { id: "night", name: "Night market", es: "Tianguis nocturno", island: "es", hours: "25:00-26:00" }],
    bought: [], buy(s, i) { this.bought.push(s + ":" + i); return true; } };
  w.POCO_LIFE_EVENTS = { list: () => [{ id: "fair", name: "Spring fair", es: "Feria", date: iso(today), time: "18:00", where: "Plaza" }] };
  w.POCO_LIFE_QUESTS = { list: () => [{ id: "q1", title: "Ten fruits", es: "Diez frutas", from: "Rosa", status: "ready", progress: [10, 10], reward: 15 }, { id: "q2", title: "Colors", status: "available", reward: 5 }] };
  w.POCO_LIFE_SOCIAL = { photos: () => [{ id: "p1", url: "art/parrot.png", date: iso(today), caption: "On the dock", with: ["Ana"] }] };
};
const COLLECT = fs.existsSync(path.join(ROOT, "life", "collect.js"));
// mods: true = the stand-ins above, "real" = the real life modules, false = neither.
const REAL = /^life\/(npc|shops|events|quests|social)\.js$/;
async function load(side, mods) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime)\.js$/.test(f) && (mods || f !== "life/collect.js") && (mods === "real" || !REAL.test(f)));
  // The museum book reads Opus G's life/collect.js: the real one, when this checkout has it.
  if (mods && COLLECT && !scripts.includes("life/collect.js")) scripts.splice(scripts.indexOf("life/ui-life.js"), 0, "life/collect.js");
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window, errs = [];
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  w.HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
  w.addEventListener("error", (e) => errs.push(e.message));
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(seed()));
  if (mods === "real") w.localStorage.setItem("pocoapoco.v1", JSON.stringify(Object.assign(seed(), { life: {
    social: { album: [{ id: "ph1", at: Date.now(), place: "Dock", with: ["Bun"], thumb: "data:image/jpeg;base64,AAAA" }] },
    npc: { people: { "en-bun": { met: "2026-12-01", points: 25, talked: null, likes: ["apple"] } } } } })));
  else if (mods) MODS(w);
  for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } }
  await wait(30);
  return { w, d: w.document, errs, $: (s) => w.document.querySelector(s), click: (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true })) };
}

(async () => {
  console.log("components");
  {
    const { w, d, errs } = await load("en");
    const L = w.POCO_LIFE_UI;
    ok(L && ["sheet", "list", "hearts", "price"].every((k) => typeof L[k] === "function"), "POCO_LIFE_UI has sheet, list, hearts, price");
    const div = d.createElement("div");
    div.innerHTML = L.hearts(2.5, 5);
    ok(div.querySelectorAll(".lf-heart.full").length === 2 && div.querySelectorAll(".lf-heart.half").length === 1 && div.querySelectorAll(".lf-heart.empty").length === 2, "hearts(2.5): two full, one half, two empty");
    ok(/2.5 of 5 hearts · 2.5 de 5 corazones/.test(div.querySelector(".lf-hearts").getAttribute("aria-label")), "hearts read aloud in both languages on the English side");
    div.innerHTML = L.hearts(9, 3); ok(div.querySelectorAll(".lf-heart.full").length === 3, "hearts clamp to max");
    div.innerHTML = L.price(12); ok(div.querySelector(".lf-price b").textContent === "12" && !div.querySelector(".short"), "price(12) with 40 carrots is affordable");
    div.innerHTML = L.price(90); ok(!!div.querySelector(".lf-price.short"), "price(90) with 40 carrots is marked short");
    div.innerHTML = L.price(0); ok(/Free/.test(div.textContent), "price(0) says Free");
    div.innerHTML = L.list([{ title: "Rosa", es: "Rosa", sub: "Baker", do: "pick", id: "rosa", data: { w: "en" } }, { title: "Plain" }]);
    const row = div.querySelector("button.lf-row");
    ok(row && row.dataset.do === "pick" && row.dataset.id === "rosa" && row.dataset.w === "en" && div.querySelectorAll("li").length === 2, "list rows: buttons carry do, id and data");
    ok(!div.querySelector(".lf-row .es"), "list: a Spanish line the same as the English is left out");
    div.innerHTML = L.list([], { empty: ["Nothing yet", "Nada aún"] }); ok(/Nothing yet · Nada aún/.test(div.textContent), "list: empty message");
    let got = null, closed = 0;
    const s = L.sheet({ title: "Rosa", es: "Rosa la panadera", body: `<button data-do="hug" id="hug">Hug</button>`, actions: [{ label: "Talk", es: "Platicar", do: "talk", primary: true }], on: { hug: (b, sh) => { got = b.id; }, talk: (b, sh) => sh.close() }, onClose: () => closed++ });
    ok(s.el.open && d.querySelector("dialog.lf-sheet"), "sheet opens as a dialog");
    ok(/Rosa la panadera/.test(s.el.querySelector("h2").textContent), "sheet heading has the Spanish line on the English side");
    s.el.querySelector("#hug").dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    ok(got === "hug", "sheet: a data-do button runs its handler");
    s.el.querySelector('[data-do="talk"]').dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    await wait(250);
    ok(!d.querySelector("dialog.lf-sheet") && closed === 1, "sheet: closing removes it and calls onClose once");
    const s2 = L.sheet({ title: "Page change" });
    d.querySelector("#app").innerHTML = "<p>new page</p>"; await wait(250);
    ok(!d.querySelector("dialog.lf-sheet"), "sheet closes when the page under it changes");
    const s3 = L.sheet({ title: "Esc" }); s3.el.dispatchEvent(new w.Event("cancel", { cancelable: true })); await wait(250);
    ok(!d.querySelector("dialog.lf-sheet"), "sheet closes on Escape (cancel)");
    ok(!errs.length, "no errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  }
  {
    const { w, d } = await load("geo");
    const div = d.createElement("div"); div.innerHTML = w.POCO_LIFE_UI.hearts(1, 5) + w.POCO_LIFE_UI.t("Hello", "Hola");
    ok(!/corazones|Hola/.test(div.innerHTML), "Geography: English only");
  }

  if (fs.existsSync(path.join(ROOT, "life", "ui-pages.js"))) {
    console.log("pages");
    const PAGES = ["villagers", "shops", "museum", "events", "quests", "album"];
    {
      const { w, $, errs } = await load("en");
      for (const k of PAGES) {
        w.POCO_LIFE_UI.open(k);
        ok(w.document.body.dataset.view === "life" && $("#app .band") && $(".lf-page .lf-empty"), `${k}: opens with a friendly empty state when its module isn't there`);
      }
      ok(!errs.length, "no errors without modules" + (errs.length ? ": " + errs.join(" | ") : ""));
    }
    {
      const { w, d, $, click, errs } = await load("en", true);
      const L = w.POCO_LIFE_UI;
      L.open("villagers");
      ok(d.querySelectorAll(".lf-page .lf-row").length === 2 && /Rosa/.test($(".lf-page").textContent), "villagers: one row each");
      ok($(".lf-page .lf-heart.half"), "villagers: Rosa shows three and a half hearts");
      click($('.lf-page [data-do="villager"][data-id="rosa"]')); await wait(10);
      ok($("dialog.lf-sheet") && /bread/.test($("dialog.lf-sheet").textContent), "villagers: a row opens her sheet with what she likes");
      L.closeAll(); await wait(250);
      L.open("shops");
      ok(/Open now/.test($(".lf-page").textContent) && /Closed/.test($(".lf-page").textContent), "shops: open and closed by their hours");
      click($('.lf-page [data-do="shop"][data-id="bakery"]')); await wait(10);
      ok($("dialog.lf-sheet .lf-price"), "shops: the sheet lists prices");
      const buy = $('dialog.lf-sheet [data-do="buy"][data-item="roll"]');
      ok(buy && !buy.disabled && $('dialog.lf-sheet [data-do="buy"][data-item="cake"]').disabled, "shops: buy is off for what she can't afford");
      click(buy); ok(w.POCO_LIFE_SHOPS.bought[0] === "bakery:roll", "shops: buy goes to the shops engine");
      L.closeAll(); await wait(250);
      L.open("events");
      ok($(".lf-cal .today.has"), "events: today's event marks the calendar");
      ok(/Spring fair/.test($(".lf-page").textContent), "events: the event is listed");
      L.open("quests");
      ok(/Ready to hand in|Listo para entregar/.test($(".lf-page").textContent) && /Ten fruits/.test($(".lf-page").textContent), "quests: grouped, the ready one first");
      if (COLLECT) {
        L.open("museum");
        ok(d.querySelectorAll(".lf-page .lr-sec").length === 5, "collection: a section for each museum hall");
        ok($('.lf-cell[data-kind="bug"][data-id="ladybug"]:not(.unknown)') && $(".lf-cell.unknown .lf-shape.sil"), "collection: found things show, the rest are silhouettes");
        ok($('.lf-cell[data-kind="bug"][data-id="honeybee"].donated'), "collection: the donated bee is marked");
        ok(/2 of 4 pieces|2 de 4 piezas/.test($('.lf-cell[data-kind="fossil"][data-id="trex"]').textContent), "collection: a half-dug T. rex shows its pieces");
        click($('.lf-cell[data-kind="bug"][data-id="ladybug"]')); await wait(10);
        ok(/Did you know/.test($("dialog.lf-sheet").textContent) && /fifty aphids/.test($("dialog.lf-sheet").textContent), "collection: a find opens its fun fact");
        click($('dialog.lf-sheet [data-do="donate"]')); await wait(10);
        ok(/Alba/.test($("dialog.lf-sheet .lf-say").textContent) && w.POCO_LIFE_COLLECT.donated("bug", "ladybug"), "collection: giving it to the museum brings the curator's thanks");
        L.closeAll(); await wait(250);
        click($('.lf-page [data-do="sub"][data-id="titles"]')); await wait(10);
        ok($('.lf-page [data-do="title"][data-id="junior"] .lf-radio.on'), "collection: the worn title is chosen");
        click($('.lf-page [data-do="title"][data-id="none"]')); await wait(10);
        ok(w.POCO_LIFE_COLLECT.title() === null, "collection: choosing No title takes it off");
        click($('.lf-page [data-do="sub"][data-id="trophies"]')); await wait(10);
        ok(/First donation/.test($(".lf-page").textContent) && $(".lf-page .lf-pill.done"), "collection: trophies list what is earned");
        click($('.lf-page [data-do="sub"][data-id="bag"]')); await wait(10);
        ok(/Scallop/.test($(".lf-page").textContent), "collection: the bag lists what she carries");
        w.POCO_APP.lib.go("stats"); await wait(10);
        ok($(".lf-trophy-card"), "Trophies: a card into the collection");
        click($(".lf-trophy-card")); await wait(10); click($(".ph-back")); await wait(10);
        ok(w.document.body.dataset.view === "stats", "back from the collection goes to Trophies");
      } else console.log("  (collection checks skipped: life/collect.js is not in this checkout)");
      L.open("album");
      ok($(".lf-page .lf-photos img"), "album: photos show");
      ok(L.badge && L.badge() === true, "badge: a quest ready or an event today lights the phone");
      w.POCO_APP.lib.go("settings"); click($('#set-life [data-act="life"][data-p="villagers"]')); await wait(10);
      ok(w.document.body.dataset.view === "life", "Me: Villagers opens"); click($(".ph-back")); await wait(10);
      ok(w.document.body.dataset.view === "settings", "back from a page opened from Me goes to Me");
      ok($("#set-life") && $('#set-life [data-act="life"][data-p="shops"]'), "Me: an Island life section with every page");
      click($('#set-life [data-act="life"][data-p="quests"]')); await wait(10);
      ok(w.document.body.dataset.view === "life" && /Ten fruits/.test($(".lf-page").textContent), "Me: its buttons open the pages");
      ok(!errs.length, "no errors with modules" + (errs.length ? ": " + errs.join(" | ") : ""));
    }
    {
      // The real modules (npc, shops, events, quests, social) read into the pages: no page is empty when there is data.
      const { w, d, $, click, errs } = await load("en", "real");
      const L = w.POCO_LIFE_UI;
      L.open("villagers");
      ok(d.querySelectorAll(".lf-page .lf-row").length >= 10 && !$(".lf-page .lf-empty"), "real villagers: the shop keepers are listed");
      ok($('.lf-page [data-do="villager"][data-id="en-bun"] .lf-heart'), "real villagers: Bun, met on the island, with her hearts");
      click($('.lf-page [data-do="villager"][data-id="en-bun"]')); await wait(10);
      ok($("dialog.lf-sheet") && /apple/i.test($("dialog.lf-sheet").textContent), "real villagers: her sheet lists what she likes");
      L.closeAll(); await wait(250);
      L.open("shops");
      ok(d.querySelectorAll(".lf-page .lf-row").length === 10 && !/object Object/.test($(".lf-page").textContent), "real shops: ten shops with their keepers");
      click($('.lf-page [data-do="shop"][data-id="cafe"]')); await wait(10);
      ok($("dialog.lf-sheet .lf-price") && $('dialog.lf-sheet [data-do="buy"]'), "real shops: the cafe sheet lists goods and prices");
      L.closeAll(); await wait(250);
      L.open("events");
      ok($(".lf-cal .lf-cal-d.has"), "real events: the calendar marks the month's events");
      L.open("quests");
      ok($(".lf-page .band"), "real quests: the page opens");
      L.open("album");
      ok($(".lf-page .lf-photos img"), "real album: the saved photo shows");
      ok(!errs.length, "no errors with the real modules" + (errs.length ? ": " + errs.join(" | ") : ""));
    }
  }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
