/* Your other progress: every copy that something took the place of. Nothing is ever written over without one.
     localStorage pocoapoco.others = [{ id, at, why, owner, json }], the newest first      owner: the account it belongs to, null = nobody's (never signed in)
     keep(why, S or text, owner) -> true when it's in (also when it was there already), false when there is no room for it
     list(owner)   the ones this person may see: their account's; signed out, only those of nobody
     drop(id)      claim(owner)  what was nobody's on this device is theirs now (they made an account with it)      clean(owner, S)  forgets those S has everything of
   why: "lost" another copy went on instead   "backup" before a backup or an old copy was loaded   "erased" before starting over
        "before-next" the last save of the old game   "broken" couldn't be read   "tab" two pages at once   "cloud" the account's copy, unreadable or not chosen */
import { key } from "./guard.js";
const KEY = "pocoapoco.others", OLD = { lost: "pocoapoco.lost", broken: "pocoapoco.broken", "before-next": "pocoapoco.before-next", damaged: "pocoapoco.damaged" }, MOST = 6, ROOM = 1.5e6; // up to six for each person; when they take more than this many characters, six in all
const read = (j) => { try { return JSON.parse(j); } catch (e) { return null; } };
const owner = () => localStorage.getItem("pocoapoco.owner") || read(localStorage.getItem("pocoapoco.session"))?.id || null; // whose progress is on this device
const id = () => Math.random().toString(36).slice(2, 8);

function all() {
  let l = read(localStorage.getItem(KEY)); if (!Array.isArray(l)) l = [];
  // Copies an earlier version kept under a name of their own
  for (const why in OLD) {
    const j = localStorage.getItem(OLD[why]); if (!j || j === "1") continue;
    const x = why === "lost" ? read(j) : null, json = x?.json || j;
    if (l.some((y) => y.json === json) || put(l = [{ id: id(), at: x?.at || read(j)?.savedAt || Date.now(), why, owner: owner(), json }, ...l])) why === "before-next" ? localStorage.setItem(OLD[why], "1") : localStorage.removeItem(OLD[why]);
  }
  return l;
}
const list0 = (j) => { const l = read(j); return Array.isArray(l) ? l.filter((x) => x && x.json) : []; }, out = new Set(), GONE = "pocoapoco.gone", lost = () => { const l = read(localStorage.getItem(GONE)); return Array.isArray(l) ? l : []; }; let mine = []; // out: ids this page took away or put back once. GONE: the last ones any page took away on purpose. mine: what this page put there a moment ago
const put = (l) => { const ids = new Set(l.map((x) => x.id)), less = list0(localStorage.getItem(KEY)).filter((x) => !ids.has(x.id)).map((x) => x.id); if (less.length) { less.forEach((x) => out.add(x)); localStorage.setItem(GONE, JSON.stringify([...less, ...lost()].slice(0, 20))); } return l.length ? localStorage.setItem(KEY, JSON.stringify(l)) !== false : (localStorage.removeItem(KEY), true); };
/* Too many: the oldest goes, of whoever has the most. The newest and the old game's last save stay. */
function trim(l) {
  for (;;) {
    const n = {}; let most = 0, size = 0; for (const x of l) { most = Math.max(most, (n[x.owner] = (n[x.owner] || 0) + 1)); size += x.json?.length || 0; }
    if (l.length <= MOST || (most <= MOST && size <= ROOM)) return l;
    const may = (x, i) => i > 0 && x.why !== "before-next"; let i = l.findLastIndex((x, i) => may(x, i) && n[x.owner] === most); if (i < 0) i = l.findLastIndex(may); if (i < 0) return l;
    l.splice(i, 1);
  }
}
/* Two pages may each put a copy here in the same moment (both are on their way out when somebody signs out): the later text lacks the other's. The page that stays puts them together, once each. */
globalThis.addEventListener?.("storage", (e) => {
  if (e.key !== key(KEY)) return; const l = all(), now = Date.now(), more = [], gone = lost();
  for (const x of [...list0(e.newValue).filter((x) => now - x.at < 10000), ...mine.filter((x) => now - x.at < 1500)]) if (!out.has(x.id) && !gone.includes(x.id) && ![...l, ...more].some((y) => y.json === x.json && y.owner === x.owner)) more.push(x);
  if (!more.length) return; more.forEach((x) => out.add(x.id)); mine = []; put(trim([...more, ...l].sort((a, b) => b.at - a.at)));
});
export function keep(why, S, whose) {
  const who = whose === undefined ? owner() : whose; // not said: only as good as a guess, and it never takes a copy from the person it was filed under
  const json = typeof S === "string" ? S : S ? JSON.stringify(S) : ""; if (!json) return true;
  const l = all(), was = l.find((x) => x.json === json);
  if (was) { if (was.owner !== who && who && (whose || !was.owner)) { was.owner = who; put(l); } return true; }
  const tabs = l.filter((x) => x.why === "tab" && x.owner === who).slice(why === "tab" ? 1 : 2), now = [{ id: id(), at: Date.now(), why, owner: who, json }, ...l.filter((x) => !tabs.includes(x))]; // an old page writes after every answer: its last two copies are enough
  const ok = put(trim(now)); if (ok) mine = [now[0], ...mine].slice(0, 3); return ok;
}
export const list = (who = owner()) => all().filter((x) => (x.owner || null) === (who || null));
/* The texts alone, this person's: two copies of the progress may both have grown from one of them (merge.js). */
export const texts = (who = owner()) => list(who).map((x) => x.json);
export const drop = (x) => put(all().filter((y) => y.id !== x));
export function claim(who) { const l = all(); let n = 0; for (const x of l) if (!x.owner) { x.owner = who; n++; } if (n) put(l); }
export const clean = (who, has) => put(all().filter((x) => (x.owner || null) !== (who || null) || !has(read(x.json))));
export const wipe = (who) => put(all().filter((x) => (x.owner || null) !== (who || null)));
/* "Erase this device" was meant: another tab that still holds that progress keeps no copy of it. */
const ERASED = "pocoapoco.erased";
export const erasing = (who) => localStorage.setItem(ERASED, JSON.stringify({ who: who || null, at: Date.now() }));
export const erased = (S, who) => { const e = read(localStorage.getItem(ERASED)); return !!e && e.who === (who || null) && e.at >= (S?.savedAt || 0); };
