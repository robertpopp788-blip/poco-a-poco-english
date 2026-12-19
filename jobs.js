/* Poco a Poco - companion jobs and taxes on the personal island (world/src/JOBS_SPEC.md).
   Data: ECO().jobs (workers, reports) and ECO().tax (bills). Carrots still come only from learning: jobs and taxes
   only spend them. Uses the other engines through their public APIs: POCO_PETS / POCO_HUNGER (who is fed),
   POCO_FARM (feed and collect), POCO_CROPS.core (water, harvest, replant), eco.fish (fishing), POCO_KITCHEN (cook).

   ===================== API (window.POCO_JOBS) =====================
   Every call works on the signed-in account (POCO_APP.ECO(), local date POCO_APP.today()), saves and fires onChange.
     POCO_JOBS.jobs             -> [{ id, en, es, wage, icon, spot }] the six jobs, in board order
                                   ids: farmhand gardener harvester fisher cook accountant
                                   spot: where the worker stands on the island: "farm" | "fields" | "dock" | "kitchen" | "house"
     POCO_JOBS.team()           -> { manager: petId | null, workers: [{ pet, job, en, es, since, today }], free: [petId] }
                                   today: "worked" | "unfed" | "broke" | "idle" (nothing to do) | "waiting" (hired, not run yet)
     POCO_JOBS.working()        -> [{ pet, job, spot }] who works today, for the 3D work animations (manager not included)
     POCO_JOBS.manager()        -> the main companion's id (stands near the house), or null
     POCO_JOBS.why(jobId)       -> "" when the job can be hired, else an English reason key:
                                   "taken" | "rod" (fisher needs the rod) | "animals" | "fields" | "kitchen" (cook: POCO_KITCHEN missing)
     POCO_JOBS.hire(petId, jobId) -> true when hired; the worker starts at once (pays today's wage and works if fed)
     POCO_JOBS.fire(petId)      -> true when let go
     POCO_JOBS.report(n = 7)    -> the latest daily reports, newest first: [{ date, lines: [{ pet, job, status, en, es }] }]
     POCO_JOBS.tax()            -> { bills: open bills [{ week, issued, due, base, fee, total, late }], total, late, locked,
                                     accountant: bool, rate, perProperty, property, history: [all bills, newest first] }
     POCO_JOBS.payTax()         -> true when every open bill was paid from the wallet
     POCO_JOBS.locked()         -> true while a bill is late: the shop can't sell (feed and feeders stay on sale)
     POCO_JOBS.collector()      -> true when the tax collector visits the home island today (Mondays, or a bill is open)
     POCO_JOBS.badge()          -> unread report lines for the Companions phone app (0 when read)
     POCO_JOBS.taxBadge()       -> open bills for the Taxes phone app
     POCO_JOBS.page()           -> opens the hire/fire board with the Manager's daily report (2D, shop.js)
     POCO_JOBS.taxPage()        -> opens the tax bill and history (2D, shop.js)
     POCO_JOBS.housing()        -> { level 0-3, beds 0|2|4|6, used, board (carrots per bed a night), nextPrice | null,
                                     node: "bunkhouse_<level>" | null, tavern: bool, tavernPrice }
     POCO_JOBS.beds()           -> [{ pet, role: "manager" | jobId, bed: 0-based index | null, outside: bool }] the crew
                                   (manager first, then workers by hire date). bed i = node "bed_<i>" inside the bunkhouse;
                                   outside: sleeps on the lawn by the bunkhouse (or the cottage when there is none).
                                   Workers work by day and sleep at night; jobs still run once per local day.
     POCO_JOBS.buyHousing()     -> true when the bunkhouse is built or upgraded (2 more beds a level)
     POCO_JOBS.morale(petId)    -> { value 0-100, mood: "miserable" | "low" | "ok" | "great", pace 0.25-1, off: date | null } | null
     POCO_JOBS.dayOff(petId)    -> true: the worker rests tomorrow (no work, no wage, morale up). Again: cancels it.
     POCO_JOBS.giveDish(petId, dishId) -> true when a dish from the bag cheered the worker up (once a day each)
     POCO_JOBS.buyTavern()      -> true when the tavern was bought (once)
     POCO_JOBS.drinks           -> [{ id: "beer" | "juice" | "agua", en, es, price }] price per head
     POCO_JOBS.canOuting()      -> true when the crew can go out now: tavern owned, after 17:00 local, not yet today,
                                   at least one worker, carrots for the round
     POCO_JOBS.outingWhy()      -> "" or "tavern" | "crew" | "early" | "done" | "carrots" | "locked"
     POCO_JOBS.outing(drink)    -> the evening's event card or null: { date, drink, heads, cost, crew: [petId],
                                     toast: { pet, en, es }, lines: [{ pet, en, es }] } (morale +25 for every worker)
     POCO_JOBS.lastOuting()     -> today's card, or null
     POCO_JOBS.onChange(fn)     -> unsubscribe function. fn({ type }) type: hire|fire|day|tax|pay|housing|tavern|outing|dayoff|dish
     POCO_JOBS.sync(e, date)    -> app.js: run the finished days. Call BEFORE POCO_FARM / POCO_CROPS sync: it steps them
                                   day by day so workers act on each missed day.
     POCO_JOBS.core             -> the same engine as plain functions on an eco object and a date (jobs_test.js)

   Rules
   - Any owned companion except the main one (the Manager, no wage) can be hired for one job, one worker per job.
     Jobs only run while you have a main companion.
   - Each local day (missed days catch up, at most 60) a worker eats first: an unfed companion (POCO_HUNGER) doesn't work and
     isn't paid. Then the wage comes from the wallet; if the wallet can't pay, that worker skips the day. No debt ever.
   - Room and board: the crew (manager and workers) sleeps in the bunkhouse, 1 carrot a bed each night. No bed (or no carrot
     for it): sleeps outside, tired, works at half pace and grumbles in the report. Nothing dies from it.
   - Morale 0-100 (new workers 70): a work day -4 (a quiet one -2), hungry -10, unpaid -12, a night outside -5;
     a day off +15, a dish +12, a night at the tavern +25. Under 40: half pace. Under 20: half the days they don't show up.
     85 and up: one extra fish, harvest or farm product a day.
   - Taxes: every Monday the collector brings a bill for the week before: 5% of carrots earned + 2 per property (each farm,
     animal home, island tier above the first, the bunkhouse and the tavern). With an accountant: 2% + 1 per property, paid automatically when the
     accountant works. Without one you pay it yourself. Three days after you could first see it, a bill is late:
     +10% of the bill per started late week, and the shop is closed until everything is paid. Nothing dies from taxes. */
(function (root) {
  "use strict";
  const DAY = 86400000;
  const dnum = (k) => Math.round(Date.parse(k) / DAY);
  const dkey = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const monday = (k) => { const n = dnum(k); return dkey(n - ((n + 3) % 7)); };
  const MAX_DAYS = 60, KEEP_REPORTS = 14, KEEP_BILLS = 52, KEEP_OUTINGS = 10;
  // Room and board, morale and the tavern.
  const HOUSING = [{ beds: 0 }, { beds: 2, price: 120 }, { beds: 4, price: 150 }, { beds: 6, price: 220 }], BOARD = 1, TAVERN = 200, OPENS = 17;
  const MORALE = { start: 70, work: -4, idle: -2, unfed: -10, broke: -12, outside: -5, off: 15, dish: 12, outing: 25 };
  const DRINKS = [{ id: "beer", en: "Beer for the crew", es: "Cerveza para el equipo", price: 3 }, { id: "juice", en: "Fresh juice", es: "Jugo fresco", price: 2 },
    { id: "agua", en: "Agua fresca", es: "Agua fresca", price: 2 }];
  const TOASTS = [["To the best crew on the island!", "¡Por el mejor equipo de la isla!"], ["To full baskets and dry socks!", "¡Por canastas llenas y calcetines secos!"],
    ["To carrots, and to the friends who grow them!", "¡Por las zanahorias y los amigos que las cultivan!"], ["To tomorrow: may it start a little later!", "¡Por mañana: que empiece un poquito más tarde!"]];
  const FUN = [["told the story of the giant carrot again.", "contó otra vez la historia de la zanahoria gigante."], ["danced on a chair.", "bailó arriba de una silla."],
    ["challenged everyone to arm wrestling and lost.", "retó a todos a unas vencidas y perdió."], ["sang the farm song, a little off key.", "cantó la canción de la granja, un poco desafinado."],
    ["fell asleep in the booth.", "se quedó dormido en el sillón."], ["ordered a second plate of snacks.", "pidió otro plato de botanas."],
    ["taught the crew a card trick.", "le enseñó al equipo un truco de cartas."], ["laughed so hard the juice came out of their nose.", "se rio tanto que le salió el jugo por la nariz."]];

  const JOBS = [
    { id: "farmhand", en: "Farmhand", es: "Granjero", wage: 4, spot: "farm", what: ["Feeds the animals from the feed bag and collects eggs, milk, wool and honey.", "Alimenta a los animales con el saco y recoge huevos, leche, lana y miel."] },
    { id: "gardener", en: "Gardener", es: "Jardinero", wage: 5, spot: "fields", what: ["Waters every planted plot (feeds the pond fish) and clears dried-up plants.", "Riega cada parcela sembrada (alimenta a los peces) y quita las plantas secas."] },
    { id: "harvester", en: "Harvester", es: "Cosechador", wage: 6, spot: "fields", what: ["Picks ready crops and plants the same seed again, paying the seed from your carrots.", "Cosecha lo que está listo y vuelve a sembrar la misma semilla con tus zanahorias."] },
    { id: "fisher", en: "Fisher", es: "Pescador", wage: 5, spot: "dock", what: ["Catches 1 to 3 fish a day for your album.", "Pesca de 1 a 3 peces al día para tu álbum."] },
    { id: "cook", en: "Cook", es: "Cocinero", wage: 7, spot: "kitchen", what: ["Cooks one recipe you know when the ingredients are there.", "Cocina una receta que conoces si hay ingredientes."] },
    { id: "accountant", en: "Accountant", es: "Contador", wage: 8, spot: "house", what: ["Files your taxes: a lower rate, and the bill paid on time.", "Hace tus impuestos: una tasa más baja y la cuenta pagada a tiempo."] }
  ];
  const job = (id) => JOBS.find((j) => j.id === id);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  // The day's order: taxes before wages run the wallet down; picking and replanting before the watering.
  const ORDER = ["accountant", "harvester", "gardener", "farmhand", "fisher", "cook"];
  // Same species and weights as the fishing game (shop.js POCO_SHOP.fish wins when it is loaded).
  const FISH = [["goby", 20], ["sardine", 20], ["minnow", 20], ["clownfish", 10], ["puffer", 10], ["parrotfish", 10], ["angel", 3], ["tuna", 3], ["koi", 3], ["moonfish", 1]]
    .map(([id, weight]) => ({ id, weight }));
  // Deterministic per day and worker, so a reload never changes a catch.
  function rng(seed) { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }

  const FARM = () => root.POCO_FARM;
  const CROPS = () => root.POCO_CROPS && root.POCO_CROPS.core;
  const KITCHEN = () => (root.POCO_KITCHEN && typeof root.POCO_KITCHEN.jobCook === "function" ? root.POCO_KITCHEN : null);
  const HUNGER = () => root.POCO_HUNGER;
  const petName = (id) => { const t = root.POCO_PETS && root.POCO_PETS.types && root.POCO_PETS.types.get(id); return t ? [t.en, t.es] : [id, id]; };

  /* ---------------- core: plain functions on an eco object ---------------- */
  function state(e, date) {
    const j = e.jobs ||= { date, workers: [], reports: [], seen: null };
    j.workers ||= []; j.reports ||= [];
    if (!j.date) j.date = date;
    const t = e.tax ||= { week: monday(date), mark: e.total || 0, bills: [] };
    t.bills ||= [];
    return j;
  }
  const manager = (e) => (e.pets && e.pets.active && (e.pets.owned || []).some((p) => p.id === e.pets.active) ? e.pets.active : null);
  const owned = (e, id) => (e.pets && e.pets.owned || []).find((p) => p.id === id);
  const fed = (e, id, day) => { const p = owned(e, id), H = HUNGER(); return !!p && (!H || H.status(p.through, day).missed === 0); };
  function property(e) {
    const crops = Object.keys((e.crops && e.crops.farms) || {}).length;
    const pens = Object.values((e.farm && e.farm.pens) || {}).length;
    const land = Math.max(0, ((e.land && e.land.size) || 1) - 1);
    const crew = (e.jobs && e.jobs.house ? 1 : 0) + (e.jobs && e.jobs.tavern ? 1 : 0);
    return crops + pens + land + crew;
  }
  function why(e, jobId) {
    const J = job(jobId);
    if (!J) return "unknown";
    if (((e.jobs && e.jobs.workers) || []).some((w) => w.job === jobId)) return "taken";
    if (jobId === "fisher" && !(e.inv && e.inv.rod)) return "rod";
    if (jobId === "farmhand" && !Object.values((e.farm && e.farm.pens) || {}).length) return "animals";
    if ((jobId === "gardener" || jobId === "harvester") && !Object.keys((e.crops && e.crops.farms) || {}).length) return "fields";
    if (jobId === "cook" && !KITCHEN()) return "kitchen";
    return "";
  }

  // ---- room and board ----
  const level = (e) => (e.jobs && e.jobs.house) || 0;
  // The crew in bed order: the manager first, then workers by hire date.
  function crew(e) {
    const m = manager(e), ws = ((e.jobs && e.jobs.workers) || []).filter((w) => w.pet !== m).slice().sort((a, b) => (a.since || "").localeCompare(b.since || ""));
    return (m ? [{ pet: m, role: "manager" }] : []).concat(ws.map((w) => ({ pet: w.pet, role: w.job })));
  }
  function beds(e, date) {
    const n = HOUSING[level(e)].beds, night = e.jobs && e.jobs.night;
    return crew(e).map((c, i) => {
      const bed = i < n ? i : null, paid = !night || night.date !== date || night.inBed.includes(c.pet) || (night.fresh || []).includes(c.pet);
      return { ...c, bed: paid ? bed : null, outside: bed === null || !paid };
    });
  }
  // Each night (at the start of the local day): a bed and board for whoever fits and can be paid for.
  function board(e, d, lines) {
    const s = e.jobs, inBed = [];
    crew(e).forEach((c, i) => {
      if (i >= HOUSING[level(e)].beds) return;
      if ((e.carrots || 0) < BOARD) return;
      e.carrots -= BOARD; inBed.push(c.pet);
    });
    s.night = { date: d, inBed, fresh: [] };
    const m = manager(e);
    if (m && !inBed.includes(m)) {
      const [en, es] = petName(m);
      lines.push({ pet: m, job: "manager", status: "outside", en: `${en} slept outside without a bed and grumbled about it all morning.`, es: `${es} durmió afuera sin cama y se quejó toda la mañana.` });
    }
  }
  const asleepInBed = (e, pet, d) => { const n = e.jobs && e.jobs.night; return !!n && n.date === d && (n.inBed.includes(pet) || (n.fresh || []).includes(pet)); };
  const clamp = (v) => Math.max(0, Math.min(100, v));
  const moodOf = (v) => (v < 20 ? "miserable" : v < 40 ? "low" : v >= 85 ? "great" : "ok");
  const paceOf = (w, tired) => (tired ? 0.5 : 1) * ((w.morale ?? MORALE.start) < 40 ? 0.5 : 1);
  const part = (list, pace) => list.slice(0, Math.max(list.length ? 1 : 0, Math.ceil(list.length * pace)));

  // ---- taxes ----
  const fee = (b, day) => (b.paid ? b.fee || 0 : day >= b.due ? Math.ceil(b.base / 10) * (Math.floor((dnum(day) - dnum(b.due)) / 7) + 1) : 0);
  const open = (e) => ((e.tax && e.tax.bills) || []).filter((b) => !b.paid);
  const accountant = (e) => { const w = (e.jobs && e.jobs.workers || []).find((x) => x.job === "accountant"); return !!w && w.pet !== manager(e); };
  // A bill for the week before `week` (a Monday). seenOn: the day the player is here to see it (late fees count from then).
  function bill(e, week, seenOn) {
    const t = e.tax, acct = accountant(e), earned = Math.max(0, (e.total || 0) - (t.mark || 0)), props = property(e);
    t.mark = e.total || 0; t.week = week;
    const full = Math.round(earned * 0.05) + 2 * props;
    const base = acct ? Math.round(earned * 0.02) + props : full;
    if (!base) return null;
    const b = { week: dkey(dnum(week) - 7), issued: week, due: dkey(dnum(seenOn) + 3), earned, property: props, accountant: acct, base, saved: full - base, fee: 0, paid: null, by: null };
    t.bills.push(b);
    if (t.bills.length > KEEP_BILLS) t.bills.splice(0, t.bills.length - KEEP_BILLS);
    return b;
  }
  function pay(e, day, by) {
    const bills = open(e), total = bills.reduce((n, b) => n + b.base + fee(b, day), 0);
    if (!bills.length || (e.carrots || 0) < total) return false;
    e.carrots -= total;
    for (const b of bills) { b.fee = fee(b, day); b.paid = day; b.by = by; }
    return true;
  }
  const locked = (e, day) => open(e).some((b) => day >= b.due);

  // ---- one worker, one day ----
  function work(e, w, day, lines, fresh) {
    w.morale ??= MORALE.start;
    const out = w.pet !== manager(e) && !fresh && !asleepInBed(e, w.pet, day);
    const res = work1(e, w, day, lines, out);
    const st = w.today && w.today.status;
    const delta = { worked: MORALE.work, idle: MORALE.idle, unfed: MORALE.unfed, broke: MORALE.broke, off: MORALE.off, unhappy: 0 }[st] || 0;
    w.morale = clamp(w.morale + delta + (out && st !== "off" ? MORALE.outside : 0));
    return res;
  }
  function work1(e, w, day, lines, out) {
    const J = job(w.job), [en, es] = petName(w.pet), tiredEn = out ? " Slept outside, so only at half pace." : "", tiredEs = out ? " Durmió afuera, así que a medio ritmo." : "";
    const line = (status, ten, tes) => { w.today = { date: day, status }; lines.push({ pet: w.pet, job: w.job, status, tired: out, en: `${en} ${ten}${status === "worked" || status === "idle" ? tiredEn : ""}`, es: `${es} ${tes}${status === "worked" || status === "idle" ? tiredEs : ""}` }); };
    if (w.pet === manager(e)) return line("manager", "is the Manager today, so no one did the job.", "es quien manda hoy, así que nadie hizo el trabajo.");
    if (w.off === day) return line("off", "had the day off and came back happier.", "tuvo el día libre y regresó más contento.");
    if (!fed(e, w.pet, day)) return line("unfed", "was too hungry to work.", "tenía demasiada hambre para trabajar.");
    if (w.morale < 20 && rng(day + w.pet + "mood")() < 0.5) return line("unhappy", "was too unhappy to come to work. A day off or a night out would help.", "estaba demasiado triste para trabajar. Un día libre o una salida ayudaría.");
    if ((e.carrots || 0) < J.wage) return line("broke", `skipped the day: not enough carrots for the wage (${J.wage}).`, `no trabajó: faltaron zanahorias para su pago (${J.wage}).`);
    e.carrots -= J.wage;
    w.paid = (w.paid || 0) + J.wage;
    const F = FARM(), C = CROPS(), pace = paceOf(w, out), bonus = w.morale >= 85 ? 1 : 0;
    if (w.job === "farmhand") {
      let portions = 0, goods = 0;
      for (const id of part(Object.keys((e.farm && e.farm.pens) || {}), pace)) { if (F) { portions += F.fill(e, id); const n = F.collect(e, id); goods += n; if (n && bonus) { const key = F.species[id].product; e.inv[key] = (e.inv[key] || 0) + 1; goods++; } } }
      return line(portions || goods ? "worked" : "idle", `fed the animals (${portions} portions) and collected ${goods} products.`, `alimentó a los animales (${portions} raciones) y recogió ${goods} productos.`);
    }
    if (w.job === "gardener" && C) {
      let watered = 0, cleared = 0;
      const todo = C.view(e, day).flatMap((f) => f.plots).filter((p) => p.stage === "dead" || (p.crop && !p.watered && !p.ready));
      for (const p of part(todo, pace)) {
        if (p.stage === "dead") { if (C.clear(e, p.id, day)) cleared++; }
        else if (C.water(e, p.id, day)) watered++;
      }
      if (!watered && !cleared) return line("idle", "found every plot already watered.", "encontró todo ya regado.");
      return line("worked", `watered ${plural(watered, "plot", "plots")}${cleared ? ` and cleared ${cleared}` : ""}.`, `regó ${plural(watered, "parcela", "parcelas")}${cleared ? ` y limpió ${cleared}` : ""}.`);
    }
    if (w.job === "harvester" && C) {
      let picked = 0, replanted = 0;
      for (const p of part(C.view(e, day).flatMap((f) => f.plots).filter((p) => p.ready), pace)) {
        const n = C.harvest(e, p.id, day) + (bonus && !picked ? 1 : 0);
        if (n && bonus && !picked) e.inv[p.crop] = (e.inv[p.crop] || 0) + 1;
        picked += n;
        if (n && p.kind !== "tree" && !locked(e, day) && C.plant(e, p.id, p.crop, day)) replanted++;
      }
      if (!picked) return line("idle", "found nothing ready to pick.", "no encontró nada listo.");
      return line("worked", `picked ${picked} and replanted ${plural(replanted, "plot", "plots")}.`, `cosechó ${picked} y volvió a sembrar ${plural(replanted, "parcela", "parcelas")}.`);
    }
    if (w.job === "fisher") {
      const list = (root.POCO_SHOP && root.POCO_SHOP.fish && root.POCO_SHOP.fish.length) ? root.POCO_SHOP.fish : FISH;
      const r = rng(day + w.pet), n = Math.max(1, Math.round((1 + Math.floor(r() * 3)) * pace)) + bonus, all = list.reduce((s, f) => s + (f.weight || 1), 0);
      e.fish ||= {};
      for (let i = 0; i < n; i++) { let x = r() * all; const f = list.find((f) => (x -= f.weight || 1) <= 0) || list[0]; e.fish[f.id] = (e.fish[f.id] || 0) + 1; }
      return line("worked", `caught ${n} fish.`, `pescó ${n} ${n === 1 ? "pez" : "peces"}.`);
    }
    if (w.job === "cook") {
      const K = KITCHEN(), dish = K && K.jobCook(e, day);
      return dish ? line("worked", `cooked ${dish.en || dish.id}.`, `cocinó ${dish.es || dish.id}.`) : line("idle", "had nothing to cook.", "no tenía qué cocinar.");
    }
    if (w.job === "accountant") {
      const owed = open(e).length;
      if (owed && pay(e, day, "accountant")) return line("worked", "paid the tax bill on time.", "pagó los impuestos a tiempo.");
      return line(owed ? "broke" : "idle", owed ? "couldn't pay the taxes: not enough carrots." : "kept the books tidy.", owed ? "no pudo pagar los impuestos: faltan zanahorias." : "ordenó las cuentas.");
    }
    return line("idle", "had nothing to do.", "no tuvo nada que hacer.");
  }
  function addLines(s, day, lines) {
    if (!lines.length) return;
    let r = s.reports.find((x) => x.date === day);
    if (!r) { r = { date: day, lines: [] }; s.reports.push(r); s.reports.sort((a, b) => a.date.localeCompare(b.date)); }
    r.lines.push(...lines);
    if (s.reports.length > KEEP_REPORTS) s.reports.splice(0, s.reports.length - KEEP_REPORTS);
  }
  // One local day: the animals and fields catch up to it first, then the collector, then every worker.
  function day(e, d, visit) {
    const F = FARM(), C = CROPS(), s = e.jobs;
    if (F && e.farm && d > e.farm.date) F.sync(e, d);
    if (C && e.crops && d > e.crops.date) C.sync(e, d);
    if (monday(d) > e.tax.week) bill(e, monday(d), visit);
    const lines = [];
    s.workers = s.workers.filter((w) => owned(e, w.pet)); // a companion who is gone leaves the team
    if (manager(e)) board(e, d, lines);
    if (manager(e)) for (const w of s.workers.slice().sort((a, b) => ORDER.indexOf(a.job) - ORDER.indexOf(b.job))) if (!w.last || w.last < d) { w.last = d; work(e, w, d, lines); }
    addLines(s, d, lines);
  }
  // Settle every day after the last one run, up to and including today. Returns true when anything changed.
  function sync(e, date) {
    const s = state(e, date);
    if (dnum(s.date) - dnum(date) > 1) { s.date = date; s.workers.forEach((w) => { if (w.last > date) w.last = date; }); return true; }
    if (date <= s.date) return false;
    const from = Math.max(dnum(s.date) + 1, dnum(date) - MAX_DAYS + 1);
    for (let n = from; n <= dnum(date); n++) day(e, dkey(n), date);
    s.date = date;
    return true;
  }
  function hire(e, pet, jobId, date) {
    sync(e, date);
    const s = e.jobs;
    if (!owned(e, pet) || pet === manager(e) || s.workers.some((w) => w.pet === pet) || why(e, jobId)) return false;
    const w = { pet, job: jobId, since: date, last: null, paid: 0, morale: MORALE.start };
    s.workers.push(w);
    const lines = [];
    if (s.night && s.night.date === date) (s.night.fresh ||= []).push(pet); // started today: not tired from a night they weren't here
    if (manager(e)) { w.last = date; work(e, w, date, lines, true); }
    addLines(s, date, lines);
    return true;
  }
  function fire(e, pet, date) {
    const s = state(e, date), i = s.workers.findIndex((w) => w.pet === pet);
    if (i < 0) return false;
    s.workers.splice(i, 1);
    return true;
  }
  function team(e, date) {
    const s = state(e, date), m = manager(e);
    const workers = s.workers.map((w) => ({ pet: w.pet, job: w.job, en: job(w.job).en, es: job(w.job).es, wage: job(w.job).wage, since: w.since, paid: w.paid || 0,
      morale: w.morale ?? MORALE.start, mood: moodOf(w.morale ?? MORALE.start), off: w.off && w.off > date ? w.off : null,
      today: w.today && w.today.date === date ? w.today.status : "waiting" }));
    const free = ((e.pets && e.pets.owned) || []).map((p) => p.id).filter((id) => id !== m && !s.workers.some((w) => w.pet === id));
    return { manager: m, workers, free };
  }
  function taxView(e, date) {
    state(e, date);
    const bills = open(e).map((b) => ({ ...b, fee: fee(b, date), total: b.base + fee(b, date), late: date >= b.due }));
    const acct = accountant(e);
    return { bills, total: bills.reduce((n, b) => n + b.total, 0), late: bills.some((b) => b.late), locked: locked(e, date), accountant: acct,
      rate: acct ? 2 : 5, perProperty: acct ? 1 : 2, property: property(e), next: dkey(dnum(monday(date)) + 7),
      history: e.tax.bills.slice().reverse().map((b) => ({ ...b, fee: fee(b, date) })) };
  }
  function buyHousing(e, date) {
    const s = state(e, date), next = HOUSING[level(e) + 1];
    if (!next || locked(e, date) || (e.carrots || 0) < next.price) return false;
    e.carrots -= next.price; s.house = level(e) + 1;
    e.inv.bunkhouse = s.house;
    return true;
  }
  function housing(e, date) {
    const s = state(e, date), lv = level(e), next = HOUSING[lv + 1];
    return { level: lv, beds: HOUSING[lv].beds, used: Math.min(HOUSING[lv].beds, crew(e).length), crew: crew(e).length, board: BOARD,
      nextPrice: next ? next.price : null, nextBeds: next ? next.beds : null, node: lv ? "bunkhouse_" + lv : null, tavern: !!s.tavern, tavernPrice: TAVERN };
  }
  function moraleOf(e, pet, date) {
    const w = ((e.jobs && e.jobs.workers) || []).find((x) => x.pet === pet);
    if (!w) return null;
    const v = w.morale ?? MORALE.start;
    return { value: v, mood: moodOf(v), pace: paceOf(w, !asleepInBed(e, pet, date) && !(w.since === date)), off: w.off && w.off > date ? w.off : null };
  }
  function dayOff(e, pet, date) {
    const w = state(e, date).workers.find((x) => x.pet === pet), tomorrow = dkey(dnum(date) + 1);
    if (!w) return false;
    w.off = w.off === tomorrow ? null : tomorrow;
    return true;
  }
  const isDish = (id) => /^dish_/.test(id) || ["dish", "dishes"].includes(((root.ISLAND_CATALOG && root.ISLAND_CATALOG.items) || []).find((i) => i.id === id)?.cat);
  function giveDish(e, pet, dish, date) {
    const w = state(e, date).workers.find((x) => x.pet === pet);
    if (!w || w.gift === date || !isDish(dish) || !(e.inv[dish] > 0)) return false;
    e.inv[dish]--; w.gift = date;
    w.morale = clamp((w.morale ?? MORALE.start) + MORALE.dish);
    return true;
  }
  function buyTavern(e, date) {
    const s = state(e, date);
    if (s.tavern || locked(e, date) || (e.carrots || 0) < TAVERN) return false;
    e.carrots -= TAVERN; s.tavern = date;
    e.inv.tavern = 1;
    return true;
  }
  function outingWhy(e, date, hour, drink = "beer") {
    const s = state(e, date), d = DRINKS.find((x) => x.id === drink) || DRINKS[0];
    if (!s.tavern) return "tavern";
    if (!s.workers.some((w) => w.pet !== manager(e))) return "crew";
    if (s.outing && s.outing.date === date) return "done";
    if (hour < OPENS) return "early";
    if ((e.carrots || 0) < d.price * crew(e).length) return "carrots";
    return "";
  }
  function outing(e, date, hour, drink = "beer") {
    if (outingWhy(e, date, hour, drink)) return null;
    const s = e.jobs, d = DRINKS.find((x) => x.id === drink) || DRINKS[0], people = crew(e), cost = d.price * people.length, r = rng(date + "outing");
    e.carrots -= cost;
    for (const w of s.workers) if (w.pet !== manager(e)) w.morale = clamp((w.morale ?? MORALE.start) + MORALE.outing);
    const boss = people.find((c) => c.role === "manager") || people[0], [ben, bes] = petName(boss.pet), t = TOASTS[Math.floor(r() * TOASTS.length)];
    const fun = FUN.slice();
    const lines = people.filter((c) => c !== boss).map((c) => { const [en, es] = petName(c.pet), f = fun.splice(Math.floor(r() * fun.length), 1)[0] || FUN[0]; return { pet: c.pet, en: `${en} ${f[0]}`, es: `${es} ${f[1]}` }; });
    const card = { date, drink: d.id, heads: people.length, cost, crew: people.map((c) => c.pet),
      toast: { pet: boss.pet, en: `${ben} raised a glass: "${t[0]}"`, es: `${bes} levantó el vaso: "${t[1]}"` }, lines };
    s.outing = card;
    (s.outings ||= []).push(card);
    if (s.outings.length > KEEP_OUTINGS) s.outings.splice(0, s.outings.length - KEEP_OUTINGS);
    return card;
  }
  const core = { JOBS, HOUSING, BOARD, TAVERN, OPENS, MORALE, DRINKS, sync, hire, fire, why, team, taxView, pay, locked, bill, fee, property, monday, manager,
    beds, housing, buyHousing, morale: moraleOf, dayOff, giveDish, buyTavern, outing, outingWhy };

  /* ---------------- the app layer ---------------- */
  const hooks = new Set();
  const emit = (ev) => hooks.forEach((fn) => { try { fn(ev); } catch (err) { console.error("jobs onChange", err); } });
  const app = () => root.POCO_APP;
  const live = () => { const A = app(); return A && A.S ? [A.ECO(), A.today()] : null; };
  function run(type, fn) {
    const x = live();
    if (!x) return false;
    const r = fn(x[0], x[1]);
    if (r) { app().save(); emit({ type }); }
    return r;
  }
  const API = {
    jobs: JOBS.map((j) => ({ id: j.id, en: j.en, es: j.es, wage: j.wage, spot: j.spot, icon: "job_" + j.id, what: j.what })),
    team: () => { const x = live(); return x ? team(...x) : { manager: null, workers: [], free: [] }; },
    working: () => { const x = live(); return x ? team(...x).workers.filter((w) => w.today === "worked" || w.today === "idle").map((w) => ({ pet: w.pet, job: w.job, spot: job(w.job).spot })) : []; },
    manager: () => { const x = live(); return x ? manager(x[0]) : null; },
    why: (jobId) => { const x = live(); return x ? why(x[0], jobId) : "unknown"; },
    hire: (pet, jobId) => run("hire", (e, d) => hire(e, pet, jobId, d)),
    fire: (pet) => run("fire", (e, d) => fire(e, pet, d)),
    report: (n = 7) => { const x = live(); return x ? state(...x).reports.slice(-n).reverse() : []; },
    seen: () => run("seen", (e, d) => { const s = state(e, d); if (s.seen === d) return false; s.seen = d; return true; }),
    tax: () => { const x = live(); return x ? taxView(...x) : { bills: [], total: 0, late: false, locked: false, history: [] }; },
    payTax: () => {
      const late = API.tax().late, r = run("pay", (e, d) => pay(e, d, "you"));
      if (r && !late) { try { root.MISSIONS?.note?.("tax"); } catch (err) { /* missions optional */ } } // MISSION HOOK: paid on time
      return r;
    },
    locked: () => { const x = live(); return !!x && locked(...x); },
    collector: () => { const x = live(); return !!x && (monday(x[1]) === x[1] || open(x[0]).length > 0); },
    badge: () => { const x = live(); if (!x) return 0; const s = state(...x), r = s.reports.find((y) => y.date === x[1]); return s.seen === x[1] || !r ? 0 : r.lines.length; },
    taxBadge: () => { const x = live(); return x ? open(x[0]).length : 0; },
    page: () => root.POCO_SHOP && root.POCO_SHOP.jobs(),
    taxPage: () => root.POCO_SHOP && root.POCO_SHOP.taxes(),
    housing: () => { const x = live(); return x ? housing(...x) : { level: 0, beds: 0, used: 0, crew: 0, board: BOARD, nextPrice: HOUSING[1].price, node: null, tavern: false, tavernPrice: TAVERN }; },
    beds: () => { const x = live(); return x ? beds(...x) : []; },
    buyHousing: () => run("housing", (e, d) => buyHousing(e, d)),
    morale: (pet) => { const x = live(); return x ? moraleOf(x[0], pet, x[1]) : null; },
    dayOff: (pet) => run("dayoff", (e, d) => dayOff(e, pet, d)),
    giveDish: (pet, dish) => run("dish", (e, d) => giveDish(e, pet, dish, d)),
    buyTavern: () => run("tavern", (e, d) => buyTavern(e, d)),
    drinks: DRINKS.map((d) => ({ ...d })),
    outingWhy: (drink) => { const x = live(); return x ? outingWhy(x[0], x[1], new Date().getHours(), drink) : "tavern"; },
    canOuting: (drink) => API.outingWhy(drink) === "",
    outing: (drink) => {
      const card = run("outing", (e, d) => outing(e, d, new Date().getHours(), drink));
      if (card) { try { root.MISSIONS?.note?.("outing"); } catch (err) { /* missions optional */ } } // MISSION HOOK: treat your crew
      return card || null;
    },
    lastOuting: () => { const x = live(); if (!x) return null; const o = state(...x).outing; return o && o.date === x[1] ? o : null; },
    onChange: (fn) => { hooks.add(fn); return () => hooks.delete(fn); },
    sync: (e, date) => { const had = !!e.jobs, r = sync(e, date); if (r && had) emit({ type: "day" }); return r || !had; },
    core
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.POCO_JOBS = API;
})(globalThis);
