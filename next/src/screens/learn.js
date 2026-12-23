/* Learn: everything there is to play, on one page. Lessons (or the games of Geography) first, then the boards of a shelf; the search
   goes through all of them, also through the words inside the boards. Phone: one column. Laptop: lessons and search stay at the left
   while the boards fill the rest.   go("learn", { shelf: "b2" | "flags", open: item id }) */
import app from "../core/app.js";
import { SKILLS, LESSON, doneToday, boardLevel } from "../core/progress.js";
import { el, Button, Field, Icon, Page, Pick, Reward, Ring, Row, Sheet, words, carrotSvg } from "../ui/index.js";
import { shelves, search, standing, upForGrabs, fullTitle } from "./shelves.js";
import { isHard, setHard, levelPick, bestLabel } from "../learn/boards/level.js";
import { inside, dueNow, AllNow } from "./inside.js";
import "./shell.js";
import "./learn.css";

let medals = null; // area 5: the medal on a card
const plainText = (x) => x.main ?? x;
const t = app.t, mine = () => (app.S.next.learn = app.S.next.learn || {});
export default async function (root, params, ctx) {
  const page = Page({ wide: true, class: "learn" }); root.append(page);
  const inn = page.body, side = app.side, geo = side === "geo";
  if (!app.content.now()) { inn.append(el("h1.display.big", "Learn"), el("p.dim", "One moment…")); try { await app.content.load(side); } catch (e) { inn.lastChild.textContent = "This needs a connection the first time."; return; } if (ctx.signal.aborted) return; }
  [medals] = await Promise.all([app.learnMedals?.().catch(() => null)]); const more = await extras(side); if (ctx.signal.aborted) return;

  let list = shelves(), on = list.find((s) => s.id === params.shelf) || list.find((s) => s.id === (geo ? mine().shelf : boardLevel()?.key)) || list[0];
  const find = Field(null, { type: "search", placeholder: geo ? "Name, place or flag" : t("Find a board or a word", "").main, "aria-label": "Search", enterkeyhint: "search", autocomplete: "off", id: "find" });
  const tabs = el("div", { class: geo ? "ln-games" : "ln-levels", role: "group", "aria-label": geo ? "Games" : "Levels" }), hall = el("div.ln-hall");
  inn.replaceChildren(el("div.ln-side", el("div.ln-top", el("h1.display.big", words(t("Learn", "Aprender"))), el("p.ln-grabs", el("i", { html: carrotSvg(), "aria-hidden": "true" }), el("span", el("b", upForGrabs(list).toLocaleString("en")), el("small", "to earn")))), find, geo ? tabs : lessons(), geo ? null : AllNow(), checks(), more), el("div.ln-main", geo ? null : tabs, hall));

  function drawTabs() {
    const at = tabs.contains(document.activeElement) && document.activeElement.id; // the keyboard stays on the level it pressed
    tabs.replaceChildren(...list.map((s) => {
      const items = s.items(), done = items.filter((x) => x.done).length, b = { type: "button", id: "shelf-" + s.id, "aria-pressed": String(s === on && !find.input.value.trim()), onclick: () => { on = s; find.input.value = ""; keep(); draw(); } };
      return geo ? el("button.ln-game", b, el("span.badge", { "data-hue": s.hue }, Icon(s.icon)), el("span.t", s.title, el("small", `${done} of ${items.length} boards`))) : el("button", { ...b, "aria-label": `${s.short}, ${s.title}, ${done} of ${items.length} boards played` }, el("b", s.short), el("i", { style: { "--v": items.length ? done / items.length : 0 } }));
    }));
    if (at) document.getElementById(at)?.focus({ focusVisible: false });
  }
  function keep() { if (geo) mine().shelf = on.id; else app.P().wbLevel = on.id; app.save(); }
  function draw() {
    drawTabs();
    const q = find.input.value.trim();
    page.classList.toggle("finding", !!q);
    if (q) {
      const hits = search(q, list);
      return hall.replaceChildren(el("header.ln-head", el("h2.title", hits.length ? `${hits.length === 40 ? "The first 40" : hits.length} found` : t("Nothing found", "No hay nada").main)), hits.length ? grid(hits.map((x) => card(x.item, x.shelf, x.hit))) : el("p.dim", "Try one word, in either language."));
    }
    const items = on.items();
    hall.replaceChildren(el("header.ln-head", el("div", el("h2.title", words(geo ? on.title : t(on.title, on.titleEs))), el("small.dim", `${items.filter((x) => x.done).length} of ${items.length} boards played`)), level()), geo && on.all && app.hasScreen("geo") ? door(on) : "", grid(items.map((x) => card(x, on))));
    // A level with one board: what the other levels have is right under it, new ones first
    if (!geo && items.length < 3) {
      const rest = list.filter((x) => x !== on).flatMap((x) => x.items().map((item) => ({ item, shelf: x }))).sort((a, b) => a.item.done - b.item.done || Math.abs(list.indexOf(a.shelf) - list.indexOf(on)) - Math.abs(list.indexOf(b.shelf) - list.indexOf(on)));
      hall.append(el("header.ln-head", el("h2.title", words(t("Other levels", "Otros niveles")))), grid(rest.map((x) => card(x.item, x.shelf, x.item.sub))));
    }
  }
  /* One switch for easy and hard, for this kind of game (learn/boards/level.js): the cards below show how each board stands that way. */
  const kind = () => on.items()[0]?.level;
  const level = () => Pick([{ id: "easy", title: "Easy" }, { id: "hard", title: "Hard" }], isHard(kind()) ? "hard" : "easy", (v) => { setHard(v === "hard", kind()); draw(); hall.querySelector(".pick [aria-pressed=true]")?.focus({ focusVisible: false }); }, { label: "Easy or hard" });
  draw();
  ctx.on("learn:hard", draw); // changed in the sheet of a board
  find.input.addEventListener("input", draw);
  ctx.on("shelves", () => { list = shelves(); on = list.find((s) => s.id === on.id) || list[0]; draw(); });
  // "/" starts a search on a laptop
  addEventListener("keydown", (e) => { if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); find.input.focus(); } }, { signal: ctx.signal });
  if (params.open) { const it = on.items().find((x) => x.id === params.open); if (it) openItem(it, on); }
}

const lessons = () => el("div.ln-lessons", SKILLS.map((k, i) => {
  const d = doneToday(k), { back: due, fresh } = d ? {} : inside(k);
  return el("button.press.ln-lesson", { type: "button", "data-hue": [1, 3, 4][i], id: "lesson-" + k, onclick: () => app.go("lesson", { skill: k, mode: d ? "extra" : "normal" }) }, Icon(d ? "check" : k), el("span", el("b", words(t(...LESSON[k]))), el("small", d ? "Done today" : due ? `${due} to review` : k === "translate" ? "A paragraph" : fresh ? `${fresh} new` : "Practice")));
}));
/* What else there is to play besides the three of the day and the boards: { id, icon, name, sub, go }. The lists are each side's own. */
const SIDE = { en: () => import("../learn/en/index.js"), es: () => import("../learn/es/index.js") };
async function extras(side) {
  const own = SIDE[side] ? (await SIDE[side]().then((m) => m.lessons(), (e) => (console.error("lessons", e), []))).filter((x) => !x.daily) : [];
  const LINE = { vocab: "A few new ones", reading: "One short read", gender: "Two doors", verbs: "Who does what?" };
  const sub = (x) => (x.left ? `${x.left} to sort` : x.due ? `${Math.min(x.due, dueNow(x.id === "words" ? "vocab" : x.id))} to review` : LINE[x.id] || x.sub || (x.n ? `${x.n} new` : "Practice"));
  const all = [["reviews", "checks", "Warm up", "Calentamiento", "What you know"], ["trouble", "trouble", "Trouble board", "Lo que me cuesta", "Easy to mix up"], ["nameit", "tag", "Name it", "¿Cómo se dice?", "On the island"]].filter(([n]) => app.hasScreen(n) && app.unlocked(n)).map(([id, icon, en, es, s]) => ({ id, icon, name: t(en, es), sub: s, go: [id] })).concat(own.map((x) => ({ ...x, sub: sub(x) })), side === "geo" && app.hasScreen("geo") ? { id: "best", icon: "trophy", name: "Best scores", sub: "Every board", go: ["geo", { game: "best" }] } : []);
  return all.length ? el("div.ln-extra", all.map((x) => el("button.press.btn.soft.ln-more", { type: "button", id: "extra-" + x.id, onclick: () => app.go(...x.go) }, Icon(x.icon), el("span", el("b", x.name.main ?? x.name), x.name.help ? el("small", { lang: "es" }, x.name.help) : el("small", x.sub))))) : null;
}
/* When something she learned is asked again: the next three sets, soonest first, as on v90's Today. The way to all of them. */
function checks() {
  const p = app.memory?.plan?.(), day = app.today(); if (!p) return null;
  const name = (d) => (d.range ? d.name.replace(/ \d+$/, " " + d.range) : d.name.replace(/(\d) to (\d)/, "$1–$2")), away = (k) => Math.round((new Date(k + "T12:00") - new Date(day + "T12:00")) / 864e5);
  const l = [...p.due.map((x) => [x.deck, 0]), ...p.upcoming.map((x) => [x.deck, away(x.next)])].slice(0, 3); if (!l.length) return null;
  return el("button.ln-checks", { type: "button", id: "checks", onclick: () => app.go("reviews") }, el("b", words(t(l.length === 1 ? "Next check" : "Next checks", l.length === 1 ? "Próximo repaso" : "Próximos repasos"))),
    l.map(([d, n]) => el("span", el("span", name(d)), el("em", n < 1 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`))), Icon("next"));
}
const grid = (cards) => el("div.ln-grid", { class: cards.length === 1 ? "one" : "" }, cards);

/* The way to the page with all of a game on it. */
const door = (s) => { const [title, line, pics = [], wide] = s.door || ["See them all", "Mix any groups you like."]; return el("button.press.ln-door", { type: "button", id: "atlas", "data-hue": s.hue, onclick: () => app.go("geo", s.all) }, el("span.ln-dt", el("b", title), el("small", line)), el("span.ln-cover", { class: pics.length ? (wide ? "wide" : "pics") : "icon", "aria-hidden": "true" }, pics.length ? pics.map((p) => el("img", { src: p, alt: "" })) : Icon("map")), Icon("next")); };
/* One board: what is in it, and how it stands the way that is switched on. The other way is named when it differs. */
function card(x, shelf, hit) {
  const hard = isHard(x.level), { best, open } = standing(x, hard), other = standing(x, !hard), name = hard ? "Easy" : "Hard";
  return el("button.press.ln-card", { type: "button", "data-hue": shelf.hue, "data-item": x.id, onclick: () => openItem(x, shelf) }, cover(x),
    el("span.ln-t", el("b", hit !== undefined && shelf.short ? `${shelf.short} ` : hit !== undefined ? `${shelf.title}, ` : "", hit !== undefined && !shelf.short ? x.title.replace(/^(All|Both|Random|Set)/, (w) => w.toLowerCase()) : x.title), el("small", hit || x.sub)),
    el("span.ln-r", best ? el("span.ln-best", { class: best.pct === 100 ? "full" : "" }, best.pct === 100 && Icon("star"), `${best.pct}%`) : open ? Reward(open) : null, medals?.chip(x.id), !best && other.best ? el("small", `${name}: ${other.best.pct}%`) : best && !other.best && other.open ? el("small", `${name}: +${other.open}`) : null));
}
const cover = (x) => el("span.ln-cover", { class: x.pics?.length ? (x.wide ? "wide" : "pics") : x.icon ? "icon" : "words", "aria-hidden": "true" },
  x.pics?.length ? x.pics.map((p) => el("img", { src: p, alt: "", loading: "lazy" })) : x.icon ? Icon(x.icon) : (x.peek || [x.title]).slice(0, 3).map((w) => el("span", w)));

/* How to play it: easy or hard, the usual way first, one tap. */
function openItem(x, shelf) {
  let hard = isHard(x.level);
  const body = el("div.ln-open"), play = (m) => { d.close(); app.go(...m.go(hard)); };
  const pct = (m) => { const b = hard && !m.same ? m.bestHard : m.best; return b ? Ring(b.pct / 100, String(b.pct), { size: 48, label: plainText(bestLabel(b.pct, m.same ? null : hard)) }) : null; };
  const draw = () => {
    const [first, ...rest] = x.modes.concat(x.more || []), p = first.pay?.(hard) || x.pay;
    body.replaceChildren(cover(x),
      x.hard ? levelPick(x.level, (v) => { hard = v; app.emit("learn:hard"); draw(); body.querySelector(".pick [aria-pressed=true]").focus({ focusVisible: false }); }) : "",
      Button(t(first.title, first.titleEs), () => play(first), { wide: true, id: "play", icon: "play", end: p?.n ? el("span.ln-pay", p.isNew && el("small", "up to"), Reward(p.n)) : null }), pct(first) ? el("p.small.dim.ln-was", words(bestLabel((hard && !first.same ? first.bestHard : first.best).pct, x.hard && !first.same ? hard : null))) : "", x.hard && standing(x, !hard).open && !first.pay?.(hard)?.isNew ? el("p.small.dim.ln-was", `${hard ? "Easy" : "Hard"} still pays ${standing(x, !hard).open} the first time`) : "", medals?.line(x.id) || "",
      el("div.rows", rest.map((m) => Row({ icon: m.icon, hue: shelf.hue, title: t(m.title, m.titleEs), end: m.see ? Icon("next") : pct(m) || (m.pay?.(hard)?.isNew ? Reward(m.pay(hard).n) : Icon("next")), onTap: () => play(m) }))));
  };
  const d = Sheet(body, { title: x.titleEs && app.helpOn() ? t(x.title, x.titleEs) : shelf.short ? x.title : fullTitle(shelf, x), sub: [shelf.short, x.sub].filter(Boolean).join(", "), width: 540 });
  draw();
  body.querySelector("#play").focus({ focusVisible: false }); // Enter starts
}
