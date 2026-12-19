/* Local calendar keys come from app.today(). UTC arithmetic on those keys keeps
   a short or long daylight-saving day worth exactly one meal. */
(function (root) {
  "use strict";
  const items = root.ISLAND_CATALOG.items;
  const species = Object.fromEntries(items.filter(it => it.animal).map(it => [it.needs, it]));
  const products = items.filter(it => it.cat === "basket");
  const names = "Mochi Clover Pebble Buttercup Biscuit Waffle Pip Pudding Sprinkle Acorn Honeycomb Button Pompom Pebbles Blossom Pancake Cocoa Noodle Velvet Muffin Marshmallow Poppyseed Cloud Crumble Nutmeg Pickle Cinnamon Twinkle Truffle Snowflake".split(" ");
  const days = p => p.animals.length ? Math.floor(p.stock / p.animals.length) : 0;
  const capacity = p => p.animals.length * p.limit;
  const hungry = p => p.animals.some(a => a.hunger);
  const need = p => capacity(p) - p.stock + p.animals.filter(a => a.hunger).length;
  const empty = () => ({ animals: [], limit: 1, stock: 0, ready: 0 });
  function arrive(f, id, info = {}) {
    const n = f.next++;
    const a = { name: names[n % names.length], born: f.date, ...info, id: n, hunger: 0 };
    (f.pens[id] ||= empty()).animals.push(a);
  }

  // Keep the legacy public coop snapshot usable by older visitors. Never
  // publish names, diary notes, basket contents or hunger on friends' islands.
  function snapshot(e) {
    const pens = e.farm.pens;
    e.coop.chickens = (pens.coop?.animals || []).map(({ color, born }) => ({ color, born }));
    e.coop.counts = Object.fromEntries(Object.entries(pens).map(([id, p]) => [id, p.animals.length]));
  }
  function sync(e, date) {
    e.coop ||= { eggs: [], chickens: [] };
    e.inv ||= {};
    e.diary ||= [];
    let changed = false;
    if (!e.farm) {
      const f = e.farm = { date, pens: {}, next: 0, feed: 0, collected: {}, losses: [] };
      for (const bird of e.coop.chickens) arrive(f, "coop", bird);
      snapshot(e);
      changed = true;
    }
    const f = e.farm;
    for (const id of Object.keys(species)) if (e.inv[id]) f.pens[id] ||= empty();
    if (gift7(f)) changed = true;
    // A clock once set ahead must not freeze the farm. One day back is a time-zone
    // change and stays put, so a westward flight never serves the same meal twice.
    if (Date.parse(f.date) - Date.parse(date) > 86400000) { f.date = date; snapshot(e); return true; }
    if (date <= f.date) return changed;
    // At most seven stocked days and three missed meals, even after years away.
    for (const [id, p] of Object.entries(f.pens)) {
      for (let t = Date.parse(f.date); p.animals.length && t < Date.parse(date);) {
        t += 86400000;
        const day = new Date(t).toISOString().slice(0, 10);
        for (const a of priority(p)) {
          if (p.stock) { p.stock--; eat(p, a); }
          else if (++a.hunger >= 3) {
            f.losses.push(a.name);
            e.diary.push({ id: species[id].animal, date: day, en: `In memory of ${a.name}. We’ll remember our days together.`,
              es: `En memoria de ${a.name}. Recordaremos los días que pasamos juntos.` });
          }
        }
        p.animals = p.animals.filter(a => a.hunger < 3);
      }
    }
    f.date = date;
    snapshot(e);
    return true;
  }
  // Chickens from the old coop never had to be fed: once per account, before any
  // missed days are counted, they get a free 7-day feeder, filled, and are fed.
  // Farms that already moved over with an earlier build get it on their next sync.
  function gift7(f) {
    if (f.gift7) return false;
    f.gift7 = true;
    const p = f.pens.coop;
    if (p?.animals.length) {
      p.limit = Math.max(p.limit, 7);
      for (const a of p.animals) a.hunger = 0;
      p.stock = capacity(p);
    }
    return true;
  }
  const priority = p =>p.animals.slice().sort((a, b) => b.hunger - a.hunger);
  function eat(p, a) {
    a.hunger = 0;
    p.ready++;
  }
  function hatch(e) {
    const f = e.farm, p = f.pens.coop;
    if (!p || !e.coop.eggs.length) return false;
    const before = p.animals.length;
    e.coop.eggs = e.coop.eggs.filter(egg => {
      if (egg.laid >= f.date || p.animals.length >= species.coop.max) return true;
      arrive(f, "coop", { color: Math.random() < .1 ? "gold" : Math.random() < .5 ? "white" : "brown" });
      return false;
    });
    e.inv.egg = e.coop.eggs.length;
    snapshot(e);
    return before < p.animals.length;
  }
  function full(e, it) {
    return e.farm.pens[it.needs].animals.length + (it.id === "egg" ? e.coop.eggs.length : 0) >= it.max;
  }
  function buy(e, it, id) {
    const f = e.farm, p = f.pens[id];
    if (it.cat !== "farm" || e.carrots < it.price) return false;
    if (it.days) {
      if (!p || !e.inv[id] || p.limit >= it.days) return false;
      p.limit = it.days;
    } else if (it.portions) f.feed += it.portions;
    else if (it.animal) {
      if (!e.inv[it.needs] || full(e, it)) return false;
      if (it.id === "egg") {
        e.coop.eggs.push({ laid: f.date, color: "white" });
        e.inv.egg = e.coop.eggs.length;
      } else arrive(f, it.needs);
    } else {
      if (!species[it.id] || e.inv[it.id]) return false;
      e.inv[it.id] = 1;
      f.pens[it.id] = empty();
    }
    e.carrots -= it.price;
    snapshot(e);
    return true;
  }
  function fill(e, id) {
    const f = e.farm, p = f.pens[id], was = f.feed;
    if (!was || !need(p)) return 0;
    for (const a of priority(p)) {
      if (a.hunger && f.feed) { f.feed--; eat(p, a); }
    }
    const n = Math.min(f.feed, capacity(p) - p.stock);
    p.stock += n;
    f.feed -= n;
    if (!f.firstFed) {
      f.firstFed = f.date;
      e.diary.push({ id: "feed", date: f.date, en: "We carried our first bag of feed together.",
        es: "Llevamos nuestro primer saco de alimento juntos." });
    }
    return was - f.feed;
  }
  function collect(e, id) {
    const f = e.farm, p = f.pens[id], key = species[id].product, n = p.ready;
    if (!n) return 0;
    e.inv[key] = (e.inv[key] || 0) + n;
    f.collected[key] = (f.collected[key] || 0) + n;
    if (f.mission?.date !== f.date) f.mission = { date: f.date, count: 0 };
    f.mission.count += n;
    p.ready = 0;
    return n;
  }
  function status(f) {
    const pens = Object.values(f.pens);
    return {
      hungryTomorrow: pens.some(p => p.animals.length > p.stock),
      urgent: pens.some(p => p.animals.some(a => a.hunger >= 2)),
      total: Object.values(f.collected).reduce((sum, n) => sum+n, 0),
      today: f.mission?.date === f.date ? f.mission.count : 0
    };
  }
  const farm = { species, products, sync, hatch, full, buy, fill, collect, status, days, capacity, hungry, need };
  if (typeof module !== "undefined") module.exports = farm;
  else root.POCO_FARM = farm;
})(globalThis);
