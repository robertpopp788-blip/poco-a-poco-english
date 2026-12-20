/* Shared day keys ("YYYY-MM-DD", UTC arithmetic) for memory, missions, crops, kitchen and jobs. */
(function (root) {
  "use strict";
  const DAY = 86400000;
  const dnum = (k) => { const [y, m, d] = String(k).split("-"); return Math.round(Date.UTC(y, m - 1, parseInt(d, 10)) / DAY); };
  const dkey = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const addD = (k, n) => dkey(dnum(k) + n);
  const monday = (k) => { const n = dnum(k); return dkey(n - ((n + 3) % 7)); };
  const span = (from, to) => { const out = []; for (let n = dnum(from), e = dnum(to); n <= e && out.length < 400; n++) out.push(dkey(n)); return out; };
  // Spanish that speaks to the player follows the island character (pocoapoco.me; the girl unless it says boy, as app.js me()):
  // gx("¡Bienvenid{o|a}!") is "¡Bienvenido!" for a boy and "¡Bienvenida!" for a girl. Text without {masc|fem} comes back as it is.
  const girl = () => { try { return typeof window === "undefined" || window.localStorage.getItem("pocoapoco.me") !== "boy"; } catch (e) { return true; } };
  const gx = (s, isGirl = girl()) => (typeof s === "string" && s.indexOf("|") >= 0 ? s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, masc, fem) => (isGirl ? fem : masc)) : s);
  const U = { DAY, dnum, dkey, addD, monday, span, diff: (a, b) => dnum(b) - dnum(a), girl, gx };
  if (typeof module !== "undefined") module.exports = U;
  root.POCO_UTIL = U;
})(globalThis);
