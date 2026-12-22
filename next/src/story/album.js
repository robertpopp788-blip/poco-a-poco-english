/* Photos. S.life.social is v90's (life/social.js): album: the 24 newest, each { id, at, place, filter, with: [names], thumb }, and
   stats { photos, moves, hi5, hugs, catchBest, fireworks }. The full photo stays on this device (IndexedDB "poco-social", as before). */
import app from "../core/app.js";

export const MAX = 24;
export function state() { const life = app.S.life = app.S.life || {}, s = life.social = life.social || {}; if (!Array.isArray(s.album)) s.album = []; s.stats ||= {}; return s; }
export const list = () => (app.S?.life?.social?.album || []).slice();
export const get = (id) => list().find((p) => p.id === id) || null;
export function stat(k, n = 1, how) { const st = state().stats, v = Number(st[k]) || 0; st[k] = how === "max" ? Math.max(v, n) : v + n; app.save(); return st[k]; }

let opened = null;
const db = () => (opened ||= new Promise((ok) => {
  try { const r = indexedDB.open("poco-social", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos"); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); }
}));
async function box(mode, fn) {
  const d = await db(); if (!d) return null;
  return new Promise((ok) => { try { const t = d.transaction("photos", mode), q = fn(t.objectStore("photos")); t.oncomplete = () => ok(q?.result ?? true); t.onerror = t.onabort = () => ok(null); } catch (e) { ok(null); } });
}
const blob = (cv, q) => new Promise((ok) => cv.toBlob((b) => ok(b), "image/jpeg", q));
function smaller(cv, w) {
  const k = Math.min(1, w / cv.width), out = document.createElement("canvas"); out.width = Math.round(cv.width * k); out.height = Math.round(cv.height * k);
  const c = out.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(cv, 0, 0, out.width, out.height); return out;
}
const words = (s, n) => String(s ?? "").replace(/\p{C}/gu, "").slice(0, n);
/** A finished picture (a canvas) goes into the album. */
export async function add(cv, { place, filter, names = [] } = {}) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), full = await blob(smaller(cv, 1600), .9);
  if (full) await box("readwrite", (s) => s.put(full, id));
  const p = { id, at: Date.now(), place: words(place, 24), filter: words(filter, 16), with: names.slice(0, 8).map((n) => words(n, 40)), thumb: smaller(cv, 240).toDataURL("image/jpeg", .66) };
  const { album } = state(); album.unshift(p);
  for (const old of album.splice(MAX)) box("readwrite", (s) => s.delete(old.id));
  stat("photos"); return p;
}
export async function file(id) { const b = await box("readonly", (s) => s.get(id)), p = get(id); return b instanceof Blob ? b : p ? (await fetch(p.thumb)).blob() : null; }
export async function remove(id) { const { album } = state(), i = album.findIndex((p) => p.id === id); if (i < 0) return; album.splice(i, 1); await box("readwrite", (s) => s.delete(id)); app.save(); }
export const name = (p) => { const d = new Date(p.at), z = (n) => String(n).padStart(2, "0"); return `poco-photo-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.jpg`; };
/** Save it on the device: the share sheet where there is one (that is how a photo reaches the camera roll on a phone), else a download. */
export async function keep(id) {
  const p = get(id), b = await file(id); if (!b) return;
  const f = new File([b], name(p), { type: "image/jpeg" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const url = URL.createObjectURL(b), a = Object.assign(document.createElement("a"), { href: url, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
