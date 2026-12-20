/* Shared day keys ("YYYY-MM-DD", UTC arithmetic) for memory, missions, crops, kitchen and jobs. */
(function (root) {
  "use strict";
  const DAY = 86400000;
  const dnum = (k) => { const [y, m, d] = String(k).split("-"); return Math.round(Date.UTC(y, m - 1, parseInt(d, 10)) / DAY); };
  const dkey = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const addD = (k, n) => dkey(dnum(k) + n);
  const monday = (k) => { const n = dnum(k); return dkey(n - ((n + 3) % 7)); };
  const span = (from, to) => { const out = []; for (let n = dnum(from), e = dnum(to); n <= e && out.length < 400; n++) out.push(dkey(n)); return out; };
  const U = { DAY, dnum, dkey, addD, monday, span, diff: (a, b) => dnum(b) - dnum(a) };
  if (typeof module !== "undefined") module.exports = U;
  root.POCO_UTIL = U;
})(globalThis);
