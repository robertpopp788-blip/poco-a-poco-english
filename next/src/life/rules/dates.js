/* Day keys ("YYYY-MM-DD", UTC arithmetic), ported from util.js. */
export const DAY = 86400000;
export const dnum = (k) => { const [y, m, d] = String(k).split("-"); return Math.round(Date.UTC(y, m - 1, parseInt(d, 10)) / DAY); };
export const dkey = (n) => new Date(n * DAY).toISOString().slice(0, 10);
export const addD = (k, n) => dkey(dnum(k) + n);
export const diff = (a, b) => dnum(b) - dnum(a);
export const monday = (k) => { const n = dnum(k); return dkey(n - ((n + 3) % 7)); };
export const span = (from, to) => { const out = []; for (let n = dnum(from), e = dnum(to); n <= e && out.length < 400; n++) out.push(dkey(n)); return out; };
