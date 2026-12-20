/* Poco a Poco - the kitchen in the house. Cook dishes from what the ten farms grow (crops-state.js) and the farm basket
   (farm-state.js). Recipes are the catalog items with cat "dish" (world/catalog.js): id "dish_<name>", recipe, feeds, farmFeed.
   Personal island only. Data: ECO().kitchen = { seen: { ingredient: 1 }, known: [dish id], cooked: { dish id: n }, last }.
   Dishes live in ECO().inv like everything else, so friends.js can give them.

   You learn a recipe once you have had every one of its ingredients. Cooking takes the ingredients from ECO().inv and
   puts one dish there. A dish feeds your companion for a few days (or the farm animals), which saves carrots. It never
   makes carrots.

   ===================== API (window.POCO_KITCHEN) =====================
     POCO_KITCHEN.page()            -> opens the kitchen page (the stove and counter in the house, and the shop pages)
     POCO_KITCHEN.album()           -> the cookbook as HTML, for the Album page
     POCO_KITCHEN.recipes()         -> [{ id, name, en, es, recipe, feeds, farmFeed, known, cooked, ready, owned }]
                                       id is the dish item id ("dish_salsa"), name is the plain name ("salsa")
     POCO_KITCHEN.cook(dishId)      -> true when cooked (saves, fires onChange, counts for missions)
     POCO_KITCHEN.share(dishId)     -> days the active companion was fed (0 when it can't eat it now)
     POCO_KITCHEN.feedFarm(dishId)  -> portions given to the farm animals (0 when there are none)
     POCO_KITCHEN.gave(dishId)      -> friends.js calls it after a dish was sent as a gift (fires onChange)
     POCO_KITCHEN.onChange(fn)      -> unsubscribe function. fn({ type: "cook"|"eat"|"feed"|"gift"|"learn", id, dish })
                                       id: "salsa", dish: "dish_salsa"
     POCO_KITCHEN.jobCook(eco, date)-> the companion cook's day (jobs.js): cooks one known recipe that has its
                                       ingredients, { id, en, es } of the dish, or null. Changes eco; the caller saves.
     POCO_KITCHEN.canCook(eco)      -> true when a known recipe can be cooked now (missions)
     POCO_KITCHEN.core              -> plain functions on an eco object and a date (kitchen_test.js) */
(function (root) {
  "use strict";
  const MAX_DAYS = 7; // a companion's plate never holds more than a week
  const DISHES = () => ((root.ISLAND_CATALOG || {}).items || []).filter((it) => it.cat === "dish");
  const dish = (id) => DISHES().find((d) => d.id === id || d.id === "dish_" + id) || null;
  const bare = (id) => String(id).replace(/^dish_/, "");
  const H = () => root.POCO_HUNGER;
  const dnum = (k) => Math.round(Date.parse(k + "T00:00:00Z") / 86400000);

  /* ---------------- core: plain functions on an eco object (no DOM) ---------------- */
  function state(e) {
    e.inv ||= {};
    const k = e.kitchen ||= { seen: {}, known: [], cooked: {} };
    k.seen ||= {}; k.known ||= []; k.cooked ||= {};
    return k;
  }
  // Note every ingredient you have now, and learn each recipe whose ingredients you have all had. Returns the new ones.
  function learn(e) {
    const k = state(e), fresh = [];
    for (const d of DISHES()) for (const id of Object.keys(d.recipe)) if (e.inv[id] > 0) k.seen[id] = 1;
    for (const d of DISHES()) {
      if (k.known.includes(d.id) || !Object.keys(d.recipe).every((id) => k.seen[id])) continue;
      k.known.push(d.id);
      fresh.push(d.id);
    }
    return fresh;
  }
  const missing = (e, d) => Object.entries(d.recipe).filter(([id, n]) => (e.inv[id] || 0) < n).map(([id]) => id);
  const full = (e, d) => (e.inv[d.id] || 0) >= (d.max || 20);
  // Why a dish can't be cooked now: "unknown" | "missing" | "full", or "" when it can.
  function why(e, id) {
    const d = dish(id), k = state(e);
    if (!d || !k.known.includes(d.id)) return "unknown";
    if (missing(e, d).length) return "missing";
    return full(e, d) ? "full" : "";
  }
  function cook(e, id, date) {
    const d = dish(id);
    learn(e);
    if (!d || why(e, d.id)) return false;
    for (const [ing, n] of Object.entries(d.recipe)) { e.inv[ing] -= n; if (!e.inv[ing]) delete e.inv[ing]; }
    e.inv[d.id] = (e.inv[d.id] || 0) + 1;
    const k = state(e);
    k.cooked[d.id] = (k.cooked[d.id] || 0) + 1;
    k.last = { date, id: d.id };
    if (k.cooked[d.id] === 1) e.diary?.push({ id: d.id, date, en: `We cooked ${d.en.toLowerCase()} for the first time.`, es: `Cocinamos ${d.es.toLowerCase()} por primera vez.` });
    return true;
  }
  const take = (e, d) => { if (!--e.inv[d.id]) delete e.inv[d.id]; };
  // How many days a dish would feed the active companion now (0: it can't).
  function plate(e, id, date) {
    const d = dish(id), P = e.pets, pet = P && P.owned && P.owned.find((p) => p.id === P.active);
    if (!d || !d.feeds || !(e.inv[d.id] > 0) || !pet || !H() || !root.POCO_PETS) return 0;
    const st = root.POCO_PETS.mood(pet, date);
    if (st.dead) return 0;
    return Math.max(0, Math.min(d.feeds, MAX_DAYS - st.reserve + (st.missed ? 1 : 0)));
  }
  // Share a dish with the active companion: the same as that many meals, without spending carrots.
  function share(e, id, date) {
    const d = dish(id), days = plate(e, id, date);
    if (!days) return 0;
    const pet = e.pets.owned.find((p) => p.id === e.pets.active), st = root.POCO_PETS.mood(pet, date);
    pet.through = H().add(st.missed ? date : pet.through, days - (st.missed ? 1 : 0));
    take(e, d);
    if (pet.lastMeal !== date) {
      pet.lastMeal = date;
      e.diary?.push({ id: pet.id, pet: pet.id, date, en: `We shared ${d.en.toLowerCase()}. I'm full for ${days === 1 ? "a day" : days + " days"}!`,
        es: `Compartimos ${d.es.toLowerCase()}. ¡Estoy lleno para ${days === 1 ? "un día" : days + " días"}!` });
    }
    return days;
  }
  const herd = (e) => Object.entries((e.farm || {}).pens || {}).filter(([, p]) => p.animals && p.animals.length);
  // Farm dishes go into the feed bag and straight into the troughs that need it.
  function feedFarm(e, id) {
    const d = dish(id), F = root.POCO_FARM;
    if (!d || !d.farmFeed || !(e.inv[d.id] > 0) || !F || !herd(e).length) return 0;
    take(e, d);
    e.farm.feed = (e.farm.feed || 0) + d.farmFeed;
    for (const [pen] of herd(e)) F.fill(e, pen);
    return d.farmFeed;
  }
  // The companion cook: the known recipe cooked least so far, among those with everything ready.
  function jobCook(e, date) {
    learn(e);
    const k = state(e);
    const ready = DISHES().filter((d) => k.known.includes(d.id) && !why(e, d.id))
      .sort((a, b) => (k.cooked[a.id] || 0) - (k.cooked[b.id] || 0));
    const d = ready[0];
    return d && cook(e, d.id, date) ? { id: d.id, en: d.en, es: d.es } : null;
  }
  // Read-only: a recipe already known can be cooked now.
  const canCook = (e) => { const known = (e.kitchen && e.kitchen.known) || []; return DISHES().some((d) => known.includes(d.id) && !missing(e, d).length && !full(e, d)); };
  function list(e, date) {
    const k = state(e);
    return DISHES().map((d) => ({ id: d.id, name: bare(d.id), en: d.en, es: d.es, recipe: d.recipe, feeds: d.feeds, farmFeed: d.farmFeed || 0,
      known: k.known.includes(d.id), cooked: k.cooked[d.id] || 0, ready: !why(e, d.id), owned: e.inv[d.id] || 0, plate: date ? plate(e, d.id, date) : 0 }));
  }
  const core = { state, learn, why, cook, plate, share, feedFarm, jobCook, canCook, list, missing, MAX_DAYS, dnum };

  /* ---------------- the page (browser only) ---------------- */
  const listeners = new Set();
  function fire(type, id) {
    const ev = { type, id: bare(id), dish: "dish_" + bare(id) };
    for (const fn of [...listeners]) { try { fn(ev); } catch (err) { console.error("kitchen", err); } }
  }
  const app = () => root.POCO_APP;
  const ECO = () => app().ECO();
  const today = () => app().today();
  const bi = (en, es) => app().bi(en, es);
  const esc = (s) => app().esc(s);
  const item = (id) => ((root.ISLAND_CATALOG || {}).items || []).find((it) => it.id === id);
  const label = (it) => (it.en === it.es ? esc(it.en) : bi(esc(it.en), esc(it.es)));
  const thumb = (id, cls = "") => `<img class="shop-thumb ${cls}" src="art/items/${id}.png" alt="" onerror="this.style.visibility='hidden'">`;
  // Where a missing ingredient comes from: a farm, or the animals. { en, es } or null.
  const farmOf = (id) => {
    const p = item(id);
    if (p && p.farm) return ((root.ISLAND_CATALOG || {}).farms || []).find((x) => x.key === p.farm) || null;
    return p && p.cat === "basket" ? { key: "animals", en: "the farm animals", es: "los animales de la granja" } : null;
  };
  function save() { app().save(); }
  function note(kind) { try { root.MISSIONS?.note?.(kind); } catch (err) { /* missions optional */ } }
  function learnNow() {
    const fresh = learn(ECO());
    if (!fresh.length) return;
    save();
    const d = dish(fresh[0]);
    app().toast(fresh.length > 1 ? bi(`${fresh.length} new recipes in your cookbook`, `${fresh.length} recetas nuevas en tu recetario`)
      : bi(`New recipe: ${esc(d.en)}`, `Receta nueva: ${esc(d.es)}`));
    fresh.forEach((id) => fire("learn", id));
  }
  function cookNow(id) {
    if (!cook(ECO(), id, today())) return false;
    save(); fire("cook", id); note("cook");
    return true;
  }
  function shareNow(id) {
    const n = share(ECO(), id, today());
    if (n) { save(); fire("eat", id); }
    return n;
  }
  function feedNow(id) {
    const n = feedFarm(ECO(), id);
    if (n) { save(); fire("feed", id); }
    return n;
  }
  function petName(e) {
    const t = root.POCO_PETS?.types?.get(e.pets?.active);
    return t ? label(t) : bi("your companion", "tu compañero");
  }
  function effect(d) {
    const out = [];
    if (d.feeds) out.push(bi(`Feeds your companion ${d.feeds === 1 ? "1 day" : d.feeds + " days"}`, `Alimenta a tu compañero ${d.feeds === 1 ? "1 día" : d.feeds + " días"}`));
    if (d.farmFeed) out.push(bi(`${d.farmFeed} portions for the farm animals`, `${d.farmFeed} porciones para los animales`));
    if (!d.feeds && !d.farmFeed) out.push(bi("A lovely gift for a friend", "Un lindo regalo para una amistad"));
    return out.join(" · ");
  }
  function chips(e, d) {
    return `<ul class="kit-needs">${Object.entries(d.recipe).map(([id, n]) => {
      const have = e.inv[id] || 0, it = item(id) || { en: id, es: id };
      return `<li class="${have >= n ? "ok" : "short"}">${thumb(id)}<span>${label(it)}</span><b>${Math.min(have, n)}/${n}</b></li>`;
    }).join("")}</ul>`;
  }
  function recipeCard(e, d) {
    const reason = why(e, d.id);
    const note = reason === "full" ? bi("Your shelf is full", "Tu repisa está llena") : reason === "missing" ? bi("Missing ingredients", "Faltan ingredientes") : "";
    return `<article class="card kit-recipe${reason ? "" : " kit-ready"}" data-dish="${d.id}">
      <div class="kit-head">${thumb(d.id)}<div><h3>${label(d)}</h3><div class="small">${effect(d)}</div></div></div>
      ${chips(e, d)}
      <button class="shop-action" data-act="cook" data-id="${d.id}" ${reason ? "disabled" : ""}>${reason ? note : bi("Cook", "Cocinar")}</button>
    </article>`;
  }
  function dishCard(e, d) {
    const n = e.inv[d.id], days = plate(e, d.id, today()), animals = herd(e).length;
    return `<article class="card shop-card kit-dish" data-dish="${d.id}">
      <div class="shop-picture">${thumb(d.id)}</div><h3>${label(d)}</h3>
      <div class="small">${bi(`You have ${n}`, `Tienes ${n}`)}</div>
      ${d.feeds ? `<button class="shop-action" data-act="share" data-id="${d.id}" ${days ? "" : "disabled"}>${days ? bi(`Share with ${petName(e)}`, `Compartir con ${petName(e)}`) : bi("Your companion is full", "Tu compañero está lleno")}</button>` : ""}
      ${d.farmFeed ? `<button class="shop-action" data-act="feedfarm" data-id="${d.id}" ${animals ? "" : "disabled"}>${animals ? bi("Feed the farm animals", "Dar a los animales") : bi("No farm animals yet", "Aún no hay animales")}</button>` : ""}
      ${root.POCO_FRIENDS ? `<button class="shop-action alt" data-act="givefriend">${bi("Give to a friend", "Regalar a una amistad")}</button>` : ""}
    </article>`;
  }
  // The cookbook: every dish, in color once known, with how often it was cooked.
  function album() {
    const e = ECO(), k = state(e), all = DISHES();
    const tiles = all.map((d) => {
      const known = k.known.includes(d.id), n = k.cooked[d.id] || 0;
      const from = [...new Map(Object.keys(d.recipe).filter((id) => !k.seen[id]).map(farmOf).filter(Boolean).map((f) => [f.key, f])).values()];
      return `<article class="card shop-card kit-page${known ? "" : " kit-unknown"}">
        <div class="shop-picture">${thumb(d.id, known ? "" : "kit-shadow")}</div>
        <h3>${known ? label(d) : "?"}</h3>
        <div class="small">${known ? (n ? bi(`Cooked ${n}`, `Cocinado ${n}`) : bi("Not cooked yet", "Aún sin cocinar"))
          : from.length ? bi(`Needs something from ${from.map((f) => esc(f.en)).join(", ")}`, `Necesita algo de: ${from.map((f) => esc(f.es)).join(", ")}`)
            : bi("Open the kitchen to learn it", "Abre la cocina para aprenderla")}</div>
      </article>`;
    }).join("");
    return `<section class="kit-book"><h2>${bi("Cookbook", "Recetario")} <small>${k.known.length}/${all.length}</small></h2><div class="shop-grid">${tiles}</div></section>`;
  }
  function page() {
    const S = root.POCO_SHOP;
    learnNow();
    const draw = () => {
      const e = ECO(), k = state(e), known = DISHES().filter((d) => k.known.includes(d.id));
      known.sort((a, b) => Number(!!why(e, a.id)) - Number(!!why(e, b.id)));
      const mine = DISHES().filter((d) => e.inv[d.id] > 0);
      return `<p class="card farm-guide kit-guide">${bi("Cook with what you grow. A dish feeds your companion for a few days, so you spend fewer carrots. Friends love dishes as gifts.",
        "Cocina con lo que cosechas. Un platillo alimenta a tu compañero unos días y así gastas menos zanahorias. A tus amistades les encanta recibirlos de regalo.")}</p>
        ${mine.length ? `<h2>${bi("My dishes", "Mis platillos")}</h2><div class="shop-grid kit-dishes">${mine.map((d) => dishCard(e, d)).join("")}</div>` : ""}
        <h2>${bi("Recipes", "Recetas")}</h2>
        ${known.length ? `<div class="kit-recipes">${known.map((d) => recipeCard(e, d)).join("")}</div>`
          : `<p class="card center">${bi("Harvest on your farms to learn your first recipe.", "Cosecha en tus granjas para aprender tu primera receta.")}</p>`}
        ${album()}`;
    };
    const redraw = (focus) => {
      const box = document.querySelector(".kit-body");
      if (!box) return;
      box.innerHTML = draw();
      const balance = document.querySelector(".shop-balance b");
      if (balance) balance.textContent = ECO().carrots;
      if (focus) (box.querySelector(focus) || box.querySelector("button:not([disabled])"))?.focus({ preventScroll: true });
    };
    const actions = {
      cook: (b) => {
        const id = b.dataset.id, d = dish(id);
        if (cookNow(id)) app().toast(bi(`You cooked ${esc(d.en.toLowerCase())}`, `Cocinaste ${esc(d.es.toLowerCase())}`));
        redraw(`[data-act="cook"][data-id="${id}"]`);
      },
      share: (b) => {
        const id = b.dataset.id, n = shareNow(id);
        if (n) app().toast(bi(`Yum! Fed for ${n === 1 ? "1 day" : n + " days"}`, `¡Qué rico! Comida para ${n === 1 ? "1 día" : n + " días"}`));
        redraw(`[data-act="share"][data-id="${id}"]`);
      },
      feedfarm: (b) => {
        const id = b.dataset.id, n = feedNow(id);
        if (n) app().toast(bi(`${n} portions for the farm animals`, `${n} porciones para los animales`));
        redraw(`[data-act="feedfarm"][data-id="${id}"]`);
      },
      givefriend: () => root.POCO_FRIENDS?.page()
    };
    const body = `<div class="kit-body">${draw()}</div>`;
    if (S && S.open) S.open("kitchen", body, actions);
    else {
      app().setAct({ island: () => app().island({ home: true }), ...actions });
      app().show(`<main class="shop kitchen"><button class="shop-back" data-act="island">‹ ${bi("Back to my island", "Volver a mi isla")}</button>
        <h1>${bi("Kitchen", "Cocina")}</h1>${body}</main>`, "shop");
    }
  }

  const API = {
    page, album, core,
    recipes: () => list(ECO(), today()),
    cook: cookNow, share: shareNow, feedFarm: feedNow,
    gave: (id) => { if (dish(id)) fire("gift", id); },
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    jobCook: (e, date) => { const d = jobCook(e, date); if (d) fire("cook", d.id); return d; },
    canCook
  };
  if (typeof module !== "undefined") module.exports = API;
  else root.POCO_KITCHEN = API;
  // Learn from every harvest, so a new recipe is waiting when you walk into the kitchen.
  if (root.POCO_CROPS?.onChange) root.POCO_CROPS.onChange((ev) => { if (ev.type === "harvest" && root.POCO_APP?.S?.eco) learnNow(); });
})(globalThis);
