/* Crops: fields, planting, watering, harvest (pure state in .core, run by crops_test.js). */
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

  function step(p, day) {
    const d = cropDef(p.crop);
    if (!d || p.dead) return true;
    if (isReady(p, d)) { p.dry = 0; return true; }
    if (covered(p, day)) { p.grown++; p.dry = 0; if (isReady(p, d)) p.mature = true; return false; }
    p.dry++;
    if (d.kind !== "tree" && p.dry >= 3) { p.dead = true; return true; }
    return false;
  }

  function sync(e, date) {
    const c = state(e, date);
    let changed = false;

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
    if (d.kind === "fish") {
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

  const hooks = new Set();
  const emit = (ev) => hooks.forEach((fn) => { try { fn(ev); } catch (err) { console.error("crops onChange", err); } });
  const app = () => root.POCO_APP;
  function run(type, fn, info) {
    const A = app();
    if (!A || !A.S) return type === "harvest" ? 0 : false;

    if (["unlock", "plot", "sprinkler", "plant"].includes(type) && root.POCO_JOBS?.locked?.()) return false;
    const e = A.ECO(), r = fn(e, A.today());
    if (r) {
      A.save();
      if (type === "harvest") { try { root.MISSIONS?.note?.("harvest"); } catch (err) {   } }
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

    sync: (e, date) => { const r = sync(e, date); if (r && e.crops && Object.keys(e.crops.farms).length) emit({ type: "day" }); return r; }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.POCO_CROPS = API;
})(globalThis);
