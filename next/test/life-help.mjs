/* node test/life-help.mjs : every line on the English side's island screens that has no small Spanish help (names and numbers are fine). */
import { island } from "./life-save.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), b = await island({}), p = b.page;
const list = () => p.evaluate(() => {
  const root = document.querySelector("dialog[open]") || document.querySelector("#screen > :last-child"), out = [], seen = new Set();
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(); if (!/[a-z]{2}/i.test(t) || seen.has(t)) continue; const e = n.parentElement; if (e.closest(".help,[lang=es]") || !e.offsetParent) continue;
    let q = e, ok = false; for (let i = 0; i < 3 && q && q !== root; i++, q = q.parentElement) if (q.querySelector(":scope > .help")) { ok = true; break; } else if (q.matches("button,p,h1,h2,h3,li,section")) break;
    if (!ok) { seen.add(t); out.push((e.closest("button") ? "[b] " : "") + t); }
  } return out;
});
const say = async (name) => console.log(`\n${name}\n  ` + (await list()).join("\n  "));
const tap = (sel, re = ".") => p.evaluate((s, r) => { const e = [...document.querySelectorAll(s)].find((x) => new RegExp(r).test(x.textContent)); e?.click(); return !!e; }, sel, re);
const close = async () => { await p.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close())); await wait(300); };
await b.go("farm"); await say("farm"); if (await tap(".li-field button, .li-farm button", "Improve")) { await wait(400); await say("farm improve"); await close(); }
await b.go("shop"); await say("shop"); await b.go("shop", { item: "bench" }); await wait(300); await say("shop item"); await close();
await b.go("shop", { id: "cafe" }); await say("village shop"); await b.go("kitchen"); await say("kitchen"); await b.go("kitchen", { dish: "dish_corn_tortillas" }); await wait(300); await say("kitchen dish"); await close(); await b.go("kitchen", { dish: "dish_salsa" }); await wait(300); await say("kitchen eat"); await close();
await b.go("bag"); await say("bag"); if (await tap(".li-tile")) { await wait(400); await say("bag item"); await close(); }
await b.go("jobs"); await say("crew"); if (await tap(".li-offer, .li-row, button.li-mate", "Kitten")) { await wait(400); await say("crew one"); await close(); }
await b.go("taxes"); await say("taxes"); await b.go("museum"); await say("museum"); await b.go("trophies"); await say("trophies"); await b.go("goals").catch(() => {}); await say("goals"); await b.go("companions").catch(() => {}); await say("companions");
await b.go("sea"); await wait(3000); await say("sea"); console.log(p.errors); await b.done();
