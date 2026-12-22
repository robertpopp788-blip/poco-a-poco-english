/* The lotería at Chema's table. He calls the cards of her level, she finds the picture on her board and puts a bean on it; three in a row
   and she calls "¡Lotería!" before Sol or Beto do. Round 1 he says the name, round 2 a riddle, round 3 a riddle to listen to first.
   A wrong card costs nothing but the point: it says its own name, and she looks again until the time is up. */
import app from "../../../core/app.js";
import { say as aloud, hush, canSpeak, voice } from "../../../core/speech.js";
import { shuffle } from "../../../core/progress.js";
import { el, Button, IconButton } from "../../../ui/index.js";
import { play, calm } from "../rooms/room.js";
import { deck, lines, picture } from "./cards.js";
import { carrot, clock, guest, paid, score, sound } from "./kit.js";

const ROUNDS = 3, TIME = [10, 15, 15], SHARP = [0.52, 0.68, 0.82], BEAN = '<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M6 17C4 6 15 2 21 7s7 1 12 5 3 15-7 16S8 28 6 17Z" fill="#7a2338"/><path d="M11 12q4-6 9-2" fill="none" stroke="#d98a9a" stroke-width="2.500" stroke-linecap="round"/></svg>';
const Cap = (s) => s[0].toUpperCase() + s.slice(1);
export function loteria(ctx) {
  const level = Math.max(1, Math.min(4, app.P?.()?.level || 1)), slow = calm() ? 1.7 : 1, chema = guest(ctx, "es_caller", "chema", [-9.8, 3.55], [-9.4, 9]), sol = guest(ctx, "es_player", "sol", [-11.35, 4.75], [-9.8, 4.6]);
  const T = (en, es) => app.t(en, es), S = { round: 0, won: 0, tries: 0, right: 0, missed: new Map(), run: 0 };
  let ui, all, order, i, now, left = 0, pause = 0, then = null, first = true, shout = false, over = false, veiled = false, me, others, timer = clock();
  const board = el("div.lot-board", { role: "group", "aria-label": "Tu tabla" }), called = el("div.lot-card"), rivals = el("div.lot-rivals"), table = el("div.lot", el("div.lot-top", called, el("div.lot-side", rivals, timer.node)), board);
  const after = (s, f) => { pause = s; then = f; };
  const person = (name) => ({ name, cells: shuffle(all).slice(0, 9), marks: new Set() });
  const tile = (card, k) => el("button.press.lot-tile", { type: "button", onclick: () => put(k), "aria-label": "Carta " + (k + 1) }, el("span.lot-pic", { html: picture(card) }), el("b", Cap(card.es)), el("kbd", String(k + 1)), el("span.lot-bean", { html: BEAN }));

  function round() {
    all = deck(level); order = shuffle(all); i = -1; over = shout = false; me = person(""); others = [person("Sol"), person("Beto")];
    // she always has something to look for in the first four calls
    if (!order.slice(0, 3).some((c) => me.cells.includes(c))) { const k = order.findIndex((c) => me.cells.includes(c)); [order[1], order[k]] = [order[k], order[1]]; }
    board.replaceChildren(...me.cells.map(tile)); them(); ui.score(`Ronda ${S.round + 1} de ${ROUNDS}`); next();
  }
  const them = () => rivals.replaceChildren(...others.map((p) => el("span.lot-mini", el("span.lot-dots", { "aria-hidden": "true" }, p.cells.map((_, k) => el("i", { class: p.marks.has(k) ? "on" : "" }))), el("small", p.name))));
  const back = () => called.replaceChildren(el("span.lot-back", { "aria-hidden": "true" }));
  const text = () => (S.round ? now.say : `¡${Cap(now.es)}!`);
  function next() {
    now = order[++i]; if (!now) return end(null); first = true; left = TIME[S.round] * slow; back(); board.classList.remove("shown");
    const heard = S.round === 2 && canSpeak && !!voice() && app.S?.settings?.sound !== false;
    ui.say(heard ? T("Listen…", "Escucha…") : text()); aloud(text()); chema.actor.play("point"); veiled = heard;
    if (heard) { const c = now; setTimeout(() => { if (c === now && veiled && !over && !ui.over) { veiled = false; ui.say(text()); } }, 3600); }
    acts();
  }
  function acts() {
    const none = Button("No la tengo", pass, { kind: "soft", class: "lot-none" }), again = IconButton("sound", T("Say it again", "Otra vez"), () => aloud(text(), { slow: true }));
    const help = app.helpOn?.() && S.round && now ? Button("In English", () => ui.say({ main: text(), help: now.help }), { kind: "soft", small: true, class: "lot-help" }) : null;
    ui.buttons(shout && Button("¡Lotería!", won, { class: "lot-shout" }), !(shout && pause) && none, !shout && again, !shout && help);
  }
  /* The card is turned over: everybody sees it. */
  function show() { veiled = false; called.replaceChildren(el("span.lot-pic", { html: picture(now) }), el("b", Cap(now.es))); called.firstChild.classList.add("turn"); }
  const count = (ok) => { if (!first) return; first = false; S.tries++; if (ok) { S.right++; S.run++; } else { S.run = 0; S.missed.set(now.key, now); } };
  function put(k) {
    if (over || pause || me.marks.has(k)) return; const c = me.cells[k], b = board.children[k];
    if (c !== now) { count(false); sound.game.cue(false, 0); b.classList.remove("no"); b.offsetWidth; b.classList.add("no"); return ui.say({ main: `No: ésa es ${c.es}.`, help: app.helpOn?.() ? `That's ${c.en}. Look again.` : "" }); }
    count(true); sound.game.cue(true, S.run); me.marks.add(k); b.dataset.on = ""; show(); if (lines(me.marks).length && !shout) { shout = true; for (const l of lines(me.marks)) l.forEach((x) => board.children[x].classList.add("line")); }
    ui.say(meaning()); after(shout ? 3.4 * slow : 1.5, rest); acts();
  }
  const meaning = () => ({ main: `¡${Cap(now.es)}!`, help: now.en });
  function pass() {
    if (over || pause) return; const k = me.cells.indexOf(now);
    if (k >= 0) { count(false); sound.game.cue(false, 0); return ui.say({ main: "¡Sí la tienes! Búscala.", help: app.helpOn?.() ? "You do have it! Look for it." : "" }); }
    count(true); sound.game.cue(true, S.run); show(); ui.say(meaning()); after(1.4, rest);
  }
  function late() {
    const k = me.cells.indexOf(now); count(k < 0); show();
    if (k >= 0) { board.children[k].classList.add("gone"); setTimeout(() => board.children[k]?.classList.remove("gone"), 2000); ui.say({ main: `Se te fue: ${now.es}.`, help: now.en }); } else ui.say(meaning());
    after(2.2, rest);
  }
  /* The others put their beans down once she is done. */
  function rest() {
    for (const p of others) { const k = p.cells.indexOf(now); if (k >= 0 && Math.random() < SHARP[S.round]) p.marks.add(k); }
    them(); const win = others.find((p) => lines(p.marks).length); if (win) return end(win.name); next();
  }
  function won() { if (over) return; S.won++; sol.actor.play("clap"); chema.actor.play("cheer"); end(""); }
  /* "" = she won, a name = somebody else, null = no cards left */
  function end(who) {
    over = true; pause = 0; then = null; hush(); timer.set(0); S.round++; const last = S.round >= ROUNDS;
    if (who === "") { aloud("¡Lotería!"); sound.game.cue(true, 10); board.classList.add("won"); } else if (who) (who === "Sol" ? sol : chema).actor.play("cheer");
    ui.say(who === "" ? T("You called it first. This round is yours!", "¡Lotería! Gritaste primero: la ronda es tuya.") : who ? T(`${who} had three in a row first.`, `¡Lotería! ${who} juntó tres primero.`) : T("No more cards. Nobody wins this one.", "Se acabaron las cartas. Nadie gana esta ronda."));
    if (last) { ui.buttons(Button(T("How did it go?", "¿Cómo me fue?"), finish)); return; }
    const what = ["", T("Next: riddles", "Ahora, adivinanzas"), T("Next: listen first", "Ahora, primero escucha")][S.round]; ui.buttons(Button(what, round));
  }
  function finish() {
    const acc = S.tries ? S.right / S.tries : 0, points = S.won * 10 + S.right, s = score(app, "loteria", points), n = carrot(app, "loteria", acc); sound.game.finish(acc * 100);
    ui.score(`${S.won} de ${ROUNDS} rondas · ${S.right} de ${S.tries} cartas`);
    ui.say(s.more ? T("Your best evening at this table!", "¡Tu mejor partida en esta mesa!") : S.won ? T("Well played. Chema shuffles again.", "Bien jugado. Chema baraja otra vez.") : T("The beans were against you. Try again?", "Los frijoles no te ayudaron. ¿Otra?"));
    const miss = [...S.missed.values()].slice(0, 6), words = [...miss, ...shuffle(all.filter((c) => !miss.includes(c)))].slice(0, miss.length > 3 ? 6 : 3);
    table.replaceChildren(el("div.lot-end", el("p", miss.length ? T("Cards to look at again", "Para repasar") : T("From today's deck", "De la baraja de hoy")), el("div.lot-words", words.map((c) => el("button.press.lot-word", { type: "button", onclick: () => aloud(c.es) }, el("span.lot-pic", { html: picture(c) }), el("b", Cap(c.es)), el("small", c.en)))), paid(n)));
    ui.buttons(Button(T("Play again", "Otra partida"), start));
  }
  function start() { Object.assign(S, { round: 0, won: 0, tries: 0, right: 0, run: 0 }); S.missed.clear(); table.replaceChildren(el("div.lot-top", called, el("div.lot-side", rivals, timer.node)), board); sound.game.start("es"); round(); }

  return play(ctx, {
    title: "La lotería", view: (tall) => (tall ? { at: [-9.9, -1.5, 4.6], dist: 11, pitch: 10, yaw: 0, lift: 0 } : { at: [-7.9, 1.3, 4.6], dist: 8, pitch: 12, yaw: 0, lift: 0 }),
    draw(u) {
      ui = u; ui.box.classList.add("lot-on"); ui.box.insertBefore(table, ui.foot);
      ui.key = (e) => { const k = +e.key - 1; if (k >= 0 && k < 9 && board.isConnected) return put(k), true; if (e.key === "0" || e.key.toLowerCase() === "n") return pass(), true; if (e.key.toLowerCase() === "l" && shout && !over) return won(), true; return false; };
      start();
    },
    frame(dt) {
      if (over) return; if (pause) { if ((pause -= dt) <= 0) { pause = 0; const f = then; then = null; f?.(); } ctx.world.engine?.wake(); return; }
      left -= dt; timer.set(left / (TIME[S.round] * slow)); ctx.world.engine?.wake(); if (left <= 0) late();
    },
    stop() { hush(); sound.game.leave(); chema.off(); sol.off(); }
  });
}
