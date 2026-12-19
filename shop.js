/* Personal island pages. The app owns navigation, state and persistence. */
(function () {
  "use strict";
  const app = window.POCO_APP, { bi, esc, carrot, ECO } = app;
  const care = window.POCO_PETS;
  const { cats, items } = window.ISLAND_CATALOG;
  const item = (id) => items.find((it) => it.id === id);
  const name = (it) => bi(esc(it.en), esc(it.es));
  const thumb = (id) => `<img class="shop-thumb" src="art/items/${id}.png" alt="" onerror="this.style.visibility='hidden'">`;
  const empty = (en, es) => `<p class="card center">${bi(en, es)}</p>`;
  const pages = {
    page: ["Shop", "Tienda"], pets: ["My companions", "Mis compañeros"], wardrobe: ["Wardrobe", "Ropero"], bag: ["My things", "Mis cosas"],
    diary: ["Diary", "Diario"], album: ["Album", "Álbum"]
  };

  function open(view, content, actions) {
    const nav = Object.keys(pages).filter((k) => k !== view).map((k) =>
      `<button data-act="section" data-page="${k}">${bi(...pages[k])}</button>`).join("");
    app.setAct({
      island: () => app.island({ home: true }),
      section: (b) => window.POCO_SHOP[b.dataset.page](),
      ...actions
    });
    app.show(`<main class="shop">
      <button class="shop-back" data-act="island">‹ ${bi("Back to my island", "Volver a mi isla")}</button>
      <header class="shop-sign">
        <img src="art/cozy/bunny-happy.png" alt="">
        <h1>${bi(...pages[view])}</h1>
        <div class="shop-balance" aria-label="${bi("Carrots", "Zanahorias")}">${carrot}<b>${ECO().carrots}</b></div>
      </header>
      <nav class="shop-nav">${nav}</nav>
      ${content}
    </main>`, "shop");
  }

  function unavailable(it, e) {
    if (it.meal && care.find(e, it.id)) return bi("At home", "En casa");
    if (it.capacity && care.capacity(e) >= it.capacity) return bi("Owned", "Ya lo tienes");
    if (it.cat === "land") {
      if (e.land.size >= it.size) return bi("Owned", "Ya lo tienes");
      if (e.land.size < it.size - 1) return bi(`Get size ${it.size - 1} first`, `Compra el tamaño ${it.size - 1} primero`);
    }
    if (it.needs && !e.inv[it.needs]) return bi("Get a coop first", "Compra el gallinero primero");
    if (it.id === "egg" && e.coop.chickens.length + e.coop.eggs.length >= it.max) return bi("Coop full", "Gallinero lleno");
    if ((e.inv[it.id] || 0) >= (it.max || 1)) {
      return it.max > 1 ? bi("Limit reached", "Límite alcanzado") : bi("Owned", "Ya lo tienes");
    }
    const n = it.price - e.carrots;
    return n > 0 ? bi(`Need ${n} more`, `Te faltan ${n}`) : "";
  }

  function page() {
    let category = "cozy";
    const tabs = cats.map((c) => `<button data-act="category" data-cat="${c.id}" aria-pressed="${c.id === category}">${name(c)}</button>`).join("");
    function cards(bought) {
      const e = ECO();
      return (category === "companions" ? careHelp() : "") + items.filter((it) => it.cat === category).map((it) => {
        const reason = unavailable(it, e);
        return `<article class="card shop-card${bought === it.id ? " shop-bought" : ""}">
          <div class="shop-picture">${thumb(it.id)}${e.inv[it.id] ? `<b>×${e.inv[it.id]}</b>` : ""}</div>
          <h3>${name(it)}</h3>
          ${it.meal ? `<div class="small">${daily(it)}</div>` : ""}
          <div class="shop-price">${carrot}${it.price}</div>
          <button class="shop-action" data-act="buy" data-id="${it.id}" ${reason ? "disabled" : ""}>${reason || bi("Buy", "Comprar")}</button>
        </article>`;
      }).join("");
    }
    open("page", `<div class="shop-cats">${tabs}</div><div class="shop-grid">${cards()}</div>`, {
      category(b) {
        category = b.dataset.cat;
        document.querySelectorAll(".shop-cats button").forEach((tab) => tab.setAttribute("aria-pressed", tab === b));
        document.querySelector(".shop-grid").innerHTML = cards();
      },
      buy(b) {
        const it = item(b.dataset.id), e = ECO();
        if (!it || it.cat !== category || unavailable(it, e)) return;
        if (it.meal) {
          if (!care.adopt(e, it.id, app.today())) return;
        } else {
          e.carrots -= it.price;
          e.inv[it.id] = (e.inv[it.id] || 0) + 1;
        }
        if (it.id === "egg") e.coop.eggs.push({ laid: app.today(), color: "white" });
        if (it.cat === "land") e.land.size = it.size;
        app.save();
        document.querySelector(".shop-balance b").textContent = e.carrots;
        document.querySelector(".shop-grid").innerHTML = cards(it.id);
        app.toast((it.meal ? bi("Welcome home!", "¡Te damos la bienvenida!") : bi("You got a new item!", "¡Tienes algo nuevo!")) + `<br><b>${name(it)}</b>`);
      }
    });
  }

  const daily = it => bi(`${it.meal} carrots a day`, `${it.meal} zanahorias al día`);
  function careHelp() {
    return `<aside class="card pet-help">${bi(
      "Each companion arrives fed. Feed every companion daily, even while it rests. After three days without food, it will die.",
      "Cada compañero llega alimentado. Dale de comer a cada uno a diario, aunque descanse. Tras tres días sin comer, morirá.")}
      <p>${bi("One bowl unlocks storage for everyone. Fill each bowl separately in My companions.",
        "Un tazón habilita reservas para todos. Llena cada tazón por separado en Mis compañeros.")}</p></aside>`;
  }

  function pets() {
    const e = ECO(), today = app.today(), cap = care.capacity(e);
    const cards = e.pets.owned.map(pet => {
      const { id } = pet, type = care.types.get(id), active = e.pets.active === id;
      const { missed, reserve, warning } = care.mood(pet, today);
      const status = warning ? bi("Very hungry! Feed today", "¡Mucha hambre! Dale de comer hoy")
        : missed ? bi("Hungry", "Tiene hambre") : bi("Fed today", "Ya comió hoy");
      const space = cap - reserve + (missed ? 1 : 0);
      const meal = (label, n) => `<button class="shop-action" data-act="feed" data-id="${id}" data-meals="${n}"
        ${e.carrots < n * type.meal ? "disabled" : ""}>${label} · ${carrot}${n * type.meal}</button>`;
      return `<article class="card shop-card pet-card" data-pet="${id}">
        <div class="shop-picture">${thumb(id)}</div>
        <h3>${name(type)}</h3><strong class="${missed ? "pet-low" : ""}">${status}</strong>
        <span class="small">${daily(type)}</span>
        ${cap ? `<div class="pet-stock">${thumb(cap === 7 ? "bigbowl" : "bowl")} ${bi("Days stored", "Días de reserva")} <b>${reserve}/${cap}</b></div>` : ""}
        ${space ? meal(missed ? bi("Feed", "Dar de comer") : bi("Store 1 day", "Guardar 1 día"), 1) : ""}
        ${space > 1 ? meal(bi("Fill bowl", "Llenar tazón"), space) : ""}
        <button class="shop-action pet-select" data-act="selectPet" data-id="${id}" ${active ? "disabled" : ""}>
          ${active ? bi("Active", "Activo") : bi("Follow me", "Sígueme")}</button>
      </article>`;
    }).join("");
    const update = (b, action) => {
      const y = scrollY;
      if (action(ECO(), b.dataset.id)) app.save();
      pets();
      window.scrollTo(0, y);
    };
    open("pets", `<div class="shop-grid">${cards}${careHelp()}</div>`, {
      selectPet: b => update(b, care.select),
      feed: b => update(b, (eco, id) => care.feed(eco, id, app.today(), Number(b.dataset.meals)))
    });
  }

  const slots = {
    head: ["Head", "Cabeza"], face: ["Face", "Cara"], back: ["Back", "Espalda"],
    dress: ["Dress", "Vestido"], scarf: ["Scarf", "Bufanda"]
  };
  function wardrobe() {
    const e = ECO();
    function outfit(who) {
      const wearing = e.wear[who];
      const title = who === "player" ? bi("My outfit", "Mi atuendo") : name(care.types.get(e.pets.active));
      const options = items.filter((it) => it.who === who && e.inv[it.id]);
      const preview = ["head", "face", "back", who === "player" ? "dress" : "scarf"].map((slot) => {
        const it = item(wearing[slot]);
        return `<div><div class="shop-slot"${it ? ` title="${name(it)}"` : ""}>${it ? thumb(it.id) : ""}</div>${bi(...slots[slot])}</div>`;
      }).join("");
      const choices = options.map((it) => {
        const on = wearing[it.slot] === it.id;
        return `<button class="shop-choice" data-act="wear" data-id="${it.id}" aria-pressed="${on}">
          ${thumb(it.id)}<span>${name(it)}</span><b>${on ? bi("Take off", "Quitar") : bi("Wear", "Poner")}</b></button>`;
      }).join("");
      return `<section class="card shop-outfit"><h2>${title}</h2><div class="shop-preview">${preview}</div>
        ${choices || `<div class="center small">${bi("Find clothes in the shop", "Busca ropa en la tienda")}</div>`}</section>`;
    }
    open("wardrobe", outfit("player") + outfit("pet"), {
      wear(b) {
        const it = item(b.dataset.id);
        if (!it || !it.slot || !e.inv[it.id]) return;
        const wearing = e.wear[it.who];
        wearing[it.slot] = wearing[it.slot] === it.id ? null : it.id;
        app.save();
        b.closest(".shop-outfit").outerHTML = outfit(it.who);
        document.querySelector(`.shop-choice[data-id="${it.id}"]`).focus({ preventScroll: true });
      }
    });
  }

  function bag() {
    const e = ECO();
    const cards = items.filter((it) => e.inv[it.id]).map((it) => {
      const n = e.inv[it.id], indoor = it.cat === "home";
      const placed = it.finish ? Number(e[it.finish] === it.id) : (indoor ? e.indoor : e.placed).filter(p => p.id === it.id).length;
      const placeable = !it.noPlace && !it.slot;
      return `<article class="card shop-card">
        <div class="shop-picture">${thumb(it.id)}</div><h3>${name(it)}</h3>
        <div class="small">${bi(`Owned ${n}`, `Tienes ${n}`)}</div>
        ${placeable ? `<div class="small">${bi(`Placed ${placed}`, `Colocados: ${placed}`)}</div>
          <button class="shop-action" data-act="place" data-id="${it.id}" ${placed >= n ? "disabled" : ""}>${indoor ? bi("Place in my house", "Poner en mi casa") : bi("Place on the island", "Poner en la isla")}</button>` : ""}
        ${it.slot ? `<button class="shop-action" data-act="section" data-page="wardrobe">${bi(...pages.wardrobe)}</button>` : ""}
      </article>`;
    }).join("");
    open("bag", cards ? `<div class="shop-grid">${cards}</div>` : empty("Your bag is empty", "Tu bolsa está vacía"), {
      place: (b) => app.island({ home: true, place: b.dataset.id })
    });
  }

  function diary() {
    const entries = ECO().diary.slice().reverse().sort((a, b) => b.date.localeCompare(a.date));
    open("diary", entries.map((entry) => {
      const it = care.types.get(entry.id) || item(entry.id);
      const author = care.types.get(entry.pet);
      return `<article class="card shop-entry">${it ? thumb(it.id) : ""}
        <div>${author ? `<b>${name(author)}</b> · ` : ""}<time>${esc(entry.date)}</time><div>${name(entry)}</div></div></article>`;
    }).join("") || empty("Your companion’s adventures will appear here", "Aquí verás las aventuras de tu compañero"));
  }

  // Shared with the fishing game. Weight controls how often each species bites.
  const fish = [
    { id: "goby", en: "Pebble goby", es: "Gobio piedrita", rarity: "common", weight: 20 },
    { id: "sardine", en: "Silver sardine", es: "Sardina plateada", rarity: "common", weight: 20 },
    { id: "minnow", en: "Mint minnow", es: "Charal de menta", rarity: "common", weight: 20 },
    { id: "clownfish", en: "Clownfish", es: "Pez payaso", rarity: "uncommon", weight: 10 },
    { id: "puffer", en: "Pufferfish", es: "Pez globo", rarity: "uncommon", weight: 10 },
    { id: "parrotfish", en: "Parrotfish", es: "Pez loro", rarity: "uncommon", weight: 10 },
    { id: "angel", en: "Sunset angelfish", es: "Pez ángel del atardecer", rarity: "rare", weight: 3 },
    { id: "tuna", en: "Starry tuna", es: "Atún estrellado", rarity: "rare", weight: 3 },
    { id: "koi", en: "Cherry koi", es: "Koi cereza", rarity: "rare", weight: 3 },
    { id: "moonfish", en: "Golden moonfish", es: "Pez luna dorado", rarity: "legendary", weight: 1 }
  ];
  const rarity = { common: ["Common", "Común"], uncommon: ["Uncommon", "Poco común"], rare: ["Rare", "Raro"], legendary: ["Legendary", "Legendario"] };
  const chickens = { white: ["White chicken", "Gallina blanca"], brown: ["Brown chicken", "Gallina café"], gold: ["Golden chicken", "Gallina dorada"] };

  function album() {
    const e = ECO(), flock = e.coop.chickens;
    const caught = fish.filter((f) => e.fish[f.id]).length;
    const missing = `<div class="shop-missing" aria-label="${bi("Not found yet", "Aún por descubrir")}">?</div>`;
    const species = fish.map((f) => {
      const n = e.fish[f.id];
      if (!n) return missing;
      return `<article class="card shop-card"><svg class="shop-fish ${f.rarity}" viewBox="0 0 64 44" aria-hidden="true">
        <path fill="currentColor" d="M20 10Q38 1 49 19L60 10Q64 21 60 34L49 25Q28 49 3 23Q6 15 20 10Z"/>
        <path d="M24 12Q33 22 24 32M34 11Q43 21 34 32" stroke="white" stroke-width="5" fill="none" opacity=".7"/>
        <circle cx="15" cy="20" r="3" fill="#5a3a40"/></svg>
        <h3>${name(f)} ×${n}</h3><span class="small">${bi(...rarity[f.rarity])}</span></article>`;
    }).join("");
    const birds = Array.from({ length: 6 }, (_, i) => {
      const bird = flock[i];
      return bird ? `<article class="card shop-card">${thumb("chicken")}<h3>${bi(...chickens[bird.color])}</h3>
        <time>${esc(bird.born)}</time></article>` : missing;
    }).join("");
    open("album", `<h2>${bi("Fish", "Peces")} <small>${caught}/${fish.length}</small></h2><div class="shop-grid">${species}</div>
      <h2>${bi("Chickens", "Gallinas")} <small>${flock.length}/6</small></h2><div class="shop-grid">${birds}</div>`);
  }

  window.POCO_SHOP = { page, pets, wardrobe, bag, diary, album, fish };
})();
