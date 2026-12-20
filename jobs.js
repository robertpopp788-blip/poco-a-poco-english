/* Companion jobs, crew housing, the tavern and weekly taxes (pure state, run by jobs_test.js). */
(function (root) {
  "use strict";
  const { dnum, dkey, monday } = globalThis.POCO_UTIL || require("./util.js");
  const MAX_DAYS = 60, KEEP_REPORTS = 14, KEEP_BILLS = 52, KEEP_OUTINGS = 10;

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
    ["farmhand", "Farmhand", "Granjero", 4, "farm", "Feeds the animals and collects what they make.", "Alimenta a los animales y recoge lo que dan."],
    ["gardener", "Gardener", "Jardinero", 5, "fields", "Waters the plots and clears dead plants.", "Riega las parcelas y quita las plantas secas."],
    ["harvester", "Harvester", "Cosechador", 6, "fields", "Picks ripe crops and replants them with your carrots.", "Cosecha y vuelve a sembrar con tus zanahorias."],
    ["fisher", "Fisher", "Pescador", 5, "dock", "Catches 1 to 3 fish a day.", "Pesca de 1 a 3 peces al día."],
    ["cook", "Cook", "Cocinero", 7, "kitchen", "Cooks a recipe you know.", "Cocina una receta que conoces."],
    ["accountant", "Accountant", "Contador", 8, "house", "Pays your taxes on time, at a lower rate.", "Paga tus impuestos a tiempo, con una tasa más baja."]
  ].map(([id, en, es, wage, spot, wEn, wEs]) => ({ id, en, es, wage, spot, what: [wEn, wEs] }));
  const job = (id) => JOBS.find((j) => j.id === id);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const ORDER = ["accountant", "harvester", "gardener", "farmhand", "fisher", "cook"];
  const FISH = [["goby", 20], ["sardine", 20], ["minnow", 20], ["clownfish", 10], ["puffer", 10], ["parrotfish", 10], ["angel", 3], ["tuna", 3], ["koi", 3], ["moonfish", 1]]
    .map(([id, weight]) => ({ id, weight }));

  function rng(seed) { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }

  const FARM = () => root.POCO_FARM;
  const CROPS = () => root.POCO_CROPS?.core;
  const KITCHEN = () => (typeof root.POCO_KITCHEN?.jobCook === "function" ? root.POCO_KITCHEN : null);
  const petName = (id) => { const t = root.POCO_PETS?.types?.get(id); return t ? [t.en, t.es] : [id, id]; };
  const has = (e, n) => (e.carrots || 0) >= n;
  const mor = (w) => w.morale ?? MORALE.start;
  const workers = (e) => e.jobs?.workers || [];
  const pens = (e) => Object.keys(e.farm?.pens || {});
  const farms = (e) => Object.keys(e.crops?.farms || {});

  function state(e, date) {
    const j = e.jobs ||= { date, workers: [], reports: [], seen: null };
    j.workers ||= []; j.reports ||= [];
    j.date ||= date;
    (e.tax ||= { week: monday(date), mark: e.total || 0, bills: [] }).bills ||= [];
    return j;
  }
  const owned = (e, id) => (e.pets?.owned || []).find((p) => p.id === id);
  const manager = (e) => (e.pets?.active && owned(e, e.pets.active) ? e.pets.active : null);
  const fed = (e, id, day) => { const p = owned(e, id), H = root.POCO_HUNGER; return !!p && (!H || H.status(p.through, day).missed === 0); };
  const property = (e) => farms(e).length + pens(e).length + Math.max(0, (e.land?.size || 1) - 1) + (e.jobs?.house ? 1 : 0) + (e.jobs?.tavern ? 1 : 0);
  function why(e, jobId) {
    if (!job(jobId)) return "unknown";
    if (workers(e).some((w) => w.job === jobId)) return "taken";
    if (jobId === "fisher" && !e.inv?.rod) return "rod";
    if (jobId === "farmhand" && !pens(e).length) return "animals";
    if ((jobId === "gardener" || jobId === "harvester") && !farms(e).length) return "fields";
    if (jobId === "cook" && !KITCHEN()) return "kitchen";
    return "";
  }

  const level = (e) => e.jobs?.house || 0;
  const beds0 = (e) => HOUSING[level(e)].beds;

  function crew(e) {
    const m = manager(e), ws = workers(e).filter((w) => w.pet !== m).sort((a, b) => (a.since || "").localeCompare(b.since || ""));
    return (m ? [{ pet: m, role: "manager" }] : []).concat(ws.map((w) => ({ pet: w.pet, role: w.job })));
  }
  const beds = (e, date) => crew(e).map((c, i) => { const bed = i < beds0(e) ? i : null; return { ...c, bed, outside: bed === null, slept: asleepInBed(e, c.pet, date) }; });

  function board(e, d, lines) {
    const inBed = [];
    crew(e).forEach((c, i) => { if (i < beds0(e) && has(e, BOARD)) { e.carrots -= BOARD; inBed.push(c.pet); } });
    e.jobs.night = { date: d, inBed, fresh: [] };
    const m = manager(e);
    if (m && !inBed.includes(m)) {
      const [en, es] = petName(m);
      lines.push({ pet: m, job: "manager", status: "outside", en: `${en} slept outside without a bed and grumbled about it all morning.`, es: `${es} durmió afuera sin cama y se quejó toda la mañana.` });
    }
  }
  const asleepInBed = (e, pet, d) => { const n = e.jobs?.night; return !!n && n.date === d && (n.inBed.includes(pet) || (n.fresh || []).includes(pet)); };
  const clamp = (v) => Math.max(0, Math.min(100, v));
  const moodOf = (v) => (v < 20 ? "miserable" : v < 40 ? "low" : v >= 85 ? "great" : "ok");
  const paceOf = (w, tired) => (tired ? 0.5 : 1) * (mor(w) < 40 ? 0.5 : 1);
  const part = (list, pace) => list.slice(0, Math.max(list.length ? 1 : 0, Math.ceil(list.length * pace)));

  const fee = (b, day) => (b.paid ? b.fee || 0 : day >= b.due ? Math.ceil(b.base / 10) * (Math.floor((dnum(day) - dnum(b.due)) / 7) + 1) : 0);
  const open = (e) => (e.tax?.bills || []).filter((b) => !b.paid);
  const accountant = (e) => { const w = workers(e).find((x) => x.job === "accountant"); return !!w && w.pet !== manager(e); };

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
    if (!bills.length || !has(e, total)) return false;
    e.carrots -= total;
    for (const b of bills) { b.fee = fee(b, day); b.paid = day; b.by = by; }
    return true;
  }
  const locked = (e, day) => open(e).some((b) => day >= b.due);

  function work(e, w, day, lines, fresh) {
    w.morale = mor(w);
    const out = w.pet !== manager(e) && !fresh && !asleepInBed(e, w.pet, day);
    const res = work1(e, w, day, lines, out), st = w.today?.status;
    w.morale = clamp(w.morale + (st === "worked" ? MORALE.work : MORALE[st] || 0) + (out && st !== "off" ? MORALE.outside : 0));
    return res;
  }
  function work1(e, w, day, lines, out) {
    const J = job(w.job), [en, es] = petName(w.pet);
    const line = (status, ten, tes) => {
      const t = out && (status === "worked" || status === "idle");
      w.today = { date: day, status };
      lines.push({ pet: w.pet, job: w.job, status, tired: out, en: `${en} ${ten}${t ? " Slept outside, so only at half pace." : ""}`, es: `${es} ${tes}${t ? " Durmió afuera, así que a medio ritmo." : ""}` });
    };
    if (w.pet === manager(e)) return line("manager", "is the Manager today, so no one did the job.", "es quien manda hoy, así que nadie hizo el trabajo.");
    if (w.off === day) return line("off", "had the day off and came back happier.", "tuvo el día libre y regresó más contento.");
    if (!fed(e, w.pet, day)) return line("unfed", "was too hungry to work.", "tenía demasiada hambre para trabajar.");
    if (w.morale < 20 && rng(day + w.pet + "mood")() < 0.5) return line("unhappy", "was too unhappy to work. A day off or a night out would help.", "estaba demasiado triste para trabajar. Un día libre o una salida ayudaría.");
    if (!has(e, J.wage)) return line("broke", `skipped the day: not enough carrots for the wage (${J.wage}).`, `no trabajó: faltaron zanahorias para su pago (${J.wage}).`);
    e.carrots -= J.wage;
    w.paid = (w.paid || 0) + J.wage;
    const F = FARM(), C = CROPS(), pace = paceOf(w, out), bonus = w.morale >= 85 ? 1 : 0;
    const plots = (f) => part(C.view(e, day).flatMap((x) => x.plots).filter(f), pace);
    if (w.job === "farmhand") {
      let portions = 0, goods = 0;
      if (F) for (const id of part(pens(e), pace)) {
        portions += F.fill(e, id);
        const n = F.collect(e, id);
        goods += n;
        if (n && bonus) { const key = F.species[id].product; e.inv[key] = (e.inv[key] || 0) + 1; goods++; }
      }
      return line(portions || goods ? "worked" : "idle", `fed the animals (${portions} portions) and collected ${goods} products.`, `alimentó a los animales (${portions} raciones) y recogió ${goods} productos.`);
    }
    if (w.job === "gardener" && C) {
      let watered = 0, cleared = 0;
      for (const p of plots((p) => p.stage === "dead" || (p.crop && !p.watered && !p.ready))) {
        if (p.stage === "dead") { if (C.clear(e, p.id, day)) cleared++; }
        else if (C.water(e, p.id, day)) watered++;
      }
      if (!watered && !cleared) return line("idle", "found every plot already watered.", "encontró todo ya regado.");
      return line("worked", `watered ${plural(watered, "plot", "plots")}${cleared ? ` and cleared ${cleared}` : ""}.`, `regó ${plural(watered, "parcela", "parcelas")}${cleared ? ` y limpió ${cleared}` : ""}.`);
    }
    if (w.job === "harvester" && C) {
      let picked = 0, replanted = 0;
      for (const p of plots((p) => p.ready)) {
        const extra = bonus && !picked ? 1 : 0, n = C.harvest(e, p.id, day) + extra;
        if (n && extra) e.inv[p.crop] = (e.inv[p.crop] || 0) + 1;
        picked += n;
        if (n && p.kind !== "tree" && !locked(e, day) && C.plant(e, p.id, p.crop, day)) replanted++;
      }
      if (!picked) return line("idle", "found nothing ready to pick.", "no encontró nada listo.");
      return line("worked", `picked ${picked} and replanted ${plural(replanted, "plot", "plots")}.`, `cosechó ${picked} y volvió a sembrar ${plural(replanted, "parcela", "parcelas")}.`);
    }
    if (w.job === "fisher") {
      const list = root.POCO_SHOP?.fish?.length ? root.POCO_SHOP.fish : FISH;
      const r = rng(day + w.pet), n = Math.max(1, Math.round((1 + Math.floor(r() * 3)) * pace)) + bonus, all = list.reduce((s, f) => s + (f.weight || 1), 0);
      e.fish ||= {};
      for (let i = 0; i < n; i++) { let x = r() * all; const f = list.find((f) => (x -= f.weight || 1) <= 0) || list[0]; e.fish[f.id] = (e.fish[f.id] || 0) + 1; }
      return line("worked", `caught ${n} fish.`, `pescó ${n} ${n === 1 ? "pez" : "peces"}.`);
    }
    if (w.job === "cook") {
      const dish = KITCHEN()?.jobCook(e, day);
      return dish ? line("worked", `cooked ${dish.en || dish.id}.`, `cocinó ${dish.es || dish.id}.`) : line("idle", "had nothing to cook.", "no tenía qué cocinar.");
    }
    if (w.job === "accountant") {
      const owed = open(e).length;
      if (owed && pay(e, day, "accountant")) return line("worked", "paid the tax bill on time.", "pagó los impuestos a tiempo.");
      return owed ? line("broke", "couldn't pay the taxes: not enough carrots.", "no pudo pagar los impuestos: faltan zanahorias.") : line("idle", "kept the books tidy.", "ordenó las cuentas.");
    }
    return line("idle", "had nothing to do.", "no tuvo nada que hacer.");
  }
  const trim = (list, n) => { if (list.length > n) list.splice(0, list.length - n); };
  function addLines(s, day, lines) {
    if (!lines.length) return;
    let r = s.reports.find((x) => x.date === day);
    if (!r) { r = { date: day, lines: [] }; s.reports.push(r); s.reports.sort((a, b) => a.date.localeCompare(b.date)); }
    r.lines.push(...lines);
    trim(s.reports, KEEP_REPORTS);
  }

  function day(e, d, visit) {
    const F = FARM(), C = CROPS(), s = e.jobs, lines = [];
    if (F && e.farm && d > e.farm.date) F.sync(e, d);
    if (C && e.crops && d > e.crops.date) C.sync(e, d);
    if (monday(d) > e.tax.week) bill(e, monday(d), visit);
    s.workers = s.workers.filter((w) => owned(e, w.pet));
    if (manager(e)) {
      board(e, d, lines);
      for (const w of s.workers.slice().sort((a, b) => ORDER.indexOf(a.job) - ORDER.indexOf(b.job))) if (!w.last || w.last < d) { w.last = d; work(e, w, d, lines); }
    }
    addLines(s, d, lines);
  }

  function sync(e, date) {
    const s = state(e, date);
    if (dnum(s.date) - dnum(date) > 1) { s.date = date; s.workers.forEach((w) => { if (w.last > date) w.last = date; }); return true; }
    if (date <= s.date) return false;
    for (let n = Math.max(dnum(s.date) + 1, dnum(date) - MAX_DAYS + 1); n <= dnum(date); n++) day(e, dkey(n), date);
    s.date = date;
    return true;
  }
  function hire(e, pet, jobId, date) {
    sync(e, date);
    const s = e.jobs, lines = [];
    if (!owned(e, pet) || pet === manager(e) || s.workers.some((w) => w.pet === pet) || why(e, jobId)) return false;
    const w = { pet, job: jobId, since: date, last: null, paid: 0, morale: MORALE.start };
    s.workers.push(w);
    if (s.night?.date === date) (s.night.fresh ||= []).push(pet);
    // A hire who is hungry right now waits for tomorrow ("Starts tomorrow") instead of losing the day as "Too hungry".
    w.last = date;
    if (manager(e) && fed(e, pet, date)) work(e, w, date, lines, true);
    addLines(s, date, lines);
    return true;
  }
  function fire(e, pet, date) {
    const s = state(e, date), i = s.workers.findIndex((w) => w.pet === pet);
    if (i < 0) return false;
    s.workers.splice(i, 1);
    return true;
  }
  const offOf = (w, date) => (w.off && w.off > date ? w.off : null);
  function team(e, date) {
    const s = state(e, date), m = manager(e);
    const ws = s.workers.map((w) => { const J = job(w.job); return { pet: w.pet, job: w.job, en: J.en, es: J.es, wage: J.wage, since: w.since, paid: w.paid || 0,
      morale: mor(w), mood: moodOf(mor(w)), off: offOf(w, date), today: w.today?.date === date ? w.today.status : "waiting" }; });
    const free = (e.pets?.owned || []).map((p) => p.id).filter((id) => id !== m && !s.workers.some((w) => w.pet === id));
    return { manager: m, workers: ws, free };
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
    if (!next || locked(e, date) || !has(e, next.price)) return false;
    e.carrots -= next.price;
    e.inv.bunkhouse = s.house = level(e) + 1;
    return true;
  }
  function housing(e, date) {
    const s = state(e, date), lv = level(e), next = HOUSING[lv + 1], n = crew(e).length;
    return { level: lv, beds: HOUSING[lv].beds, used: Math.min(HOUSING[lv].beds, n), crew: n, board: BOARD,
      nextPrice: next ? next.price : null, nextBeds: next ? next.beds : null, node: lv ? "bunkhouse_" + lv : null, tavern: !!s.tavern, tavernPrice: TAVERN };
  }
  function moraleOf(e, pet, date) {
    const w = workers(e).find((x) => x.pet === pet);
    return w ? { value: mor(w), mood: moodOf(mor(w)), pace: paceOf(w, !asleepInBed(e, pet, date) && w.since !== date), off: offOf(w, date) } : null;
  }
  function dayOff(e, pet, date) {
    const w = state(e, date).workers.find((x) => x.pet === pet), tomorrow = dkey(dnum(date) + 1);
    if (!w) return false;
    w.off = w.off === tomorrow ? null : tomorrow;
    return true;
  }
  const isDish = (id) => /^dish_/.test(id) || ["dish", "dishes"].includes((root.ISLAND_CATALOG?.items || []).find((i) => i.id === id)?.cat);
  function giveDish(e, pet, dish, date) {
    const w = state(e, date).workers.find((x) => x.pet === pet);
    if (!w || w.gift === date || !isDish(dish) || !(e.inv[dish] > 0)) return false;
    e.inv[dish]--; w.gift = date;
    w.morale = clamp(mor(w) + MORALE.dish);
    return true;
  }
  function buyTavern(e, date) {
    const s = state(e, date);
    if (s.tavern || locked(e, date) || !has(e, TAVERN)) return false;
    e.carrots -= TAVERN; s.tavern = date;
    e.inv.tavern = 1;
    return true;
  }
  const drinkOf = (id) => DRINKS.find((x) => x.id === id) || DRINKS[0];
  function outingWhy(e, date, hour, drink = "beer") {
    const s = state(e, date);
    if (!s.tavern) return "tavern";
    if (!s.workers.some((w) => w.pet !== manager(e))) return "crew";
    if (s.outing?.date === date) return "done";
    if (hour < OPENS) return "early";
    if (!has(e, drinkOf(drink).price * crew(e).length)) return "carrots";
    return "";
  }
  function outing(e, date, hour, drink = "beer") {
    if (outingWhy(e, date, hour, drink)) return null;
    const s = e.jobs, d = drinkOf(drink), people = crew(e), cost = d.price * people.length, r = rng(date + "outing"), m = manager(e);
    e.carrots -= cost;
    for (const w of s.workers) if (w.pet !== m) w.morale = clamp(mor(w) + MORALE.outing);
    const boss = people.find((c) => c.role === "manager") || people[0], [ben, bes] = petName(boss.pet), t = TOASTS[Math.floor(r() * TOASTS.length)];
    const fun = FUN.slice();
    const lines = people.filter((c) => c !== boss).map((c) => { const [en, es] = petName(c.pet), f = fun.splice(Math.floor(r() * fun.length), 1)[0] || FUN[0]; return { pet: c.pet, en: `${en} ${f[0]}`, es: `${es} ${f[1]}` }; });
    const card = { date, drink: d.id, heads: people.length, cost, crew: people.map((c) => c.pet),
      toast: { pet: boss.pet, en: `${ben} raised a glass: "${t[0]}"`, es: `${bes} levantó el vaso: "${t[1]}"` }, lines };
    s.outing = card;
    (s.outings ||= []).push(card);
    trim(s.outings, KEEP_OUTINGS);
    return card;
  }
  const core = { JOBS, HOUSING, BOARD, TAVERN, OPENS, MORALE, DRINKS, sync, hire, fire, why, team, taxView, pay, locked, bill, fee, property, monday, manager,
    beds, housing, buyHousing, morale: moraleOf, dayOff, giveDish, buyTavern, outing, outingWhy };

  const hooks = new Set();
  const emit = (ev) => hooks.forEach((fn) => { try { fn(ev); } catch (err) { console.error("jobs onChange", err); } });
  const app = () => root.POCO_APP;
  const live = () => { const A = app(); return A?.S ? [A.ECO(), A.today()] : null; };
  const use = (f, none) => { const x = live(); return x ? f(...x) : none; };
  function run(type, fn) {
    const r = use(fn, false);
    if (r) { app().save(); emit({ type }); }
    return r;
  }
  const note = (kind) => { try { root.MISSIONS?.note?.(kind); } catch (err) { } };
  const API = {
    jobs: JOBS.map((j) => ({ ...j, icon: "job_" + j.id })),
    team: () => use(team, { manager: null, workers: [], free: [] }),
    working: () => use((e, d) => team(e, d).workers.filter((w) => w.today === "worked" || w.today === "idle").map((w) => ({ pet: w.pet, job: w.job, spot: job(w.job).spot })), []),
    manager: () => use(manager, null),
    why: (jobId) => use((e) => why(e, jobId), "unknown"),
    hire: (pet, jobId) => run("hire", (e, d) => hire(e, pet, jobId, d)),
    fire: (pet) => run("fire", (e, d) => fire(e, pet, d)),
    report: (n = 7) => use((e, d) => state(e, d).reports.slice(-n).reverse(), []),
    seen: () => run("seen", (e, d) => { const s = state(e, d); if (s.seen === d) return false; s.seen = d; return true; }),
    tax: () => use(taxView, { bills: [], total: 0, late: false, locked: false, history: [] }),
    payTax: () => {
      const late = API.tax().late, r = run("pay", (e, d) => pay(e, d, "you"));
      if (r && !late) note("tax");
      return r;
    },
    locked: () => use(locked, false),
    collector: () => use((e, d) => monday(d) === d || open(e).length > 0, false),
    badge: () => use((e, d) => { const s = state(e, d), r = s.reports.find((y) => y.date === d); return s.seen === d || !r ? 0 : r.lines.length; }, 0),
    taxBadge: () => use((e) => open(e).length, 0),
    page: () => root.POCO_SHOP && root.POCO_SHOP.jobs(),
    taxPage: () => root.POCO_SHOP && root.POCO_SHOP.taxes(),
    housing: () => use(housing, { level: 0, beds: 0, used: 0, crew: 0, board: BOARD, nextPrice: HOUSING[1].price, node: null, tavern: false, tavernPrice: TAVERN }),
    beds: () => use(beds, []),
    buyHousing: () => run("housing", buyHousing),
    morale: (pet) => use((e, d) => moraleOf(e, pet, d), null),
    dayOff: (pet) => run("dayoff", (e, d) => dayOff(e, pet, d)),
    giveDish: (pet, dish) => run("dish", (e, d) => giveDish(e, pet, dish, d)),
    buyTavern: () => run("tavern", buyTavern),
    drinks: DRINKS.map((d) => ({ ...d })),
    outingWhy: (drink) => use((e, d) => outingWhy(e, d, new Date().getHours(), drink), "tavern"),
    canOuting: (drink) => API.outingWhy(drink) === "",
    outing: (drink) => {
      const card = run("outing", (e, d) => outing(e, d, new Date().getHours(), drink));
      if (card) note("outing");
      return card || null;
    },
    lastOuting: () => use((e, d) => { const o = state(e, d).outing; return o?.date === d ? o : null; }, null),
    onChange: (fn) => { hooks.add(fn); return () => hooks.delete(fn); },
    sync: (e, date) => { const had = !!e.jobs, r = sync(e, date); if (r && had) emit({ type: "day" }); return r || !had; },
    core
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.POCO_JOBS = API;
})(globalThis);
