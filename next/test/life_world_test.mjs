/* Walks to everything area 10 offers on the real islands, presses the one action button there and looks at what opened.
   node test/life_world_test.mjs [--shots]      -> shots/walk-<place>-<thing>.png */
import { island } from "./life-save.mjs";
import { check, finish } from "./lib.mjs";
const shots = process.argv.includes("--shots"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const WANT = {
  home: { "life:fish": "fishing", "life:sea": "sea", "life:tavern": "home", "life:bunkhouse": "home", tax: "taxes" },
  house: { "life:kitchen": "kitchen" },
  en: { "life:fish": "fishing", "shop:hardware": "shop", "shop:furniture": "shop", "shop:petshop": "shop", "shop:cafe": "shop" },
  es: { "life:fish": "fishing", "shop:panaderia": "shop", "shop:floreria": "shop", "shop:boutique": "shop", "shop:mercado": "shop" },
  geo: { "life:fish": "fishing", "shop:maps": "shop", "shop:souvenirs": "shop", "life:museum": "museum" }
};
for (const [place, want] of Object.entries(WANT)) {
  const b = await island({ kind: "rich", side: ["es", "geo"].includes(place) ? place : "en", width: 390, height: 844 }), { page } = b;
  const at = () => page.evaluate(() => { const s = app.life.world.state(), e = document.querySelector(".w-act"); return { place: s.place, action: s.action, moving: s.moving, text: e?.dataset.on === "1" ? e.innerText.replace(/\n/g, " | ") : "" }; });
  const open = async () => { await b.go("home", { place }); await page.waitForFunction((p) => { const s = app.life?.world.state(); return s?.ready && s.place === p && [...app.life.world.engine.shell.things.keys()].some((k) => /^(life|shop):/.test(k)); }, { timeout: 60000 }, place); await wait(1500); };
  await open();
  const have = await page.evaluate(() => [...app.life.world.engine.shell.things.values()].filter((t) => /^(life:|shop:|tax)/.test(t.id) && (!t.when || t.when())).map((t) => t.id));
  for (const [id, screen] of Object.entries(want)) {
    if (id === "tax" && !have.includes(id)) continue;
    if (!check(`${place}: ${id} is there`, have.includes(id), have.join(" "))) continue;
    await page.evaluate((id) => app.life.world.walkTo(id), id); await wait(300);
    await page.waitForFunction(() => !app.life.world.state().moving, { timeout: 40000 }).catch(() => {}); await wait(500);
    const s = await at(); check(`${place}: she stands at ${id}`, s.action === id, JSON.stringify(s)); if (shots) { console.log("   ", s.text); await wait(700); await page.screenshot({ path: `shots/walk-${place}-${id.replace(/.*:/, "")}.png` }); }
    if (s.action !== id) continue;
    await page.evaluate(() => document.querySelector(".w-act").click());
    const ok = await page.waitForFunction((n) => app.current().name === n && !document.body.classList.contains("busy"), { timeout: 8000 }, screen).then(() => 1, () => 0); check(`${place}: ${id} opens ${screen}`, ok, await page.evaluate(() => app.current().name));
    if (id === "life:sea") { await page.waitForFunction(() => app.life.world.place === "sea" && app.life.world.state().ready, { timeout: 30000 }).catch(() => {}); check("La Reina is out on the open sea", (await at()).place === "sea"); await wait(600); if (shots) await page.screenshot({ path: "shots/walk-sea.png" }); }
    await page.evaluate(() => app.back()); await page.waitForFunction((p) => app.current().name === "home" && app.life.world.place === p && app.life.world.state().ready, { timeout: 30000 }, place).catch(() => {}); await wait(700);
    check(`${place}: back where she was`, (await at()).place === place && (await page.evaluate(() => app.current().name)) === "home");
  }
  check(`${place}: no errors`, !page.errors.length, page.errors.slice(0, 3)); await b.done();
}
finish();
