/* Geography content: presidents, flags and look-alikes are read from the v90 files at the root (presidents.js, flags.js);
   the capitals lists lived inside geo.js, so they were carried over here (next/test/geo_rules_test.mjs checks they still match).
   No DOM and no state: everything here can run in node. */
import { deaccent, normT, flat, lev, checkTyped } from "../boards/text.js";
export { flat };
import { AF_DOTS } from "./afdots.js";

const W = globalThis;
/* st is the key of the maps and of saved progress; name is what is shown, the same as in flags.js (and as geo.js has it) */
const SHOWN = { "Cabo Verde": "Cape Verde", "Côte d'Ivoire": "Ivory Coast", "Gambia": "The Gambia" };
const caps = (s) => s.split(";").map((r) => { const [st, c] = r.split(":"), alts = c.split("|"); return { id: st, st, name: SHOWN[st] || st, cap: alts[0], alts }; });
export const CAPS = caps("Alabama:Montgomery;Alaska:Juneau;Arizona:Phoenix;Arkansas:Little Rock;California:Sacramento;Colorado:Denver;Connecticut:Hartford;Delaware:Dover;Florida:Tallahassee;Georgia:Atlanta;Hawaii:Honolulu;Idaho:Boise;Illinois:Springfield;Indiana:Indianapolis;Iowa:Des Moines;Kansas:Topeka;Kentucky:Frankfort;Louisiana:Baton Rouge;Maine:Augusta;Maryland:Annapolis;Massachusetts:Boston;Michigan:Lansing;Minnesota:Saint Paul|St Paul|St. Paul;Mississippi:Jackson;Missouri:Jefferson City;Montana:Helena;Nebraska:Lincoln;Nevada:Carson City;New Hampshire:Concord;New Jersey:Trenton;New Mexico:Santa Fe;New York:Albany;North Carolina:Raleigh;North Dakota:Bismarck;Ohio:Columbus;Oklahoma:Oklahoma City;Oregon:Salem;Pennsylvania:Harrisburg;Rhode Island:Providence;South Carolina:Columbia;South Dakota:Pierre;Tennessee:Nashville;Texas:Austin;Utah:Salt Lake City;Vermont:Montpelier;Virginia:Richmond;Washington:Olympia;West Virginia:Charleston;Wisconsin:Madison;Wyoming:Cheyenne");
export const EUCAPS = caps("Albania:Tirana|Tirane;Andorra:Andorra la Vella|Andorra;Austria:Vienna;Belarus:Minsk;Belgium:Brussels;Bosnia and Herzegovina:Sarajevo;Bulgaria:Sofia;Croatia:Zagreb;Cyprus:Nicosia;Czechia:Prague;Denmark:Copenhagen;Estonia:Tallinn;Finland:Helsinki;France:Paris;Germany:Berlin;Greece:Athens;Hungary:Budapest;Iceland:Reykjavik;Ireland:Dublin;Italy:Rome;Kosovo:Pristina|Prishtina;Latvia:Riga;Liechtenstein:Vaduz;Lithuania:Vilnius;Luxembourg:Luxembourg|Luxembourg City;Malta:Valletta;Moldova:Chisinau;Monaco:Monaco|Monaco City;Montenegro:Podgorica;Netherlands:Amsterdam;North Macedonia:Skopje;Norway:Oslo;Poland:Warsaw;Portugal:Lisbon;Romania:Bucharest;Russia:Moscow;San Marino:San Marino|City of San Marino;Serbia:Belgrade;Slovakia:Bratislava;Slovenia:Ljubljana;Spain:Madrid;Sweden:Stockholm;Switzerland:Bern|Berne;Ukraine:Kyiv|Kiev;United Kingdom:London");
export const AFCAPS = caps("Algeria:Algiers;Angola:Luanda;Benin:Porto-Novo;Botswana:Gaborone;Burkina Faso:Ouagadougou;Burundi:Gitega;Cabo Verde:Praia;Cameroon:Yaoundé;Central African Republic:Bangui;Chad:N'Djamena|N Djamena;Comoros:Moroni;Côte d'Ivoire:Yamoussoukro;Djibouti:Djibouti|Djibouti City;DR Congo:Kinshasa;Egypt:Cairo;Equatorial Guinea:Ciudad de la Paz|Oyala;Eritrea:Asmara;Eswatini:Mbabane;Ethiopia:Addis Ababa|Addis Abeba;Gabon:Libreville;Gambia:Banjul;Ghana:Accra;Guinea:Conakry;Guinea-Bissau:Bissau;Kenya:Nairobi;Lesotho:Maseru;Liberia:Monrovia;Libya:Tripoli;Madagascar:Antananarivo;Malawi:Lilongwe;Mali:Bamako;Mauritania:Nouakchott;Mauritius:Port Louis;Morocco:Rabat;Mozambique:Maputo;Namibia:Windhoek;Niger:Niamey;Nigeria:Abuja;Republic of the Congo:Brazzaville;Rwanda:Kigali;São Tomé and Príncipe:São Tomé;Senegal:Dakar;Seychelles:Victoria;Sierra Leone:Freetown;Somalia:Mogadishu;South Africa:Pretoria|Tshwane;South Sudan:Juba;Sudan:Khartoum;Tanzania:Dodoma;Togo:Lomé;Tunisia:Tunis;Uganda:Kampala;Zambia:Lusaka;Zimbabwe:Harare");

/* One capitals set per place. store: where v90 keeps its scores in S. mem: prefix of its memory item ids. file: its map at the root. */
export const REGIONS = {
  us: { k: "us", title: "US states", where: "United States", adj: "US", list: CAPS, unit: "states", one: "state", store: "caps", groups: 5, mem: "cu:", file: "usmap.js", map: () => W.US_MAP && { w: 975, h: 610, c: W.US_MAP } },
  eu: { k: "eu", title: "Europe", where: "Europe", adj: "Europe", list: EUCAPS, unit: "countries", one: "country", store: "capsEu", groups: 2, mem: "ce:", file: "euromap.js", map: () => W.EU_MAP },
  af: { k: "af", title: "Africa", where: "Africa", adj: "Africa", list: AFCAPS, unit: "countries", one: "country", store: "capsAf", groups: 3, mem: "ca:", file: "africamap.js", map: () => W.AF_MAP && africa(W.AF_MAP) }
};
let AF = null;
function africa(m) { return (AF = AF || { ...m, c: Object.fromEntries(Object.entries(m.c).map(([id, c]) => [id, AF_DOTS[id] ? { d: c.d, x: AF_DOTS[id][0], y: AF_DOTS[id][1] } : c])) }); }
export const capSize = (R) => Math.ceil(R.list.length / R.groups);
export const capAll = (R) => Array.from({ length: R.groups }, (_, i) => i + 1);
export const capRange = (R, g) => { const z = capSize(R); return `${g * z - z + 1}-${Math.min(g * z, R.list.length)}`; };
export const capGroup = (R, g) => { const z = capSize(R); return R.list.slice(g * z - z, g * z); };
/* "Albania to Liechtenstein": what a group is called, instead of its numbers */
export const span = (list) => `${list[0].name} to ${list[list.length - 1].name}`;
export const capTyped = (v, c) => checkTyped(deaccent(v), c.alts.map(deaccent));

/* ---------- presidents ---------- */
export let PRES = [], RANGES = [];
let presAns = () => [], presNames = { exact: {}, keys: [] };
const words = (nm) => nm.replace(/\./g, "").split(/\s+/);
export const lastName = (nm) => words(nm).pop();
export const surname = (nm) => (/ Van /.test(nm) ? nm.slice(nm.indexOf("Van ")) : nm.split(" ").slice(-1)[0]);
/* "Lincoln", but "J. Q. Adams" and "G. W. Bush": a last name two presidents share gets the initials */
export const shortName = (p) => { const s = surname(p.name); return PRES.some((x) => x.name !== p.name && surname(x.name) === s) ? `${words(p.name).slice(0, -1).map((w) => w[0] + ".").join(" ")} ${s}` : s; };
export const ordinal = (n) => n + (["th", "st", "nd", "rd"][(n % 100 >= 11 && n % 100 <= 13) ? 0 : n % 10 < 4 ? n % 10 : 0]);
export const presPic = (p) => "pics/" + p.name.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").trim().replace(/ +/g, "-") + ".jpg";

function presAnswers() {
  const cnt = (f) => { const m = {}; Array.from(new Set(PRES.map((p) => p.name))).forEach((nm) => { const k = f(nm); m[k] = (m[k] || 0) + 1; }); return m; };
  const lastC = cnt((nm) => lastName(nm).toLowerCase()), fl = cnt((nm) => (words(nm)[0] + " " + lastName(nm)).toLowerCase());
  return (p) => {
    const ps = words(p.name), last = ps[ps.length - 1], a = [p.name];
    if (fl[(ps[0] + " " + last).toLowerCase()] === 1) a.push(ps[0] + " " + last);
    if (lastC[last.toLowerCase()] === 1) a.push(last);
    return a.concat(p.alt);
  };
}
/* Every way to name somebody. "?Adams" = could be two people; the longest name wins ("george h w bush" is never "w bush"). */
function presDict() {
  const exact = {}, uniq = Array.from(new Set(PRES.map((p) => p.name)));
  const add = (t, nm) => { const k = flat(t); exact[k] = exact[k] && exact[k] !== nm ? "?" : nm; };
  uniq.forEach((nm) => presAns(PRES.find((p) => p.name === nm)).forEach((t) => add(t, nm)));
  add("hw bush", "George H. W. Bush"); add("george w", "George W. Bush");
  uniq.forEach((nm) => {
    const ps = words(nm), last = ps[ps.length - 1], twin = uniq.filter((x) => x !== nm && x.split(" ").pop() === last);
    if (twin.length) { const k = flat(last); if (!exact[k]) exact[k] = "?" + last; }
    if (twin.some((x) => x.split(" ")[0] === ps[0])) { const k = flat(ps[0] + last); if (!exact[k]) exact[k] = "?" + ps[0] + " " + last; }
  });
  return { exact, keys: Object.keys(exact) };
}
// What speech recognition tends to write instead. Only used for the president being asked, never against you.
const PRES_EAR = { Polk: "poke|pulk|pork|folk", Pierce: "peers|pears|pearce|piers", Taft: "taffed|daft|tapped|tough", Hayes: "hays|haze|hey's", Tyler: "tiler", Monroe: "munro|monro", Grant: "grand|granted",
  Reagan: "regan|raegan|region", Biden: "bidden|byden", McKinley: "mckinney|mackinley|mc kinley", Fillmore: "fill more|filmore|phil more", Truman: "true man", Coolidge: "cooledge|college", Buchanan: "buchannon|buchannan|bucanan",
  Nixon: "nickson|nixen", Obama: "a bama", Hoover: "hoofer", Harding: "hard in|hardin", Madison: "medicine|matteson", Garfield: "gar field", Cleveland: "cleaveland", "Van Buren": "van buran|van beuren|van burren|van bjorn|band buren",
  Eisenhower: "eisen hower|isenhower|eyes in hour", Arthur: "author", Lincoln: "lincon|link in|linkin", Carter: "cater", Ford: "fort|forward", Trump: "trumped|tromp", Wilson: "willson", Clinton: "clint in" };

// v90's strict check, for a question that doesn't say the number. A typo is fine, but never when it is exactly somebody else.
export function presTyped(v, p) {
  const r = checkTyped(v, presAns(p), false), who = presNames.exact[flat(v)];
  return r === "close" && who && who !== p.name ? "no" : r;
}
/* The board's number already says which one: a bare "Adams", "Johnson", "Roosevelt", "Harrison" or "Bush" (and "George Bush")
   counts, typos included. The full name of the other one ("John Adams" at 6) never does. */
export function presNumbered(v, p) {
  const r = presTyped(v, p);
  if (r !== "no") return r;
  const who = presNames.exact[flat(v)], last = lastName(p.name);
  if (who) return who[0] === "?" && flat(p.name).endsWith(flat(last)) && flat(who).endsWith(flat(last)) ? "ok" : "no";
  return checkTyped(v, [last], false);
}
/* Whoever was typed, when it is really somebody (small typos too): [presidents], both terms and both Adamses. Else [] */
const all = (nm) => PRES.filter((p) => p.name === nm);
export function presWho(v) {
  const who = presNames.exact[flat(v)];
  if (who) return who[0] === "?" ? PRES.filter((p) => flat(p.name).endsWith(flat(lastName(who)))) : all(who);
  const near = [...new Set(PRES.filter((p) => presTyped(v, p) === "close").map((p) => p.name))];
  return near.length === 1 ? all(near[0]) : [];
}
export function mentions(ws, dict) {
  const { exact, keys } = dict, out = [];
  for (let i = 0; i < ws.length; i++) {
    let hit = null;
    for (let n = Math.min(6, ws.length - i); n && !hit; n--) { const w = ws.slice(i, i + n).join(""); if (Object.prototype.hasOwnProperty.call(exact, w)) hit = { who: exact[w], end: i + n, sure: true }; }
    for (let n = Math.min(5, ws.length - i); n && !hit; n--) { // close enough, but only if it is closest to one single name
      const w = ws.slice(i, i + n).join(""); if (w.length < 6) continue;
      let best = 9; const who = new Set();
      keys.forEach((k) => { if (k.length < 6 || Math.abs(k.length - w.length) > 2) return; const d = lev(w, k); if (d > (k.length >= 9 ? 2 : 1) || d > best) return; if (d < best) { best = d; who.clear(); } who.add(exact[k]); });
      if (who.size === 1) hit = { who: Array.from(who)[0], end: i + n, sure: false };
    }
    if (hit) { out.push(hit); i = hit.end - 1; }
  }
  return out;
}
export const earHit = (ws, ear, max) => { if (ear.length) for (let i = 0; i < ws.length; i++) for (let n = 1; n <= max && i + n <= ws.length; n++) if (ear.includes(ws.slice(i, i + n).join(""))) return i + n; return 0; };
// Was p said? { end } = how many words are used up, or { wrong } = somebody else, or { which } = a name two people share.
export function presHeard(text, p, numbered) {
  const ws = normT(text).split(" ").filter(Boolean), m = mentions(ws, presNames), hit = m.find((x) => x.who === p.name);
  if (hit) return { end: hit.end, wrong: [] };
  const e = earHit(ws, (PRES_EAR[surname(p.name)] || "").split("|").filter(Boolean).map(flat), 3);
  if (e) return { end: e, wrong: [] };
  const other = m.filter((x) => x.sure && x.who[0] !== "?").map((x) => x.who), amb = m.find((x) => x.who.length > 1 && x.who[0] === "?");
  if (numbered && amb && !other.length && flat(amb.who).endsWith(flat(lastName(p.name)))) return { end: amb.end, wrong: [] };
  return { end: 0, wrong: other, which: amb ? amb.who.slice(1) : "" };
}

/* ---------- flags ---------- */
export let SETS = [], FLAGS = [], LOOKS = {};
let flagNames = { exact: {}, keys: [] };
const flagRow = (r) => ({ id: r[0], code: r[0], name: r[1], ans: [r[1]].concat(r[2] ? r[2].split("|") : []).map(deaccent), ear: r[3] ? r[3].split("|") : [] });
export const flagPic = (f) => `flags/${f.code}.png`;
export const flagTwin = (a, b) => [a, b].sort().join() === "Chad,Romania"; // practically the same flag: mixing them up is never a miss
export const TWIN_MSG = "Those two flags are almost identical. It's the other one! Chad's blue is a bit darker.";
// "ok", "no", "empty", "close", or a sentence = can't tell which country is meant, so it isn't counted as a miss
export function flagTyped(v, f) {
  v = deaccent(v);
  const k = flat(v), who = flagNames.exact[k];
  if (who === f.name) return "ok";
  if (who) return who[0] === "?" ? `Which ${who.slice(1)}?` : flagTwin(who, f.name) ? TWIN_MSG : "no"; // Iceland is not a typo of Ireland
  const r = checkTyped(v, f.ans, false);
  return r === "close" && flagNames.keys.some((x) => flagNames.exact[x] !== f.name && lev(x, k) <= 1) ? "Check the spelling?" : r; // "Nigera": Niger or Nigeria?
}
/* The flag that was typed, when it is another country's */
export function flagWho(v) {
  const who = flagNames.exact[flat(deaccent(v))], near = who ? [] : FLAGS.filter((f) => checkTyped(deaccent(v), f.ans, false) === "close");
  return who ? FLAGS.find((f) => f.name === who) || null : near.length === 1 ? near[0] : null;
}
export function flagHeard(text, f) {
  const ws = normT(deaccent(text)).split(" ").filter(Boolean), m = mentions(ws, flagNames), hit = m.find((x) => x.who === f.name);
  if (hit) return { end: hit.end, wrong: [] };
  const e = earHit(ws, f.ear.map(flat), 4);
  if (e) return { end: e, wrong: [] };
  return { end: 0, wrong: m.filter((x) => x.sure && x.who[0] !== "?" && !flagTwin(x.who, f.name)).map((x) => x.who), which: (m.find((x) => x.who[0] === "?") || { who: "?" }).who.slice(1) };
}
// Any mix of regions plays as one set: "eu+af1". Both Africas together are "af" and both Asias "as", as in older saves.
export const flagParts = (k) => { const ks = String(k || "").split("+"), on = SETS.filter((g) => ks.includes(g.key) || (/\d$/.test(g.key) && ks.includes(g.key.slice(0, -1)))); return on.length ? on : SETS.slice(0, 1); };
export const flagKey = (parts) => parts.map((g) => g.key).join("+").replace("af1+af2", "af").replace("as1+as2", "as");
export function flagGroup(k) {
  if (LOOKS[k]) return LOOKS[k];
  const ps = flagParts(k);
  if (ps.length === 1) return ps[0];
  return { key: flagKey(ps), name: ps.length === SETS.length ? "All regions" : ps.map((g) => g.name).join(" + ").replace("Africa 1 + Africa 2", "All Africa").replace("Asia 1 + Asia 2", "All Asia"), list: [].concat(...ps.map((g) => g.list)) };
}
/* Asia and Africa have too many flags for one board, so each is two: "Asia 1" says little without this */
export const inside = (g) => { const n = g.list.map((f) => f.name).sort((a, b) => a.localeCompare(b)); return `${g.name}: ${n.slice(0, 3).join(", ")} and ${n.length - 3} more`; };
/* Look-alikes: the curated families in flags.js (FLAG_LOOK), exactly as listed. */
function lookSets(L) {
  if (!L || !L.one) return {};
  const by = (c) => FLAGS.find((f) => f.code === c), mk = (key, name, fams) => { fams = fams.map((x) => x.map(by).filter(Boolean)); return { key, name, fams, list: [].concat(...fams) }; };
  return { lk1: mk("lk1", "Look-alikes 1", L.one), lk2: mk("lk2", "Look-alikes 2", L.two), lk: mk("lk", "All look-alikes", L.one.concat(L.two)) };
}

// Build the lists once their files are there. Safe to call any number of times.
export function ready() {
  if (!PRES.length && W.PRESIDENTS) {
    PRES = W.PRESIDENTS.map((r, i) => ({ id: "pr" + (i + 1), n: i + 1, name: r[0], yrs: r[1], party: r[2], clue: r[3], alt: (r[4] || "").split("|").filter(Boolean) }));
    RANGES = [[1, 12], [13, 24], [25, 36], [37, PRES.length]];
    presAns = presAnswers(); presNames = presDict();
  }
  if (!FLAGS.length && W.FLAG_SETS) {
    SETS = Object.keys(W.FLAG_SETS).map((k) => ({ key: k, name: W.FLAG_SETS[k].name, list: W.FLAG_SETS[k].list.map(flagRow) }));
    const L = W.FLAG_LOOK || {};
    FLAGS = [].concat(...SETS.map((g) => g.list), (L.extra || []).map(flagRow));
    LOOKS = lookSets(L);
    const exact = {};
    (W.FLAG_WHICH || []).forEach((x) => { exact[flat(x)] = "?" + x; });
    FLAGS.forEach((f) => f.ans.forEach((a) => { exact[flat(a)] = f.name; }));
    flagNames = { exact, keys: Object.keys(exact) };
  }
  return !!(PRES.length && FLAGS.length);
}
