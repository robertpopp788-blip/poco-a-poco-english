/* The tests' clock. CLOCK="2026-12-31T23:58" node test/cloud_test.mjs plays a test as if it began at that local time and goes on from there: this
   program, the fake server and every page (a service worker keeps the real time). Without CLOCK it is now.
     dayNow()   the local day, as the game writes it (never toISOString: that is tomorrow already every evening west of London) */
const Real = Date, at = process.env.CLOCK; export const shift = at ? new Real(at).getTime() - Real.now() : 0;
if (Number.isNaN(shift)) throw new Error("CLOCK: " + at + " is no time");
const wound = (ms) => { const R = Date; globalThis.Date = class Date extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + ms); } static now() { return R.now() + ms; } }; };
if (shift) wound(shift);
export const wind = (page, ms = shift) => (ms ? page.evaluateOnNewDocument(`(${wound})(${ms})`) : null);
/* Every page this browser opens from now on. */
export function windAll(b) {
  if (!shift) return b; const of = (o) => { const f = o.newPage.bind(o); o.newPage = async () => { const p = await f(); await wind(p); return p; }; return o; };
  const box = b.createBrowserContext.bind(b); b.createBrowserContext = async (...a) => of(await box(...a)); return of(b);
}
export const dayNow = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
