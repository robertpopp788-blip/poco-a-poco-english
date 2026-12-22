/* Playing a round from a test: opens the game with a save, answers questions right or wrong, whichever game each one is.
     const d = await open({ side: "en", width, height, S: (S) => { change the save } })
     await d.lesson("grammar")   await d.answer(true)   await d.next()   await d.shot("name")   d.page   await d.done() */
import { browser } from "../lib.mjs";
import path from "node:path"; import { fileURLToPath } from "node:url";
const SHOTS = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../shots");
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function open({ side = "en", level = 1, width = 390, height = 844, help = false, mic = false, calm = false, voice = true, sound = false, set } = {}) {
  const b = await browser({ width, height, keep: true }), { page, url } = b;
  if (calm) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  // A voice and a microphone the test decides about: window.HEAR = "what she says"
  await page.evaluateOnNewDocument((mic, voice) => {
    window.SAID = [];
    const synth = { speaking: false, getVoices: () => [], addEventListener() {}, cancel() { clearTimeout(synth.t); synth.speaking = false; }, speak(u) { window.SAID.push(u.text); synth.speaking = true; clearTimeout(synth.t); synth.t = setTimeout(() => { synth.speaking = false; }, 60 * window.VOICE_MS / 60 || 700); } };
    if (voice) { Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true }); window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; } else { Object.defineProperty(window, "speechSynthesis", { value: undefined }); delete window.speechSynthesis; }
    const R = mic ? class { start() { const words = (window.HEAR ?? "").split(" "); let n = 0; const tick = () => { if (this.off) return; n++; this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: words.slice(0, n).join(" ") }], { isFinal: n >= words.length, length: 1 })] }); if (n < words.length) this.t = setTimeout(tick, 90); else if (!window.HOLD) this.t = setTimeout(() => this.onend?.(), 120); }; this.t = setTimeout(tick, 120); } stop() { clearTimeout(this.t); this.off = true; setTimeout(() => this.onend?.(), 10); } abort() { this.stop(); } } : undefined;
    window.SpeechRecognition = window.webkitSpeechRecognition = R;
  }, mic, voice);
  if (sound) await page.evaluateOnNewDocument(() => { window.WITH_SOUND = true; });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForFunction(() => window.app && document.body.classList.contains("ready"));
  await page.evaluate(async (side, level, help) => { await app.setSide(side, { to: null }); await app.content.load(side); await app.begin({ name: "", level }); app.S.settings.es = help; app.S.settings.sound = !!window.WITH_SOUND; app.save(); await app.reset("home"); }, side, level, help);
  if (set) await page.evaluate(set);
  const d = {
    ...b, page,
    round: (f, ...a) => page.evaluate(`(${f})(document.querySelector(".pl")?.round, ...${JSON.stringify(a)})`),
    async lesson(skill, mode = "normal") { await page.evaluate((skill, mode) => app.go("lesson", { skill, mode }), skill, mode); await page.waitForSelector(".pl-ex, .pl-end", { timeout: 10000 }); await wait(350); },
    type: () => page.evaluate(() => { const r = document.querySelector(".pl")?.round; return r?.ended ? "end" : document.querySelector(".pl-fb:not([hidden])") ? "sheet" : [...document.querySelector(".pl-ex").classList].find((c) => c.startsWith("pl-t-")).slice(5); }),
    shot: (name) => page.screenshot({ path: path.join(SHOTS, name + ".png") }),
    /** Answers the question on screen. Cards that teach are read. */
    async answer(ok = true) {
      const t = await d.type(), tap = (s) => page.click(s), it = await page.evaluate(() => { const i = document.querySelector(".pl").round.item; return { right: i.right ?? i.answer, answers: i.answers, show: i.show, full: i.full, text: i.text, tiles: i.tiles, gap: i.gap, n: i.lines?.length, models: i.lines?.map((l) => l.model) }; });
      if (t === "pick" || t === "choice") { await page.evaluate((w, ok) => { const c = [...document.querySelectorAll(".pl-chip")]; c.find((b) => (b.dataset.w === w) === ok).click(); }, it.right, ok); }
      else if (t === "type") { await page.type(".pl-in", ok ? it.show || it.answers[0] : "zzz", { delay: 5 }); if (await d.type() !== "sheet") await page.keyboard.press("Enter"); }
      else if (t === "build") { const want = it.full.split(/\s+/); if (!ok) want.reverse(); for (const w of want) await page.evaluate((w) => [...document.querySelectorAll(".pl-bank .pl-tile")].find((b) => b.dataset.w === w).click(), w); await tap(".pl-main"); }
      else if (t === "say") { if (await page.$(".pl-mic")) { for (let i = 0; i < 3 && await d.type() === "say"; i++) { await page.evaluate((s) => { window.HEAR = s; }, ok ? it.text : "something else"); await tap(".pl-mic"); await wait(1400); } } else await tap(ok ? ".pl-main" : ".pl-minor button"); }
      else if (t === "talk") { if (await page.$(".pl-mic")) { await page.evaluate((ok) => { window.HEAR = ok ? "I get up at seven and I have coffee with milk and then I go to work by bus every day with my sister" : "I go"; }, ok); await tap(".pl-mic"); await wait(ok ? 2600 : 900); await tap(".pl-main"); await wait(500); } else await tap(ok ? ".pl-main" : ".pl-minor button"); }
      else if (t === "spot") await page.evaluate((w, ok) => [...document.querySelectorAll(".pl-strip")].find((b) => (b.dataset.w === w) === ok).click(), it.right, ok);
      else if (t === "rule") await tap(".pl-main");
      else if (t === "meet") { await tap(".pl-main"); await wait(120); await tap(".pl-main"); }
      else if (t === "dash") await tap(".pl-minor [data-id=skip]");
      else throw new Error("don't know how to play " + t);
      return t;
    },
    /** The same for the long games: a paragraph line by line, the deck, the Spanish ones. Everything the lessons can ask. */
    async play1(ok = true) {
      const t = await d.type(), key = (k) => page.keyboard.press(k), n = await page.evaluate(() => document.querySelector(".pl").round.item.lines?.length || document.querySelector(".pl").round.item.cards?.length || 0);
      if (t === "lines") { for (let i = 0; i < n; i++) { await page.type(".pl-write", await d.round((r, i) => r.item.lines[i].model.split(" | ")[0], i)); await key("Enter"); await wait(450); await key("Enter"); await wait(350); } if (await d.type() === "lines") await key("Enter"); return t; }
      if (t === "sort") { for (let i = 0; i < n; i++) { await key("ArrowLeft"); await wait(300); await key("Enter"); await wait(450); } return t; }
      if (t.startsWith("es-")) { const it = await d.round((r) => ({ verb: !!r.item.verb, art: r.item.g?.art, show: r.item.show, answers: r.item.answers, right: r.item.right }));
        if (t === "es-verb") await page.evaluate((ok) => [...document.querySelectorAll(".pl-chip")].find((c) => (c.dataset.i === "0") === ok).click(), ok);
        else if (t === "es-gender") await key((it.art === "el") === ok ? "ArrowLeft" : "ArrowRight");
        else if (t === "es-hear") await page.evaluate((w, ok) => [...document.querySelectorAll(".pl-chip")].find((c) => (c.dataset.w === w) === ok).click(), it.right, ok);
        else if (t === "es-type") { await page.type(".pl-in", ok ? it.show || it.answers[0] : "zzz"); if (await d.type() !== "sheet") await key("Enter"); }
        else if (t === "es-say" || t === "es-talk") { // the microphone when she says it right, the self check ("Not yet") when she doesn't
          const push = (re) => page.evaluate((re) => { const b = [...document.querySelectorAll(".pl-stage button, .pl-main")].find((b) => b.offsetWidth && new RegExp(re, "i").test(b.innerText)); b?.click(); return !!b; }, re);
          if (ok && t === "es-say" && await page.$(".es-mic:not(:disabled)")) { await page.evaluate(() => { const r = document.querySelector(".pl").round, i = r.item; window.HEAR = i.full || i.text || i.model || ""; }); await page.click(".es-mic"); await wait(2200); if (await d.type() !== t) return t; }
          if (await push("can.t talk|check myself")) await wait(250);
          if (await push("I.ve (said|answered)")) await wait(250);
          await push(ok ? "^(clear|I said enough)" : "^not yet"); await wait(500); return t; }
        else if (t === "es-story") { await page.click(".pl-main"); for (let i = 0; i < 9 && await d.type() === t; i++) { await wait(250); await key("1"); await wait(300); if (await page.$(".pl-main:not([hidden])")) await page.click(".pl-main"); await wait(300); } }
        else { for (let i = 0; i < 6 && await d.type() === t; i++) { const b = await page.evaluateHandle((ok) => { const l = [...document.querySelectorAll(".pl-stage .es-foot button, .pl-main")].filter((b) => b.offsetWidth && !/mic/.test(b.className)); const g = l.filter((b) => (ok ? /yes|easy|got|good|said|done|reveal|check|hear|tap/i : /not|no|again|said|done|reveal/i).test(b.innerText)); return g[0] || l[0] || null; }, ok); if (b.asElement()) await b.asElement().click(); else { const m = await page.$(".es-foot button, .pl-mic"); if (m) await m.click(); } await wait(900); } }
        return t; }
      return d.answer(ok);
    },
    /** Waits for the feedback and goes on. */
    async next() { await page.waitForFunction(() => document.querySelector(".pl").round.ended || document.querySelector(".pl-next") || !document.querySelector(".pl-ex.pl-t-rule"), { timeout: 5000 }); await wait(330); if (await page.$(".pl-next")) await page.evaluate(() => document.querySelector(".pl-next")?.click()); await wait(350); },
    async play(ok = () => true, max = 60) { for (let i = 0; i < max; i++) { if (await d.type() === "end") return i; const t = await d.answer(ok(i)); if (!["rule", "meet", "dash"].includes(t)) { await page.waitForSelector(".pl-next", { timeout: 8000 }); await d.next(); } else await wait(400); } return -1; }
  };
  return d;
}
