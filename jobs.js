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
     POCO_JOBS.onChange(fn)     -> unsubscribe function. fn({ type }) type: hire|fire|day|tax|pay
     POCO_JOBS.sync(e, date)    -> app.js: run the finished days. Call BEFORE POCO_FARM / POCO_CROPS sync: it steps them
                                   day by day so workers act on each missed day.
     POCO_JOBS.core             -> the same engine as plain functions on an eco object and a date (jobs_test.js)

   Rules
   - Any owned companion except the main one (the Manager, no wage) can be hired for one job, one worker per job.
     Jobs only run while you have a main companion.
   - Each local day (missed days catch up, at most 60) a worker eats first: an unfed companion (POCO_HUNGER) doesn't work and
     isn't paid. Then the wage comes from the wallet; if the wallet can't pay, that worker skips the day. No debt ever.
   - Taxes: every Monday the collector brings a bill for the week before: 5% of carrots earned + 2 per property (each farm,
     animal home and island tier above the first). With an accountant: 2% + 1 per property, paid automatically when the
     accountant works. Without one you pay it yourself. Three days after you could first see it, a bill is late:
     +10% of the bill per started late week, and the shop is closed until everything is paid. Nothing dies from taxes. */
(function (root) {
  "use strict";
  const DAY = 86400000;
  const dnum = (k) => Math.round(Date.parse(k) / DAY);
  const dkey = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const monday = (k) => { const n = dnum(k); return dkey(n - ((n + 3) % 7)); };
  const MAX_DAYS = 60, KEEP_REPORTS = 14, KEEP_BILLS = 52;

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
    return crops + pens + land;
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
  function work(e, w, day, lines) {
    const J = job(w.job), [en, es] = petName(w.pet), line = (status, ten, tes) => { w.today = { date: day, status }; lines.push({ pet: w.pet, job: w.job, status, en: `${en} ${ten}`, es: `${es} ${tes}` }); };
    if (w.pet === manager(e)) return line("manager", "is the Manager today, so no one did the job.", "es quien manda hoy, así que nadie hizo el trabajo.");
    if (!fed(e, w.pet, day)) return line("unfed", "was too hungry to work.", "tenía demasiada hambre para trabajar.");
    if ((e.carrots || 0) < J.wage) return line("broke", `skipped the day: not enough carrots for the wage (${J.wage}).`, `no trabajó: faltaron zanahorias para su pago (${J.wage}).`);
    e.carrots -= J.wage;
    w.paid = (w.paid || 0) + J.wage;
    const F = FARM(), C = CROPS();
    if (w.job === "farmhand") {
      let portions = 0, goods = 0;
      for (const id of Object.keys((e.farm && e.farm.pens) || {})) { if (F) { portions += F.fill(e, id); goods += F.collect(e, id); } }
      return line(portions || goods ? "worked" : "idle", `fed the animals (${portions} portions) and collected ${goods} products.`, `alimentó a los animales (${portions} raciones) y recogió ${goods} productos.`);
    }
    if (w.job === "gardener" && C) {
      let watered = 0, cleared = 0;
      for (const f of C.view(e, day)) for (const p of f.plots) {
        if (p.stage === "dead") { if (C.clear(e, p.id, day)) cleared++; }
        else if (p.crop && !p.watered && !p.ready && C.water(e, p.id, day)) watered++;
      }
      if (!watered && !cleared) return line("idle", "found every plot already watered.", "encontró todo ya regado.");
      return line("worked", `watered ${plural(watered, "plot", "plots")}${cleared ? ` and cleared ${cleared}` : ""}.`, `regó ${plural(watered, "parcela", "parcelas")}${cleared ? ` y limpió ${cleared}` : ""}.`);
    }
    if (w.job === "harvester" && C) {
      let picked = 0, replanted = 0;
      for (const f of C.view(e, day)) for (const p of f.plots) {
        if (!p.ready) continue;
        const n = C.harvest(e, p.id, day);
        picked += n;
        if (n && p.kind !== "tree" && !locked(e, day) && C.plant(e, p.id, p.crop, day)) replanted++;
      }
      if (!picked) return line("idle", "found nothing ready to pick.", "no encontró nada listo.");
      return line("worked", `picked ${picked} and replanted ${plural(replanted, "plot", "plots")}.`, `cosechó ${picked} y volvió a sembrar ${plural(replanted, "parcela", "parcelas")}.`);
    }
    if (w.job === "fisher") {
      const list = (root.POCO_SHOP && root.POCO_SHOP.fish && root.POCO_SHOP.fish.length) ? root.POCO_SHOP.fish : FISH;
      const r = rng(day + w.pet), n = 1 + Math.floor(r() * 3), all = list.reduce((s, f) => s + (f.weight || 1), 0);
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
    const w = { pet, job: jobId, since: date, last: null, paid: 0 };
    s.workers.push(w);
    const lines = [];
    if (manager(e)) { w.last = date; work(e, w, date, lines); }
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
  const core = { JOBS, sync, hire, fire, why, team, taxView, pay, locked, bill, fee, property, monday, manager };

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
    onChange: (fn) => { hooks.add(fn); return () => hooks.delete(fn); },
    sync: (e, date) => { const had = !!e.jobs, r = sync(e, date); if (r && had) emit({ type: "day" }); return r || !had; },
    core
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.POCO_JOBS = API;
})(globalThis);
