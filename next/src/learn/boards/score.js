/* Scores, streaks and dates shared by every board. No DOM. */
export const shuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
const pad = (n) => String(n).padStart(2, "0");
const dkey = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const today = () => dkey(new Date());
export const addDays = (k, n) => { const [y, m, d] = k.split("-").map(Number); return dkey(new Date(y, m - 1, d + n)); };
export const mmss = (secs) => `${Math.floor(secs / 60)}:${pad(secs % 60)}`;
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120]; // days, by box, as in v90
export const TRIES = 3;

// A round's score and time. A new best (when the round can set one) is saved in bests[key]: { pct, secs, at }.
export function result(bests, key, clean, total, secs, can = true) {
  const pct = Math.round((clean / Math.max(1, total)) * 100), prev = bests[key] || null;
  const better = can && (!prev || pct > prev.pct || (pct === prev.pct && secs < prev.secs));
  if (better) bests[key] = { pct, secs, at: today() };
  return { secs, pct, prev, better };
}

// Right-first-try answers in a row
export function runner() {
  let n = 0, best = 0;
  return { hit() { n++; best = Math.max(best, n); return n; }, miss() { n = 0; }, get n() { return n; }, get best() { return best; } };
}

/* The line of questions of a round. Each entry is { item, tries }.
   clean = right on the first try. skip() sends the current one to the back and keeps its misses. */
export function line(items) {
  const q = items.map((item) => ({ item, tries: 0 })), missed = [];
  let n = 0, clean = 0;
  return {
    total: q.length, missed,
    get cur() { return q[0] || null; }, get n() { return n; }, get clean() { return clean; }, get left() { return q.length; }, get over() { return !q.length; },
    miss() { return ++q[0].tries; },
    // item: what was really placed (a president with two terms can fill either one)
    place(ok, item) { const e = q.shift(); n++; if (ok) clean++; else missed.push(item || e.item); return e; },
    skip() { if (q.length < 2) return false; q.push(q.shift()); return true; }
  };
}

/* One at a time: a miss (or Show me) counts against the first try, and the item comes back `gap` items later until it's right. */
export function drill(items, gap = 3) {
  const q = items.map((item) => ({ item, tries: 0, bad: false })), missed = [];
  let n = 0, clean = 0;
  const mark = (e) => { if (!e.bad) { e.bad = true; missed.push(e.item); } };
  return {
    total: q.length, missed,
    get cur() { return q[0] || null; }, get n() { return n; }, get clean() { return clean; }, get left() { return q.length; }, get over() { return !q.length; },
    miss() { mark(q[0]); return ++q[0].tries; },
    done(ok) { // -> { first }: right on the first try
      const e = q.shift(), first = ok && !e.bad;
      if (ok) { n++; if (first) clean++; } else { mark(e); q.splice(Math.min(gap, q.length), 0, { item: e.item, tries: 0, bad: true, seen: true }); }
      return { first, entry: e };
    },
    skip() { if (q.length < 2) return false; q.push(q.shift()); return true; }
  };
}
