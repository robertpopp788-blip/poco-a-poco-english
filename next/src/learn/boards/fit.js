/* How big the tiles of a board can be, so that the whole board is on screen whenever that leaves tiles you can read and press.
   Pure numbers: next/test/board_rules_test.mjs runs it without a browser. */

/* Rows needed when some tiles must stay together (look-alike flags sit side by side). packs = [3, 2, 4, ...]
   -> [[start of the row's packs, ...]] or null when a pack is wider than a row. */
export function packRows(packs, cols) {
  if (packs.some((p) => p > cols)) return null;
  const rows = []; let left = 0;
  packs.forEach((p, i) => { if (!rows.length || p > left) { rows.push([i]); left = cols - p; } else { rows[rows.length - 1].push(i); left -= p; } });
  return rows;
}

/* o = { n, w, h, gap, ratio, minW, minH, need(tileWidth) -> least height its text needs (Infinity: too narrow), packs, tall, roomy }
     ratio  width / height the tiles like best        tall   tiles never get taller than width * tall
     roomy  { w }  don't squeeze: tiles at least this wide, and the board scrolls        want  how wide they like to be when it has to scroll
     keep   the number of columns to stay with
   -> { cols, rows, tw, th, scroll } */
export function fit(o) {
  const { n, w, h, gap = 6, ratio = 1, minW = 44, minH = 44, need, packs, tall = 1.5, roomy, want: like = 0, keep = 0 } = o;
  const rowsOf = (cols) => { if (!packs) return Math.ceil(n / cols); const r = packRows(packs, cols); return r && r.length; };
  const width = (cols) => (w - gap * (cols - 1)) / cols, low = (tw) => Math.max(minH, need ? need(tw) : 0);
  let best = null;
  if (!roomy) for (let cols = keep || 1; cols <= (keep || n); cols++) {
    const tw = width(cols); if (tw < minW) break;
    const rows = rowsOf(cols), least = low(tw); if (!rows || !isFinite(least)) continue;
    const room = (h - gap * (rows - 1)) / rows; if (room < least) continue;
    const th = Math.min(room, Math.max(least, tw * tall)), size = Math.min(tw, th * ratio), blank = cols * rows - n, score = size - (blank / n) * size * 0.35 - Math.max(0, tw - th * ratio * 1.6) * 0.05;
    if (!best || score > best.score + 0.5) best = { cols, rows, tw, th, scroll: false, score };
  }
  if (best) { delete best.score; return best; }
  // It doesn't fit: comfortable tiles, and the board scrolls
  const want = roomy ? roomy.w : like || Math.max(minW * 1.3, 72); let cols = Math.max(1, Math.floor((w + gap) / (want + gap)));
  while (cols > 1 && (!isFinite(low(width(cols))) || !rowsOf(cols))) cols--;
  cols = Math.min(cols, n); while (!rowsOf(cols)) cols++;
  const tw = width(cols), least = low(tw);
  return { cols, rows: rowsOf(cols), tw, th: Math.max(isFinite(least) ? least : minH, Math.min(tw / ratio, tw * tall)), scroll: true };
}

/* Text in tiles. size(text, px) -> width of the text at that font size. Finds the biggest size at which every text fits its tile. */
export function wrapLines(text, px, width, size) {
  let lines = 1, x = 0; const sp = size(" ", px);
  for (const word of String(text).split(/\s+/)) {
    const ww = size(word, px); if (ww > width) return Infinity;
    if (x && x + sp + ww > width) { lines++; x = ww; } else x += (x ? sp : 0) + ww;
  }
  return lines;
}
export const textHeight = (texts, px, width, size, lh = 1.14) => Math.max(...texts.map((t) => wrapLines(t, px, width, size))) * px * lh;
/* A word with its meaning under it: the tallest pair. loose: a long word of the meaning may break; the word itself never does. */
export const pairHeight = (pairs, px, width, size, loose, lh = 1.14) => Math.max(...pairs.map(([a, b]) => {
  let two = b ? wrapLines(b, px, width, size) : 0;
  if (loose && two === Infinity) two = b.split(/\s+/).reduce((n, w) => n + Math.ceil(size(w, px) / width), 0);
  return wrapLines(a, px, width, size) + two;
})) * px * lh;
export function fitText(texts, width, height, size, { max = 26, min = 15 } = {}) {
  for (let px = max; px > min; px--) if (textHeight(texts, px, width, size) <= height) return px;
  return min;
}
