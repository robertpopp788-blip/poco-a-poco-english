/* Small helpers shared by the life/*.js scripts (window.POCO_LIFE_U; require("./util.js") in node). Load it first. */
(function (root) {
  "use strict";
  const app = () => root.POCO_APP;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // The English side shows both languages ("Hearts · Corazones"); Geography and Spanish show English.
  const en = () => { try { return app().side() === "en"; } catch (e) { return true; } };
  // Spanish that speaks to the player: "Bienvenid{o|a}" follows the island character (util.js gx).
  const G = root.POCO_UTIL || (typeof require === "function" ? require("../util.js") : null);
  const gx = (s) => (G ? G.gx(s) : s);
  const bi = (a, b) => (b && b !== a && en() ? `${a} · ${gx(b)}` : a);
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  // A seeded random (mulberry32): the same seed, the same numbers.
  const rng = (seed) => { let a = typeof seed === "string" ? hash(seed) : seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pad = (n) => String(n).padStart(2, "0");
  const day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // local date
  // S.life[key], made on first use: a key of def that is missing (or, for an object or array, of another kind) is set again.
  const obj = (x) => x && typeof x === "object";
  function state(key, def, S = app() && app().S) {
    if (!S) return null;
    const life = (S.life = obj(S.life) ? S.life : {});
    const s = (life[key] = obj(life[key]) ? life[key] : {});
    for (const k in def) if (s[k] === undefined || (obj(def[k]) && (!obj(s[k]) || Array.isArray(def[k]) !== Array.isArray(s[k])))) s[k] = JSON.parse(JSON.stringify(def[k]));
    return s;
  }
  // onChange(fn) listeners plus a window event.
  function hub(name, tag) {
    const fns = new Set();
    return {
      on: (fn) => { fns.add(fn); return () => fns.delete(fn); },
      fire(ev) {
        fns.forEach((fn) => { try { fn(ev); } catch (e) { console.error(tag || name, e); } });
        try { root.dispatchEvent(new CustomEvent(name, { detail: ev })); } catch (e) { /* no window in node */ }
      }
    };
  }
  // Island names [en, es], then the village's name where the pages say village (villagers and shops are grouped by village).
  const ISLANDS = {
    en: [["English Island", "Isla de Inglés"], ["English village", "Pueblo inglés"]],
    es: [["Spanish Island", "Isla de Español"], ["Spanish village", "Pueblo español"]],
    geo: [["Geography Island", "Isla de Geografía"], ["Geography village", "Pueblo de geografía"]],
    home: [["My island", "Mi isla"]],
    house: [["My house", "Mi casa"]]
  };
  const isle = (k) => (ISLANDS[k] ? ISLANDS[k][0] : null);
  const village = (k) => (ISLANDS[k] ? ISLANDS[k][1] || ISLANDS[k][0] : null);
  // Runs fn once the island life files (index.html's "later" list, and "after") are there: they load the first time they are needed.
  const life = (fn) => { const L = root.POCO_LOAD; return (L && L.need ? Promise.all([L.need("after"), L.need("later")]) : Promise.resolve()).then(fn); };
  const U = { app, esc, en, bi, gx, hash, rng, shuffle, pad, day, state, hub, ISLANDS, isle, village, life };
  root.POCO_LIFE_U = U;
  if (typeof module !== "undefined" && module.exports) module.exports = U;
})(typeof window !== "undefined" ? window : globalThis);
