/* Accounts, sync, friends, push and live presence: the old cloud.js and realtime.js behind one front door, app.cloud.
     app.cloud.on            accounts exist here          .readOnly   the preview: it reads your account and never writes to it
     app.cloud.user()        { id, email } or null         .status     "out" | "busy" | "saved" | "waiting" (offline, or not sent yet) | "preview"
     await app.cloud.api()   the old POCO_CLOUD: signUp, signIn, recover, setPassword, push, isl, chat, admin, protests
     await app.cloud.signIn(email, password) / signUp / setPassword     then sync()      await app.cloud.signOut()  clears this device
     await app.cloud.live()  the old POCO_RT: start, here, online, send, listen (does nothing in the preview)
   Event "cloud" { status } whenever that changes. A call that would write throws an error with .readOnly = true in the preview.
   Two devices never write over each other. This one remembers the copy the account held when it last saw it (pocoapoco.base), and every save says
   "only if it is still that one", in the same request (a PATCH with the row's own marks in the address). If it isn't, the account's copy is read and
   merge.js decides: take it, bring both together, or ask the person ("cloud:choose", cloud.choice). Phone clocks decide nothing.
   Whatever a copy takes the place of is kept first (copies.js, "Your other progress").
     cloud.choice        null or { whole, mine, theirs }: two copies to pick from      cloud.pick("mine" | "theirs")
     cloud.useCopy(S)    load a backup or an old copy, here and in the account; false = no room to keep the present one
     cloud.eraseDevice({ force })  this device forgets everything and the account keeps it      cloud.eraseAccount()  starts the account over; a copy stays here
     cloud.blocks()  cloud.block(id, on)   who she has blocked: blocks.js, event "blocked"
   Testing with a local fake server: open the page with ?cloud=http://127.0.0.1:PORT (this machine only). */
import { PREVIEW } from "./mode.js";
import { oldStorage, key, shut, asking } from "./guard.js";
import * as St from "./state.js";
import { on, emit } from "./bus.js";
import * as router from "./router.js";
import * as copies from "./copies.js";
import { settle } from "./eco.js";
import { blocker } from "./blocks.js";

const W = globalThis, SESSION = "pocoapoco.session", OWNER = "pocoapoco.owner", QUEUE = "pocoapoco.protestq", BASE = "pocoapoco.base", FRESH = "pocoapoco.fresh"; // OWNER: whose progress is on this device. FRESH: somebody signed in beside progress that is nobody's yet; until it is settled whose it is, also after closing the game
const read = (j) => { try { return JSON.parse(j); } catch (e) { return null; } };
const fake = (() => { // only on this machine, only to this machine
  const at = new URLSearchParams(W.location?.search || "").get("cloud"), local = /^(localhost|127\.0\.0\.1)$/;
  try { return at && local.test(location.hostname) && local.test(new URL(at).hostname) ? at.replace(/\/$/, "") : ""; } catch (e) { return ""; }
})();
let real = null, status = "out", dirty = false, timer = 0, busy = null, lastPull = 0, choice = null, over = null; // over: the account is being started over
const readOnly = PREVIEW && !fake;
const say = (s) => { if (s !== status) { status = s; emit("cloud", { status }); } };

/* The preview plays with the old game's session, without its renewal key: using that would sign the old game out. */
function borrow() {
  if (!readOnly || read(localStorage.getItem(SESSION))?.refresh) return;
  const s = read(oldStorage.getItem(SESSION));
  if (s && s.access && s.exp > Date.now()) localStorage.setItem(SESSION, JSON.stringify({ access: s.access, exp: s.exp, id: s.id, email: s.email }));
  else localStorage.removeItem(SESSION);
  agreed = first = onDisk();
}
/* Another tab signed out, or somebody else signed in there: this page still holds the first person and their key. It starts again, before it writes or
   sends anything. What their account doesn't have yet is kept for them (copies.js). agreed: whom both this page and the device last knew. */
const onDisk = () => read(localStorage.getItem(SESSION))?.id || null;
let first = onDisk(), agreed = first, gone = false; // from the first moment on: somebody may sign in while this page is still starting
function elsewhere() {
  if (gone) return true;
  const me = real ? real.user()?.id || null : first, now = onDisk();
  if (me === now && choice?.whole && choice.fresh && !localStorage.getItem(FRESH)) return leave(me, now); // a guest signed in, and which progress goes on was picked in another tab: this one still holds the guest's
  if (me === now) { agreed = me; return false; }
  if (agreed !== me) return false; // no room or no storage for a session here: that isn't somebody else's doing
  return leave(me, now);
}
function leave(me, now) {
  const S = St.state.S; if (S && !St.isBlank(S) && !copies.erased(S, me) && (me ? unsent(me) : St.pending())) copies.keep("lost", S, me || now); // nobody's: what is on disk went in with whoever signed in
  gone = true; dirty = false; clearTimeout(timer); shut(); again(); return true;
}
/* Starting again can take a while, or not happen at all (Chrome drops it for a page it puts to sleep in that moment). Nothing that is done here now would be kept, so nothing can be: the page is covered, and it tries again. */
function again(wait = 2000) {
  globalThis.location?.reload?.(); const D = globalThis.document; if (!D?.body?.append) return;
  if (wait === 2000) {
    for (const e of ["pointerdown", "pointerup", "click", "keydown", "keyup", "beforeinput"]) globalThis.addEventListener(e, (x) => { x.stopImmediatePropagation(); x.preventDefault(); }, true);
    const c = D.createElement("div"); c.className = "again"; c.setAttribute("role", "status"); c.textContent = "One moment…"; D.body.append(c); try { c.popover = "manual"; c.showPopover(); } catch (e) { /* older: it lies over everything but an open window */ }
    D.addEventListener("visibilitychange", () => { if (!D.hidden) globalThis.location.reload(); });
  }
  setTimeout(() => again(Math.min(30000, wait * 2)), wait);
}
/* A session renewed (or refused) while this page slept: written now, it would sign the first person in again, or the second one out. */
asking({
  session: () => { const s = read(localStorage.getItem(SESSION)); return s && s.id === (real?.user()?.id || first) ? s : null; },
  refuses(k, v) { if (k !== SESSION || gone || !agreed) return false; const now = onDisk(); return now !== agreed && (v === null ? !!now : read(v)?.id === agreed) && leave(agreed, now); }
});
/* After every wait: is this still the same person, on this page and on this device? What came back belongs to who asked. */
const still = (who) => { if (elsewhere() || real.user()?.id !== who) throw new Error("Somebody else is here by now"); };
St.leaving(elsewhere);
/* What is here isn't what the account last confirmed. A page that just opened only knows by comparing. */
function unsent(id) { const S = St.state.S, l = read(localStorage.getItem(BASE)), b = [held, l].filter((x) => x && x.id === id).sort((x, y) => y.n - x.n)[0]; return !!S && (!b || b.none ? !St.isBlank(S) : St.parse(b.json)?.savedAt !== S.savedAt); }
let loading = null;
const api = () => (loading = loading || (async () => {
  borrow();
  await import("./packs/cloud.js");
  if (fake) Object.assign(W.POCO_CONFIG, { url: fake });
  await import("./packs/account.js"); if (elsewhere()) throw new Error("Somebody else is here by now"); // while it loaded: it already has their key
  real = W.POCO_CLOUD; elsewhere();
  return real;
})().catch((e) => { loading = null; throw e; })); // it didn't load this once: the next one who asks tries again

/* While a lesson is on screen the save isn't swapped under it. */
const playing = () => { const c = router.current(); return !!c?.full && c.name !== "welcome"; };
const quiet = async () => { for (let i = 0; i < 400 && St.state.S && playing(); i++) await new Promise((r) => setTimeout(r, 1500)); };
/* ---------- the account's row ---------- */
/* A request that never answers would hold up every save after it: given up after 30 s, then the usual new try. A slow line gets twice as long each time, two minutes at most. The save
   may have arrived all the same: that is a lost answer like any other (sent). */
let patience = 30000;
async function limited(f) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), patience);
  try { const r = await f(c.signal); patience = 30000; return r; } catch (e) { if (c.signal.aborted) patience = Math.min(120000, patience * 2); throw e; } finally { clearTimeout(t); }
}
const rest = (query, o = {}, table = "progress") => limited((signal) => asks(query, { ...o, signal }, table));
async function asks(query, o, table) {
  const C = W.POCO_CONFIG, who = me(), token = await real.token(); still(who);
  const r = await fetch(C.url.replace(/\/+$/, "") + "/rest/v1/" + table + query, { cache: "no-store", ...o, headers: { apikey: C.key, Authorization: "Bearer " + token, "Content-Type": "application/json", ...o.headers } });
  if (!r.ok) throw Object.assign(new Error("Couldn't reach the server"), { status: r.status });
  const text = await r.text(); still(who); return text ? JSON.parse(text) : [];
}
const me = () => real.user().id, mine = () => "user_id=eq." + encodeURIComponent(me());
const look = async (what) => (await rest(`?select=${what}&${mine()}`))[0] || null;
/* What the account held when this device last saw it: { id: whose, n, at, up, json, sent } ; none: true = there was nothing. Kept in memory too, for a phone that is full. */
let held = null;
function base() { const l = read(localStorage.getItem(BASE)), b = held && !(l && l.n > held.n) ? held : l; if (!b || b.id !== me()) return null; held = b; return b; } // in memory from here on: a full phone gives up the one on disk
function saw(x) { if (elsewhere()) return; held = { ...x, id: me(), n: Date.now() + Math.random() }; if (St.isFull() || (localStorage.setItem(BASE, JSON.stringify(held)) === false && localStorage.setItem(BASE, JSON.stringify({ ...held, sent: held.sent?.map((y) => y.slice(0, 2)) })) === false)) localStorage.removeItem(BASE); } // on disk only beside a save that is on disk too
const num = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : 0); // a number of saves; anything else that stands there is damage, and the database doesn't count it either (setup_history.sql)
const seen = (row, S) => saw({ at: row.at, up: row.updated, json: row.json, rev: S?.next?.rev, count: S?.next?.last?.[St.device()] });
const kept = (why, S) => copies.keep(why, S, me());

/* Reads the account's copy if it isn't the one we know. -> true if this device's progress changed because of it */
async function pull() {
  lastPull = Date.now(); const who = me();
  const M = await import("./merge.js"); still(who);
  const stranger = localStorage.getItem(OWNER) !== me(), b = stranger ? null : base();
  if (over) return false; // being started over
  const last = b && !b.none ? St.parse(b.json) : null, whole = () => !last || !St.state.S || (St.state.S.next?.epoch || 0) > (last.next?.epoch || 0) || ((St.state.S.next?.epoch || 0) === (last.next?.epoch || 0) && M.grew(St.state.S, last) && M.fed(St.state.S, last)); // whole: this device has everything the account last confirmed
  if (b && !b.none && St.state.S && !choice && whole()) { const l = await look("at,updated"); if (l && l.updated === b.up && String(l.at) === String(b.at)) return false; }
  const row = await look("json,at,updated"), whose = localStorage.getItem(OWNER);
  if (stranger && whose && St.state.S && !readOnly) { if (!copies.keep("lost", St.state.S, whose)) throw new Error("full"); St.replace(null); } // somebody else's progress on this device: it waits for them
  if (!row) { saw({ none: true }); if (stranger) copies.claim(me()); return false; }
  const theirs = St.parse(row.json);
  if (!theirs || !St.isSave(theirs)) { if (readOnly) return false; if (row.json && !kept("cloud", row.json)) throw new Error("full"); seen(row); dirty = true; return false; } // can't be read at all: kept here before it is written over
  if (readOnly) { // the preview: the account's copy, until something is played here
    const S = St.state.S; if (S && !St.isBlank(S) && (localStorage.getItem("pocoapoco.played") || (stranger ? M.size(theirs) < M.size(S) : (theirs.savedAt || 0) <= (S.savedAt || 0)))) return false;
    await quiet(); still(who); St.replace(theirs, { keep: true }); dirty = false; return true;
  }
  const my = St.device(), was = last, ours = (b?.sent || []).some(([t, n]) => t === Date.parse(row.updated) && n === theirs.next?.last?.[my]); // ours: our own save arrived and the answer didn't. By its time and this device's number: two phones can save in the same millisecond
  if (ours && whole()) { seen(row, theirs); return false; }
  /* What both may have grown from: a save of ours that is in there without us knowing (it has our number), what the account held before, kept copies. */
  const grown = [(b?.sent || []).find((x) => x[1] === theirs.next?.last?.[my])?.[2], ...copies.texts(stranger ? null : me())].map((x) => x && St.parse(x)).filter(Boolean);
  const think = () => M.decide({ base: stranger ? null : [was, ...grown], theirs, mine: St.state.S, stranger, blank: St.isBlank });
  St.flush(); let d = think();
  if (d.do !== "keep") { await quiet(); still(who); St.flush(); d = think(); } // she may have played on while we waited
  if (!real.user()) return false;
  if (d.aside && !kept("lost", d.aside === "mine" ? St.state.S : row.json)) throw new Error("full");
  if (d.do === "ask") { kept("cloud", row.json); /* until she answers, an open page of v90 may write over it there */ const first = !choice; choice = { whole: d.whole, fresh: !!localStorage.getItem(FRESH), ...d.ask, row, think, M }; say("choose"); if (first) emit("cloud:choose", choice); return false; }
  choice = null; if (stranger) copies.claim(me());
  if (d.do === "take") { St.replace(theirs, { keep: true }); seen(row, theirs); dirty = false; return true; }
  if (d.do === "both") { d.S.savedAt = Math.max(theirs.savedAt || 0, St.state.S.savedAt || 0) + 1; d.S.next.by = d.S.savedAt; St.replace(d.S, { keep: true }); }
  seen(row, theirs); dirty = true; return d.do === "both";
}
/* The person picked. The other one is kept. */
async function pick(side) {
  const c = choice; if (!c || elsewhere()) return false;
  St.flush(); const now = c.think(), { theirs } = now.ask || c, S = St.state.S; // with what was played since
  if (!kept("lost", side === "mine" ? c.row.json : S)) return false;
  choice = null; mineNow(); copies.claim(me());
  if ((c.whole && side === "theirs") || now.do === "take") { St.replace(St.parse(c.row.json), { keep: true }); dirty = false; }
  else { const X = c.whole || !now.ask ? (now.S || S) : side === "mine" ? now.ask.mine : theirs; X.next = X.next || {}; X.next[c.whole ? "epoch" : "isle"] = Date.now(); St.replace(X); dirty = true; }
  seen(c.row, St.parse(c.row.json)); settle(); say("busy"); await router.reset(!St.side() ? "welcome" : "home"); await sync(); return true;
}
/* Saves to the account, only if the copy there is still the one we know. -> "saved" | "changed" (somebody else saved) | undefined (nothing to send, or no connection) */
const soon = (f, ms) => { clearTimeout(timer); timer = setTimeout(() => { timer = 0; f(); }, ms); }; // 0 again once it rang: it may ring while a save is still on its way, and what came meanwhile needs the next one
let sending = null;
const push = () => (sending = sending || send().finally(() => { sending = null; if (dirty && !timer && !choice && status !== "waiting") soon(push, 1500); }));
async function send() {
  clearTimeout(timer); timer = 0;
  if (readOnly || !real?.user() || !St.state.S || !dirty || choice || elsewhere()) return;
  const b = base(); if (!b) { if (!busy) soon(sync, 20000); return "changed"; } // never looked yet
  if (b.sent?.length) { // the last one was never answered: did it arrive?
    try { const l = await look("at,updated"); if (b.none ? l : !l || l.updated !== b.up || String(l.at) !== String(b.at)) { if (!busy) setTimeout(sync, 0); return "changed"; } }
    catch (e) { if (gone || !real.user()) return; say("waiting"); soon(push, 20000); return; }
    if (!St.state.S || choice) return;
  }
  St.flush(); if (!St.state.S || elsewhere()) return; // b may be what another tab sent, with more in it than this page has taken over yet (it stood in a lesson): what is on this device goes, never an older text
  emit("before:write");
  const S = St.state.S, my = St.device(), at = S.savedAt || Date.now(), n = S.next || {}, last = { ...n.last, [my]: Math.max(num(n.last?.[my]), num(b.count)) + 1 }, rev = Math.max(num(n.rev), num(b.rev), num(St.parse(b.json)?.next?.rev)) + 1;
  const json = St.whole(JSON.stringify({ ...S, next: { ...n, rev, last } })), up = new Date().toISOString();
  saw({ ...b, count: last[my], sent: [...(b.sent || []).map((x, i, l) => (i < l.length - 1 ? x.slice(0, 2) : x)), [Date.parse(up), last[my], json]].slice(-5) }); dirty = false; // until the answer comes this may or may not be what the account holds: the last two are kept whole
  try {
    const body = { json, at, updated: up }, back = { Prefer: "return=representation" };
    const done = b.none ? await rest("?on_conflict=user_id&select=at,updated", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=representation" }, body: JSON.stringify({ user_id: me(), ...body }) })
      : await rest(`?${mine()}&at=eq.${b.at}&updated=eq.${encodeURIComponent(b.up)}&select=at,updated`, { method: "PATCH", headers: back, body: JSON.stringify(body) });
    if (!done.length) { dirty = true; say("busy"); if (!busy) setTimeout(sync, 0); return "changed"; }
    saw({ at: done[0].at, up: done[0].updated, json, rev, count: last[my] });
    if (St.state.S === S) Object.assign(S.next, { rev, last });
    say(dirty ? "busy" : "saved"); return "saved"; // busy: something came while this one was on its way, and goes next
  } catch (e) { if (gone || !real.user()) return; dirty = true; say("waiting"); soon(push, 20000); }
}
let attached = false, fresh = false; // fresh: signed in just now
function attach() {
  if (attached) return; attached = true;
  on("save", (S) => { if (over && S) { S.next.epoch = over; over = null; } if (S && held && S.savedAt === +held.at && !held.none) return; dirty = true; if (readOnly || !real?.user()) return; if (status === "saved") say("busy"); if (!timer) soon(push, 1500); });
  on("wake", () => { blocking.fresh(); if (real?.user() && Date.now() - lastPull > 30000) sync(); });
  let late = 0; on("old:page", () => { clearTimeout(late); late = setTimeout(() => { if (real?.user()) sync(); }, 4000); }); // v90 wrote on this device: a moment later it writes over the account, whatever is there
  addEventListener("online", () => { blocking.fresh(); if (real?.user()) sync(); });
}
const mineNow = () => { if (localStorage.setItem(OWNER, me()) !== false) localStorage.removeItem(FRESH); };
/* Compare with the cloud, then keep it up to date. Safe to call any time. */
function sync() {
  return (busy = busy || (async () => {
    try {
      await api(); if (elsewhere()) return false;
      if (!real.on || !real.user()) { say("out"); settle(); return false; }
      if (status !== "saved" && status !== "waiting") say("busy");
      const who = me();
      if (!fresh && !localStorage.getItem(FRESH) && !localStorage.getItem(OWNER)) localStorage.setItem(OWNER, real.user().id); // signed in since before the remake
      let took = await pull(); still(who); fresh = false;
      if (!choice?.whole && !over) mineNow();
      settle(); attach();
      if (took && !playing()) await router.reset(!St.side() || !St.state.S ? "welcome" : "home");
      if (readOnly) { say("preview"); return took; }
      if (choice) { say("choose"); return took; }
      if (St.state.S && St.state.S.savedAt !== St.parse(base()?.json)?.savedAt) dirty = true;
      for (let i = 0; i < 4 && dirty && (await push()) === "changed" && !choice; i++) if (await pull()) took = true; // somebody saved in between: look again, then try again
      if (choice) say("choose"); else if (!dirty) say("saved");
      return took;
    } catch (e) {
      if (gone) return false;
      settle(); attach(); say(real?.user() ? "waiting" : "out"); // offline: this device's copy is enough
      if (real?.user() && !timer) soon(sync, 20000); // and what it has goes out by itself later
      return false;
    } finally { busy = null; }
  })());
}
/* Once a visit, after the first sync: the parts of v90's start that need the account. */
async function visit() {
  if (!real?.on || !real.user() || !St.state.S) return;
  blocking.blocks().then(() => blocking.fresh()); // asked before this was listening, and it failed: what waits goes out now
  cloud.admin = await real.admin.is().catch(() => false);
  if (!readOnly) { sign(me()); report(); real.push.update(St.state.S.settings.times).catch(() => {}); }
  cloud.reviews = await real.protests.reviewedSince(St.state.S.revSeen || 0).catch(() => []);
  emit("cloud", { status });
}
/* "My answer should count": every try goes to the daily review, through v90's own queue (kept until there is a connection and an account). Each one says whose it
   is (user_id): it is sent by that person only, and waits while somebody else is in. Those of nobody go with the next person who signs in, as in v90.
   The preview sends nothing and keeps nothing. */
const asked = () => { const q = read(localStorage.getItem(QUEUE)); return Array.isArray(q) ? q.filter(Boolean) : []; }, waiting = (q) => (q.length ? localStorage.setItem(QUEUE, JSON.stringify(q.slice(-200))) : localStorage.removeItem(QUEUE));
const sign = (id) => { const q = asked(); if (id && !readOnly && q.some((x) => !x.user_id)) waiting(q.map((x) => ({ user_id: id, ...x }))); };
let reporting = null;
const report = () => (reporting = (reporting || Promise.resolve()).then(async () => {
  if (readOnly || !real?.user() || elsewhere()) return; const who = me(); sign(who); const q = asked().filter((x) => x.user_id === who); if (!q.length) return;
  await rest("", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(q) }, "protests");
  const sent = q.map((x) => JSON.stringify(x)); waiting(asked().filter((x) => !sent.includes(JSON.stringify(x)))); // what came meanwhile stays
}).catch(() => { /* it waits */ }));
on("protest", async (row) => {
  if (readOnly || !row) return; const id = cloud.user()?.id || localStorage.getItem(OWNER); // the server may have ended the login: it is still their progress
  waiting(asked().concat(id ? { user_id: id, ...row } : row));
  try { await api(); await report(); } catch (e) { /* it waits */ }
});
const enter = (how) => async (...a) => {
  await api(); if (elsewhere()) return false; const was = real.user()?.id;
  if (!localStorage.getItem(OWNER)) was && !localStorage.getItem(FRESH) ? localStorage.setItem(OWNER, was) : room(() => localStorage.setItem(FRESH, "1") !== false); // before anything else: the game may be closed at any moment from here on
  try { await real[how](...a); } catch (e) { if (!real.user()) localStorage.removeItem(FRESH); throw e; }
  elsewhere(); if (busy) await busy; /* still about whoever was here before */ fresh = true; over = null; lastPull = 0; const r = await sync(); visit(); return r;
};

/* A full phone: what the account can be asked for again, and the second text of the progress, make room for a copy that is nowhere else. No room even so: back as it was. */
function room(keep) {
  if (keep()) return true; const was = [BASE, "pocoapoco.own"].map((k) => [k, localStorage.getItem(k)]);
  was.forEach(([k]) => localStorage.removeItem(k)); if (keep()) return true;
  was.reverse().forEach(([k, v]) => v !== null && localStorage.setItem(k, v)); return false;
}
const blocking = blocker({ readOnly, me: () => cloud.user()?.id || null, chat: async () => (await api()).chat });

export const cloud = {
  get on() { return !!(real ? real.on : true); }, readOnly, get status() { return status; }, admin: false,
  get choice() { return choice; }, pick,
  /* A backup or an older copy takes the place of what is here (and in the account). The present one is kept first; false = there is no room for that. */
  useCopy(S, why = "backup") {
    if (elsewhere()) return false;
    if (St.state.S && !St.isBlank(St.state.S) && !copies.keep(why, St.state.S)) return false;
    const rev = St.state.S?.next?.rev; S.next = S.next && typeof S.next === "object" ? S.next : {}; S.next.epoch = Date.now(); if (rev) S.next.rev = Math.max(num(S.next.rev), num(rev));
    choice = null; St.replace(S); dirty = true; if (real?.user() && !readOnly) sync(); return true;
  },
  /* This device forgets everything. With an account that means signing out: what was learned stays there. */
  async eraseDevice({ force = false } = {}) {
    if (elsewhere()) return;
    const id = cloud.user()?.id; if (id) { await cloud.signOut({ force, erase: true }); if (!gone) { copies.wipe(id); waiting(asked().filter((x) => x.user_id !== id)); } return; } // the older copies too, and the answers not sent
    copies.erasing(null); localStorage.removeItem("pocoapoco.care"); St.replace(null); St.storeSide(null); copies.wipe(null); waiting(asked().filter((x) => x.user_id)); localStorage.removeItem(OWNER); localStorage.removeItem(FRESH); emit("signout"); await router.reset("welcome");
  },
  /* The account starts from zero. Needs a connection; a copy of everything stays on this device. Until the first lesson level is picked nothing is written, so closing the game now changes nothing. */
  async eraseAccount() {
    await api(); if (readOnly || !real.user()) throw Object.assign(new Error("Sign in first."), { readOnly });
    St.flush(); await sync(); if (gone) return; if (dirty || choice || status !== "saved") throw new Error("This needs a connection. Try again in a moment.");
    if (!kept("erased", St.state.S)) throw Object.assign(new Error("There is no room on this device to keep a copy."), { full: true });
    over = Date.now(); St.replace(null); St.storeSide(null); emit("signout"); await router.reset("welcome");
  },
  reviews: [], // protests answered since the last look; seen() marks them read
  seen() { St.state.S.revSeen = Math.max(St.state.S.revSeen || 0, ...cloud.reviews.map((r) => r.id)); cloud.reviews = []; St.save(); emit("cloud", { status }); },
  user: () => (gone ? null : real ? real.user() : (() => { const s = read(localStorage.getItem(SESSION)); return s && s.id ? { id: s.id, email: s.email } : null; })()),
  recovering: () => !!real?.recovering(),
  blocks: blocking.blocks, block: blocking.block,
  api, sync, signIn: enter("signIn"), signUp: enter("signUp"), setPassword: enter("setPassword"),
  recover: async (email) => (await api()).recover(email),
  /* Everything on this device goes; it stays in the account. Sends what's still unsent first, and refuses if it can't (force: true to go anyway). */
  async signOut({ force = false, erase = false } = {}) {
    await api(); if (elsewhere()) return; const id = real.user()?.id || null;
    if (!readOnly) { St.flush(); if (id && unsent(id)) dirty = true; if (dirty) await push(); if (dirty) await sync(); if (sending) await sending; if (id && unsent(id)) dirty = true; /* on its way isn't saved */ if ((dirty || choice) && !force) throw Object.assign(new Error("Your last progress hasn't been saved to your account yet. Try again with a connection."), { unsaved: true }); }
    if (!readOnly && id && St.state.S) { const { contains } = await import("./merge.js"), S = St.state.S; copies.clean(id, (x) => x && contains(S, x) && !((S.next?.isle || 0) > (x.next?.isle || 0))); if ((dirty || choice) && !erase && !room(() => copies.keep("lost", S, id))) throw Object.assign(new Error("This device is full, so there's no room to keep your last progress. Free some space or find a connection, then sign out."), { full: true }); } // copies this one has everything of go; the others wait, unseen, for this account, and so does this one if it was never sent (after the cleaning, or it would go with them)
    if (!readOnly) { await Promise.race([real.push.disable().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]); if (elsewhere()) return; sign(id); } // (it waits for a worker that may not exist)
    if (!readOnly && !erase && id && St.state.S && unsent(id)) { St.flush(); room(() => copies.keep("lost", St.state.S, id)); } // answered while this was on its way out
    if (erase) copies.erasing(id);
    real.signOut(); elsewhere(); choice = null; over = null; held = null; localStorage.removeItem(BASE); cloud.admin = false; cloud.reviews = []; dirty = false; clearTimeout(timer); timer = 0;
    St.replace(null); St.storeSide(null); localStorage.removeItem(OWNER); localStorage.removeItem(FRESH); localStorage.removeItem("pocoapoco.care"); say("out"); emit("signout"); await router.reset("welcome");
  },
  async live() { await api(); if (!W.POCO_RT) { if (readOnly) W.POCO_RT = SILENT; else await import("./packs/live.js"); } return W.POCO_RT; }
};
/* The same shape as POCO_RT, with nobody there. */
const SILENT = { on: false, start: () => false, stop() {}, me: () => null, connected: () => false, inboxLive: () => false, here() {}, where: () => null, online: () => [], friend: () => null, send: () => false, listen: () => () => {}, refresh() {} };

/* recovering: the page was opened from the "new password" email, whose key is in the address: read it before the router changes that. */
export async function initCloud(recovering) {
  elsewhere(); if (!readOnly) sign(first); on("wake", elsewhere);
  addEventListener("storage", (e) => { if (e.key === key(SESSION) || e.key === null) elsewhere(); else if (e.key === key(BASE) && e.newValue) { const l = read(e.newValue); if (l && l.id === held?.id && l.n > held.n) held = l; } }); // what another tab heard from the account, this one knows too
  if (recovering) await api();
  on("answer", () => { if (PREVIEW && !localStorage.getItem("pocoapoco.played")) localStorage.setItem("pocoapoco.played", "1"); });
}
export const startCloud = () => sync().then(visit);
