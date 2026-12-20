/* Kitchen: recipes from produce, cooking, dishes. */
(function (root) {
  "use strict";
  const MAX_DAYS = 7, { dnum } = globalThis.POCO_UTIL || require("./util.js");
  const DISHES = () => ((root.ISLAND_CATALOG || {}).items || []).filter((it) => it.cat === "dish");
  const dish = (id) => DISHES().find((d) => d.id === id || d.id === "dish_" + id) || null;
  const bare = (id) => String(id).replace(/^dish_/, "");
  const H = () => root.POCO_HUNGER;

  function state(e) {
    e.inv ||= {};
    const k = e.kitchen ||= { seen: {}, known: [], cooked: {} };
    k.seen ||= {}; k.known ||= []; k.cooked ||= {};
    return k;
  }

  function learn(e) {
    const k = state(e);
    for (const d of DISHES()) for (const id in d.recipe) if (e.inv[id] > 0) k.seen[id] = 1;
    const fresh = DISHES().filter((d) => !k.known.includes(d.id) && Object.keys(d.recipe).every((id) => k.seen[id])).map((d) => d.id);
    k.known.push(...fresh);
    return fresh;
  }
  const missing = (e, d) => Object.entries(d.recipe).filter(([id, n]) => (e.inv[id] || 0) < n).map(([id]) => id);
  const full = (e, d) => (e.inv[d.id] || 0) >= (d.max || 20);

  function why(e, id) {
    const d = dish(id);
    return !d || !state(e).known.includes(d.id) ? "unknown" : missing(e, d).length ? "missing" : full(e, d) ? "full" : "";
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

  function plate(e, id, date) {
    const d = dish(id), P = e.pets, pet = P && P.owned && P.owned.find((p) => p.id === P.active);
    if (!d || !d.feeds || !(e.inv[d.id] > 0) || !pet || !H() || !root.POCO_PETS) return 0;
    const st = root.POCO_PETS.mood(pet, date);
    if (st.dead) return 0;
    return Math.max(0, Math.min(d.feeds, MAX_DAYS - st.reserve + (st.missed ? 1 : 0)));
  }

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
  const herd = (e) => Object.entries(e.farm?.pens || {}).filter(([, p]) => p.animals?.length);

  function feedFarm(e, id) {
    const d = dish(id), F = root.POCO_FARM;
    if (!d || !d.farmFeed || !(e.inv[d.id] > 0) || !F || !herd(e).length) return 0;
    take(e, d);
    e.farm.feed = (e.farm.feed || 0) + d.farmFeed;
    for (const [pen] of herd(e)) F.fill(e, pen);
    return d.farmFeed;
  }

  function jobCook(e, date) {
    learn(e);
    const k = state(e), d = DISHES().filter((d) => !why(e, d.id)).sort((a, b) => (k.cooked[a.id] || 0) - (k.cooked[b.id] || 0))[0];
    return d && cook(e, d.id, date) ? { id: d.id, en: d.en, es: d.es } : null;
  }

  const canCook = (e) => { const known = e.kitchen?.known || []; return DISHES().some((d) => known.includes(d.id) && !missing(e, d).length && !full(e, d)); };
  function list(e, date) {
    const k = state(e);
    return DISHES().map((d) => ({ id: d.id, name: bare(d.id), en: d.en, es: d.es, recipe: d.recipe, feeds: d.feeds, farmFeed: d.farmFeed || 0,
      known: k.known.includes(d.id), cooked: k.cooked[d.id] || 0, ready: !why(e, d.id), owned: e.inv[d.id] || 0, plate: date ? plate(e, d.id, date) : 0 }));
  }
  const core = { state, learn, why, cook, plate, share, feedFarm, jobCook, canCook, list, missing, MAX_DAYS, dnum };

  const listeners = new Set();
  function fire(type, id) {
    const ev = { type, id: bare(id), dish: "dish_" + bare(id) };
    for (const fn of [...listeners]) { try { fn(ev); } catch (err) { console.error("kitchen", err); } }
  }
  const app = () => root.POCO_APP, ECO = () => app().ECO(), today = () => app().today();
  const bi = (en, es) => app().bi(en, es), esc = (s) => app().esc(s);
  const dd = (n) => [n === 1 ? "1 day" : n + " days", n === 1 ? "1 día" : n + " días"];
  const item = (id) => (root.ISLAND_CATALOG?.items || []).find((it) => it.id === id);
  const label = (it) => (it.en === it.es ? esc(it.en) : bi(esc(it.en), esc(it.es)));
  const thumb = (id, cls = "") => `<img class="shop-thumb ${cls}" src="art/items/${id}.png" alt="" onerror="this.style.visibility='hidden'">`;

  const farmOf = (id) => {
    const p = item(id);
    return p?.farm ? (root.ISLAND_CATALOG.farms || []).find((x) => x.key === p.farm) || null
      : p?.cat === "basket" ? { key: "animals", en: "the farm animals", es: "los animales de la granja" } : null;
  };
  function learnNow() {
    const fresh = learn(ECO()), d = dish(fresh[0]);
    if (!d) return;
    app().save();
    app().toast(fresh.length > 1 ? bi(`${fresh.length} new recipes in your cookbook`, `${fresh.length} recetas nuevas en tu recetario`)
      : bi(`New recipe: ${esc(d.en)}`, `Receta nueva: ${esc(d.es)}`));
    fresh.forEach((id) => fire("learn", id));
  }
  const now = (fn, kind) => (id) => {
    const n = fn(ECO(), id, today());
    if (n) { app().save(); fire(kind, id); if (kind === "cook") try { root.MISSIONS?.note?.("cook"); } catch (err) {} }
    return n;
  };
  const cookNow = now(cook, "cook"), shareNow = now(share, "eat"), feedNow = now(feedFarm, "feed");
  // One language at a time: the name goes inside a sentence that bi() already shows in both.
  const petName = (e, es) => { const t = root.POCO_PETS?.types?.get(e.pets?.active); return t ? esc(es ? t.es : t.en) : es ? "tu compañero" : "your companion"; };
  const portions = (n) => bi(`${n} portions for the farm animals`, `${n} porciones para los animales`);
  const effect = (d) => [d.feeds && bi(`Feeds your companion ${dd(d.feeds)[0]}`, `Alimenta a tu compañero ${dd(d.feeds)[1]}`), d.farmFeed && portions(d.farmFeed)]
    .filter(Boolean).join(" · ") || bi("A lovely gift for a friend", "Un lindo regalo para una amistad");
  function recipeCard(e, d) {
    const reason = why(e, d.id);
    const note = reason === "full" ? bi("Your shelf is full", "Tu repisa está llena") : reason === "missing" ? bi("Missing ingredients", "Faltan ingredientes") : "";
    return `<article class="card kit-recipe${reason ? "" : " kit-ready"}" data-dish="${d.id}">
      <div class="kit-head">${thumb(d.id)}<div><h3>${label(d)}</h3><div class="small">${effect(d)}</div></div></div>
      <ul class="kit-needs">${Object.entries(d.recipe).map(([id, n]) => { const have = e.inv[id] || 0;
        return `<li class="${have >= n ? "ok" : "short"}">${thumb(id)}<span>${label(item(id) || { en: id, es: id })}</span><b>${Math.min(have, n)}/${n}</b></li>`; }).join("")}</ul>
      <button class="shop-action" data-act="cook" data-id="${d.id}" ${reason ? "disabled" : ""}>${reason ? note : bi("Cook", "Cocinar")}</button>
    </article>`;
  }
  function dishCard(e, d) {
    const n = e.inv[d.id], days = plate(e, d.id, today()), animals = herd(e).length;
    return `<article class="card shop-card kit-dish" data-dish="${d.id}">
      <div class="shop-picture">${thumb(d.id)}</div><h3>${label(d)}</h3>
      <div class="small">${bi(`You have ${n}`, `Tienes ${n}`)}</div>
      ${d.feeds ? `<button class="shop-action" data-act="share" data-id="${d.id}" ${days ? "" : "disabled"}>${days ? bi(`Share with ${petName(e)}`, `Compartir con ${petName(e, true)}`) : bi("Your companion is full", "Tu compañero está lleno")}</button>` : ""}
      ${d.farmFeed ? `<button class="shop-action" data-act="feedfarm" data-id="${d.id}" ${animals ? "" : "disabled"}>${animals ? bi("Feed the farm animals", "Dar a los animales") : bi("No farm animals yet", "Aún no hay animales")}</button>` : ""}
      ${root.POCO_FRIENDS ? `<button class="shop-action alt" data-act="givefriend">${bi("Give to a friend", "Regalar a una amistad")}</button>` : ""}
    </article>`;
  }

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
    learnNow();
    const draw = () => {
      const e = ECO(), k = state(e), known = DISHES().filter((d) => k.known.includes(d.id));
      known.sort((a, b) => !!why(e, a.id) - !!why(e, b.id));
      const mine = DISHES().filter((d) => e.inv[d.id] > 0);
      return `<p class="card farm-guide kit-guide">${bi("Cook what you grow: dishes feed your companion and make good gifts.", "Cocina lo que cosechas: los platillos alimentan a tu compañero y son buenos regalos.")}</p>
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
    const act = (kind, run, msg) => (b) => {
      const id = b.dataset.id, n = run(id);
      if (n) app().toast(msg(n, dish(id)));
      redraw(`[data-act="${kind}"][data-id="${id}"]`);
    };
    root.POCO_SHOP.open("kitchen", `<div class="kit-body">${draw()}</div>`, {
      cook: act("cook", cookNow, (n, d) => bi(`You cooked ${esc(d.en.toLowerCase())}`, `Cocinaste ${esc(d.es.toLowerCase())}`)),
      share: act("share", shareNow, (n) => bi(`Yum! Fed for ${dd(n)[0]}`, `¡Qué rico! Comida para ${dd(n)[1]}`)),
      feedfarm: act("feedfarm", feedNow, portions),
      givefriend: () => root.POCO_FRIENDS?.page()
    });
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

  if (root.POCO_CROPS?.onChange) root.POCO_CROPS.onChange((ev) => { if (ev.type === "harvest" && root.POCO_APP?.S?.eco) learnNow(); });
})(globalThis);
