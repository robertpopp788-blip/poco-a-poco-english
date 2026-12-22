/* The core's logic in node: a new save, lessons, carrots, the gradual opening, storage and network guards. */
import { load, check, finish } from "./lib.mjs";
import { oldSave, day } from "./old-save.mjs";
const T = "2026-12-21";
const files = ["src/core/app.js", "src/core/progress.js", "src/core/unlock.js", "src/core/guard.js", "src/core/answers.js", "src/core/state.js"];
/* A page with just enough in it for app.js */
const body = { dataset: {}, classList: { toggle() {}, add() {}, remove() {} } }, globals = { document: undefined, getComputedStyle: undefined, matchMedia: () => ({ matches: true }) }; void body;
async function start(storage, o = {}) { const r = await load([...files, "src/core/systems.js"], { storage, now: T + "T10:00", globals, ...o }); return [...r.mods.slice(0, 6), r]; }

{ // a new English player
  const [{ default: app }, pr, un, g, ans, st, r] = await start({ "pocoapoco.other": "x" });
  st.load(); check("no save yet", app.S === null && app.isNew);
  st.storeSide("en"); await app.content.load("en"); await app.begin({ name: "Test", level: 2 }); un.adopt();
  const S = app.S; check("a new save starts at the level", S.skills.grammar.ptr === app.content.get("en").grammar.findIndex((x) => x.lvl === 2) && S.level === 2 && S.settings.times.length === 5, S.skills);
  check("the first side picked sets the character", app.me === "girl");
  check("new players start small", un.unlocked("friends") && !un.unlocked("shop") && !un.unlocked("boards") && S.next.from === "new");
  check("today's step is a lesson", app.nextStep().kind === "lesson" && app.nextStep().n === 1);
  const q = pr.buildQueue("grammar", "normal"); check("three new things", q.length === 3 && q.every((x) => x.isNew));
  q.forEach((x) => pr.record("grammar", x.it, true)); const f = pr.finishLesson("grammar", { correct: 3, total: 3, newCount: 3 });
  check("written down", S.items[q[0].it.id].box === 1 && S.items[q[0].it.id].due === day(T, 1) && S.days[T].grammar.c === 3 && !f.goal, S.days);
  const pay = app.payLesson("grammar", 1, "normal", 3); check("new material pays 41", pay.amount === 41 && S.eco.carrots === 41, pay);
  check("a repeat pays 1, once a day", app.payLesson("grammar", 1, "practice", 0).amount === 1 && app.payLesson("grammar", 1, "practice", 0).amount === 0);
  check("a board's first finish pays 30 to 40", app.pay("wb:a1:1", "first", 0.5).amount === 35 && app.payTag("wb:a1:2", false).n === 40 && app.payTag("wb:a1:2", true).n === 1);
  const seen = []; app.on("unlock", (x) => seen.push(x.system));
  un.check(); check("boards open after the first lesson", seen.join() === "boards");
  pr.finishLesson("translate", { correct: 1, total: 1 }); check("three lessons are the day's goal", pr.finishLesson("speaking", { correct: 1, total: 2 }).goal);
  un.check(); un.check(); un.check(); check("then the island, and no more than two a day", seen.join() === "boards,home", seen);
  r.setNow(day(T, 1) + "T09:00"); S.days[day(T, 1)] = { grammar: {} }; un.check(); un.check(); un.check(); check("the next day two more", seen.join() === "boards,home,shop,reviews", seen);
  let k = 2; for (; k < 30 && un.next(); k++) { r.setNow(day(T, k) + "T09:00"); S.days[day(T, k)] = { grammar: {} }; if (k === 9) app.eco().pets = { owned: [{ id: "bunny" }, { id: "cat" }] }; un.check(); un.check(); }
  check("all of it within two weeks", k <= 14 && !un.next(), [k, un.next()?.id]);
  st.flush(); check("only the preview's keys", Object.keys(r.storage.dump()).every((x) => x.startsWith("pocoapoco.next.") || x === "pocoapoco.other"), Object.keys(r.storage.dump()));
  const put = "https://x.supabase.co/rest/v1/progress?on_conflict=user_id";
  check("nothing can be written to the cloud", !g.allowed(put, { method: "POST" }) && !g.allowed(put, { method: "PATCH" }) && !g.allowed(put, { method: "DELETE" }) && !g.allowed("https://x.supabase.co/rest/v1/rpc/send_message", { method: "POST" }) && !g.allowed("https://x.supabase.co/functions/v1/push", { method: "POST" }) && !g.allowed("https://x.supabase.co/auth/v1/signup", { method: "POST" }));
  check("reading can", g.allowed("https://x.supabase.co/rest/v1/progress?select=json,at") && g.allowed("https://x.supabase.co/rest/v1/rpc/list_friends", { method: "POST" }));
  check("the old session is never renewed", !g.allowed("https://x.supabase.co/auth/v1/token?grant_type=refresh_token", { method: "POST", body: "{}" }));
  await app.content.load("geo"); await app.content.load("es"); st.storeSide("es"); await app.begin({ level: 3 });
  { const all = Object.values(app.content.now().boards || {}).concat(Object.values((await app.content.load("en")).boards || {})).flatMap((A) => A.all || [A]);
    check("no board name has two languages on one line", all.length > 60 && all.every((B) => B.about && B.nameEs && !/ · /.test(B.name + B.about)), all.length); }
  check("Spanish starts beside it", S.es.level === 3 && S.level === 2 && app.P() === S.es && S.es.skills.grammar.ptr > 0);
  check("answers: accents forgiven, and said", ans.checkEs("raton", ["ratón"]) === "accent" && ans.checkEs("casa", ans.esAnswers("la casa")) === "ok" && ans.checkTyped("aple", ["apple"]) === "close");
  const geo = app.content.get("geo"); check("geography checks its answers", geo.presTyped("john adams", geo.PRES[1]) === "ok" && geo.presTyped("Jefferson", geo.PRES[1]) === "no" && geo.flagTyped("france", geo.FLAGS.find((f) => f.code === "fr")) === "ok");
  st.flush(); r.close(); // no save left waiting: it would land in the next page's storage
}
{ // someone from v90
  const old = oldSave(T), [{ default: app }, , un, , , st, r] = await start({ "pocoapoco.v1": old, "pocoapoco.side": "geo", "pocoapoco.me": "boy" });
  st.load(); check("copied once", app.side === "geo" && app.me === "boy" && app.S.eco.carrots === 845); un.adopt();
  check("everything they used is open", ["boards", "home", "shop", "wardrobe", "fishing", "quests", "trophies", "pets", "museum", "calendar", "nameit", "trouble"].every((k) => app.unlocked(k)), Object.keys(app.S.next.open));
  app.pay("pres:type", "again"); st.flush(); check("the old key is as it was", r.storage.getItem("pocoapoco.v1") === JSON.stringify(old)); r.close();
}
{ // after the switch, and with a broken save
  const old = JSON.stringify(oldSave(T)), [{ default: app }, , , g, , st, r] = await start({ "pocoapoco.v1": old, "pocoapoco.side": "en" }, { preview: false });
  st.load(); app.pay("x", "first"); st.flush(); check("after the switch it plays on the real save, and keeps the last old one", JSON.parse(r.storage.getItem("pocoapoco.v1")).eco.carrots > 845 && r.storage.getItem("pocoapoco.before-next") === old && g.allowed("https://x.supabase.co/rest/v1/progress", { method: "POST" })); r.close();
  const [, , , , , s2, r2] = await start({ "pocoapoco.v1": "{broken", "pocoapoco.side": "en" }, { preview: false });
  check("an unreadable save is put aside, not written over", s2.load() === null && r2.storage.getItem("pocoapoco.broken") === "{broken"); r2.close();
}
finish();
