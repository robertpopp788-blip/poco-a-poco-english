/* Ten rounds in a row, the way a daily player has them: whatever the end screen's main button leads to. Prints what came up and how long it
   took, and keeps a picture of every question, answer and end.   node next/test/learn/ten.mjs <folder> [en|es] [width] [height] [rounds] [days] */
import { open, wait } from "./drive.mjs";
import { mkdir, writeFile } from "node:fs/promises";
const [dir = "next/shots/ten", side = "en", W = "390", H = "844", N = "10", days = "6", mic = "mic"] = process.argv.slice(2);
await mkdir(dir, { recursive: true });
const d = await open({ side, width: +W, height: +H, help: true, mic: mic === "mic" }), p = d.page, log = [];
// A save some days old: a few things of each kind, in different boxes, some of them due.
await p.evaluate((days) => { const P = app.P(), c = app.content.now(), items = P.items || app.S.items; for (const [k, per] of [["grammar", 4], ["speaking", 4], ["translate", 1], ["vocab", 5]]) { const n = Math.min(c[k].length, per * days); c[k].slice(0, n).forEach((it, i) => { const age = Math.floor((n - i) / per); app.S.items[it.id] = { box: Math.max(0, Math.min(4, age - (i % 3 === 0 ? 1 : 0))), due: i % 2 ? app.today() : "2099-01-01", seen: 2, right: 2, wrong: 0, last: "2026-12-20" }; }); if (P.skills[k]) P.skills[k].ptr = n; } app.save(); }, +days);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const shot = (n) => p.screenshot({ path: `${dir}/${n}.png` });
await d.lesson("grammar");
for (let r = 1; r <= +N; r++) {
  const t0 = Date.now(), kinds = []; let q = 0;
  for (; q < 60; q++) {
    const t = await d.type(); if (t === "end") break;
    if (t === "sheet") { await d.next(); continue; }
    kinds.push(t); await wait(700); await shot(`r${String(r).padStart(2, "0")}-${String(q).padStart(2, "0")}a-${t}`);
    const ok = rnd() > 0.17; await d.play1(ok); if (!["rule", "meet", "dash", "lines", "sort"].includes(t)) { await wait(900); for (let i = 0; i < 12 && !["sheet", "end"].includes(await d.type()); i++) await wait(150); }
    if (await d.type() === "sheet") { await shot(`r${String(r).padStart(2, "0")}-${String(q).padStart(2, "0")}b-${ok ? "ok" : "no"}`); await d.next(); } else await wait(300);
  }
  await wait(2300); await shot(`r${String(r).padStart(2, "0")}-99end`);
  const e = await p.evaluate(() => ({ title: document.querySelector(".pl").round.title?.main ?? String(document.querySelector(".pl").round.title), text: document.querySelector(".pl-paper").innerText.replace(/\n+/g, " | "), main: document.querySelector(".pl-ebtns .main").innerText, below: [...document.querySelectorAll(".pl-paper > *")].filter((x) => x.getBoundingClientRect().bottom > document.querySelector(".pl-ebtns").getBoundingClientRect().top + 2).map((x) => x.className) }));
  log.push({ r, ...e, kinds: kinds.join(" "), secs: Math.round((Date.now() - t0) / 1000) }); console.log(JSON.stringify(log.at(-1)));
  const rest = side === "en" ? ["words", "sort", "grammar", "paragraph", "words", "speaking", "grammar"] : ["vocab", "gender", "grammar", "reading", "verbs", "speaking", "grammar"];
  if (r >= 3) await d.lesson(rest[(r - 3) % 7], "extra"); else await p.click(".pl-ebtns .main"); // the word boards are another area's: after the daily three she picks a lesson
  await wait(900);
  if (!(await p.$(".pl"))) { console.log("left the rounds: " + await p.evaluate(() => document.body.dataset.screen + " " + document.querySelector("#screens, main, body").innerText.slice(0, 200))); break; }
  await p.waitForSelector(".pl-ex", { timeout: 8000 }).catch(() => {});
}
console.log("errors", p.errors); await writeFile(`${dir}/log.json`, JSON.stringify(log, null, 1)); await d.done();
