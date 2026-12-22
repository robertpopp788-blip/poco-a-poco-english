/* Accounts, sync, friends, push and live presence: the old cloud.js and realtime.js behind one front door, app.cloud.
     app.cloud.on            accounts exist here          .readOnly   the preview: it reads your account and never writes to it
     app.cloud.user()        { id, email } or null         .status     "out" | "busy" | "saved" | "waiting" (offline, or not sent yet) | "preview"
     await app.cloud.api()   the old POCO_CLOUD: signUp, signIn, recover, setPassword, push, isl, chat, admin, protests
     await app.cloud.signIn(email, password) / signUp / setPassword     then sync()      await app.cloud.signOut()  clears this device
     await app.cloud.live()  the old POCO_RT: start, here, online, send, listen (does nothing in the preview)
   Event "cloud" { status } whenever that changes. A call that would write throws an error with .readOnly = true in the preview.
   Newest progress wins, as in v90, with one exception: signing in on a device whose progress was never this account's takes the bigger of
   the two, so ten minutes on a new phone can't replace months. What it wins over is kept on this device (pocoapoco.lost), and coming back to the app asks the
   cloud first, so a phone left open for days doesn't write over what another one did since.
   Testing with a local fake server: open the page with ?cloud=http://127.0.0.1:PORT (this machine only). */
import { PREVIEW } from "./mode.js";
import { oldStorage } from "./guard.js";
import * as St from "./state.js";
import { on, emit } from "./bus.js";
import * as router from "./router.js";
import { settle } from "./eco.js";

const W = globalThis, SESSION = "pocoapoco.session", OWNER = "pocoapoco.owner", QUEUE = "pocoapoco.protestq"; // whose progress is on this device
const read = (j) => { try { return JSON.parse(j); } catch (e) { return null; } };
const fake = (() => { // only on this machine, only to this machine
  const at = new URLSearchParams(W.location?.search || "").get("cloud"), local = /^(localhost|127\.0\.0\.1)$/;
  try { return at && local.test(location.hostname) && local.test(new URL(at).hostname) ? at.replace(/\/$/, "") : ""; } catch (e) { return ""; }
})();
let real = null, status = "out", known = 0, dirty = false, timer = 0, busy = null, lastPull = 0;
const readOnly = PREVIEW && !fake;
const say = (s) => { if (s !== status) { status = s; emit("cloud", { status }); } };

/* The preview plays with the old game's session, without its renewal key: using that would sign the old game out. */
function borrow() {
  if (!readOnly || read(localStorage.getItem(SESSION))?.refresh) return;
  const s = read(oldStorage.getItem(SESSION));
  if (s && s.access && s.exp > Date.now()) localStorage.setItem(SESSION, JSON.stringify({ access: s.access, exp: s.exp, id: s.id, email: s.email }));
  else localStorage.removeItem(SESSION);
}
let loading = null;
const api = () => (loading = loading || (async () => {
  borrow();
  await import("./packs/cloud.js");
  if (fake) Object.assign(W.POCO_CONFIG, { url: fake });
  await import("./packs/account.js");
  real = W.POCO_CLOUD;
  return real;
})());

/* While a lesson is on screen the save isn't swapped under it. */
const quiet = async () => { for (let i = 0; i < 400 && router.current()?.full; i++) await new Promise((r) => setTimeout(r, 1500)); };
function take(S, at) {
  if (St.state.S && !St.isBlank(St.state.S) && !PREVIEW) localStorage.setItem("pocoapoco.lost", JSON.stringify({ at: Date.now(), json: JSON.stringify(St.state.S) }));
  St.replace(S, { keep: true }); known = at; dirty = false;
}
/* How much someone has learned, roughly. */
const size = (S) => { const n = (o) => Object.keys(o || {}).length; return S ? n(S.items) + n(S.mem?.items) + 5 * (n(S.days) + n(S.es?.days) + n(S.geo?.days)) + n(S.pres?.items) : -1; };
/* Reads the cloud copy and takes it when it is the newer one. -> true if it did */
async function pull() {
  const doc = real.doc(), row = await doc.get(); lastPull = Date.now();
  if (!row.exists) { known = 0; return false; }
  const d = row.data(), theirs = read(d.json), at = theirs?.savedAt || d.at || 0;
  if (!St.isSave(theirs)) { if (d.json && !readOnly) localStorage.setItem("pocoapoco.lost", JSON.stringify({ at: Date.now(), json: d.json })); return false; } // can't be read at all: kept here before it is written over
  const mine = St.state.S, stranger = localStorage.getItem(OWNER) !== real.user().id;
  const newer = !mine || (St.isBlank(mine) && !St.isBlank(theirs)) || (stranger ? size(theirs) >= size(mine) : at > (mine.savedAt || 0));
  if (!newer) { if (stranger && !readOnly) localStorage.setItem("pocoapoco.lost", JSON.stringify({ at: Date.now(), json: d.json })); known = stranger ? 0 : at; return false; }
  if (PREVIEW && mine && !St.isBlank(mine) && localStorage.getItem("pocoapoco.played")) return false; // the preview's own progress stays
  await quiet();
  if (St.state.S && St.state.S !== mine) return false; // it changed hands meanwhile
  if (!stranger && at <= (St.state.S?.savedAt || 0) && !St.isBlank(St.state.S)) return false; // she played on while we waited
  take(theirs, at);
  return true;
}
async function push() {
  clearTimeout(timer); timer = 0;
  if (readOnly || !real?.user() || !St.state.S || !dirty) return;
  const S = St.state.S, at = S.savedAt || Date.now(); dirty = false;
  try { await real.doc().set({ json: JSON.stringify(S), at }); known = at; if (!dirty) say("saved"); } catch (e) { dirty = true; say("waiting"); clearTimeout(timer); timer = setTimeout(push, 20000); }
}
let attached = false, fresh = false; // fresh: signed in just now
function attach() {
  if (attached) return; attached = true;
  on("save", () => { if (!attached) return; dirty = true; if (readOnly || !real?.user()) return; if (!timer) timer = setTimeout(push, 1500); });
  on("wake", () => { if (real?.user() && Date.now() - lastPull > 30000) sync(); });
  addEventListener("online", () => { if (real?.user()) sync(); });
}
/* Compare with the cloud, then keep it up to date. Safe to call any time. */
function sync() {
  return (busy = busy || (async () => {
    try {
      await api();
      if (!real.on || !real.user()) { say("out"); settle(); return false; }
      if (status !== "saved") say("busy");
      if (!fresh && !localStorage.getItem(OWNER)) localStorage.setItem(OWNER, real.user().id); // signed in since before the remake
      const took = await pull(); fresh = false;
      localStorage.setItem(OWNER, real.user().id);
      settle(); attach();
      if (took && !router.current()?.full) await router.reset(!St.side() || !St.state.S ? "welcome" : "home");
      if (readOnly) say("preview"); else { if (St.state.S && (St.state.S.savedAt || 0) > known) dirty = true; await push(); if (!dirty) say("saved"); }
      return took;
    } catch (e) {
      settle(); attach(); say(real?.user() ? "waiting" : "out"); // offline: this device's copy is enough
      return false;
    } finally { busy = null; }
  })());
}
/* Once a visit, after the first sync: the parts of v90's start that need the account. */
async function visit() {
  if (!real?.on || !real.user() || !St.state.S) return;
  cloud.admin = await real.admin.is().catch(() => false);
  if (!readOnly) { real.protests.flush(); real.push.update(St.state.S.settings.times).catch(() => {}); }
  cloud.reviews = await real.protests.reviewedSince(St.state.S.revSeen || 0).catch(() => []);
  emit("cloud", { status });
}
/* "My answer should count": every try goes to the daily review, through v90's own queue (kept until there is a connection and an account).
   The preview sends nothing and keeps nothing. */
on("protest", async (row) => {
  if (readOnly || !row) return;
  const q = (read(localStorage.getItem(QUEUE)) || []).concat(row).slice(-200); localStorage.setItem(QUEUE, JSON.stringify(q));
  try { await (await api()).protests.flush(); } catch (e) { /* it waits */ }
});
const enter = (how) => async (...a) => { await api(); await real[how](...a); fresh = true; lastPull = 0; const r = await sync(); visit(); return r; };

export const cloud = {
  get on() { return !!(real ? real.on : true); }, readOnly, get status() { return status; }, admin: false,
  reviews: [], // protests answered since the last look; seen() marks them read
  seen() { St.state.S.revSeen = Math.max(St.state.S.revSeen || 0, ...cloud.reviews.map((r) => r.id)); cloud.reviews = []; St.save(); emit("cloud", { status }); },
  user: () => (real ? real.user() : (() => { const s = read(localStorage.getItem(SESSION)); return s && s.id ? { id: s.id, email: s.email } : null; })()),
  recovering: () => !!real?.recovering(),
  api, sync, signIn: enter("signIn"), signUp: enter("signUp"), setPassword: enter("setPassword"),
  recover: async (email) => (await api()).recover(email),
  /* Everything on this device goes; it stays in the account. Sends what's still unsent first, and refuses if it can't (force: true to go anyway). */
  async signOut({ force = false } = {}) {
    await api();
    if (!readOnly) { St.flush(); await push(); if (dirty && !force) throw Object.assign(new Error("Your last progress hasn't been saved to your account yet. Try again with a connection."), { unsaved: true }); await Promise.race([real.push.disable().catch(() => {}), new Promise((r) => setTimeout(r, 2500))]); } // (it waits for a worker that may not exist)
    real.signOut(); cloud.admin = false; cloud.reviews = []; dirty = false; clearTimeout(timer); timer = 0;
    St.replace(null); St.storeSide(null); localStorage.removeItem(OWNER); say("out"); emit("signout"); await router.reset("welcome");
  },
  async live() { await api(); if (!W.POCO_RT) { if (readOnly) W.POCO_RT = SILENT; else await import("./packs/live.js"); } return W.POCO_RT; }
};
/* The same shape as POCO_RT, with nobody there. */
const SILENT = { on: false, start: () => false, stop() {}, me: () => null, connected: () => false, inboxLive: () => false, here() {}, where: () => null, online: () => [], friend: () => null, send: () => false, listen: () => () => {}, refresh() {} };

/* recovering: the page was opened from the "new password" email, whose key is in the address: read it before the router changes that. */
export async function initCloud(recovering) {
  if (recovering) await api();
  on("answer", () => { if (PREVIEW && !localStorage.getItem("pocoapoco.played")) localStorage.setItem("pocoapoco.played", "1"); });
}
export const startCloud = () => sync().then(visit);
