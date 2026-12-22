/* The lessons in a real browser: every game answered right and wrong, by finger and by keyboard, leaving and coming back, the last screen,
   "my answer should count", nothing cut off, reduced motion. Build first (bash next/build.sh js). SHOTS=1 keeps pictures in next/shots/. */
import { check, finish } from "./lib.mjs";
import { open, wait } from "./learn/drive.mjs";

const seeded = () => { const S = app.S, c = app.content.now(), put = (k, boxes) => { c[k].slice(0, boxes.length).forEach((it, i) => { S.items[it.id] = { box: boxes[i], due: app.today(), seen: 3, right: 3, wrong: 0 }; }); S.skills[k].ptr = boxes.length; }; put("grammar", [1, 2, 3, 4, 5, 6]); put("speaking", [1, 2, 3]); const talk = c.speaking.find((x) => x.kind === "talk"); S.items[talk.id] = { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0 }; put("vocab", [1, 2, 5, 5, 6, 6]); app.save(); };
/* What is cut off or too small on the screen now. */
const flaws = () => { const out = [], W = innerWidth, see = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width && r.height && s.visibility !== "hidden" && s.opacity !== "0"; };
  if (!document.querySelector(".pl-ex")?.getAnimations().length && document.querySelector(".pl-stage").scrollWidth > document.querySelector(".pl-stage").clientWidth + 1) out.push("the page scrolls sideways: " + [...document.querySelectorAll(".pl-stage *")].filter((e) => e.getBoundingClientRect().right > W - 8).map((e) => e.className).slice(0, 5));
  document.querySelectorAll(".pl button").forEach((b) => { if (!see(b)) return; const r = b.getBoundingClientRect(); if (r.left < -1 || r.right > W + 1) out.push("cut off: " + b.textContent); if (r.height < 43.5 || r.width < 40) out.push(`small: ${b.textContent || b.getAttribute("aria-label")} ${Math.round(r.width)}x${Math.round(r.height)}`); if (b.textContent.trim() && b.scrollWidth > b.clientWidth + 2) out.push("text too wide: " + b.textContent); });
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
  check("every game came up", ["pick", "spot", "build", "type", "say", "meet", "talk", "dash"].every((k) => kinds.has(k)), [...kinds]);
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
    else if (t === "spot") await p.keyboard.press(String(1 + await p.evaluate((w) => [...document.querySelectorAll(".pl-strip")].findIndex((c) => c.dataset.w === w), it.right)));
    else if (t === "type") await p.keyboard.type(it.show);
    else if (t === "build") { for (const w of it.full.split(/\s+/)) await p.keyboard.type(w.toLowerCase().replace(/[^a-z0-9]/g, "") + " "); await p.keyboard.press("Enter"); }
    else if (t === "dash") { await p.keyboard.press("Enter"); for (let k = 0; k < 6; k++) { await wait(200); const left = await p.evaluate(() => { const r = document.querySelector(".pl").round, s = document.querySelector(".pl-card.dash").textContent, c = r.item.cards.find((c) => c.options.includes(document.querySelector(".pl-pad").dataset.w) && s.startsWith(c.s.split("___")[0].trim())); return document.querySelector(".pl-pad").dataset.w === c.right; }); await p.keyboard.press(left ? "ArrowLeft" : "ArrowRight"); await wait(620); } await wait(700); continue; }
    else await p.keyboard.press("Enter");
    await wait(450); if (t !== "rule") { check(`keys: ${t} is right`, await p.evaluate(() => !!document.querySelector(".pl-fb.ok")), it); await p.keyboard.press("Enter"); await wait(250); }
  }
  await wait(400); const e = await st(d); check("a whole lesson with the keyboard", e.ended && e.right === e.total, e);
  check("the quick finish keeps its best", await p.evaluate(() => app.S.next.dash?.["en:grammar"] === 6), await p.evaluate(() => app.S.next.dash || null));
  check("Enter leads on", await p.evaluate(() => document.activeElement?.closest(".pl-ebtns") && /Next/.test(document.activeElement.textContent)));
  check("no errors", !p.errors.length, p.errors); await d.done();
}
/* Round 2 of the remake: what the judges asked for. */
const due = (n, box = 1) => `(() => { const c = app.content.now(); for (const k of ["grammar", "speaking", "vocab"]) { c[k].slice(0, ${n}).forEach((it) => { app.S.items[it.id] = { box: ${box}, due: app.today(), seen: 2, right: 2, wrong: 0 }; }); app.P().skills[k].ptr = ${n}; } })()`;
const rects = (p, ...s) => p.evaluate((s) => s.map((q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; }), s);
const apart = (a, b) => !a || !b || a.b <= b.t + 1 || b.b <= a.t + 1 || a.r <= b.l + 1 || b.r <= a.l + 1;

for (const [side, width, height] of [["en", 1280, 800], ["en", 360, 780], ["es", 1280, 800], ["es", 390, 844]]) { // a bad round: everything missed, and all of it readable at once
  const d = await open({ side, width, height, help: true }), p = d.page, at = `${side} ${width}`; await p.evaluate(due(10, 2)); await d.lesson("grammar"); let told = 0, asked = 0, cheer = null, bits = 0;
  for (let i = 0; i < 60; i++) {
    const t = await d.type(); if (t === "end") break; if (["rule", "dash"].includes(t)) { await d.answer(); await wait(420); continue; }
    const ok = i < 3 || await d.round((r) => !!r.item.retry), retry = await d.round((r) => !!r.item.retry); await d.play1(ok);
    if (i === 2) { cheer = await p.evaluate(() => { const c = document.querySelector(".pl-cheer"), a = c.getBoundingClientRect(), b = document.querySelector(".pl-garland, .pl-gar, .pl-top svg")?.getBoundingClientRect(); return { on: c.textContent, a: { t: a.top, b: a.bottom, l: a.left, r: a.right }, b: b && { t: b.top, b: b.bottom, l: b.left, r: b.right } }; }); }
    await p.waitForSelector(".pl-next", { timeout: 9000 }); await wait(250); if (!retry) { asked++; told += await p.evaluate(() => !!document.querySelector(".pl-fb .pl-meant")?.textContent.trim()); } await d.next();
  }
  await wait(1600); check(`${at}: the meaning stands under every answer`, asked > 4 && told === asked, [told, asked]);
  check(`${at}: the cheer leaves the garland alone`, cheer && cheer.b && apart(cheer.a, cheer.b), cheer);
  const [list, foot, first] = await rects(p, ".pl-missed", ".pl-ebtns", ".pl-mrow"), f = await p.evaluate(flaws);
  check(`${at}: what was missed is in sight above the button`, list && first.t > 0 && list.b <= foot.t + 1, [list, foot]);
  check(`${at}: each one with its meaning`, await p.evaluate(() => [...document.querySelectorAll(".pl-mrow")].every((e) => e.querySelector("small")?.textContent.trim())), await p.evaluate(() => document.querySelector(".pl-missed").innerText));
  check(`${at}: nothing cut off at the end`, !f.length, f); if (width > 900) { const [pap] = await rects(p, ".pl-paper"); check(`${at}: the whole end fits without scrolling`, pap.b <= foot.t + 1 && foot.b <= height, [pap, foot]); }
  check("no errors", !p.errors.length, p.errors); await d.done();
}

{ /* the streak has its little burst; English shows no Spanish when the help is off */
  const d = await open({ help: false }), p = d.page; await p.evaluate(due(8, 1)); await d.lesson("grammar"); while ((await d.type()) === "rule") { await d.answer(); await wait(420); }
  await p.evaluate(() => { window.BITS = 0; new MutationObserver((l) => l.forEach((m) => { BITS += m.addedNodes.length; })).observe(document.body, { childList: true, subtree: true }); });
  await d.answer(true); await p.waitForSelector(".pl-next"); check("a right answer throws confetti", await p.evaluate(() => BITS > 8)); check("no Spanish help unless she wants it", !(await p.$(".pl-fb .pl-meant"))); await d.done();
}

for (const side of ["en", "es"]) { /* a speaking round with nothing but Enter, on a machine that can't listen */
  const d = await open({ side, width: 1280, height: 800, calm: true }), p = d.page; await p.evaluate(due(6, 1)); await d.lesson("speaking"); let i = 0, marks = 0;
  for (; i < 90 && (await d.type()) !== "end"; i++) { if ((await d.type()) === "dash") { await p.keyboard.press("Tab"); await p.click("[data-id=skip]"); await wait(400); continue; }
    if (await p.$(".es-rate")) { await p.click(".es-rate button"); marks++; } else await p.keyboard.press("Enter"); await wait(420); }
  check(`${side}: Enter goes all the way through speaking`, (await d.type()) === "end", [await d.type(), i]); if (side === "es") check("but how it went is hers to say", marks > 0);
  await wait(1200); await p.keyboard.press("Enter"); await wait(900); check(`${side}: and Enter leads on from the end`, await p.evaluate(() => !document.querySelector(".pl-end"))); check("no errors", !p.errors.length, p.errors); await d.done();
}

{ /* what it heard, and a talk that outlives a pause */
  const d = await open({ mic: true }), p = d.page; await p.evaluate(due(6, 1)); await d.lesson("speaking"); while (["meet", "rule"].includes(await d.type())) { await d.answer(); await wait(420); }
  await p.evaluate(() => { window.HEAR = "purple bananas"; }); await p.click(".pl-mic"); await wait(1300); check("it says what it heard", /I heard:\s*.?purple bananas/.test(await p.evaluate(() => document.querySelector(".pl").innerText)), await p.evaluate(() => document.querySelector(".pl").innerText));
  await p.evaluate(() => { const talk = app.content.now().speaking.find((x) => x.kind === "talk"); app.S.items = { [talk.id]: { box: 1, due: app.today(), seen: 1, right: 1, wrong: 0 } }; }); await d.lesson("speaking", "review"); let talk = false;
  for (let i = 0; i < 12 && !(talk = (await d.type()) === "talk"); i++) { if ((await d.type()) === "end") break; const t = await d.answer(true); if (!["meet", "rule", "dash"].includes(t)) { await p.waitForSelector(".pl-next", { timeout: 9000 }); await d.next(); } else await wait(400); }
  if (talk) { await p.evaluate(() => { window.HEAR = "I live with my"; }); await p.click(".pl-mic"); await wait(560); await p.evaluate(() => { window.HEAR = "sister and two cats"; }); await wait(1100);
    const s = await p.evaluate(() => [document.querySelector(".pl-mine").textContent, document.querySelector(".pl-count b").textContent, !document.querySelector(".pl-next")]); check("a pause doesn't end the talk", /I live with my.*sister/.test(s[0]) && +s[1] >= 8 && s[2], s);
    await p.evaluate(() => { window.HEAR = ""; }); await p.click(".pl-main"); await p.waitForSelector(".pl-next", { timeout: 5000 }); check("she ends it herself", true);
  } else check("free talk came up", false);
  check("no errors", !p.errors.length, p.errors); await d.done();
}

for (const [n, style] of [[1, "truth"], [2, "pairs"]]) { /* the other two finishes, by keyboard */
  const d = await open({ width: 1280, height: 800, help: true, calm: true }), p = d.page; await p.evaluate(due(10, 1)); await p.evaluate((n) => { (app.S.next = app.S.next || {}).rounds = { d: app.today(), n }; }, n);
  await d.lesson("grammar"); for (let i = 0; i < 40 && (await d.type()) !== "dash" && (await d.type()) !== "end"; i++) { const t = await d.answer(true); if (t === "rule") await wait(420); else { await p.waitForSelector(".pl-next"); await d.next(); } }
  check(`the finish is ${style}`, await p.evaluate(() => document.querySelector(".pl-t-dash")?.dataset.style) === style); await p.keyboard.press("Enter"); await wait(500);
  for (let i = 0; i < 12 && (await d.type()) === "dash"; i++) {
    if (style === "pairs") { const k = await p.evaluate(() => { const [a, b] = [...document.querySelectorAll(".pl-pairs > div")].map((c) => [...c.children]), i = a.findIndex((x) => !x.classList.contains("ok")); return i < 0 ? null : [i + 1, 1 + b.findIndex((x) => x.dataset.pair === a[i].dataset.pair)]; }); if (!k) break; await p.keyboard.press(String(k[0])); await p.keyboard.press(String(k[1])); await wait(120); }
    else { const yes = await p.evaluate(() => { const s = document.querySelector(".pl-card.dash").textContent.replace(/\s+/g, " ").trim(), r = document.querySelector(".pl").round; return r.item.cards.some((c) => s === c.s.replace(/\s*\([^)]*\)\s*$/, "").replace("___", c.right)); }); await p.keyboard.press(yes ? "ArrowLeft" : "ArrowRight"); await wait(1050); }
  }
  await wait(1500); const e = await d.round((r) => [r.ended, r.extra?.dash]); check(`${style} is won with the keys`, e[0] && e[1]?.n === e[1]?.of, e); check("no errors", !p.errors.length, p.errors); await d.done();
}

{ /* the third of the day, with the longest left column */
  const d = await open({ width: 1280, height: 800, help: true }), p = d.page; await p.evaluate(due(8, 1)); await p.evaluate(() => { for (const k of ["grammar", "translate"]) (app.S.days[app.today()] = app.S.days[app.today()] || {})[k] = { n: 5, c: 5 }; });
  await d.lesson("speaking"); await d.play(); await wait(1500); const [day, foot] = await rects(p, ".pl-day", ".pl-ebtns"); check("today's three are done, and all of it is in sight", day && day.b <= foot.t + 1, [day, foot]); await d.done();
}

{ /* the day is done: one way to go on, not two that say the same; rounds are counted; one carrot isn't a headline */
  const d = await open({ width: 1280, height: 800, help: true }), p = d.page; await p.evaluate(due(8, 1)); await p.evaluate(() => { for (const k of ["grammar", "translate", "speaking"]) (app.S.days[app.today()] = app.S.days[app.today()] || {})[k] = { n: 5, c: 5 }; });
  await d.lesson("grammar", "extra"); await d.play(); await wait(1500); const b = await p.evaluate(() => [...document.querySelectorAll(".pl-end button")].map((b) => b.innerText.trim()).filter((s) => /round/i.test(s)));
  check("only one button offers another round", b.length <= 1, b); check("rounds of the day are counted", await p.evaluate(() => app.S.next.rounds.n === 1 && app.S.next.rounds.d === app.today())); await d.done();
}
finish();
