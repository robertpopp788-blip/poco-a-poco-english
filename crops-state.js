/* Poco a Poco - crops engine for the ten farms (world/src/FARMS_SPEC.md). Personal island only.
   Data: ECO().crops. Farm and crop definitions: ISLAND_CATALOG.farms (world/catalog.js). Produce goes into ECO().inv.

   ===================== API (window.POCO_CROPS) =====================
   For the 3D world, the pages and kitchen.js. Every call works on the signed-in account (POCO_APP.ECO(), local date
   POCO_APP.today()), saves, and fires onChange. They return false / 0 when the action can't happen.
     POCO_CROPS.farms()            -> [{ key, en, es, price, unlocked, sprinkler (1|3|7), plotPrice, maxPlots,
                                         crops: [{ id, en, es, seed, days, kind }], plots: [plot] }]   all ten, in table order
       plot = { id: "garden:0", farm: "garden", crop: "tomato" | null, stage, kind: "crop"|"tree"|"fish",
                watered: bool (covered today), dry: days without water, grown, days, ready: bool, trio: bool }
       stage = "empty" | "seed" | "sprout" | "growing" | "ready" | "wilted" | "dead"
               (fish: seed = fry; trees: after a harvest a tree is "growing" again, and a dry tree is "wilted", never "dead")
     POCO_CROPS.plot(plotId)       -> plot or null
     POCO_CROPS.unlock(farmKey)    -> true when bought (carrots)
     POCO_CROPS.addPlot(farmKey)   -> true when bought
     POCO_CROPS.sprinkler(farmKey, 3|7) -> true when bought (one watering covers 3 or 7 days for the whole farm)
     POCO_CROPS.plant(plotId, cropId)   -> true when planted (pays the seed/sapling/fry price)
     POCO_CROPS.water(plotId)      -> true when watered (the pond: fed, using portions from the animal feed bag ECO().farm.feed)
     POCO_CROPS.waterAll(farmKey)  -> how many plots got water
     POCO_CROPS.harvest(plotId)    -> how many produce went into ECO().inv[cropId] (0 when not ready)
     POCO_CROPS.clear(plotId)      -> true when the plot was emptied (a dead plant, or pulling up a live one)
     POCO_CROPS.status()           -> { thirsty, wilting, ready, dead } counts for today (wilting = dies tomorrow if dry)
     POCO_CROPS.onChange(fn)       -> unsubscribe function. fn({ type, farm, plot, crop, n }) after any change, including
                                      the daily catch-up (type "day"). type: unlock|plot|sprinkler|plant|water|harvest|clear|day
     POCO_CROPS.produce            -> [{ id, en, es, farm }] every produce id (the same ids as ECO().inv keys)
     POCO_CROPS.publicView(eco)    -> what a visitor may see (published as land.crops by cloud.js):
                                      { garden: [{ crop, stage }], ... } unlocked farms only;
                                      wilted shows as growing and dead as empty, nothing else is shared
     POCO_CROPS.core               -> the same engine as plain functions on an eco object and a date (used by crops_test.js)

   Rules: water (feed, for fish) once a day. Growth counts by local date: each finished day that was watered grows a
   plant one day. Two dry days wilt it, the third kills it (it stays as a withered plant to clear). Trees never die,
   they stop fruiting until watered, and fruit again after a harvest. Ready crops wait for harvest and need no water.
   Missed days catch up on the next visit (never counted twice). A farm date left far ahead by a wrong clock comes back.
   Milpa: corn, beans and squash growing together each give one extra at harvest. */
(function (root) {
  "use strict";
  const DAY = 86400000;
  const CAT = () => root.ISLAND_CATALOG || { farms: [], items: [] };
  const FARMS = () => CAT().farms || [];
  const farmDef = (key) => FARMS().find((f) => f.key === key);
  const cropDef = (id) => { for (const f of FARMS()) { const c = f.crops.find((x) => x.id === id); if (c) return { ...c, farm: f.key, kind: c.kind || f.kind || "crop" }; } return null; };
  const dnum = (k) => Math.round(Date.parse(k) / DAY);
  const dkey = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const split = (id) => { const [farm, n] = String(id).split(":"); return { farm, n: +n }; };

  /* ---------------- core: plain functions on an eco object (no DOM) ---------------- */
  function state(e, date) {
    e.inv ||= {};
    const c = e.crops ||= { date, farms: {}, harvested: {} };
    c.farms ||= {}; c.harvested ||= {};
    if (!c.date) c.date = date;
    return c;
  }
  const slot = (e, id) => { const { farm, n } = split(id), f = e.crops?.farms?.[farm]; return f && n >= 0 && n < f.plots.length ? { f, farm, n, p: f.plots[n] } : null; };
  const isReady = (p, d) => p.grown >= d.days;
  const covered = (p, day) => !!p.wet && day <= p.wet;

  // One finished day for one plot. Returns true when the plot can't change any more without the player.
  function step(p, day) {
    const d = cropDef(p.crop);
    if (!d || p.dead) return true;
    if (isReady(p, d)) { p.dry = 0; return true; } // ready waits, fresh
    if (covered(p, day)) { p.grown++; p.dry = 0; if (isReady(p, d)) p.mature = true; return false; }
    p.dry++;
    if (d.kind !== "tree" && p.dry >= 3) { p.dead = true; return true; }
    return false; // a dry tree just waits, wilted, until it gets water
  }
  // Settle every finished day up to (not including) today. Returns true when anything changed.
  function sync(e, date) {
    const c = state(e, date);
    let changed = false;
    // A clock once set ahead must not freeze the fields. One day back is a time-zone change and stays put.
    if (dnum(c.date) - dnum(date) > 1) { c.date = date; return true; }
    if (date <= c.date) return false;
    const from = dnum(c.date), to = dnum(date);
    for (const f of Object.values(c.farms)) for (const p of f.plots) {
      if (!p) continue;
      for (let n = from; n < to; n++) { changed = true; if (step(p, dkey(n))) break; }
    }
    c.date = date;
    return true;
  }
  function pay(e, price) {
    if (!(price > 0) || (e.carrots || 0) < price) return false;
    e.carrots -= price;
    return true;
  }
  function unlock(e, key, date) {
    const c = state(e, date), d = farmDef(key);
    if (!d || c.farms[key] || !pay(e, d.price)) return false;
    c.farms[key] = { plots: Array(d.plots).fill(null), sprinkler: 1, since: date };
    e.inv["farm_" + key] = 1;
    return true;
  }
  function addPlot(e, key, date) {
    const f = state(e, date).farms[key], d = farmDef(key);
    if (!f || f.plots.length >= d.maxPlots || !pay(e, d.plotPrice)) return false;
    f.plots.push(null);
    return true;
  }
  function sprinkler(e, key, days, date) {
    const f = state(e, date).farms[key], d = farmDef(key), price = d && d.sprinklers && d.sprinklers[days];
    if (!f || !price || f.sprinkler >= days || !pay(e, price)) return false;
    f.sprinkler = days;
    return true;
  }
  // Milpa: the three sisters growing together (alive, not yet harvested) are marked for a bonus.
  function trio(f) {
    const live = f.plots.filter((p) => p && !p.dead && !p.picked);
    const has = (id) => live.some((p) => p.crop === id);
    if (has("corn") && has("beans") && has("squash")) live.forEach((p) => { if (["corn", "beans", "squash"].includes(p.crop)) p.trio = true; });
  }
  function plant(e, id, crop, date) {
    sync(e, date);
    const s = slot(e, id), d = cropDef(crop);
    if (!s || s.p || !d || d.farm !== s.farm || !pay(e, d.seed)) return false;
    s.f.plots[s.n] = { crop, grown: 0, dry: 0, wet: null, planted: date };
    if (s.farm === "milpa") trio(s.f);
    return true;
  }
  function water(e, id, date) {
    sync(e, date);
    const s = slot(e, id), p = s && s.p, d = p && cropDef(p.crop);
    if (!d || p.dead || isReady(p, d) || covered(p, date)) return false;
    const span = s.f.sprinkler || 1, until = dkey(dnum(date) + span - 1);
    if (d.kind === "fish") { // fish eat from the animal farm's feed bag: one portion a day
      const bag = e.farm;
      if (!bag || (bag.feed || 0) < span) return false;
      bag.feed -= span;
    }
    p.wet = until;
    p.dry = 0;
    return true;
  }
  function harvest(e, id, date) {
    sync(e, date);
    const s = slot(e, id), p = s && s.p, d = p && cropDef(p.crop);
    if (!d || p.dead || !isReady(p, d)) return 0;
    const n = (d.yield || 1) + (p.trio ? 1 : 0);
    e.inv[p.crop] = (e.inv[p.crop] || 0) + n;
    const c = state(e, date);
    c.harvested[p.crop] = (c.harvested[p.crop] || 0) + n;
    if (d.kind === "tree") { p.grown = Math.max(0, d.days - (d.regrow || d.days)); p.trio = false; }
    else s.f.plots[s.n] = null;
    return n;
  }
  function clear(e, id, date) {
    sync(e, date);
    const s = slot(e, id);
    if (!s || !s.p) return false;
    s.f.plots[s.n] = null;
    return true;
  }
  function stage(p, d) {
    if (!p) return "empty";
    if (p.dead) return "dead";
    if (isReady(p, d)) return "ready";
    if (p.dry >= 2) return "wilted";
    if (p.mature) return "growing";
    if (p.grown === 0) return "seed";
    return p.grown * 2 <= d.days ? "sprout" : "growing";
  }
  function view(e, date) {
    const c = state(e, date);
    return FARMS().map((d) => {
      const f = c.farms[d.key];
      return {
        key: d.key, en: d.en, es: d.es, price: d.price, unlocked: !!f, sprinkler: f ? f.sprinkler : 1,
        plotPrice: d.plotPrice, maxPlots: d.maxPlots, sprinklers: d.sprinklers || {}, kind: d.kind || "crop",
        crops: d.crops.map((x) => ({ id: x.id, en: x.en, es: x.es, seed: x.seed, days: x.days, kind: x.kind || d.kind || "crop", yield: x.yield || 1 })),
        plots: f ? f.plots.map((p, n) => plotView(d.key, n, p, date)) : []
      };
    });
  }
  function plotView(farm, n, p, date) {
    const d = p && cropDef(p.crop);
    return {
      id: farm + ":" + n, farm, crop: p ? p.crop : null, stage: stage(p, d), kind: d ? d.kind : null,
      watered: !!(p && covered(p, date)), dry: p ? p.dry : 0, grown: p ? p.grown : 0, days: d ? d.days : 0,
      ready: !!(p && d && !p.dead && isReady(p, d)), trio: !!(p && p.trio)
    };
  }
  function status(e, date) {
    const out = { thirsty: 0, wilting: 0, ready: 0, dead: 0 };
    for (const f of view(e, date)) for (const p of f.plots) {
      if (p.stage === "empty") continue;
      if (p.stage === "dead") out.dead++;
      else if (p.ready) out.ready++;
      else if (!p.watered) { out.thirsty++; if (p.dry >= 2 && p.kind !== "tree") out.wilting++; }
    }
    return out;
  }
  // Visitors: crop and a growth stage only. Neglect is private: wilted looks like growing, dead looks empty.
  function publicView(eco) {
    const c = eco && eco.crops, out = {};
    if (!c || !c.farms) return out;
    for (const [key, f] of Object.entries(c.farms)) {
      out[key] = f.plots.map((p) => {
        const d = p && cropDef(p.crop);
        if (!d || p.dead) return { crop: null, stage: "empty" };
        const s = stage({ ...p, dry: 0 }, d);
        return { crop: p.crop, stage: s };
      });
    }
    return out;
  }
  const produce = () => FARMS().flatMap((f) => f.crops.map((x) => ({ id: x.id, en: x.en, es: x.es, farm: f.key })));
  const core = { sync, unlock, addPlot, sprinkler, plant, water, harvest, clear, view, status, publicView, stage, cropDef, farmDef, produce };

  /* ---------------- the app layer: the signed-in account, saving, onChange ---------------- */
  const hooks = new Set();
  const emit = (ev) => hooks.forEach((fn) => { try { fn(ev); } catch (err) { console.error("crops onChange", err); } });
  const app = () => root.POCO_APP;
  function run(type, fn, info) {
    const A = app();
    if (!A || !A.S) return type === "harvest" ? 0 : false;
    // Late taxes (jobs.js) close the shop: no buying farms, plots, sprinklers or seeds. Care still works.
    if (["unlock", "plot", "sprinkler", "plant"].includes(type) && root.POCO_JOBS?.locked?.()) return false;
    const e = A.ECO(), r = fn(e, A.today());
    if (r) {
      A.save();
      if (type === "harvest") { try { root.MISSIONS?.note?.("harvest"); } catch (err) { /* missions optional */ } } // MISSION HOOK
      emit({ type, ...info, n: typeof r === "number" ? r : 1 });
    }
    return r;
  }
  const API = {
    farms: () => { const A = app(); return A && A.S ? view(A.ECO(), A.today()) : []; },
    plot: (id) => { const { farm, n } = split(id); const f = API.farms().find((x) => x.key === farm); return (f && f.plots[n]) || null; },
    unlock: (key) => run("unlock", (e, d) => unlock(e, key, d), { farm: key }),
    addPlot: (key) => run("plot", (e, d) => addPlot(e, key, d), { farm: key }),
    sprinkler: (key, days) => run("sprinkler", (e, d) => sprinkler(e, key, days, d), { farm: key }),
    plant: (id, crop) => run("plant", (e, d) => plant(e, id, crop, d), { farm: split(id).farm, plot: id, crop }),
    water: (id) => run("water", (e, d) => water(e, id, d), { farm: split(id).farm, plot: id }),
    waterAll: (key) => {
      const ids = (API.farms().find((f) => f.key === key)?.plots || []).map((p) => p.id);
      return run("water", (e, d) => ids.filter((id) => water(e, id, d)).length, { farm: key }) || 0;
    },
    harvest: (id) => { const crop = API.plot(id)?.crop; return run("harvest", (e, d) => harvest(e, id, d), { farm: split(id).farm, plot: id, crop }) || 0; },
    clear: (id) => run("clear", (e, d) => clear(e, id, d), { farm: split(id).farm, plot: id }),
    status: () => { const A = app(); return A && A.S ? status(A.ECO(), A.today()) : { thirsty: 0, wilting: 0, ready: 0, dead: 0 }; },
    onChange: (fn) => { hooks.add(fn); return () => hooks.delete(fn); },
    get produce() { return produce(); },
    publicView, core,
    // app.js: settle the days inside ECO() (no save here: app.js saves after the cloud check, like the animal farm)
    sync: (e, date) => { const r = sync(e, date); if (r && e.crops && Object.keys(e.crops.farms).length) emit({ type: "day" }); return r; }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.POCO_CROPS = API;
})(globalThis);
