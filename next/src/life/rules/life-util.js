/* Small helpers for the shop and collection rules, ported from life/util.js. */
import { root } from "./links.js";
const obj = (x) => x && typeof x === "object";
export const app = () => root.POCO_APP;
export const en = () => { try { return app().side() === "en"; } catch (e) { return true; } };
// Spanish that speaks to the player: "Bienvenid{o|a}" (util.js gx, by the island character).
export const gx = (s) => (root.POCO_UTIL ? root.POCO_UTIL.gx(s) : s);
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const rng = (seed) => { let a = typeof seed === "string" ? hash(seed) : seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pad = (n) => String(n).padStart(2, "0");
export const day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// S.life[key], made on first use; a key of def that is missing or of another kind is set again.
export function state(key, def, S = app() && app().S) {
  if (!S) return null;
  const life = (S.life = obj(S.life) ? S.life : {});
  const s = (life[key] = obj(life[key]) ? life[key] : {});
  for (const k in def) if (s[k] === undefined || (obj(def[k]) && (!obj(s[k]) || Array.isArray(def[k]) !== Array.isArray(s[k])))) s[k] = JSON.parse(JSON.stringify(def[k]));
  return s;
}
export function hub(name, tag) {
  const fns = new Set();
  return {
    on: (fn) => { fns.add(fn); return () => fns.delete(fn); },
    fire(ev) { fns.forEach((fn) => { try { fn(ev); } catch (e) { console.error(tag || name, e); } }); }
  };
}
