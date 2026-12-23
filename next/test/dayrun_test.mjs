/* "Do all 3 now" (core/dayrun.js): one press starts the day's first lesson, a good end goes on to the next by itself, and a tap, something
   missed, or calmer movement leaves the going on to her. */
import { check, finish } from "./lib.mjs";
import { open, wait } from "./learn/drive.mjs";

const now = (p) => p.evaluate(() => ({ name: app.current().name, skill: document.querySelector(".pl")?.round?.id.split(":")[1], filling: !!document.querySelector(".pl-ebtns .filling"), next: document.querySelector(".pl-ebtns .btn.main")?.innerText.replace(/\s+/g, " ") || "", end: !!document.querySelector(".pl-end") }));
const begin = async (o) => { const d = await open({ width: 390, height: 844, ...o }), p = d.page; await p.evaluate(() => app.go("home")); await p.waitForSelector("#all-now"); await p.$eval("#all-now", (x) => x.click()); await p.waitForSelector(".pl-ex", { timeout: 10000 }); await wait(400); return { d, p }; };
/* the round as it is, played to its end */
const play = async (d, ok = true) => { let wrong = !ok; for (let i = 0; i < 80 && (await d.type()) !== "end"; i++) { if ((await d.type()) === "sheet") await d.page.keyboard.press("Enter"); else { const t = await d.play1(!wrong).catch((e) => { if (!/play sheet/.test(e)) throw e; return "rule"; }); /* what it was came up just then */ if (!["rule", "meet"].includes(t)) wrong = false; } await wait(300); } await d.page.waitForSelector(".pl-end", { timeout: 8000 }); };

{
  const { d, p } = await begin();
  let s = await now(p); check("one press starts the first of the three", s.skill === "grammar", s);
  await play(d); await wait(1300); s = await now(p); check("the end leads to the next, and the button fills up", /Next: Translate/.test(s.next) && s.filling, s);
  await p.waitForFunction(() => document.querySelector(".pl")?.round?.id === "lesson:translate" && !document.querySelector(".pl-end"), { timeout: 9000 }).catch(() => {}); s = await now(p); check("it goes on by itself", s.skill === "translate" && !s.end, s);
  await p.waitForSelector(".pl-ex"); await wait(400); await play(d); await wait(1300); s = await now(p);
  check("then the third", /Next: Speaking/.test(s.next), s); await p.mouse.click(200, 5); await wait(100); s = await now(p); check("a tap anywhere stops the going on", !s.filling, s); await wait(5500); s = await now(p); check("and she stays as long as she likes", s.end && s.skill === "translate", s);
  // somewhere else: the row is over, what is left is there as always
  await p.evaluate(() => app.go("home")); await p.waitForSelector(".today"); await p.evaluate(() => app.go("lesson", { skill: "speaking", mode: "normal" })); await p.waitForSelector(".pl-ex", { timeout: 10000 }); await wait(400); await play(d); await wait(1300); s = await now(p);
  check("on her own again: nothing starts by itself", !s.filling, s); check("no errors", !p.errors.length, p.errors); await d.done();
}
{
  const { d, p } = await begin(); await play(d, false); await wait(1500); const s = await now(p);
  check("with something to remember on the page it waits for her", /Next: Translate/.test(s.next) && !s.filling, s); await d.done();
}
{
  const { d, p } = await begin({ calm: true }); await play(d); await wait(1300); const s = await now(p);
  check("with calmer movement it waits too", /Next: Translate/.test(s.next) && !s.filling, s); await d.done();
}
finish();
