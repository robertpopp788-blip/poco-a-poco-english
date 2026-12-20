/* Poco a Poco - island events and the calendar (window.POCO_LIFE_EVENTS).
   Everything follows the device's real local date and clock:
     weekly   Saturday market day (extra stalls), Friday night fiesta on the Spanish plaza (band, dancers, fireworks at 21:00),
              Sunday fishing tournament at the home dock (the biggest fish of the day wins a cup)
     sky      full-moon nights (moon moths, a glowing beach), meteor showers on their peak nights
     yearly   Día de Muertos (Oct 31 - Nov 2, an ofrenda with cempasúchil), Las Posadas (Dec 16-24), Christmas lights
              (Dec 1 - Jan 6), New Year's Eve fireworks at midnight, Día del Amor y la Amistad (Feb 14), national days on
              Geography Island (Canada, US, France, Brazil, Mexico) and El Grito on the Spanish side
     personal each companion's birthday (a cake in the house, balloons by the door)
   Events add one themed learning mission a day to missions.js (carrots only ever come from learning), decorations in 3D
   (world/src/life/events.js), lines for villagers (talk), and a calendar page. The Sunday cup is a trophy, never carrots.
   State: S.life.events = { seen: { uid: date }, tour: { date, base, catches: [{ id, cm }] }, cups: [{ date, rank, id, cm }],
     pinata: { date, hits } }.  Preview another day with ?date=YYYY-MM-DD (and ?time=HH:MM): display only, never rewards. */
(function (root) {
  "use strict";

  /* ================= core: plain functions (run by life/events_test.js in node) ================= */
  const DAY = 86400000;
  const pad = (n) => String(n).padStart(2, "0");
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parts = (k) => k.split("-").map(Number);
  const addDays = (k, n) => { const [y, m, d] = parts(k); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
  const weekday = (k) => { const [y, m, d] = parts(k); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }; // 0 = Sunday
  const md = (k) => k.slice(5);
  const inRange = (k, a, b) => (a <= b ? md(k) >= a && md(k) <= b : md(k) >= a || md(k) <= b); // "MM-DD" range, may wrap the year
  function rngFor(seed) {
    let h = 1779033703;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => { h |= 0; h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* The full moon, to a few minutes (Meeus, chapter 49, main terms). k + 0.5 counts lunations from January 2000. */
  const rad = Math.PI / 180;
  function fullMoonAt(k) {
    k = Math.floor(k) + 0.5;
    const T = k / 1236.85, E = 1 - 0.002516 * T;
    const M = (2.5534 + 29.1053567 * k) * rad, Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T * T) * rad, F = (160.7108 + 390.67050284 * k) * rad;
    const jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T
      - 0.40614 * Math.sin(Mp) + 0.17302 * E * Math.sin(M) + 0.01614 * Math.sin(2 * Mp) + 0.01043 * Math.sin(2 * F)
      + 0.00734 * E * Math.sin(Mp - M) - 0.00515 * E * Math.sin(Mp + M) + 0.00209 * E * E * Math.sin(2 * M);
    return (jde - 2440587.5) * DAY - 69000; // JDE to Unix ms, less about a minute of ΔT
  }
  // The night of date k (local noon to the next local noon) holds the full moon.
  function fullMoonNight(k) {
    const [y, m, d] = parts(k), a = new Date(y, m - 1, d, 12).getTime(), b = new Date(y, m - 1, d + 1, 12).getTime();
    const n = Math.floor(((a / DAY + 2440587.5) - 2451550.09766) / 29.530588861);
    for (let i = n - 1; i <= n + 1; i++) { const t = fullMoonAt(i); if (t >= a && t < b) return t; }
    return 0;
  }
  // Age of the moon in days (0 new, about 14.8 full), for drawing its shape.
  function moonAge(ms) {
    const n = Math.floor(((ms / DAY + 2440587.5) - 2451550.09766) / 29.530588861);
    let last = fullMoonAt(n - 1) - 14.765 * DAY;
    for (let i = n - 1; i <= n + 1; i++) { const nm = fullMoonAt(i) - 14.765 * DAY; if (nm <= ms) last = nm; }
    return (ms - last) / DAY;
  }

  const ISLES = ["en", "geo", "es", "home"];
  const METEORS = [["01-03", "Quadrantids", "Cuadrántidas"], ["04-22", "Lyrids", "Líridas"], ["05-05", "Eta Aquariids", "Eta Acuáridas"], ["08-11", "Perseids", "Perseidas"],
    ["08-12", "Perseids", "Perseidas"], ["10-21", "Orionids", "Oriónidas"], ["11-17", "Leonids", "Leónidas"], ["12-13", "Geminids", "Gemínidas"], ["12-14", "Geminids", "Gemínidas"]];
  // National days on Geography Island: bunting in the flag's colours (plain stripes, no emblems).
  const NATIONS = { "07-01": ["Canada", "Canadá", ["#d52b1e", "#ffffff"]], "07-04": ["the United States", "Estados Unidos", ["#b22234", "#ffffff", "#3c3b6e"], 21],
    "07-14": ["France", "Francia", ["#0055a4", "#ffffff", "#ef4135"]], "09-07": ["Brazil", "Brasil", ["#009c3b", "#ffdf00", "#002776"]],
    "09-15": ["Mexico", "México", ["#006847", "#ffffff", "#ce1126"], 23] };
  // Companions' birthdays. The three island guides have fixed days (the axolotl's is Mexico's Día del Ajolote);
  // the others get a day of their own from their name.
  const BIRTHDAYS = { bunny: "04-02", parrot: "06-05", ajo: "02-01" };
  function birthdayOf(id) {
    if (BIRTHDAYS[id]) return BIRTHDAYS[id];
    const r = rngFor("bday:" + id), d = new Date(Date.UTC(2025, 0, 1 + Math.floor(r() * 365)));
    return md(d.toISOString().slice(0, 10));
  }
  const PET_NAMES = { bunny: ["your bunny", "tu conejita"], parrot: ["your parrot", "tu loro"], ajo: ["Ajo", "Ajo"] };
  const petName = (id) => PET_NAMES[id] || [`your ${id}`, `tu ${id}`];

  /* Event definitions. on(k, o) -> an occurrence for date k or null. Hours run past 24 into the next morning.
     mission: one themed learning task (ev counts it; "lesson" counts boards on Geography). */
  const DEFS = [
    { id: "newyear", icon: "newyear", islands: ISLES, on: (k) => md(k) === "12-31" && { from: 18, to: 26, fireworks: [24, 24.34] },
      title: ["New Year's Eve", "Año Nuevo"], about: ["Fireworks over every island at midnight.", "Fuegos artificiales en todas las islas a medianoche."],
      say: [["Fireworks at midnight! Are you staying up?", "¡Fuegos artificiales a medianoche! ¿Te vas a desvelar?"]],
      mission: { ev: "best", goal: 1, pay: 25, title: ["New Year: beat one of your best scores", "Año Nuevo: supera uno de tus récords"] } },
    { id: "muertos", icon: "muertos", islands: ["es", "house"], on: (k) => inRange(k, "10-31", "11-02") && { from: 0, to: 24 },
      title: ["Día de Muertos", "Día de Muertos"], about: ["An ofrenda on the plaza with cempasúchil, candles and pan de muerto, to remember the people we love.", "Una ofrenda en la plaza con cempasúchil, velas y pan de muerto, para recordar a quienes queremos."],
      say: [["The cempasúchil petals show the way home.", "Los pétalos de cempasúchil marcan el camino a casa."], ["Have you seen the ofrenda on the plaza?", "¿Ya viste la ofrenda en la plaza?"]],
      mission: { ev: "board", goal: 1, pay: 20, title: ["Día de Muertos: play a word board", "Día de Muertos: juega un tablero"] } },
    { id: "posadas", icon: "posadas", islands: ["es"], on: (k) => inRange(k, "12-16", "12-24") && { from: 17, to: 23 },
      title: ["Las Posadas", "Las Posadas"], about: ["Nine nights before Christmas: candles along the streets and a star piñata on the plaza.", "Nueve noches antes de Navidad: velas en las calles y una piñata de estrella en la plaza."],
      say: [["Tonight there's a piñata on the plaza!", "¡Hoy hay piñata en la plaza!"]],
      mission: { ev: "lesson", goal: 1, pay: 15, title: ["Las Posadas: finish a lesson", "Las Posadas: termina una lección"] } },
    { id: "christmas", icon: "christmas", islands: ["en", "geo", "es", "home", "house"], on: (k) => inRange(k, "12-01", "01-06") && { from: 0, to: 24 },
      title: (k) => md(k) === "12-24" ? ["Christmas Eve", "Nochebuena"] : md(k) === "12-25" ? ["Christmas Day", "Navidad"] : md(k) === "01-06" ? ["Three Kings' Day", "Día de Reyes"] : ["Holiday lights", "Luces navideñas"],
      about: ["Lights on every island and a tree by the plaza. They twinkle after dark.", "Luces en todas las islas y un árbol junto a la plaza. Brillan al anochecer."],
      say: [["The lights look best after dark.", "Las luces se ven mejor de noche."]],
      mission: (k) => ["12-24", "12-25", "01-06"].includes(md(k)) && { ev: "lesson", goal: 2, pay: 25, title: ["Holiday: finish 2 lessons", "Fiestas: termina 2 lecciones"] } },
    { id: "friendship", icon: "friendship", islands: ["home", "en", "es"], on: (k) => md(k) === "02-14" && { from: 0, to: 24 },
      title: ["Friendship Day", "Día del Amor y la Amistad"], about: ["Hearts on the islands. A good day to visit a friend.", "Corazones en las islas. Buen día para visitar a una amistad."],
      say: [["Happy Friendship Day!", "¡Feliz Día del Amor y la Amistad!"]],
      mission: { ev: "lesson", goal: 1, pay: 15, title: ["Friendship Day: finish a lesson", "Amor y Amistad: termina una lección"] } },
    { id: "nation", icon: "nation", islands: ["geo"], on: (k) => NATIONS[md(k)] && { from: md(k) === "09-15" ? 18 : 0, to: md(k) === "09-15" ? 48 : 24, fireworks: NATIONS[md(k)][3] ? [NATIONS[md(k)][3], NATIONS[md(k)][3] + 0.34] : null, colors: NATIONS[md(k)][2], variant: md(k) },
      title: (k) => [`Independence Day: ${NATIONS[md(k)][0]}`, `Día de la Independencia: ${NATIONS[md(k)][1]}`],
      about: (k) => [`Bunting in the colors of ${NATIONS[md(k)][0]} on Geography Island${NATIONS[md(k)][3] ? ", and fireworks after dark" : ""}.`, `Banderines con los colores de ${NATIONS[md(k)][1]} en la isla de Geografía${NATIONS[md(k)][3] ? " y fuegos artificiales al anochecer" : ""}.`],
      say: [["Do you know this flag's colors by heart?", "¿Te sabes los colores de esta bandera?"]],
      mission: { ev: "board", goal: 1, pay: 20, title: ["Independence Day: play a flags or capitals board", "Independencia: juega un tablero de banderas o capitales"] } },
    { id: "grito", icon: "nation", islands: ["es"], on: (k) => md(k) === "09-15" && { from: 18, to: 48, fireworks: [23, 23.34], colors: ["#006847", "#ffffff", "#ce1126"] },
      title: ["El Grito", "El Grito"], about: ["Mexico's Independence night on the Spanish plaza: green, white and red, and fireworks at 11 pm.", "La noche de la Independencia en la plaza: verde, blanco y rojo, y fuegos artificiales a las 11."],
      say: [["¡Viva México! Fireworks at eleven.", "¡Viva México! Fuegos artificiales a las once."]] },
    { id: "birthday", icon: "birthday", islands: ["home", "house"], on: (k, o) => {
      const pet = (o.pets || []).find((p) => birthdayOf(p) === md(k));
      return pet ? { from: 0, to: 24, pet, variant: pet } : null;
    }, title: (k, x) => [`${cap(petName(x.pet)[0])}'s birthday`, `Cumpleaños de ${petName(x.pet)[1]}`],
      about: (k, x) => [`A party: cake in the house and balloons by the door for ${petName(x.pet)[0]}.`, `Una fiesta: pastel en la casa y globos en la puerta para ${petName(x.pet)[1]}.`],
      say: [["It's a birthday today! There's cake in the house.", "¡Hoy es un cumpleaños! Hay pastel en la casa."]],
      mission: { ev: "lesson", goal: 2, pay: 20, title: ["Birthday gift: finish 2 lessons", "Regalo de cumpleaños: termina 2 lecciones"] } },
    { id: "market", icon: "market", islands: ["en", "es", "geo"], on: (k) => weekday(k) === 6 && { from: 8, to: 15 },
      title: (k, x, side) => side === "es" || side === "en" ? ["Market day", "Día de tianguis"] : ["Market day", "Día de mercado"],
      about: ["Extra stalls in every village from 8 am to 3 pm.", "Puestos extra en cada pueblo de 8 a 15 h."],
      say: [["Market day! The extra stalls close at three.", "¡Día de tianguis! Los puestos extra cierran a las tres."]],
      mission: { ev: "ace", goal: 1, pay: 20, title: ["Market day: get 90% on a board", "Día de tianguis: saca 90% en un tablero"] } },
    { id: "fiesta", icon: "fiesta", islands: ["es"], on: (k) => weekday(k) === 5 && { from: 18, to: 24, fireworks: [21, 21.25] },
      title: ["Friday fiesta", "Fiesta del viernes"], about: ["Music, dancing and lights on the Spanish plaza from 6 pm. Fireworks at 9.", "Música, baile y luces en la plaza desde las 6. Fuegos artificiales a las 9."],
      say: [["Fiesta tonight on the plaza! Fireworks at nine.", "¡Hoy hay fiesta en la plaza! Fuegos artificiales a las nueve."]],
      mission: { ev: "lesson", goal: 2, pay: 20, title: ["Fiesta warm-up: finish 2 lessons", "Antes de la fiesta: termina 2 lecciones"] } },
    { id: "tournament", icon: "tournament", islands: ["home"], on: (k) => weekday(k) === 0 && { from: 7, to: 17 },
      title: ["Fishing tournament", "Torneo de pesca"], about: ["From 7 am to 5 pm at the Ecocat dock. The biggest fish of the day wins a cup.", "De 7 a 17 h en el muelle del Ecocat. El pez más grande del día gana una copa."],
      say: [["The tournament ends at five. Biggest fish wins!", "El torneo termina a las cinco. ¡Gana el pez más grande!"]],
      mission: { ev: "best", goal: 1, pay: 20, title: ["Tournament spirit: beat one of your best scores", "Espíritu de torneo: supera uno de tus récords"] } },
    { id: "fullmoon", icon: "fullmoon", islands: ISLES, on: (k) => fullMoonNight(k) && { from: 19, to: 30 },
      title: ["Full-moon night", "Noche de luna llena"], about: ["Moon moths come out and the beach glows after dark.", "Salen las polillas lunares y la playa brilla de noche."],
      say: [["Full moon tonight. They say the beach glows!", "Hoy hay luna llena. ¡Dicen que la playa brilla!"]],
      mission: { ev: "board", goal: 1, pay: 15, title: ["Full moon: play a board", "Luna llena: juega un tablero"] } },
    { id: "meteors", icon: "meteors", islands: ISLES, on: (k) => { const m = METEORS.find((x) => x[0] === md(k)); return m && { from: 21, to: 29, variant: m[1] }; },
      title: (k) => { const m = METEORS.find((x) => x[0] === md(k)); return [`Meteor shower: the ${m[1]}`, `Lluvia de estrellas: las ${m[2]}`]; },
      about: ["Shooting stars from 9 pm until dawn. Make a wish!", "Estrellas fugaces desde las 9 hasta el amanecer. ¡Pide un deseo!"],
      say: [["Shooting stars tonight. Make a wish!", "Hoy hay estrellas fugaces. ¡Pide un deseo!"]],
      mission: { ev: "ace", goal: 1, pay: 20, title: ["Make a wish: get 90% on a board", "Pide un deseo: saca 90% en un tablero"] } }
  ];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const val = (v, ...a) => (typeof v === "function" ? v(...a) : v);

  // Every occurrence that starts on date k. o = { pets: [companion ids], side }
  function on(k, o) {
    o = o || {};
    const out = [];
    for (const D of DEFS) {
      const x = D.on(k, o);
      if (!x) continue;
      const occ = Object.assign({ id: D.id, key: k, icon: D.icon, islands: D.islands, uid: `${D.id}${x.variant ? ":" + x.variant : ""}:${k}` }, x);
      occ.title = val(D.title, k, occ, o.side);
      occ.about = val(D.about, k, occ, o.side);
      occ.say = D.say;
      occ.mission = val(D.mission, k, occ) || null;
      out.push(occ);
    }
    return out;
  }
  // What is on at a moment: k = local date, h = local hour (decimal). Runs that started one or two days earlier count too.
  function at(k, h, o) {
    const out = [];
    for (let back = 0; back <= 2; back++) for (const x of on(addDays(k, -back), o)) {
      const hh = h + 24 * back;
      if (hh >= x.from && hh < x.to) out.push(Object.assign({}, x, { hour: hh, fireworksNow: !!(x.fireworks && hh >= x.fireworks[0] && hh < x.fireworks[1]) }));
    }
    return out;
  }
  const forIsland = (list, island) => list.filter((x) => x.islands.includes(island));
  function upcoming(k, days, o) {
    const out = [];
    for (let i = 0; i < days; i++) out.push(...on(addDays(k, i), o));
    return out;
  }
  // The day's themed mission, for missions.js: the first event on this side's island or at home that has one (DEFS order is the priority).
  function missionFor(k, side, o) {
    const x = on(k, Object.assign({}, o, { side })).find((e) => e.mission && e.islands.some((i) => i === side || i === "home" || i === "house"));
    if (!x) return null;
    const m = x.mission, geo = side === "geo";
    let title = m.title;
    if (geo && m.ev === "lesson") title = [title[0].replace(/lessons?/, (w) => (w === "lesson" ? "board" : "boards")), title[1]];
    return { id: "ev:" + x.id, goal: m.goal, pay: m.pay, ev: geo && m.ev === "lesson" ? "board" : m.ev, en: title[0], es: title[1], tag: x.title, icon: ICONS[x.icon], tint: TINTS[x.icon] };
  }

  /* The fishing tournament. Sizes are seeded by the day, the fish and the catch number, so a reload never changes them. */
  const BANDS = { common: [14, 34], uncommon: [24, 50], rare: [38, 68], epic: [52, 84], legendary: [68, 110] };
  const RIVALS = [["Marina", "Marina"], ["Captain Tito", "Capitán Tito"], ["Lupe", "Lupe"]];
  function fishSize(k, fish, n) {
    const band = BANDS[fish.rarity] || (fish.weight >= 10 ? BANDS.common : fish.weight >= 5 ? BANDS.uncommon : fish.weight >= 2 ? BANDS.rare : BANDS.legendary);
    const r = rngFor(`${k}:${fish.id}:${n}`)();
    return Math.round(band[0] + (band[1] - band[0]) * r);
  }
  function rivals(k) {
    const r = rngFor("rivals:" + k);
    return RIVALS.map(([en, es]) => ({ name: [en, es], cm: Math.round(30 + r() * 42) }));
  }
  // The leaderboard: rivals and you (your biggest catch). rank 1-4, 0 when you caught nothing.
  function standings(k, catches) {
    const best = (catches || []).reduce((a, c) => (!a || c.cm > a.cm ? c : a), null);
    const rows = rivals(k).map((x) => ({ name: x.name, cm: x.cm })).concat(best ? [{ you: true, cm: best.cm, id: best.id }] : []);
    rows.sort((a, b) => b.cm - a.cm || (a.you ? -1 : 1)); // a tie goes to you
    return { rows, rank: best ? rows.findIndex((x) => x.you) + 1 : 0, best };
  }
  // New catches since the last look: the difference in the fish collection. Mutates tour.
  function observe(tour, fishCounts, k, list) {
    fishCounts = fishCounts || {};
    if (!tour.base) { tour.base = Object.assign({}, fishCounts); return []; }
    const got = [];
    for (const id of Object.keys(fishCounts)) {
      const extra = (fishCounts[id] || 0) - (tour.base[id] || 0);
      for (let i = 0; i < extra; i++) {
        const f = (list || []).find((x) => x.id === id) || { id, rarity: "common" };
        got.push({ id, cm: fishSize(k, f, tour.catches.length) });
        tour.catches.push(got[got.length - 1]);
      }
    }
    tour.base = Object.assign({}, fishCounts);
    return got;
  }

  const ICONS = {
    market: "M3 9l2-5h14l2 5M3 9h18M3 9q1.5 3 3 0 1.5 3 3 0 1.5 3 3 0 1.5 3 3 0 1.5 3 3 0M5 12v8h14v-8M10 20v-5h4v5",
    fiesta: "M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",
    tournament: "M2.5 12Q8 5.5 15 10l5-3.5v11L15 14Q8 18.5 2.5 12zM7.5 11v.5",
    fullmoon: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM9 9h.5M14 13h.5M10 15.5h.5",
    meteors: "M3 3l9 9M8 2.5l6 6M2.5 8l6 6M16.5 13a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
    birthday: "M4 21h16M5 21v-7h14v7M5 16.5q1.75 2 3.5 0t3.5 0 3.5 0 3.5 0M12 14v-3M12 8.5q-1.5-1.5 0-4 1.5 2.5 0 4",
    muertos: "M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.9 2.9M15.5 15.5l2.9 2.9M5.6 18.4l2.9-2.9M15.5 8.5l2.9-2.9",
    christmas: "M12 2.5l5 7h-3l4 6h-5v5.5h-2v-5.5H6l4-6H7z",
    posadas: "M12 2l2.2 6.3H21l-5.4 4 2 6.7L12 15l-5.6 4 2-6.7L3 8.3h6.8z",
    newyear: "M12 12V3M12 12l6.5-5M12 12l8.5 1.5M12 12l5 7.5M12 12l-3.5 8.5M12 12l-8.5 1.5M12 12L5.5 6",
    nation: "M3 5h18M4.5 5l2.5 5.5L9.5 5M9.5 5l2.5 5.5L14.5 5M14.5 5l2.5 5.5L19.5 5M5 21V5",
    friendship: "M12 21C8 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-6 10-10 13Z"
  };
  const TINTS = { market: ["#ffe9b8", "#7a4f00"], fiesta: ["#ffd6e8", "#a3195b"], tournament: ["#d6ecff", "#1d4f7a"], fullmoon: ["#e9e4ff", "#433380"],
    meteors: ["#dfe3ff", "#2c3a8c"], birthday: ["#ffe3ef", "#a92356"], muertos: ["#ffe2c2", "#a14a00"], christmas: ["#d9f2df", "#1f6a3a"],
    posadas: ["#fff0bf", "#8a5a00"], newyear: ["#ece0ff", "#5b2ba0"], nation: ["#e2ecff", "#28408f"], friendship: ["#ffe0e6", "#b0213f"] };

  const CORE = { DEFS, on, at, forIsland, upcoming, missionFor, fullMoonAt, fullMoonNight, moonAge, birthdayOf, fishSize, rivals, standings, observe, addDays, weekday, keyOf, rngFor, ICONS, TINTS, NATIONS, METEORS };
  if (typeof module !== "undefined" && module.exports) module.exports = CORE;
  if (!root) return;
  root.POCO_LIFE_EVENTS = root.POCO_LIFE_EVENTS || { core: CORE };
  root.POCO_LIFE_EVENTS.core = CORE;
  if (!root.POCO_APP || !root.POCO_APP.lib || root.POCO_LIFE_EVENTS.page) return;

  /* ================= the app side ================= */
  const app = root.POCO_APP, esc = app.esc;
  const side = () => app.side();
  const T = (en, es) => (side() === "en" ? `${en} · ${es}` : en);
  const TT = (en, es) => (side() === "en" ? `${en}<span class="ev-es" lang="es">${es}</span>` : en);
  const two = (p) => T(p[0], p[1]);
  const twoH = (p) => TT(esc(p[0]), esc(p[1]));
  // ?date=YYYY-MM-DD and ?time=HH:MM preview another day on the islands and the calendar (never for rewards).
  function now() {
    const q = new URLSearchParams(location.search), d = new Date(), dt = q.get("date"), tm = q.get("time");
    if (dt && /^\d{4}-\d\d-\d\d$/.test(dt)) { const [y, m, dd] = parts(dt); d.setFullYear(y, m - 1, dd); }
    if (tm && /^([01]?\d|2[0-3]):[0-5]\d$/.test(tm)) { const [h, mi] = tm.split(":").map(Number); d.setHours(h, mi, 0, 0); }
    return d;
  }
  const hourOf = (d) => d.getHours() + d.getMinutes() / 60;
  const state = () => { const S = app.S; S.life = S.life || {}; const s = S.life.events = S.life.events || {}; s.seen = s.seen || {}; s.cups = s.cups || []; return s; };
  // Companions with birthdays: the guide of every side used, and every companion owned.
  function pets() {
    const S = app.S, e = S && S.eco, out = new Set(["bunny"]);
    if (S && S.es) out.add("ajo");
    if (S && (S.pres || S.flags || S.caps || S.geo)) out.add("parrot");
    ((e && e.pets && e.pets.owned) || []).forEach((p) => p && p.id && out.add(p.id));
    return [...out];
  }
  const opts = () => ({ pets: pets(), side: side() });
  const today = (d) => on(keyOf(d || now()), opts());
  const active = (island, d) => { d = d || now(); return forIsland(at(keyOf(d), hourOf(d), opts()), island); };
  const ISLE_NAME = { en: ["English Island", "Isla de Inglés"], geo: ["Geography Island", "Isla de Geografía"], es: ["Spanish Island", "Isla de Español"], home: ["My island", "Mi isla"], house: ["My house", "Mi casa"] };
  function hm(h) {
    h = ((h % 24) + 24) % 24;
    const en = h === 0 ? "midnight" : h === 12 ? "noon" : `${h % 12 || 12}${h % 1 ? ":" + pad(Math.round((h % 1) * 60)) : ""} ${h < 12 ? "am" : "pm"}`;
    const es = `${Math.floor(h)}:${pad(Math.round((h % 1) * 60))}`;
    return [en, es];
  }
  const when = (x) => (x.from === 0 && x.to === 24 ? ["All day", "Todo el día"] : [`${hm(x.from)[0]} to ${hm(x.to)[0]}`, `${hm(x.from)[1]} a ${hm(x.to)[1]}`]);
  const svg = (p, s) => `<svg width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${p}"/></svg>`;
  const tile = (x, s) => { const [bg, ink] = TINTS[x.icon] || ["#eee", "#333"]; return `<span class="ev-ic" style="--bg:${bg};--ink:${ink}">${svg(ICONS[x.icon], s)}</span>`; };

  // Lines for villagers: what's on now on this island, then what's coming tomorrow. [{ en, es }]
  function talk(island, d) {
    d = d || now();
    const lines = [];
    for (const x of active(island, d)) for (const [en, es] of x.say || []) lines.push({ en, es, event: x.id });
    const k = keyOf(d), h = hourOf(d);
    for (const x of forIsland(on(k, opts()), island)) if (h < x.from) lines.push({ en: `${x.title[0]} today from ${hm(x.from)[0]}!`, es: `¡Hoy: ${x.title[1]} desde las ${hm(x.from)[1]}!`, event: x.id });
    for (const x of forIsland(on(addDays(k, 1), opts()), island)) lines.push({ en: `Tomorrow: ${x.title[0]}.`, es: `Mañana: ${x.title[1]}.`, event: x.id });
    return lines;
  }

  /* ---------- the tournament, watched through saves (fishing.js and deep-sea fishing add to eco.fish) ---------- */
  const fishList = () => { const f = root.POCO_SHOP && root.POCO_SHOP.fish; return Array.isArray(f) ? f : []; };
  function tourTick() {
    if (!app.S || !app.S.eco) return;
    const d = new Date(), k = keyOf(d), h = hourOf(d), s = state(); // the real clock: previews never give cups
    const live = on(k, opts()).some((x) => x.id === "tournament") && h >= 7 && h < 17;
    if (s.tour && (s.tour.date !== k || h >= 17) && !s.tour.done) finishTour(s);
    if (!live) return;
    if (!s.tour || s.tour.date !== k) s.tour = { date: k, catches: [] };
    if (s.tour.done) return;
    const got = observe(s.tour, app.S.eco.fish, k, fishList());
    if (got.length) {
      const st = standings(k, s.tour.catches), big = got.reduce((a, c) => (c.cm > a.cm ? c : a));
      setTimeout(() => app.toast(`${T("Tournament", "Torneo")}: ${big.cm} cm · ${T(`you're #${st.rank}`, `vas en el lugar ${st.rank}`)}`), 2700);
    }
  }
  function finishTour(s) {
    const t = s.tour;
    t.done = true;
    const st = standings(t.date, t.catches);
    if (st.rank) {
      s.cups.push({ date: t.date, rank: st.rank, id: st.best.id, cm: st.best.cm });
      setTimeout(() => app.toast(st.rank <= 3 ? T(`Fishing tournament: ${["", "gold", "silver", "bronze"][st.rank]} cup!`, `Torneo de pesca: ¡copa de ${["", "oro", "plata", "bronce"][st.rank]}!`) : T("Tournament over: a ribbon for taking part", "Fin del torneo: un listón por participar")), 800);
    }
  }
  let saving = false;
  app.onSave.push(() => { if (saving) return; saving = true; try { const before = JSON.stringify(state().tour || null); tourTick(); if (JSON.stringify(state().tour || null) !== before) app.save(); } catch (e) { console.error("events", e); } finally { saving = false; } });

  /* ---------- missions: one themed learning mission on event days ---------- */
  (root.POCO_MISSION_EXTRAS = root.POCO_MISSION_EXTRAS || []).push((c) => {
    const m = missionFor(c.day, c.side, { pets: pets() });
    return m ? [m] : [];
  });

  /* ---------- the calendar page ---------- */
  let view = null; // { y, m, sel }
  function cup(rank, size) {
    const c = ["#c9a2d8", "#ffc300", "#c7d2dc", "#e09a5a"][rank <= 3 ? rank : 0], e = ["#8c63a0", "#c99400", "#8696a6", "#a8652c"][rank <= 3 ? rank : 0];
    return `<svg width="${size || 34}" height="${size || 34}" viewBox="0 0 48 48" aria-hidden="true"><path d="M13 9H6.5c0 7 3 11 8.5 11.5M35 9h6.5c0 7-3 11-8.5 11.5" fill="none" stroke="${e}" stroke-width="3" stroke-linecap="round"/><path d="M13 6h21v9.5C34 22.5 29.4 26.7 23.5 26.7S13 22.5 13 15.5z" fill="${c}" stroke="${e}" stroke-width="1.8"/><rect x="20.5" y="26" width="6" height="8" fill="${e}"/><rect x="13.5" y="34" width="20" height="7.5" rx="2" fill="#1d4f7a"/></svg>`;
  }
  const daysBetween = (a, b) => { const [y, m, d] = parts(a), [Y, M, D] = parts(b); return Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(y, m - 1, d)) / DAY); };
  const dateLabel = (k, o) => { const [y, m, d] = parts(k), t = new Date(y, m - 1, d); return [t.toLocaleDateString("en-US", o), t.toLocaleDateString("es-MX", o)]; };
  function status(x, d) {
    const k = keyOf(d), h = hourOf(d) + 24 * Math.max(0, daysBetween(x.key, k));
    if (x.key > k) return "";
    if (h >= x.from && h < x.to) return `<b class="ev-on">${T("On now", "Ahora")}</b>`;
    if (h < x.from) return `<span class="ev-soon">${T(`Starts at ${hm(x.from)[0]}`, `Empieza a las ${hm(x.from)[1]}`)}</span>`;
    return `<span class="ev-done">${T("Over for today", "Terminó por hoy")}</span>`;
  }
  function eventRow(x, d, big) {
    const isles = x.islands.filter((i) => ISLE_NAME[i]).map((i) => `<span class="ev-chip">${twoH(ISLE_NAME[i])}</span>`).join("");
    const fw = x.fireworks ? `<span class="ev-chip fw">${T(`Fireworks at ${hm(x.fireworks[0])[0]}`, `Fuegos a las ${hm(x.fireworks[0])[1]}`)}</span>` : "";
    return `<li class="ev-row${big ? " big" : ""}">${tile(x, big ? 24 : 20)}<div class="ev-txt"><b>${twoH(x.title)}</b>
      <small>${esc(two(when(x)))} ${d ? status(x, d) : ""}</small>${big ? `<p>${esc(two(x.about))}</p>` : ""}<div class="ev-chips">${isles}${fw}</div></div></li>`;
  }
  function tourCard(d) {
    const s = state(), k = keyOf(d), live = s.tour && s.tour.date === k && !s.tour.done && on(k, opts()).some((x) => x.id === "tournament");
    const cups = s.cups.slice(-8).reverse();
    if (!live && !cups.length) return "";
    let board = "";
    if (live) {
      const st = standings(k, s.tour.catches);
      board = `<ol class="ev-board">${st.rows.map((r) => `<li class="${r.you ? "you" : ""}"><span>${r.you ? T("You", "Tú") : esc(two(r.name))}</span><b>${r.cm} cm</b></li>`).join("")}</ol>
        ${st.rank ? "" : `<p class="ev-note">${T("Catch a fish at the Ecocat dock before 5 pm to enter.", "Pesca en el muelle del Ecocat antes de las 17 h para participar.")}</p>`}`;
    }
    return `<section class="card ev-card"><h3>${T("Fishing tournament", "Torneo de pesca")}</h3>${board}
      ${cups.length ? `<div class="ev-cups">${cups.map((c) => `<div>${cup(c.rank)}<b>${c.cm} cm</b><small>${esc(c.date)}</small></div>`).join("")}</div>` : ""}</section>`;
  }
  function grid(y, m, d) {
    const first = `${y}-${pad(m + 1)}-01`, lead = (weekday(first) + 6) % 7, n = new Date(y, m + 1, 0).getDate(), tk = keyOf(d);
    const names = side() === "en" ? ["L", "M", "M", "J", "V", "S", "D"].map((es, i) => `${"MTWTFSS"[i]}<small>${es}</small>`) : "MTWTFSS".split("");
    let cells = names.map((h) => `<span class="ev-wd">${h}</span>`).join("") + "<span></span>".repeat(lead);
    for (let i = 1; i <= n; i++) {
      const k = `${y}-${pad(m + 1)}-${pad(i)}`, evs = on(k, opts()).filter((x) => x.id !== "christmas" || ["12-24", "12-25", "12-01", "01-06"].includes(md(k)));
      cells += `<button class="ev-day${k === tk ? " today" : ""}${view.sel === k ? " sel" : ""}" data-evday="${k}" aria-label="${k}${evs.length ? ": " + esc(evs.map((x) => x.title[0]).join(", ")) : ""}"><b>${i}</b><span>${evs.slice(0, 3).map((x) => `<i style="--c:${(TINTS[x.icon] || [])[1]}"></i>`).join("")}</span></button>`;
    }
    const label = dateLabel(first, { month: "long", year: "numeric" });
    return `<section class="card ev-card"><div class="ev-mhead"><button class="ev-nav" data-evm="-1" aria-label="${T("Previous month", "Mes anterior")}">‹</button><h3>${twoH(label)}</h3><button class="ev-nav" data-evm="1" aria-label="${T("Next month", "Mes siguiente")}">›</button></div>
      <div class="ev-grid">${cells}</div>
      ${view.sel ? `<ul class="ev-list">${on(view.sel, opts()).map((x) => eventRow(x, null)).join("") || `<li class="ev-empty">${T("A quiet day on the islands.", "Un día tranquilo en las islas.")}</li>`}</ul>` : ""}</section>`;
  }
  function render(host, back) {
    const d = now(), k = keyOf(d);
    if (!view) view = { y: d.getFullYear(), m: d.getMonth(), sel: null };
    const list = on(k, opts()), next = [];
    for (let i = 1; i <= 30 && next.length < 8; i++) for (const x of on(addDays(k, i), opts())) if (x.id !== "christmas" || ["12-24", "12-25", "01-06"].includes(md(x.key))) next.push(x);
    host.innerHTML = `<div class="ev-page">
      <header class="ev-head">${back ? `<button class="ev-back" data-evback>‹ ${T("Back", "Volver")}</button>` : ""}<h1>${TT("Island calendar", "Calendario de la isla")}</h1>
        <p>${esc(two(dateLabel(k, { weekday: "long", month: "long", day: "numeric" })))}</p></header>
      <section class="card ev-card"><h3>${T("Today", "Hoy")}</h3><ul class="ev-list">${list.map((x) => eventRow(x, d, true)).join("") || `<li class="ev-empty">${T("Nothing special today. Look at the days coming up.", "Hoy no hay nada especial. Mira los próximos días.")}</li>`}</ul>
        ${list.some((x) => x.mission) ? `<p class="ev-note">${T("Event days add a themed mission to your Missions.", "Los días de evento agregan una misión especial a tus Misiones.")}</p>` : ""}</section>
      ${tourCard(d)}
      <section class="card ev-card"><h3>${T("Coming up", "Próximamente")}</h3><ul class="ev-list">${next.map((x) => `<li class="ev-when">${esc(x.key === addDays(k, 1) ? T("Tomorrow", "Mañana") : two(dateLabel(x.key, { weekday: "short", month: "short", day: "numeric" })))}</li>${eventRow(x, null)}`).join("") || `<li class="ev-empty">${T("Nothing in the next month.", "Nada en el próximo mes.")}</li>`}</ul></section>
      ${grid(view.y, view.m, d)}
    </div>`;
    host.onclick = (e) => {
      const b = e.target.closest("[data-evm],[data-evday],[data-evback]");
      if (!b) return;
      if (b.hasAttribute("data-evback")) return back && back();
      if (b.dataset.evm) { view.m += +b.dataset.evm; if (view.m < 0) { view.m = 11; view.y--; } if (view.m > 11) { view.m = 0; view.y++; } view.sel = null; }
      else view.sel = view.sel === b.dataset.evday ? null : b.dataset.evday;
      const top = host.scrollTop; render(host, back); host.scrollTop = top;
    };
    return host;
  }
  // The calendar as a page of its own. back: where "Back" goes (the island by default when one was open).
  function page(back) {
    const fromIsland = app.view === "island";
    back = back || (fromIsland ? () => app.island() : () => app.home());
    app.setAct({});
    app.show(`<div id="evPage"></div>`, "events");
    render(document.getElementById("evPage"), back);
  }
  app.act("eventsPage", () => page());

  /* ---------- announcements: the first time an event is seen on a day ---------- */
  function announce(island) {
    if (!app.S) return;
    const s = state(), list = island ? active(island) : today();
    const x = list.find((e) => !s.seen[e.uid]);
    if (!x) return;
    s.seen[x.uid] = keyOf(new Date());
    for (const k of Object.keys(s.seen)) if (s.seen[k] < addDays(keyOf(new Date()), -40)) delete s.seen[k];
    app.save();
    app.toast(`<span class="ev-toast">${tile(x, 18)}<span><b>${esc(two(x.title))}</b><br>${esc(two(x.about))}</span></span>`);
  }

  const css = document.createElement("link");
  css.rel = "stylesheet"; css.href = "life/events.css";
  if (!document.querySelector('link[href="life/events.css"]')) document.head.appendChild(css);

  Object.assign(root.POCO_LIFE_EVENTS, { core: CORE, now, today, active, talk, page, render, announce, standings: () => { const s = state(); return s.tour ? standings(s.tour.date, s.tour.catches) : null; }, cups: () => state().cups.slice(), state, pets, hm, when, two, twoH, tile, ISLE_NAME });
  // Villagers can ask what's on: POCO_LIFE_NPC.topic(name, fn) when the dialogue engine offers it.
  try { root.POCO_LIFE_NPC && root.POCO_LIFE_NPC.topic && root.POCO_LIFE_NPC.topic("events", (island) => talk(island)); } catch (e) { /* optional */ }
})(typeof window !== "undefined" ? window : null);
