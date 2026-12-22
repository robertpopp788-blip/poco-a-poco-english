/* The rules of the tavern's two games, without a picture (test/rooms_test.mjs plays them).
   Darts are v90's: three throws, 10 in the middle, 2 less for every ring further out, 30 at best.
   Pool was one bank shot there; here the whole small table is played: three balls, as few shots as you can. */
export const DARTS = 3, RING = 14 / 69; // a ring's width, when the board's radius is 1
export const points = (x, y) => { const d = Math.hypot(x, y); return d > 1 ? 0 : Math.max(2, 10 - 2 * Math.floor(d / RING)); };
/* The hand is never quite still: where the ring is after t seconds, the board's radius being 1. slow: for calm mode */
export const sway = (t, slow) => { const s = slow ? 0.45 : 1; return [0.7 * Math.sin(1.9 * s * t + 0.6) + 0.12 * Math.sin(4.3 * s * t), 0.66 * Math.sin(2.6 * s * t) + 0.12 * Math.cos(3.7 * s * t)]; };

/* ---------- pool ----------   metres; the middle of the cloth is 0, 0 and x runs along the table */
export const TABLE = { L: 2.5, D: 1.25, R: 0.052, hole: 0.118 };
const { L, D, R, hole } = TABLE, X = L / 2 - R - 0.02, Y = D / 2 - R - 0.02;
export const HOLES = [-1, 0, 1].flatMap((x) => [-1, 1].map((y) => [(x * L) / 2, y * (D / 2 + (x ? 0 : 0.03))]));
const START = [-0.75, 0], RACK = [[0.42, 0], [0.62, 0.115], [0.62, -0.115]], SLOW = 0.62, FAST = 3.4;
export const STEP = 1 / 240;
export const rack = () => [START, ...RACK].map(([x, y], id) => ({ id, x, y, vx: 0, vy: 0, in: false }));
export const rolling = (balls) => balls.some((b) => !b.in && (b.vx || b.vy));
export const left = (balls) => balls.filter((b) => b.id && !b.in).length;
/* angle in radians, force 0..1 */
export function shoot(balls, angle, force) { const v = 0.5 + (FAST - 0.5) * Math.max(0, Math.min(1, force)); balls[0].vx = Math.cos(angle) * v; balls[0].vy = Math.sin(angle) * v; }
export function step(balls) {
  for (const b of balls) {
    const v = b.in ? 0 : Math.hypot(b.vx, b.vy); if (!v) continue;
    const w = Math.max(0, v - SLOW * STEP) / v; b.vx *= w; b.vy *= w; b.x += b.vx * STEP; b.y += b.vy * STEP;
    if (HOLES.some(([x, y]) => Math.hypot(b.x - x, b.y - y) < hole)) { b.in = true; b.vx = b.vy = 0; continue; }
    if (Math.abs(b.x) > X && b.x * b.vx > 0) { b.x = Math.sign(b.x) * X; b.vx *= -0.82; }
    if (Math.abs(b.y) > Y && b.y * b.vy > 0) { b.y = Math.sign(b.y) * Y; b.vy *= -0.82; }
  }
  for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
    const a = balls[i], b = balls[j]; if (a.in || b.in) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 2 * R || !d) continue;
    const nx = dx / d, ny = dy / d, over = (2 * R - d) / 2, k = ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * 0.97;
    a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
    if (k > 0) { a.vx -= k * nx; a.vy -= k * ny; b.vx += k * nx; b.vy += k * ny; }
  }
}
export function run(balls, seconds = 20) { for (let n = Math.round(seconds / STEP); n-- && rolling(balls);) step(balls); return balls; }
/* The white one fell in: back to its place, or beside it when somebody is there. */
export function spotCue(balls) {
  const c = balls[0]; if (!c.in) return false; let y = 0;
  while (balls.some((b) => b.id && !b.in && Math.hypot(b.x - START[0], b.y - y) < 2.1 * R)) y += 0.03;
  Object.assign(c, { x: START[0], y, vx: 0, vy: 0, in: false }); return true;
}
/* What the white ball meets first in that direction: where it is then, and the ball it touches (or null for a cushion). */
export function meets(balls, angle) {
  const c = balls[0], ux = Math.cos(angle), uy = Math.sin(angle); let ball = null;
  let best = Math.min(ux ? (Math.sign(ux) * X - c.x) / ux : 9, uy ? (Math.sign(uy) * Y - c.y) / uy : 9);
  for (const b of balls) if (b.id && !b.in) {
    const dx = b.x - c.x, dy = b.y - c.y, along = dx * ux + dy * uy, off = Math.abs(dx * uy - dy * ux); if (along <= 0 || off >= 2 * R) continue;
    const t = along - Math.sqrt(4 * R * R - off * off); if (t < best) { best = Math.max(0, t); ball = b; }
  }
  return { x: c.x + ux * best, y: c.y + uy * best, ball };
}
