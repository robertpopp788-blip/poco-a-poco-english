/* The lessons in a real browser: every game answered right and wrong, by finger and by keyboard, leaving and coming back, the last screen,
   "my answer should count", nothing cut off, reduced motion. Build first (bash next/build.sh js). SHOTS=1 keeps pictures in next/shots/. */
import { check, finish } from "./lib.mjs";
import { open, wait } from "./learn/drive.mjs";

const seeded = () => { const S = app.S, c = app.content.now(), put = (k, boxes) => { c[k].slice(0, boxes.length).forEach((it, i) => { S.items[it.id] = { box: boxes[i], due: app.today(), seen: 3, right: 3, wrong: 0 }; }); S.skills[k].ptr = boxes.length; }; put("grammar", [1, 2, 3, 4, 5, 6]); put("speaking", [1, 2, 3]); const talk = c.speaking.find((x) => x.kind === "talk"); S.items[talk.id] = { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0 }; put("vocab", [1, 2, 5, 5, 6, 6]); app.save(); };
/* What is cut off or too small on the screen now. */
const flaws = () => { const out = [], W = innerWidth, see = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width && r.height && s.visibility !== "hidden" && s.opacity !== "0"; };
  if (!document.querySelector(".pl-ex")?.getAnimations().length && document.querySelector(".pl-stage").scrollWidth > document.querySelector(".pl-stage").clientWidth + 1) out.push("the page scrolls sideways: " + [...document.querySelectorAll(".pl-stage *")].filter((e) => e.getBoundingClientRect().right > W - 8).map((e) => e.className).slice(0, 5));
  document.querySelectorAll(".pl button").forEach((b) => { if (!see(b)) return; const r = b.getBoundingClientRect(); if (r.left < -1 || r.right > W + 1) out.push("cut off: " + b.textContent); if (r.height < 43.5 || r.width < 40) out.push(`small: ${b.textContent || b.getAttribute("aria-label")} ${Math.round(r.width)}x${Math.round(r.height)}`); if (b.scrollWidth > b.clientWidth + 2) out.push("text too wide: " + b.textContent); });
  document.querySelectorAll(".pl *").forEach((e) => { if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && see(e) && !e.closest("svg") && parseFloat(getComputedStyle(e).fontSize) < 15) out.push(`tiny text: ${e.textContent} ${getComputedStyle(e).fontSize}`); });
  return [...new Set(out)]; };
const st = (d) => d.round((r) => ({ done: r.done, right: r.right, streak: r.streak, best: r.best, total: r.total, queue: r.queue.length, missed: r.missed.length, id: r.item?.id, retry: !!r.item?.retry, ended: r.ended }));

{ /* every question of the three daily lessons and the words, on a small phone */
  const d = await open({ width: 360, height: 780, mic: true, help: true, set: seeded }), p = d.page, kinds = new Set();
  await p.evaluate(() => { window.EV = []; for (const e of ["answer", "round:end", "carrots", "round:leave"]) app.on(e, (x) => EV.push([e, x])); });
  for (const skill of ["grammar", "speaking", "words"]) {
    await d.lesson(skill); let i = 0;
    for (; i < 60; i++) {
      const t = await d.type(); if (t === "end") break;
      kinds.add(t); const f = await p.evaluate(flaws); check(`${skill} ${t}: nothing cut off`, !f.length, f);
      const before = await st(d), ok = i % 4 !== 3; await d.answer(ok);
      if (["rule", "meet", "dash"].includes(t)) { await wait(420); continue; }
      await p.waitForSelector(".pl-next", { timeout: 9000 }); await wait(320);
      const a = await st(d);
      check(`${skill} ${t}: ${ok ? "right" : "wrong"} is seen as such`, ok ? a.streak === before.streak + 1 : a.streak === 0, [before, a]);
      if (!ok && !before.retry && t !== "talk") check("a miss comes back", a.queue === before.queue + 1, [before, a]);
      const g = (await d.type()) === "sheet" ? await p.evaluate(flaws) : []; check(`${skill} ${t} answered: nothing cut off`, !g.length, g);
      await d.next();
    }
    await wait(700); check(skill + " ends", (await d.type()) === "end"); const f = await p.evaluate(flaws); check(skill + " end: nothing cut off", !f.length, f);
    if (process.env.SHOTS) { await wait(1800); await d.shot("test-end-" + skill); }
  }
  check("every game came up", ["pick", "build", "type", "say", "meet", "talk", "dash"].every((k) => kinds.has(k)), [...kinds]);
  const ev = await p.evaluate(() => EV);
  check("the rounds were paid", ev.filter((e) => e[0] === "carrots").length === 3 && await p.evaluate(() => app.S.eco.carrots > 0), ev.filter((e) => e[0] === "carrots"));
  check("the ends were told", ev.filter((e) => e[0] === "round:end").map((e) => e[1].id).join() === "lesson:grammar,lesson:speaking,lesson:words");
  check("today is written down", await p.evaluate(() => { const x = app.S.days[app.today()]; return !!x.grammar && !!x.speaking && x.grammar.n > 0; }));
  await p.evaluate(() => document.querySelector('.pl [data-id="home"]').click()); await p.waitForFunction(() => document.body.dataset.screen === "home"); check("and back to the island", true);
  check("no errors", !p.errors.length, p.errors); check("nothing left this machine", !p.outside.length, p.outside); await d.done();
}

{ /* leaving half way, coming back, the browser's back, an accepted protest, sorting, paragraphs */
  const d = await open({ set: seeded }), p = d.page;
  await d.lesson("grammar"); await d.answer(true); await p.waitForSelector(".pl-next"); await d.next(); await d.answer(false); await p.waitForSelector(".pl-next"); await d.next();
  const a = await st(d); await p.click(".pl-x"); await p.waitForSelector("dialog[open]"); check("leaving asks first", true);
  await p.evaluate(() => document.querySelector("dialog[open] .btn.main").click()); await wait(200); check("and staying stays", (await st(d)).id === a.id);
  await p.evaluate(() => history.back()); await p.waitForSelector("dialog[open]"); await p.evaluate(() => document.querySelector("dialog[open] .btn.quiet").click());
  await p.waitForFunction(() => document.body.dataset.screen === "home"); check("leave goes home", true);
  check("the way back is offered", await p.evaluate(() => { const s = app.nextStep(); return s.resume && s.id === "grammar"; }));
  await p.evaluate(() => app.go(...app.nextStep().go)); await p.waitForSelector(".pl-ex"); await wait(300); const b = await st(d);
  check("the round goes on where it was", b.done === a.done && b.right === a.right && b.id === a.id && b.queue === a.queue, [a, b]);
  await p.evaluate(() => app.flush()); await p.reload(); await p.waitForSelector(".pl-ex, #next-step", { timeout: 9000 }); await wait(500);
  if (!(await p.$(".pl-ex"))) { await p.evaluate(() => app.content.load("en").then(() => app.go(...app.nextStep().go))); await p.waitForSelector(".pl-ex"); }
  check("also after the page was loaded again", (await st(d)).done === a.done);
  await d.play((i) => i % 3 !== 1); check("a resumed round ends", (await st(d)).ended); check("and isn't offered any more", await p.evaluate(() => !app.nextStep().resume && !app.S.next.round.en));

  await p.evaluate(() => { const S = app.S, c = app.content.now(); const it = c.vocab.find((v) => v.en === "bathroom") || c.vocab[0]; c.vocab.forEach((v) => delete S.items[v.id]); S.items[it.id] = { box: 2, due: app.today(), seen: 3, right: 3, wrong: 0 }; S.skills.vocab.load = 0; S.skills.vocab.ptr = c.vocab.length; Math.random = () => 0; window.IT = it; });
  await d.lesson("words"); await p.type(".pl-in", await p.evaluate(() => "the " + IT.en + "ss")); await p.keyboard.press("Enter"); await wait(900);
  if (await p.$(".pl-protest button")) {
    check("a miss drops the box", await p.evaluate(() => app.S.items[IT.id].box < 2)); await p.click(".pl-protest button"); await wait(300);
    check("an accepted protest takes the miss back", await p.evaluate(() => app.S.items[IT.id].box === 3 && app.S.extra[IT.id].en.length === 1) && (await st(d)).right === 1 && (await st(d)).queue === 0, await p.evaluate(() => [app.S.items[IT.id], app.S.extra, document.querySelector(".pl-protest").textContent]));
  } else check("the protest button is there", false, await d.type());

  await p.evaluate(() => { app.S.sorted = {}; app.S.items = {}; }); await d.lesson("sort"); await p.keyboard.press("ArrowLeft"); await wait(350); await p.keyboard.press("Enter"); await wait(700);
  check("a word to learn goes left", await p.evaluate(() => Object.keys(app.S.sorted).length === 1 && document.querySelector(".pl-basket.learn b").textContent === "1"));
  await p.type(".pl-in", await p.evaluate(() => { const w = document.querySelector(".pl-wcard .pl-word").textContent; return document.querySelector(".pl").round.item.cards.find((c) => c.word === w).answer.split("/")[0].replace(/\(.*\)/, "").trim(); })); await wait(1400);
  check("a word she knows lands by itself, in box 4", await p.evaluate(() => Object.values(app.S.items).length === 1 && Object.values(app.S.items)[0].box === 4));
  await d.lesson("paragraph"); const n = await d.round((r) => r.item.lines.length);
  for (let i = 0; i < n; i++) { await p.type(".pl-write", await d.round((r, i) => r.item.lines[i].model, i)); await p.keyboard.press("Enter"); await wait(450); await p.keyboard.press("Enter"); await wait(350); }
  await wait(500); check("a paragraph both ways, only with keys, 100%", (await st(d)).ended && await p.evaluate(() => Object.values(app.S.para)[0].best === 1), await p.evaluate(() => [app.S.para, document.querySelector(".pl").innerText.slice(0, 300)]));
  await d.lesson("translate"); const m = await d.round((r) => r.item.lines.length);
  for (let i = 0; i < m; i++) { await p.type(".pl-write", await d.round((r, i) => r.item.lines[i].model.split(" | ")[0], i)); await p.keyboard.press("Enter"); await wait(450); await p.keyboard.press("Enter"); await wait(350); }
  await p.keyboard.press("Enter"); await wait(600); check("Translate is done sentence by sentence and she marks it", (await st(d)).ended && await p.evaluate(() => app.S.days[app.today()].translate.c === 1));
  check("no errors", !p.errors.length, p.errors); await d.done();
}

{ /* the beat follows the streak, and says nothing when it shouldn't */
  const d = await open({ sound: true, set: seeded }), p = d.page, mu = () => d.round((r) => r.music());
  await p.mouse.click(200, 300); await d.lesson("words"); await wait(300); const a = await mu(); check("a beat plays in a round, quietly at first", a.on && a.music && a.want === 0, a);
  for (let i = 0; i < 14 && (await mu()).want < 2; i++) { const t = await d.type(); await d.answer(true); if (!["meet", "dash"].includes(t)) { await p.waitForSelector(".pl-next"); await d.next(); } else await wait(420); }
  const b = await mu(); check("more of the band with the streak", b.want >= 2 && b.cues >= 4 && b.misses === 0, b);
  while ((await d.type()) === "meet") { await d.answer(); await wait(420); } await d.answer(false); await p.waitForSelector(".pl-next"); const c = await mu(); check("a miss sends the band home", c.want === 0 && c.misses === 1, c);
  await p.evaluate(() => { app.S.settings.gameMusic = false; app.S.settings.answerSounds = false; }); await p.click(".pl-x"); await p.waitForSelector("dialog[open]"); await p.evaluate(() => { window.M = document.querySelector(".pl").round.music; document.querySelector("dialog[open] .btn.quiet").click(); }); await wait(900);
  check("silence on the island", await p.evaluate(() => !M().on && !M().music));
  await d.lesson("grammar"); await d.answer(true); await wait(500); const e = await mu(); check("both can be switched off", !e.music && e.cues === c.cues, e);
  check("no errors", !p.errors.length, p.errors); await d.done();
}

{ /* a laptop, only the keyboard, less motion, no microphone, the misses too */
  const d = await open({ width: 1280, height: 800, calm: true, set: seeded }), p = d.page; await d.lesson("grammar");
  for (let i = 0; i < 40; i++) {
    const t = await d.type(); if (t === "end") break;
    const it = await d.round((r) => ({ right: r.item.right, show: r.item.show, full: r.item.full }));
    if (t === "pick") await p.keyboard.press(String(1 + await p.evaluate((w) => [...document.querySelectorAll(".pl-chip")].findIndex((c) => c.dataset.w === w), it.right)));
    else if (t === "type") await p.keyboard.type(it.show);
    else if (t === "build") { for (const w of it.full.split(/\s+/)) await p.keyboard.type(w.toLowerCase().replace(/[^a-z0-9]/g, "") + " "); await p.keyboard.press("Enter"); }
    else if (t === "dash") { await p.keyboard.press("Enter"); for (let k = 0; k < 6; k++) { await wait(200); const left = await p.evaluate(() => { const r = document.querySelector(".pl").round, s = document.querySelector(".pl-card.dash").textContent, c = r.item.cards.find((c) => c.options.includes(document.querySelector(".pl-pad").dataset.w) && s.startsWith(c.s.split("___")[0].trim())); return document.querySelector(".pl-pad").dataset.w === c.right; }); await p.keyboard.press(left ? "ArrowLeft" : "ArrowRight"); await wait(620); } await wait(700); continue; }
    else await p.keyboard.press("Enter");
    await wait(450); if (t !== "rule") { check(`keys: ${t} is right`, await p.evaluate(() => !!document.querySelector(".pl-fb.ok")), it); await p.keyboard.press("Enter"); await wait(250); }
  }
  await wait(400); const e = await st(d); check("a whole lesson with the keyboard", e.ended && e.right === e.total, e);
  check("the quick finish keeps its best", await p.evaluate(() => app.S.next.dash["en:grammar"] === 6), await p.evaluate(() => app.S.next.dash));
  check("Enter leads on", await p.evaluate(() => document.activeElement?.closest(".pl-ebtns") && /Next/.test(document.activeElement.textContent)));
  check("no errors", !p.errors.length, p.errors); await d.done();
}
finish();
