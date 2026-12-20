/* Island life UI (life/ui-life.js, life/ui-pages.js), checked on the real app in jsdom: the shared pieces (hearts, list,
   sheet) and the life pages with the real life modules and without them.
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
const COLLECT = fs.existsSync(path.join(ROOT, "life", "collect.js"));
// mods: true = the real life modules, false = none of them.
const REAL = /^life\/(npc|shops|events|quests|social|collect)\.js$/;
async function load(side, mods) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).filter((f) => !/^(config|cloud|friends|realtime)\.js$/.test(f) && (mods || !REAL.test(f)));
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window, errs = [];
  w.HTMLElement.prototype.scrollIntoView = () => {}; w.scrollTo = () => {}; w.confirm = () => true;
  w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  w.HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
  w.addEventListener("error", (e) => errs.push(e.message));
  w.localStorage.setItem("pocoapoco.side", side);
  w.localStorage.setItem("pocoapoco.v1", JSON.stringify(seed()));
  if (mods) { const S = seed(); Object.assign(S.life, {
    social: { album: [{ id: "ph1", at: Date.now(), place: "Dock", with: ["Bun"], thumb: "data:image/jpeg;base64,AAAA" }] },
    npc: { people: { "en-bun": { met: "2026-12-01", points: 25, talked: null, likes: ["apple"] } }, mail: [{ from: "hazel", date: "2026-12-01", en: "Dear friend", es: "Querida amistad", read: false }] } });
    w.localStorage.setItem("pocoapoco.v1", JSON.stringify(S)); }
  for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { errs.push(f + ": " + e.message); } }
  await wait(30);
  const click = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  const shut = async () => { for (const x of w.document.querySelectorAll("dialog.lf-sheet [data-do=close]")) click(x); await wait(250); };
  return { w, d: w.document, errs, $: (s) => w.document.querySelector(s), click, shut };
}

(async () => {
  console.log("components");
  {
    const { w, d, errs } = await load("en");
    const L = w.POCO_LIFE_UI;
    ok(L && ["sheet", "list", "hearts"].every((k) => typeof L[k] === "function"), "POCO_LIFE_UI has sheet, list, hearts");
    const div = d.createElement("div");
    div.innerHTML = L.hearts(2.5, 5);
    ok(div.querySelectorAll(".lf-heart.full").length === 2 && div.querySelectorAll(".lf-heart.half").length === 1 && div.querySelectorAll(".lf-heart.empty").length === 2, "hearts(2.5): two full, one half, two empty");
    ok(/2.5 of 5 hearts · 2.5 de 5 corazones/.test(div.querySelector(".lf-hearts").getAttribute("aria-label")), "hearts read aloud in both languages on the English side");
    div.innerHTML = L.hearts(9, 3); ok(div.querySelectorAll(".lf-heart.full").length === 3, "hearts clamp to max");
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
      const { w, d, $, click, shut, errs } = await load("en", true);
      const L = w.POCO_LIFE_UI;
      L.open("villagers");
      ok(d.querySelectorAll(".lf-page .lf-row").length >= 10 && !$(".lf-page .lf-empty"), "villagers: the shop keepers are listed");
      ok($('.lf-page [data-do="villager"][data-id="en-bun"] .lf-heart'), "villagers: Bun, met on the island, with her hearts");
      ok(/Letters[\s\S]*Dear friend/.test($(".lf-page").textContent) && w.POCO_LIFE_NPC.mail()[0].read, "villagers: letters show, and are read");
      click($('.lf-page [data-do="villager"][data-id="en-bun"]')); await wait(10);
      ok($("dialog.lf-sheet") && /apple/i.test($("dialog.lf-sheet").textContent), "villagers: her sheet lists what she likes");
      await shut();
      L.open("shops");
      ok(d.querySelectorAll(".lf-page .lf-row").length === 10 && /Hazel/.test($(".lf-page").textContent), "shops: ten shops with their keepers");
      click($('.lf-page [data-do="shop"][data-id="cafe"]')); await wait(10);
      ok($("dialog.lshop[open] [data-shop-buy]") && !w.POCO_LIFE_SHOPS.visits("cafe"), "shops: a row opens the shop's sheet, and looking is not a visit");
      w.POCO_LIFE_SHOPS.close();
      L.open("events");
      ok($(".lf-page .ev-grid .ev-day") && /Coming up/.test($(".lf-page").textContent), "events: the island calendar");
      L.open("quests");
      ok($(".lf-page .band"), "quests: the page opens");
      L.open("album");
      ok($('.lf-page [data-photo="ph1"] img'), "album: the saved photo shows");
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
        await shut();
        click($('.lf-page [data-do="sub"][data-id="titles"]')); await wait(10);
        ok($('.lf-page [data-do="title"][data-id="junior"] .lf-radio.on'), "collection: the worn title is chosen");
        click($('.lf-page [data-do="title"][data-id="none"]')); await wait(10);
        ok(w.POCO_LIFE_COLLECT.title() === null, "collection: choosing No title takes it off");
        click($('.lf-page [data-do="sub"][data-id="trophies"]')); await wait(10);
        ok(/First donation/.test($(".lf-page").textContent) && $(".lf-page .lf-pill.done"), "collection: trophies list what is earned");
        click($('.lf-page [data-do="sub"][data-id="bag"]')); await wait(10);
        ok(/Scallop/.test($(".lf-page").textContent), "collection: the bag lists what she carries");
        w.POCO_APP.lib.go("stats"); await wait(10);
        ok($(".lf-trophy-card"), "Progress: a card into the collection");
        click($(".lf-trophy-card")); await wait(10); click($(".ph-back")); await wait(10);
        ok(w.document.body.dataset.view === "stats", "back from the collection goes to Progress");
      }
      w.POCO_APP.lib.go("settings"); click($('#set-life [data-act="life"][data-p="villagers"]')); await wait(10);
      ok(w.document.body.dataset.view === "life", "Me: Villagers opens"); click($(".ph-back")); await wait(10);
      ok(w.document.body.dataset.view === "settings", "back from a page opened from Me goes to Me");
      ok($("#set-life") && $('#set-life [data-act="life"][data-p="shops"] small'), "Me: an Island life section with every page and its status");
      ok(!errs.length, "no errors with the real modules" + (errs.length ? ": " + errs.join(" | ") : ""));
    }
  }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
