/* Name it, the rules: which word a thing on the island is, and what one round asks. No three.js and no page here.
   Words, checking and the saved progress are v90's own file (life/name-it.js): S.life.nameIt = { seen, right, rounds }, S.mem.items["ni:<lang>:<word>"].
   The model names of the new islands -> v90's word keys is the only thing that is new. */
import old from "../../../../life/name-it.js?core";
export const { ROUND, word, label, learning, check, counts, memId } = old;

/* [name of the part, word]. The first that fits wins; then v90's own table (item_bench, crop_corn_ready, farm_milpa ...). null: it has no word of its own. */
const PARTS = [
  [/^(oak|gold|round|cypress|laurel|jacaranda|willow)/, "tree"], [/^(bloom|landmark_tree)/, "blossom"], [/^palm/, "palm"], [/^pine/, "pine"], [/^bush/, "bush"],
  [/^(daisies|whites|bed_|bougainvillea|rose_arch|patch_a)/, "flowers"], [/^tulips/, "tulip"], [/^agave/, "agave"], [/^(pot_|sill_plant)/, "plant"], [/^rock/, "rock"],
  [/^(streetlamp|pierlamp|post_|walk1_lamp)/, "streetlight"], [/^lantern/, "lantern"], [/^signpost|^bld_signs$/, "sign"], [/^mailbox/, "mailbox"], [/^bench/, "bench"], [/^parasol/, "umbrella"],
  [/^pond$/, "pond"], [/^landmark_light$/, "lighthouse"], [/^cafe_table/, "table"], [/^ground_dock$/, "dock"], [/^dyn_swing$/, "swing"], [/^dyn_trajinera/, "trajinera"],
  [/^dyn_wall$/, "wall"], [/^dyn_floor$/, "floor"], [/^window$/, "window"], [/^bld_door$/, "door"],
  [/^bld_cottage$/, "cottage"], [/^bld_bunkhouse$/, "bunkhouse"], [/^bld_tavern$/, "tavern"], [/^bld_home/, "house"], [/^bld_fountain$/, "fountain"], [/^bld_church$/, "church"],
  [/^(green_rose|ground|bld|dyn|raft|spot|col|tuft|reeds|lily)/, null]
];
/* What the new building looks like decides: the presidents' hall is a capitol now, the translator lives in a house. */
const PLACE = {
  en: { bld_cafe: "cafe", bld_grammar: "workshop", bld_translate: "house", bld_boards: "market", bld_shops: "store" },
  geo: { bld_hall: "capitol", bld_maps: "building", bld_world: "globe", bld_flags: "tower", bld_flagpole: "flag", bld_fold: "stall", bld_zest: "stall", bld_twill: "stall", bld_pop: "stall" },
  es: { bld_boards: "market", bld_grammar: "workshop", bld_reading: "library", bld_tower: "tower", bld_elote: "stall", bld_tamal: "stall" }
};
const ANIMAL = { chicken: "chicken", cow: "cow", duck: "duck", goat: "goat", pig: "pig", rabbit: "rabbit", sheep: "sheep" };
export function wordFor(name, place) {
  name = String(name || "").replace(/\.\d+$/, "");
  const own = PLACE[place]; if (own && name in own) return own[name];
  if (name.startsWith("animal_")) return ANIMAL[name.slice(7)] || null;
  if (/^crop_(soil|wet)$/.test(name)) return "soil"; if (name === "crop_log") return "log"; if (name === "crop_fry") return "fish";
  for (const [re, k] of PARTS) if (re.test(name)) return k;
  const k = old.fromName(name); return k && word(k) ? k : null;
}
/* People and animals: the guides, your companion, you. Neighbours have names, not words. */
export const actorWord = (id, { me, pet } = {}) => (id === "player" ? (me === "boy" ? "boy" : "girl") : id === "pet" ? old.fromId(pet) : id === "guide_bunny" ? "rabbit" : id === "guide_parrot" ? "parrot" : id === "guide_ajo" ? "axolotl" : id.startsWith("friend:") ? "friend" : id.startsWith("crew:") ? old.fromId(id.slice(5)) : null);

/* ---------- the same thing elsewhere ---------- */
const norm = (s) => String(s).toLowerCase().replace(/[’‘']/g, "").replace(/[^a-z0-9áéíóúüñ\s]/g, " ").replace(/\s+/g, " ").trim(), bare = (s) => norm(String(s).trim().replace(/^(el|la|los|las|an?|the)\s+/i, ""));
const senses = (s) => String(s || "").split(/[/,;()|]/).map(bare).filter(Boolean);
/** Is this row of a board or a lesson (the word learned, what it means) the thing itself? The spelling and the meaning must both be its own. */
export function sameThing(key, learn, spelled, means) {
  const w = word(key), en = [w.en, ...w.enAlt], es = [w.bare, ...w.esAlt], own = (learn === "en" ? es : en).map(bare);
  return senses(spelled).includes(bare(learn === "en" ? w.en : w.bare)) && senses(means).some((x) => own.includes(x));
}

/* ---------- a round ---------- */
/* Too big, or everywhere: they can be touched, but nobody is asked to go and find them. */
export const WIDE = new Set(["sea", "wall", "floor", "soil", "girl", "boy", "friend"]);
const R = (it, day, C) => (it ? C.recall(it, day) : 0);
/** The next thing to light up: something new to her first, then what is fading, always near by. things: [{ key, d }] */
export function pick(things, { asked = [], right = {}, items = {}, learn, day, core, rng = Math.random, near = 14 }) {
  const all = things.filter((t) => !WIDE.has(t.key)), best = new Map(); all.forEach((t) => { const b = best.get(t.key); if (!b || t.d < b.d) best.set(t.key, t); });
  let list = [...best.values()].filter((t) => !asked.includes(t.key)); if (!list.length) list = [...best.values()].filter((t) => t.key !== asked.at(-1)); if (!list.length) return null;
  const close = list.filter((t) => t.d < near), pool = (close.length >= 3 ? close : list.sort((a, b) => a.d - b.d).slice(0, 6)).map((t) => ({ t, fresh: !right[learn + ":" + t.key], r: R(items[memId(t.key, learn)], day, core) }));
  const fresh = pool.filter((x) => x.fresh), fading = pool.filter((x) => !x.fresh && x.r < 0.9).sort((a, b) => a.r - b.r);
  const from = fresh.length && (rng() < 0.7 || !fading.length) ? fresh.sort((a, b) => a.t.d - b.t.d).slice(0, 4) : fading.length ? fading.slice(0, 3) : pool;
  return from[Math.floor(rng() * from.length)].t;
}
/** The word and three others from around here, never one that would also be right. */
export function choices(key, around, learn, rng = Math.random, n = 4) {
  const say = (k) => label(k, learn).big, right = say(key), mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ok = (k) => k !== key && word(k) && !counts(check(say(k), key, learn)) && check(say(k), key, learn) !== "article" && !counts(check(right, k, learn)) && label(k, learn).small !== label(key, learn).small;
  const some = mix(new Set(around)).filter(ok), more = mix(old.keys()).filter((k) => ok(k) && !some.includes(k)), out = [];
  for (const k of [...some, ...more]) { if (out.length === n - 1) break; if (!out.some((x) => say(x) === say(k) || counts(check(say(x), k, learn)))) out.push(k); }
  return mix([key, ...out]);
}
/** What is left of a word after a hint: its first letters. */
export const startOf = (key, learn, n = 2) => (learn === "en" ? word(key).en : word(key).bare).slice(0, n);
/** Speech has no spelling: "the house", "es la casa" and "casa" all name a house. */
export function heard(text, key, learn) {
  const plain = String(text || "").replace(/[.,!?¡¿]/g, " ").trim().replace(/^(it's|its|it is|this is|that's|that is|i see|es|esto es|eso es|esta es|este es|son|veo)\s+/i, "");
  const r = check(plain, key, learn); return r === "close" ? "close" : r;
}
