/* node next/test/play_test.mjs   The outdoor games of the Spanish and the Geography island: their words and questions in node, then every game
   played to its end in the real game by somebody quick, on a phone and on a laptop. SHOTS=dir keeps pictures. */
import { execFileSync } from "node:child_process"; import { readFileSync, readdirSync } from "node:fs"; import { fileURLToPath } from "node:url";
import { check, finish, load } from "./lib.mjs"; import { open } from "./story/shot.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let CARDS, HOURS;

{ // ---------- words and questions ----------
  const { mods: [C, W], close } = await load(["cards", "words"].map((n) => `src/world/places/play/${n}.js`)); CARDS = C.CARDS; const word = (c) => c.es.split(" ")[1];
  check("no insects and no webs", !CARDS.some((c) => /abeja|araña|luciérnaga|mariposa|hormiga|grillo|mosca|catarina|insect/i.test(c.es + c.say + c.help)));
  const told = CARDS.filter((c) => c.say.toLowerCase().includes(word(c))).map((c) => c.es); check("lotería: 54 cards, each with a picture and a riddle that doesn't say the word", CARDS.length === 54 && new Set(CARDS.map((c) => c.es)).size === 54 && CARDS.every((c) => C.picture(c).length > 250 && c.help) && !told.length, told);
  check("the deck is hers: words of her level, and a few easier ones", [1, 2, 3, 4].every((l) => { const d = C.deck(l); return d.length === 18 && new Set(d).size === 18 && d.filter((c) => c.lvl === l).length >= 12 && d.every((c) => c.lvl === l || c.lvl === l - 1); }));
  check("three in a row, up, across or slanting", C.lines(new Set([0, 4, 8])).length === 1 && C.lines(new Set([0, 1, 5])).length === 0 && C.lines(new Set([0, 1, 2, 3, 6])).length === 2);
  const calls = [1, 2, 3, 4].map((l) => Array.from({ length: 900 }, () => W.call(l))), kinds = calls.map((l) => new Set(l.map((c) => c.say)).size);
  check("Pili: every corner is called at every level, no call means two corners", calls.every((l) => { const m = new Map(); let ok = true; for (const c of l) { const k = c.v * 3 + c.h; if (m.has(c.say) && m.get(c.say) !== k) ok = false; m.set(c.say, k); } return ok && new Set(m.values()).size === 6; }));
  check("higher levels hear it in more ways", kinds[0] === 6 && kinds.slice(1).every((n) => n > 6), kinds);
  const hours = [1, 2, 3, 4].flatMap((l) => Array.from({ length: 1500 }, (_, i) => W.hour(l, i % 20))), asked = hours.filter((q) => !q.ring), odd = asked.find((q) => q.options.length !== 4 || new Set(q.options).size !== 4 || !q.options.includes(q.right));
  check("the clock: four different answers with the right one among them", !odd, odd); check("beginners hear full hours only", Array.from({ length: 300 }, (_, i) => W.hour(1, i % 20)).every((q) => q.q === 0));
  check("and it speaks as they do in Mexico", W.clockText(1, 0) === "Es la una." && W.clockText(7, 2) === "Son las siete y media." && W.clockText(12, 3) === "Es cuarto para la una.");
  const all = ["rojo", "amarillo", "verde", "azul", "morado"].flatMap((c) => ["paleta", "caramelo", "estrella"].map((t) => [t, c])); check("the sweets they call always exist, and others too", [1, 2, 3, 4].every((l) => Array.from({ length: 300 }, () => W.wish(l)).every((w) => { const n = all.filter((x) => w.is(...x)).length; return n > 0 && n < 15; })));
  HOURS = Object.fromEntries(Array.from({ length: 48 }, (_, i) => [W.clockText(1 + (i >> 2), i % 4), [1 + (i >> 2), i % 4]])); close();
}
{ // ---------- no sound effects: music and the answer cues only (PARITY O5) ----------
  const dir = new URL("../src/world/places/play/", import.meta.url), used = readdirSync(dir).filter((f) => f.endsWith(".js")).flatMap((f) => [...readFileSync(new URL(f, dir), "utf8").matchAll(/sound\.([\w.]+)/g)].map((m) => m[1])).filter((x) => !["game.start", "game.cue", "game.heat", "game.leave", "js"].includes(x));
  check("no sound effects in the outdoor games", !used.length, used);
}
execFileSync(process.execPath, [fileURLToPath(new URL("../build.mjs", import.meta.url))]);
const heard = Object.fromEntries(CARDS.flatMap((c) => [[c.say, c.es], ["¡" + c.es[0].toUpperCase() + c.es.slice(1) + "!", c.es]]));
/* What somebody quick does, in the page: looks at the screen, taps, and time runs a little faster. */
const player = ([heard, hours]) => {
  const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const said = () => ($(".room-say")?.firstElementChild || $(".room-say"))?.innerText || "", btn = (r) => all(".room-acts button").find((b) => r.test(b.innerText)), over = () => !!$(".lot-end") || (/récord|best/i.test($(".room-score")?.innerText || "") && !!btn(/again|otra/i));
  const start = async (id, spot) => { const w = app.world; w.actor("player").place(spot); w.engine.rig.snap(w.engine.player.walker); await nap(350); w.thing(id).run(); for (let i = 0; i < 60 && !$(".room-game"); i++) await nap(100); await nap(700); return !!$(".room-game"); };
  const fits = () => all(".room-game button").filter((b) => b.offsetParent && !b.matches(".play-sweet")).filter((b) => { const r = b.getBoundingClientRect(); return r.left < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2 || r.top < -2; }).map((b) => b.innerText || b.className);
  const run = async (step, most = 1500) => { let bad = []; for (let i = 0; i < most && $(".room-game"); i++) { if (over() && i > 5) break; await step(i); if (i % 40 === 9) bad = bad.concat(fits()); await nap(25); app.world.engine.skip(0.12); } await nap(250); return { over: over(), score: $(".room-score")?.innerText || "", bad: [...new Set(bad.concat(fits()))] }; };
  let last = "";
  window.quick = { seen: [],
    start, close: async () => { btn(/done|listo/i)?.click(); await nap(400); const e = app.world.engine; return !$(".room-game") && !e.frozen && !document.body.classList.contains("on-trip") && ![...e.actors.keys()].some((k) => k.startsWith("play:")) && e.player.group.visible; },
    loteria: () => run(() => { const go = btn(/lotería/i) || btn(/riddle|adivin|listen first|primero|how did|me fue/i); if (go) return go.click(); const s = said(), name = heard[s]; if (!name || s === last || !btn(/no la tengo/i)) return; last = s; const t = all(".lot-tile").find((x) => x.querySelector("b").textContent.toLowerCase() === name); (t || btn(/no la tengo/i)).click(); }, 2500),
    futbol: () => run((i) => { const r = all(".play-ring"), s = said().toLowerCase(); if (r[0].disabled || !/arriba|abajo|pasto|travesaño|por /.test(s)) return; let h = /izquierd/.test(s) ? 0 : /derech/.test(s) ? 2 : 1; if (i > 400) h = (h + 1) % 3; r[(/abajo|pasto/.test(s) ? 3 : 0) + h].click(); }),
    pinata: () => run(() => {
      if ($(".play-reach.now")) btn(/dale/i)?.click(); const w = said().toLowerCase(), t = { rojo: "roj", amarillo: "amarill", verde: "verde", azul: "azul", morado: "morad" };
      for (const b of all(".play-sweet:not([data-is])")) { const [k, c] = b.getAttribute("aria-label").split(" "); const ok = /menos/.test(w) ? !w.includes(k) : /^ni/.test(w) ? !w.includes(t[c]) : w.includes(t[c]) || w.includes(k); if (ok) b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true })); }
    }),
    /* By eye: a swing to one side is a stroke, a small one a quarter; still for a while, and she knows the hour. Stops trying after ten. */
    campanas: () => { let big = 0, small = 0, far = 0, side = 0, still = 0, left = null; const bell = app.world.engine.root.getObjectByName("dyn_bell"); return run(() => {
      const a = bell.rotation.z, b = all(".play-pick:not([data-is])"), s = said(), done = parseInt($(".room-score").innerText) >= 10; if (Math.abs(a) > .08) { if (side && Math.sign(a) !== side) { far > .4 ? big++ : small++; far = 0; } side = Math.sign(a); far = Math.max(far, Math.abs(a)); still = 0; } else { if (far) { far > .4 ? big++ : small++; far = side = 0; } still++; }
      if (hours[s] && all(".play-pick").length === 0 && btn(/^(ring|tocar|hour|hora)$/i)) { left ??= [...hours[s]]; big = small = 0; if (still < 2) return; const k = left[0] ? 0 : left[1] ? 1 : -1; if (k < 0) return; left[k]--; still = 0; return btn(k ? /^(quarter|cuarto)$/i : /^(ring|tocar|hour|hora)$/i).click(); }
      left = null; if (b.length !== 4) { big = small = still = 0; return; } if (!big && still > 40) { still = 0; return btn(/^(again|otra vez)$/i).click(); } if (!big || still < 14) return;
      const t = Object.keys(hours).find((x) => hours[x][0] === big && hours[x][1] === small), x = b.find((x) => x.lastElementChild.innerText.trim() === t || x.innerText.includes(t)); quick.seen.push([big, small, !!x]); (done || !x ? b.find((y) => y !== x) : x).click(); big = small = 0;
    }, 6000); },
    /* Hits the buzzer, now by hand, now with the space bar; once in a while she lets Click have it */
    quiz: () => { let n = 0, was = "", late = false; return run(() => {
      const q = $(".room-game h2").innerText, z = $(".quiz-buzz"), b = all(".play-pick"); if (q !== was) { was = q; n++; late = n % 4 === 0; } quick.heads = (quick.heads || []).concat(all(".quiz-board").map((x) => x.getAttribute("aria-label")).join(" ")).slice(-1); if (/^Click!|^Me!|I know/.test($(".quiz-says.foe")?.innerText || "")) quick.foe = true;
      if (z && !late) return n % 2 ? z.click() : dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true })); if (b.length && !b[0].getAttribute("aria-disabled")) { quick.buzzed = (quick.buzzed || 0) + 1; b.find((x) => !x.dataset.is).click(); }
    }, 3000); },
    walk: () => run(() => { const b = all(".play-pick:not([data-is])"); if (!b.length || b[0].getAttribute("aria-disabled")) return; if (/order/i.test($(".room-game h2").innerText)) return b[Math.floor(Math.random() * b.length)].click(); if (b.length === 6) b[0].click(); }),
    flags: () => run(() => { const b = all(".play-pick"); if (b.length && !b.some((x) => x.dataset.is)) b[1].click(); })
  };
};
const ES = ["loteria", "futbol", "pinata", "campanas"], GEO = ["quiz", "walk", "flags"], SPOT = { campanas: "bells", flags: "flagpole" };
const only = (l) => l.filter((g) => !process.env.ONLY || process.env.ONLY === g);
for (const [side, size, list] of [["es", "390x844", only(ES)], ["geo", "390x844", only(GEO)], ["es", "1280x800", only(ES)], ["geo", "1280x800", only(GEO)]].filter((x) => x[2].length)) {
  const b = await open(`side=${side}&time=16:00`, size), p = b.page, at = `${side} ${size}: `, shot = (n) => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
  await p.waitForFunction("app.world.engine?.live && app.world.engine.player?.model", { timeout: 30000 }); await wait(4000); await p.evaluate(player, [heard, HOURS]);
  if (side === "geo") {
    await p.evaluate(async () => { app.S.life = app.S.life || {}; app.S.life.geoLearn = { ...(app.S.life.geoLearn || {}), flag: { day: app.today(), code: "mx", ok: true } }; await app.world.refresh(); }); await wait(2500);
    check(at + "the statues have their names on, and today's flag is up", await p.evaluate(() => !!app.world.engine.root.getObjectByName("plates") && !!app.world.engine.root.getObjectByName("flag")));
  }
  for (const g of list) {
    const spot = SPOT[g] || g, before = await p.evaluate(() => app.S.eco.carrots), ok = await p.evaluate((i, s) => quick.start(i, s), `${side}:${spot}`, spot); if (!check(at + g + " opens", ok)) continue;
    await wait(900); await shot(`${g}-${size}`);
    const r = await p.evaluate((g) => quick[g](), g); await shot(`${g}-${size}-end`);
    const [n, kept] = await p.evaluate(() => [app.S.eco.carrots, app.S.next?.places?.bests || {}]); if (process.env.LOUD) console.log(at + g, r.score, "carrots", n - before);
    check(at + g + " can be played to its end", r.over, r); if (g === "quiz") { const w = await p.evaluate(() => [quick.buzzed, quick.foe, quick.heads]); check(at + "the show: she buzzes, Click buzzes, both have their points on the desk", w[0] >= 3 && w[1] && /You: \d+ Click: \d+/.test(w[2]), w); }
    if (g === "campanas") check(at + "the bells can be counted by eye, ten hours without a miss", kept.campanas >= 10, [kept, await p.evaluate(() => quick.seen)]); check(at + g + ": every button is on the screen", !r.bad.length, r.bad); check(at + g + ": a best that stays, and at most one carrot", Object.keys(kept).length > 0 && n - before <= 1 && n >= before, [n - before, kept]);
    check(at + g + ": leaving puts everything back", await p.evaluate(() => quick.close()));
  }
  const g = SPOT[list[0]] || list[0]; await p.evaluate((i, s) => quick.start(i, s), `${side}:${g}`, g); await p.keyboard.press("Escape"); await wait(300); check(at + "Escape leaves in the middle", await p.evaluate(() => quick.close()));
  const real = p.errors.filter((e) => !/favicon/.test(e)); check(at + "no errors", !real.length, real.slice(0, 4)); check(at + "nothing left this machine", !p.outside.length, p.outside); await b.done();
}
finish();
