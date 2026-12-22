// Unpacks a zlib stream without the browser's help: only for browsers older than DecompressionStream (iPhones before 16.4).
const LEN = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
const DIST = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const lenBits = (i) => (i < 8 || i === 28 ? 0 : (i - 4) >> 2), distBits = (i) => (i < 4 ? 0 : (i - 2) >> 1);

function tree(lengths) {
  const count = new Uint16Array(16), at = new Uint16Array(16), symbol = new Uint16Array(lengths.length);
  for (const n of lengths) count[n]++; count[0] = 0;
  for (let i = 1; i < 16; i++) at[i] = at[i - 1] + count[i - 1];
  lengths.forEach((n, s) => n && (symbol[at[n]++] = s));
  return { count, symbol };
}
export function inflate(src) {
  let pos = 2, hold = 0, have = 0, out = new Uint8Array(src.length * 3), n = 0;
  const bits = (k) => { while (have < k) { hold |= src[pos++] << have; have += 8; } const v = hold & ((1 << k) - 1); hold >>>= k; have -= k; return v; };
  const read = (t) => { let code = 0, first = 0, index = 0; for (let len = 1; len < 16; len++) { code |= bits(1); const c = t.count[len]; if (code - c < first) return t.symbol[index + code - first]; index += c; first = (first + c) << 1; code <<= 1; } throw new Error("model: broken"); };
  const room = (k) => { if (n + k > out.length) { const b = new Uint8Array(Math.max(out.length * 2, n + k)); b.set(out); out = b; } };
  for (let last = 0; !last;) {
    last = bits(1); const kind = bits(2);
    if (!kind) { hold = have = 0; const k = src[pos] | src[pos + 1] << 8; pos += 4; room(k); out.set(src.subarray(pos, pos + k), n); n += k; pos += k; continue; }
    let lit, dist;
    if (kind === 1) { lit = tree(Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8))); dist = tree(Array(30).fill(5)); }
    else {
      const a = bits(5) + 257, b = bits(5) + 1, c = bits(4) + 4, l = Array(19).fill(0), all = []; for (let i = 0; i < c; i++) l[ORDER[i]] = bits(3);
      const t = tree(l); while (all.length < a + b) { const s = read(t); if (s < 16) all.push(s); else { const v = s === 16 ? all[all.length - 1] : 0; for (let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); k--;) all.push(v); } }
      lit = tree(all.slice(0, a)); dist = tree(all.slice(a));
    }
    for (;;) {
      const s = read(lit); if (s === 256) break; if (s < 256) { room(1); out[n++] = s; continue; }
      const k = LEN[s - 257] + bits(lenBits(s - 257)), d = read(dist), back = DIST[d] + bits(distBits(d)); room(k); for (let i = 0; i < k; i++, n++) out[n] = out[n - back];
    }
  }
  return out.slice(0, n);
}
