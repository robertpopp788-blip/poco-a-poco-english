/* Your other progress: every copy that something took the place of. Nothing is ever written over without one.
     localStorage pocoapoco.others = [{ id, at, why, owner, json }], the newest first      owner: the account it belongs to, null = nobody's (never signed in)
     keep(why, S or text, owner) -> true when it's in (also when it was there already), false when there is no room for it
     list(owner)   the ones this person may see: their account's; signed out, only those of nobody
     drop(id)      claim(owner)  what was nobody's on this device is theirs now (they made an account with it)      clean(owner, S)  forgets those S has everything of
   why: "lost" another copy went on instead   "backup" before a backup or an old copy was loaded   "erased" before starting over
        "before-next" the last save of the old game   "broken" couldn't be read   "tab" two pages at once   "cloud" the account's copy, unreadable or not chosen */
const KEY = "pocoapoco.others", OLD = { lost: "pocoapoco.lost", broken: "pocoapoco.broken", "before-next": "pocoapoco.before-next", damaged: "pocoapoco.damaged" }, MOST = 6;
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
const put = (l) => (l.length ? localStorage.setItem(KEY, JSON.stringify(l)) !== false : (localStorage.removeItem(KEY), true));
export function keep(why, S, whose) {
  const who = whose === undefined ? owner() : whose; // not said: only as good as a guess, and it never takes a copy from the person it was filed under
  const json = typeof S === "string" ? S : S ? JSON.stringify(S) : ""; if (!json) return true;
  const l = all(), was = l.find((x) => x.json === json);
  if (was) { if (was.owner !== who && who && (whose || !was.owner)) { was.owner = who; put(l); } return true; }
  const tabs = l.filter((x) => x.why === "tab" && x.owner === who).slice(why === "tab" ? 1 : 2), now = [{ id: id(), at: Date.now(), why, owner: who, json }, ...l.filter((x) => !tabs.includes(x))]; // an old page writes after every answer: its last two copies are enough
  while (now.length > MOST) now.splice(now.findLastIndex((x) => x.why !== "before-next"), 1); // the old game's last save stays
  return put(now);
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
