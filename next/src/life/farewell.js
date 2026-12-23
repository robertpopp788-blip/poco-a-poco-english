/* Saying goodbye. When companions or animals were lost, Today opens once with a short scene for all of them together (screens/farewell.js),
   before anything about coming back. Here is who waits for it and who has had it; the rules of who is lost are v90's and stay as they are.
     S.next.life.farewell = { wait: [{ pet, through } | { id, born, name, kind }], seen: { "pet:fox": through, "12|2026-12-01": day } }
   Only what happens from now on is written down (index.js, came()), so nobody lost before this gets one. seen is never emptied: it is what keeps
   her second device from showing it again (core/care.js takes it from both copies). */
import app from "../core/app.js";
import { diff } from "./rules/dates.js";

const box = () => app.S?.next?.life?.farewell || null;
const key = (x) => (x.pet ? "pet:" + x.pet : `${x.id}|${x.born || ""}`);
/* A companion of the same kind can come back to the shop and be lost again: at least three days after the last time. Fed a day longer on the other
   phone, it is still the same one. */
const said = (f, x) => { const v = f.seen?.[key(x)]; return !!v && (!x.pet || diff(v, x.through) < 3); };
const alive = (e, x) => (x.pet ? (e.pets?.owned || []).some((p) => p.id === x.pet) : Object.values(e.farm?.pens || {}).some((p) => (p.animals || []).some((a) => a.id === x.id && a.born === x.born)));

export function queue(list) {
  if (!list.length) return; const life = ((app.S.next ||= {}).life ||= {}), f = (life.farewell ||= {});
  const has = new Set((f.wait || []).map(key)), add = list.filter((x) => !has.has(key(x)) && !said(f, x)); if (add.length) f.wait = (f.wait || []).concat(add);
}
/* Who still waits to be said goodbye to. Nobody who was looked after on the other phone after all. */
export function waiting() { const f = box(), e = app.S?.eco; return f?.wait?.length && e ? f.wait.filter((x) => !said(f, x) && !alive(e, x)) : []; }
/* Seen to its end. */
export function seen(list) {
  const f = box(); if (!f) return; f.seen ||= {};
  for (const x of list) f.seen[key(x)] = x.pet ? x.through : app.today();
  f.wait = waiting(); if (!f.wait.length) delete f.wait;
  app.save({ quiet: true });
  // With an account that is up to date it counts as something she did (core/state.js), so the account hears of it at once; while a save is on its way, right after that one.
  const tell = (s) => { if (s === "saved") app.emit("farewell"); return s !== "busy"; };
  if (!tell(app.cloud?.status)) { const off = app.on("cloud", ({ status }) => tell(status) && off()); }
}

/* ---------- when ---------- */
const today = () => { const c = app.current(); return c?.name === "home" && !c.params?.walk && !c.params?.place && !c.params?.visit; };
/* With an account, first what the other phone knows: somebody may have been fed there, or the goodbye was said there. Without an answer it goes on. */
const asked = () => new Promise((done) => {
  const open = () => ["out", "busy"].includes(app.cloud?.status), who = app.cloud?.user?.(); if (!who || !open()) return done();
  let off = null; const end = () => { off?.(); clearTimeout(t); done(); }, t = setTimeout(end, 6000); off = app.on("cloud", () => open() || end());
});
let going = false;
export async function gather() {
  if (going || !today() || !waiting().length) return; going = true;
  try { await asked(); while (today() && document.querySelector("dialog[open]")) await new Promise((r) => setTimeout(r, 400)); } finally { going = false; }
  if (today() && waiting().length) app.go("farewell");
}
