/* What other areas can add to my screens. Tiny, so a register.js may import it.
     addNote(order, fn)     a line under Today: fn() -> null or { icon, hue, title, sub, go: [screen, params] }  (hungry animals, a gift,
                            taxes). At most three are shown, lowest order first. Only things worth acting on today.
                            first: true puts it right under Start, in sight on every phone (coming back after days away, somebody hungry, a bill). One
                            stands there; a second one waits with the others
     addSystem({ id, icon, hue, title, titleEs, order })     a tile in the island's menu. Shown when a screen with that id exists and
                            app.unlocked(id). go: [screen, params] when it opens something else. The usual ones are listed below already.
     setDot("today" | "learn" | "island" | "me", n)          a mark on a button of the dock: a small dot. Only "me" shows the number: messages. */
import { emit } from "../core/bus.js";
const notes = [], dots = {};
export function addNote(order, fn) { notes.push({ order, fn }); notes.sort((a, b) => a.order - b.order); }
export const notesNow = (n = 3) => { const out = []; for (const x of notes) { try { const r = x.fn(); if (r) out.push(r); } catch (e) { console.error("note", e); } if (out.length === n) break; } return out; };
export function setDot(tab, n) { if (dots[tab] === n) return; dots[tab] = n; emit("dots"); }
export const dot = (tab) => dots[tab] || 0;
export const SYSTEMS = [
  ["bag", "bag", 1, "Bag", "Bolsa"], ["shop", "shop", 2, "Shop", "Tienda"], ["missions", "goal", 3, "Goals", "Metas"], ["pets", "paw", 4, "Companions", "Compañeros"],
  ["farm", "barn", 5, "Farm", "Granja"], ["fields", "sprout", 6, "Fields", "Campos"], ["kitchen", "pot", 1, "Kitchen", "Cocina"], ["fishing", "fish", 2, "Fishing", "Pesca"],
  ["jobs", "job", 3, "Jobs", "Trabajos"], ["taxes", "letter", 4, "Taxes", "Impuestos"], ["wardrobe", "shirt", 5, "Wardrobe", "Guardarropa"], ["museum", "museum", 6, "Museum", "Museo"],
  ["villagers", "friends", 1, "Neighbors", "Vecinos"], ["quests", "flag", 2, "Favors", "Favores"], ["calendar", "calendar", 3, "Calendar", "Calendario"], ["album", "camera", 4, "Album", "Álbum"],
  ["diary", "reading", 5, "Diary", "Diario"], ["trophies", "trophy", 6, "Trophies", "Trofeos"]
].map(([id, icon, hue, title, titleEs], i) => ({ id, icon, hue, title, titleEs, order: i * 10 }));
SYSTEMS.unshift({ id: "home", icon: "home", hue: 5, title: "My island", titleEs: "Mi isla", order: -10, go: ["home", { place: "home" }] });
export function addSystem(o) { const i = SYSTEMS.findIndex((x) => x.id === o.id); if (i >= 0) Object.assign(SYSTEMS[i], o); else SYSTEMS.push({ order: 500, hue: 1, ...o }); SYSTEMS.sort((a, b) => a.order - b.order); }
/* A block of an area's own inside Me: addSettings("learning" | "sound" | "more", (pane) => node or null). Learning has "Warm-up time a day". */
const blocks = [];
export const addSettings = (tab, fn) => { blocks.push({ tab, fn }); };
export const settingsFor = (tab) => blocks.filter((b) => b.tab === tab).map((b) => { try { return b.fn(); } catch (e) { console.error("settings", e); return null; } }).filter(Boolean);
