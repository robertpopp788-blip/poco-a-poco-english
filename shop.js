/* Personal island pages. The app owns navigation, state and persistence. */
(function () {
  "use strict";
  const app = window.POCO_APP, { bi, esc, carrot, ECO } = app;
  const petCare = window.POCO_PETS;
  const { cats, items } = window.ISLAND_CATALOG;
  const item = (id) => items.find((it) => it.id === id);
  const name = (it) => it.en === it.es ? esc(it.en) : bi(esc(it.en), esc(it.es)); // "Koi", "Milpa": once
  const thumb = (id) => `<img class="shop-thumb" src="art/items/${id}.png" alt="" onerror="this.style.visibility='hidden'">`;
  const empty = (en, es) => `<p class="card center">${bi(en, es)}</p>`;
  const pages = {
    page: ["Shop", "Tienda"], pets: ["My companions", "Mis compañeros"], wardrobe: ["Wardrobe", "Ropero"], bag: ["My things", "Mis cosas"],
    farm: ["Farm", "Granja"], fields: ["Fields", "Campos"], kitchen: ["Kitchen", "Cocina"], jobs: ["Jobs", "Trabajos"], taxes: ["Taxes", "Impuestos"], diary: ["Diary", "Diario"], album: ["Album", "Álbum"]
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
      <div class="shop-links">
        <button class="shop-back" data-act="island">‹ ${bi("My island", "Mi isla")}</button>
        <details><summary>${bi("More", "Más")}</summary><nav class="shop-nav">${nav}</nav></details>
      </div>
      <header class="shop-sign">
        <img src="art/cozy/bunny-happy.png" alt="">
        <h1>${bi(...pages[view])}</h1>
        <div class="shop-balance" aria-label="${bi("Carrots", "Zanahorias")}">${carrot}<b>${ECO().carrots}</b></div>
      </header>
      ${content}
    </main>`, "shop");
  }

  function unavailable(it, e) {
    // Late taxes close the shop. Feed and feeders stay on sale: nothing dies from taxes.
    if (window.POCO_JOBS?.locked() && !it.portions && !it.days) return bi("Shop closed: pay your taxes", "Tienda cerrada: paga tus impuestos");
    if (it.meal && petCare.find(e, it.id)) return bi("At home", "En casa");
    if (it.capacity && petCare.capacity(e) >= it.capacity) return bi("Owned", "Ya lo tienes");
    if (it.cat === "land") {
      if (e.land.size >= it.size) return bi("Owned", "Ya lo tienes");
      if (e.land.size < it.size - 1) return bi(`Get size ${it.size - 1} first`, `Compra el tamaño ${it.size - 1} primero`);
    }
    if (it.needs && !e.inv[it.needs]) return bi(`Get ${item(it.needs).en} first`, `Primero compra ${item(it.needs).es}`);
    if (it.animal && F.full(e, it)) return bi("Full", "Sin espacio");
    if (it.days && !Object.keys(F.species).some(id => e.inv[id] && e.farm.pens[id].limit < it.days)) return bi("Needs an eligible pen", "Necesitas un corral compatible");
    if (!it.portions && !it.animal && (e.inv[it.id] || 0) >= (it.max || 1)) {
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
      return (category === "farm" ? `<p class="card farm-guide">${guide()}</p>` : category === "companions" ? careHelp() : "") + items.filter((it) => it.cat === category).map((it) => {
        const reason = unavailable(it, e);
        return `<article class="card shop-card${bought === it.id ? " shop-bought" : ""}">
          <div class="shop-picture">${thumb(it.id)}${e.inv[it.id] ? `<b>×${e.inv[it.id]}</b>` : ""}</div>
          <h3>${name(it)}</h3>
          ${it.meal ? `<div class="small">${daily(it)}</div>` : ""}
          <div class="shop-price">${carrot}${it.price}</div>
          <button class="shop-action" data-act="buy" data-id="${it.id}" ${reason ? "disabled" : ""}>${reason || (it.days ? bi("Choose a pen", "Elegir corral") : bi("Buy", "Comprar"))}</button>
        </article>`;
      }).join("");
    }
    open("page", `<div class="shop-strip">
      <button data-act="scrollCats" data-dir="-1" aria-label="${bi("Previous categories", "Categorías anteriores")}">‹</button>
      <select aria-label="${bi("Category", "Categoría")}">${cats.map(c =>
        `<option value="${c.id}" ${category === c.id ? "selected" : ""}>${name(c)}</option>`).join("")}</select>
      <div class="shop-cats">${tabs}</div>
      <button data-act="scrollCats" data-dir="1" aria-label="${bi("Next categories", "Categorías siguientes")}">›</button>
    </div><div class="shop-grid">${cards()}</div>`, {
      scrollCats(b) {
        const i = cats.findIndex(c => c.id === category);
        const next = cats[(i + Number(b.dataset.dir) + cats.length) % cats.length];
        document.querySelector(`[data-cat="${next.id}"]`).click();
      },
      category(b) {
        category = b.dataset.cat;
        document.querySelector(".shop-strip select").value = category;
        document.querySelectorAll(".shop-cats button").forEach((tab) => tab.setAttribute("aria-pressed", tab === b));
        b.scrollIntoView({ block: "nearest", inline: "nearest" });
        document.querySelector(".shop-grid").innerHTML = cards();
      },
      buy(b) {
        const it = item(b.dataset.id), e = ECO();
        if (!it || it.cat !== category || unavailable(it, e)) return;
        if (it.days) return farm();
        if (it.meal) {
          if (!petCare.adopt(e, it.id, app.today())) return;
        } else if (it.cat === "farm") {
          if (!F.buy(e, it)) return;
        } else {
          e.carrots -= it.price;
          e.inv[it.id] = (e.inv[it.id] || 0) + 1;
          if (it.cat === "land") e.land.size = it.size;
        }
        app.save();
        document.querySelector(".shop-balance b").textContent = e.carrots;
        document.querySelector(".shop-grid").innerHTML = cards(it.id);
        app.toast((it.meal ? bi("Welcome home!", "¡Te damos la bienvenida!") : bi("You got a new item!", "¡Tienes algo nuevo!")) + `<br><b>${name(it)}</b>`);
      }
    });
    const active = document.querySelector('.shop-cats [aria-pressed="true"]');
    if (active) active.parentElement.scrollLeft = active.offsetLeft - (active.parentElement.clientWidth - active.offsetWidth) / 2;
    document.querySelector(".shop-strip select").onchange = e => document.querySelector(`[data-cat="${e.target.value}"]`).click();
  }

  const daily = it => bi(`${it.meal} carrots a day`, `${it.meal} zanahorias al día`);
  function careHelp() {
    return `<aside class="card pet-help">${bi(
      "Each companion arrives fed. Feed them daily, even while they rest. Your free starter always stays with you. A companion you buy will pass away after three days without food.",
      "Cada compañero llega alimentado. Dales de comer a diario, aunque descansen. Tu compañero inicial siempre se queda contigo. Si un compañero que compraste pasa tres días sin comer, fallecerá.")}
      <p>${bi("One bowl unlocks storage for everyone. Fill each bowl separately in My companions.",
        "Un tazón habilita reservas para todos. Llena cada tazón por separado en Mis compañeros.")}</p></aside>`;
  }

  function pets() {
    const e = ECO(), today = app.today(), cap = petCare.capacity(e);
    const cards = e.pets.owned.map(pet => {
      const { id } = pet, type = petCare.types.get(id), active = e.pets.active === id;
      const { missed, reserve, warning } = petCare.mood(pet, today);
      const status = warning && petCare.isStarter(pet) ? petCare.starterRequest(bi)
        : warning ? bi("Very hungry! Feed today", "¡Mucha hambre! Dale de comer hoy")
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
      selectPet: b => update(b, petCare.select),
      feed: b => update(b, (eco, id) => petCare.feed(eco, id, app.today(), Number(b.dataset.meals)))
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
      const title = who === "player" ? bi("My outfit", "Mi atuendo") : name(petCare.types.get(e.pets.active));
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
    const cards = items.filter((it) => it.cat !== "basket" && it.cat !== "produce" && it.cat !== "fields" && it.cat !== "crew" && e.inv[it.id]).map((it) => {
      const n = e.inv[it.id], indoor = it.cat === "home";
      const placed = it.finish ? Number(e[it.finish] === it.id) : (indoor ? e.indoor : e.placed).filter(p => p.id === it.id).length;
      const placeable = !it.noPlace && !it.slot;
      return `<article class="card shop-card">
        <div class="shop-picture">${thumb(it.id)}</div><h3>${name(it)}</h3>
        <div class="small">${bi(`Owned ${n}`, `Tienes ${n}`)}</div>
        ${placeable ? `<div class="small">${bi(`Placed ${placed}`, `Colocados: ${placed}`)}</div>
          <button class="shop-action" data-act="place" data-id="${it.id}" ${placed >= n ? "disabled" : ""}>${indoor ? bi("Place in my house", "Poner en mi casa") : bi("Place on the island", "Poner en la isla")}</button>` : ""}
        ${it.slot ? `<button class="shop-action" data-act="section" data-page="wardrobe">${bi(...pages.wardrobe)}</button>` : ""}
        ${it.cat === "dish" ? `<button class="shop-action" data-act="section" data-page="kitchen">${bi(...pages.kitchen)}</button>` : ""}
      </article>`;
    }).join("");
    open("bag", cards ? `<div class="shop-grid">${cards}</div>` : empty("Your bag is empty", "Tu bolsa está vacía"), {
      place: (b) => app.island({ home: true, place: b.dataset.id })
    });
  }

  function diary() {
    const entries = ECO().diary.slice().reverse().sort((a, b) => b.date.localeCompare(a.date));
    open("diary", entries.map((entry) => {
      const it = petCare.types.get(entry.id) || item(entry.id);
      const author = petCare.types.get(entry.pet);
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

  function mount(f) {
    const bill = ["sail","marlin","sword"].includes(f.shape), tuna=f.shape==="tuna";
    const fin = f.shape==="sail" ? "M47 29Q48 1 56 4L103 10L110 30Z" : "M49 28L53 7L77 25L98 18L92 30Z";
    return `<svg class="sea-mount" viewBox="0 0 160 64" aria-hidden="true">
      <path fill="${f.back}" d="${fin} M117 30L147 9L136 32L148 55L117 36Z"/>
      <path fill="${f.flank}" d="M${bill?2:27} 31L34 28Q63 ${tuna?-7:6} 126 31L126 35Q63 ${tuna?72:59} 33 36Z"/>
      <path fill="${f.back}" d="M29 32Q58 ${tuna?-7:6} 126 31Q69 23 29 32Z M57 34L92 51L70 34Z"/>
      <path fill="#fff6dc" d="M34 36Q66 45 127 34Q67 ${tuna?71:59} 34 36"/>
      <circle cx="44" cy="29" r="4" fill="white"/><circle cx="43" cy="29" r="2.5" fill="#0e273b"/>
      <path stroke="#fff" opacity=".7" stroke-width="2.3" d="M64 23l2 8m7-8 2 8m7-7 2 7m7-6 2 6"/>
    </svg>`;
  }

  function trophyWall(e) {
    const log=e.offshore, records=log?.records||{}, list=window.ISLAND_CATALOG.offshore;
    const best=list.filter(f=>records[f.id]).sort((a,b)=>records[b.id].kg-records[a.id].kg)[0];
    const meals=e.inv.sea_meal||0, stars=log?.stars||0;
    const hero=best ? `${mount(best)}<strong>${name(best)} · ${records[best.id].kg} kg</strong>
      <time>${esc(records[best.id].date)}</time>` : bi("Sail on La Reina to land your first trophy.","Navega en La Reina para ganar tu primer trofeo.");
    const cards=list.map(f=>{
      const record=records[f.id];
      return `<article class="card shop-card sea-record">${record?mount(f):'<b class="sea-unknown">?</b>'}
        <h3>${name(f)}</h3><small>${bi(...rarity[f.rarity])} · ${f.min}–${f.max} kg</small>
        ${record?`<b>${record.kg} kg · ×${e.fish[f.id]}</b><small>${record.night?bi("Night","Noche"):bi("Day","Día")}</small>`:
          f.day===0?bi("Nights only","Solo de noche"):""}</article>`;
    }).join("");
    return `<section class="sea-wall"><h2>${bi("Trophy wall","Muro de trofeos")}</h2>
      <div>${hero}</div>
      <p>${stars} ${bi("release stars","estrellas por liberar")} · ${stars>=3?bi("Gold pennant","Banderín dorado"):bi("3 unlock a gold pennant","3 desbloquean un banderín dorado")}</p>
      ${meals?`<button data-act="seaMeal">${bi("Feed my companion","Alimentar a mi compañero")} · ×${meals}</button>`:""}
      </section><h2>${bi("Deep sea","Alta mar")} <small>${list.filter(f=>records[f.id]).length}/${list.length}</small></h2>
      <div class="shop-grid">${cards}</div>`;
  }

  // A retained fish is portioned on the boat. As with kitchen dishes,
  // one serving covers a day and the companion can store up to a week.
  function seaMeal() {
    const e=ECO(), p=petCare.find(e,e.pets.active), today=app.today();
    if(!p || !(e.inv.sea_meal>0)) return;
    const {missed,reserve,dead}=petCare.mood(p,today);
    if(dead||reserve>=7) return app.toast(bi("Your companion is full.","Tu compañero está lleno."));
    p.through=window.POCO_HUNGER.add(missed?today:p.through,missed?0:1);
    e.inv.sea_meal--;
    app.save(); album();
    app.toast(bi("A fish dinner for your companion!","¡Una cena de pescado para tu compañero!"));
  }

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
    open("album", `${trophyWall(e)}${basket(e)}<h2>${bi("Fish", "Peces")} <small>${caught}/${fish.length}</small></h2><div class="shop-grid">${species}</div>
      <h2>${bi("Chickens", "Gallinas")} <small>${flock.length}/6</small></h2><div class="shop-grid">${birds}</div>
      ${window.POCO_KITCHEN ? POCO_KITCHEN.album() : ""}`, { seaMeal });
  }

  // The same care card works on the Farm page and over a live island.
  const F = window.POCO_FARM;
  function trophies(cup) {
    const f = app.S?.eco?.farm;
    if (!f || !Object.keys(f.pens).length) return "";
    const { total } = F.status(f);
    return `<section class="card"><h3>${bi("Farm achievements", "Logros de la granja")}</h3>
      <div class="mem-ach">${[1,10,50,100].map(n => `<div class="${total >= n ? "on" : "off"}">
        ${cup(total >= n, 44)}<b>${n === 1 ? bi("First harvest", "Primera cosecha") : bi(`Collect ${n} products`, `Recoge ${n} productos`)}</b>
        <small>${Math.min(total,n)} / ${n}</small></div>`).join("")}</div></section>`;
  }
  function basket(e) {
    const { total, today } = F.status(e.farm);
    return `<section class="card farm-basket"><h2>${bi("Farm basket", "Canasta de la granja")}</h2>
      <div class="farm-goods">${F.products.map(it => `<div>${thumb(it.id)}${name(it)} <b>×${e.inv[it.id] || 0}</b></div>`).join("")}</div>
      <p>${bi("Send these as gifts in Friends.", "Envía regalos desde Amigos.")}</p>
      <b>${bi("Today’s mission · Collect a product", "Misión de hoy · Recoge un producto")} · ${Math.min(1,today)}/1</b>
      <div>${bi("Basket achievement", "Logro de la canasta")} · ${[1,10,50,100].filter(n => total >= n).length} / 4 · ${bi(`${total} collected`, `${total} en total`)}</div></section>`;
  }
  function hearts(a) {
    const label = [bi("Fed", "Sin hambre"), bi("Hungry", "Con hambre"), bi("Very hungry", "Con mucha hambre")][a.hunger];
    return `<div class="farm-hearts">${[0,1,2].map(i => `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="${i < 3-a.hunger ? "#e64778" : "#d9ced1"}" d="M12 22 3 13C-3 6 6-1 12 6 18-1 27 6 21 13Z"/></svg>`).join("")} ${label}</div>`;
  }
  function care(e, id) {
    const p = e.farm.pens[id], animal = F.species[id], n = p.animals.length;
    const eggs = id === "coop" ? e.coop.eggs.length : 0;
    const portions = Math.min(F.need(p), e.farm.feed);
    const cost = n => `<span class="farm-cost">${carrot}${n}</span>`;
    const buy = it => `<button data-care="${it.id}" ${it.price > e.carrots ? "disabled" : ""}>${thumb(it.id)}${name(it)} ${cost(it.price)}</button>`;
    return `<article class="card farm-pen" data-pen="${id}">
      <header>${thumb(id)}<div><h2>${name(item(id))}</h2><b>${bi("Feed days left", "Días de alimento")} · ${F.days(p)}/${p.limit}</b>
      <div>${bi("Portions in feeder", "Raciones en el comedero")} · ${p.stock}/${F.capacity(p)}</div></div></header>
      ${p.animals.map(a => `<div class="farm-animal">${thumb(animal.animal)}<div><b>${esc(a.name)}</b>${hearts(a)}</div>
        <button data-care="rename" data-n="${a.id}">${bi("Rename", "Renombrar")}</button></div>`).join("")}
      ${eggs ? `<p>${bi("Eggs hatch after a lesson on a later day.", "Los huevos nacen al terminar una lección otro día.")} ×${eggs}</p>` : ""}
      ${p.animals.some(a => a.hunger === 2) ? `<p class="farm-danger">${bi("Feed today to keep them alive.", "Dales de comer hoy para que sobrevivan.")}</p>` : ""}
      <div class="farm-actions">
        ${n ? `<button data-care="fill" ${F.need(p) && e.farm.feed ? "" : "disabled"}>${!F.need(p) ? bi("Full", "Lleno") : portions ? bi("Feed", "Alimentar") + " · " + portions : bi("Bag empty", "Saco vacío")}</button>` : ""}
        <button data-care="collect" ${p.ready ? "" : "disabled"}>${thumb(animal.product)}${bi("Collect", "Recoger")} ×${p.ready}</button>
      </div>
      <p><span>${bi("Feed in bag", "Alimento en el saco")} · <b>${e.farm.feed}</b></span>${cost(e.carrots)}</p>
      <div class="farm-supplies">${buy(item("feed"))}
        ${n + eggs < animal.max ? buy(animal) : ""}
        ${items.filter(it => it.days > p.limit).map(buy).join("")}</div>
    </article>`;
  }
  function bindCare(root, refresh) {
    root.addEventListener("click", event => {
      const b = event.target.closest("[data-care]");
      if (!b || b.disabled) return;
      const e = ECO(), box = b.closest("[data-pen]"), id = box.dataset.pen;
      const p = e.farm.pens[id], action = b.dataset.care;
      let fed = 0;
      if (action === "rename") {
        const a = p.animals.find(a => a.id === +b.dataset.n);
        if (a) {
          const value = prompt(bi("Choose a name", "Elige un nombre"), a.name);
          if (value?.trim()) a.name = value.trim().slice(0, 22);
        }
      } else if (action === "fill") fed = F.fill(e, id);
      else if (action === "collect") {
        const count = F.collect(e, id);
        if (count) app.toast(`+${count} ${name(item(F.species[id].product))}`);
      } else if (window.POCO_JOBS?.locked() && !item(action).portions && !item(action).days) return app.toast(bi("Shop closed: pay your taxes", "Tienda cerrada: paga tus impuestos"));
      else F.buy(e, item(action), id);
      app.save();
      box.outerHTML = care(e, id);
      const balance = document.querySelector(".shop-balance b, .isle-wallet b");
      if (balance) balance.textContent = e.carrots;
      refresh(id, fed);
    });
  }
  function farm() {
    const e = ECO(), ids = Object.keys(F.species).filter(id => e.inv[id]);
    open("farm", `<p class="card">${guide()}</p><div class="farm-list">${ids.map(id => care(e,id)).join("") ||
      empty("Buy an animal home in the Farm shop first.", "Compra una casita en la tienda de la granja.")}</div>${basket(e)}`);
    const list = document.querySelector(".farm-list");
    bindCare(list, id => {
      for (const pen of [...list.children]) if (pen.dataset.pen && pen.dataset.pen !== id) pen.outerHTML = care(e, pen.dataset.pen);
      document.querySelector(".farm-basket").outerHTML = basket(e);
    });
  }
  function guide() {
    return bi("Animals arrive fed. Each needs one portion a day. Feed fills the pen for tomorrow, too. After three days without food, an animal dies.",
      "Los animales llegan sin hambre. Cada uno necesita una ración al día. Al alimentarlos también dejas comida para mañana. Si pasan tres días sin comer, mueren.");
  }
  function dialog(html) {
    const d = document.createElement("dialog");
    d.className = "farm-dialog";
    d.setAttribute("aria-label", bi("Farm", "Granja"));
    d.innerHTML = `<form method="dialog"><button>${bi("Close", "Cerrar")}</button></form>${html}`;
    document.body.append(d);
    d.addEventListener("close", () => d.remove());
    d.showModal();
    return d;
  }
  function pen(id, refresh) {
    const d = dialog(care(ECO(), id));
    let fed = false;
    bindCare(d, (id, n) => { fed ||= n > 0; refresh(id, false); });
    d.addEventListener("close", () => { if (fed) refresh(id, true); });
  }
  function memorial() {
    const f = app.S?.eco?.farm;
    if (!f?.losses.length || document.querySelector(".farm-dialog")) return;
    const names = esc(f.losses.join(", "));
    const loss = f.losses.length === 1
      ? bi("We lost a little friend on the farm.", "Perdimos a un amiguito en la granja.")
      : bi("We lost some little friends on the farm.", "Perdimos a unos amiguitos en la granja.");
    const d = dialog(`<h2>${bi("A little goodbye", "Una pequeña despedida")}</h2><b>${names}</b>
      <p>${loss}</p><p>${bi("It’s okay to feel sad. We saved a memory in your diary.",
        "Está bien sentir tristeza. Guardamos un recuerdo en tu diario.")}</p>`);
    d.onclose = () => { if (app.S?.eco?.farm === f) { f.losses = []; app.save(); } };
  }
  function warning(el) {
    if (!el) return;
    const bar = el.querySelector(".isle-alerts") || el.querySelector(".isle-tools") || el;
    bar.querySelectorAll(".farm-alert, .tax-alert").forEach(b => b.remove());
    for (const [message, go, cls = "farm-alert"] of [[app.farmWarning(), farm], [app.cropsWarning?.(), () => fields()], [app.taxWarning?.(), () => taxes(), "tax-alert"]]) {
      if (!message) continue;
      const button = document.createElement("button");
      button.className = cls;
      button.textContent = message;
      button.onclick = go;
      bar.append(button);
    }
  }

  /* ---------- The ten farms (crops-state.js): unlock, plots, plant, water, harvest ---------- */
  const CR = () => window.POCO_CROPS;
  const STAGES = {
    empty: ["Empty", "Vacío"], seed: ["Planted", "Sembrado"], sprout: ["Sprouting", "Brotando"], growing: ["Growing", "Creciendo"],
    ready: ["Ready to pick", "Listo para cosechar"], wilted: ["Wilting", "Marchito"], dead: ["Withered", "Seco"]
  };
  const fishWords = { seed: ["New fry", "Alevines"], sprout: ["Little fish", "Pececitos"], ready: ["Ready to catch", "Listos para pescar"] };
  let choosing = null; // the empty plot whose seed list is open
  function plotCard(f, p) {
    const fish = f.kind === "fish", tree = f.kind === "tree";
    const label = bi(...((fish && fishWords[p.stage]) || STAGES[p.stage]));
    const crop = p.crop && f.crops.find(c => c.id === p.crop);
    if (p.stage === "empty") {
      const open = choosing === p.id;
      return `<div class="crop-plot crop-empty${open ? " crop-choosing" : ""}" data-plot="${p.id}"><b>${label}</b>
        <button data-crop="choose" aria-expanded="${open}">${fish ? bi("Add fish", "Poner peces") : tree ? bi("Plant a tree", "Plantar un árbol") : bi("Plant", "Sembrar")}</button>
        ${open ? `<div class="crop-seeds">${f.crops.map(c => `<button data-crop="plant" data-id="${c.id}" ${c.seed > ECO().carrots ? "disabled" : ""}>
          ${thumb(c.id)}<span>${name(c)}<small>${bi(`${c.days} ${c.days === 1 ? "day" : "days"}`, `${c.days} ${c.days === 1 ? "día" : "días"}`)}</small></span>
          <span class="farm-cost">${carrot}${c.seed}</span></button>`).join("")}</div>` : ""}</div>`;
    }
    const water = fish ? bi("Feed", "Alimentar") : bi("Water", "Regar");
    const done = fish ? bi("Fed today", "Ya comieron") : bi("Watered", "Regado");
    const left = Math.max(0, p.days - p.grown);
    return `<div class="crop-plot crop-${p.stage}" data-plot="${p.id}">
      ${thumb(`crop_${p.crop}_${p.stage === "dead" ? "wilted" : p.stage}`)}<b>${name(crop)}</b><span class="crop-stage">${label}</span>
      ${p.stage === "dead" || p.ready ? "" : `<small>${bi(`${left} more watered ${left === 1 ? "day" : "days"}`, `Faltan ${left} ${left === 1 ? "día" : "días"} con agua`)}</small>`}
      ${p.trio ? `<small>${bi("Three sisters bonus", "Bono de las tres hermanas")}</small>` : ""}
      ${p.stage === "dead" ? `<button data-crop="clear">${bi("Clear the plot", "Limpiar")}</button>`
        : p.ready ? `<button class="crop-pick" data-crop="harvest">${fish ? bi("Catch", "Pescar") : bi("Harvest", "Cosechar")}</button>`
        : `<button class="crop-water" data-crop="water" ${p.watered ? "disabled" : ""}>${p.watered ? done : water}</button>`}
      ${p.stage === "wilted" && !tree ? `<small class="farm-danger">${bi("Water today or it dries up.", "Riégala hoy o se secará.")}</small>` : ""}
    </div>`;
  }
  function fieldCard(f) {
    const e = ECO(), cost = n => `<span class="farm-cost">${carrot}${n}</span>`;
    if (!f.unlocked) return `<article class="card crop-farm crop-locked" data-farm="${f.key}">
      <header>${thumb("farm_" + f.key)}<div><h2>${name(f)}</h2><small>${f.crops.map(c => name(c)).join(" · ")}</small></div></header>
      <button data-crop="unlock" ${f.price > e.carrots ? "disabled" : ""}>${f.price > e.carrots ? bi(`Need ${f.price - e.carrots} more`, `Te faltan ${f.price - e.carrots}`) : bi("Unlock", "Desbloquear")} ${cost(f.price)}</button></article>`;
    const fish = f.kind === "fish", s = f.sprinkler;
    const thirsty = f.plots.filter(p => p.stage !== "empty" && p.stage !== "dead" && !p.ready && !p.watered).length;
    const sprink = [3, 7].filter(d => d > s && f.sprinklers[d]).map(d => `<button data-crop="sprinkler" data-days="${d}" ${f.sprinklers[d] > e.carrots ? "disabled" : ""}>
      ${fish ? bi(`${d}-day fish feeder`, `Comedero de ${d} días`) : bi(`${d}-day sprinkler`, `Aspersor de ${d} días`)} ${cost(f.sprinklers[d])}</button>`).join("");
    return `<article class="card crop-farm" data-farm="${f.key}">
      <header>${thumb("farm_" + f.key)}<div><h2>${name(f)}</h2>
        <small>${s > 1 ? (fish ? bi(`One feeding lasts ${s} days`, `Una comida dura ${s} días`) : bi(`One watering lasts ${s} days`, `Un riego dura ${s} días`))
          : fish ? bi("Feed the fish every day", "Alimenta a los peces cada día") : bi("Water every day", "Riega cada día")}</small>
        ${fish ? `<small>${bi("Fish food comes from the feed bag", "La comida sale del saco de alimento")} · <b>${e.farm?.feed || 0}</b></small>` : ""}</div></header>
      <div class="crop-plots">${f.plots.map(p => plotCard(f, p)).join("")}</div>
      <div class="farm-supplies">
        ${thirsty > 1 ? `<button class="crop-water" data-crop="waterAll">${fish ? bi("Feed all", "Alimentar a todos") : bi("Water all", "Regar todo")} · ${thirsty}</button>` : ""}
        ${fish ? `<button data-crop="feedbag" ${item("feed").price > e.carrots ? "disabled" : ""}>${thumb("feed")}${name(item("feed"))} ${cost(item("feed").price)}</button>` : ""}
        ${f.plots.length < f.maxPlots ? `<button data-crop="addPlot" ${f.plotPrice > e.carrots ? "disabled" : ""}>${bi("One more plot", "Una parcela más")} · ${f.plots.length}/${f.maxPlots} ${cost(f.plotPrice)}</button>` : ""}
        ${sprink}</div>
    </article>`;
  }
  function harvestBasket() {
    const e = ECO(), got = CR().produce.filter(p => e.inv[p.id]);
    return `<section class="card crop-basket"><h2>${bi("Harvest basket", "Canasta de la cosecha")}</h2>
      ${got.length ? `<div class="farm-goods">${got.map(p => `<div>${thumb(p.id)}${name(p)} <b>×${e.inv[p.id]}</b></div>`).join("")}</div>`
        : `<p>${bi("What you pick goes here. Cook it in your kitchen.", "Lo que coseches llega aquí. Cocínalo en tu cocina.")}</p>`}</section>`;
  }
  function fieldsGuide() {
    return bi("Water each plant once a day. Each watered day it grows one day. After two dry days it wilts, and on the third it dries up. Trees never die: they just stop giving fruit until you water them again.",
      "Riega cada planta una vez al día. Cada día con agua crece un día. Con dos días sin agua se marchita, y al tercero se seca. Los árboles nunca mueren: solo dejan de dar fruta hasta que los riegues.");
  }
  function fields(focus) {
    if (!CR()) return page();
    const list = () => CR().farms().map(fieldCard).join("");
    const closed = () => window.POCO_JOBS?.locked() ? `<button class="farm-alert tax-closed" data-act="taxes">${bi("Shop closed: pay your taxes to buy farms and seeds. Watering and harvest still work.", "Tienda cerrada: paga tus impuestos para comprar granjas y semillas. Regar y cosechar sí funciona.")}</button>` : "";
    open("fields", `${closed()}<p class="card farm-guide">${fieldsGuide()}</p><div class="crop-list">${list()}</div>${harvestBasket()}`);
    const root = document.querySelector(".crop-list");
    const redraw = () => {
      root.innerHTML = list();
      document.querySelector(".crop-basket").outerHTML = harvestBasket();
      const balance = document.querySelector(".shop-balance b");
      if (balance) balance.textContent = ECO().carrots;
    };
    root.addEventListener("click", ev => {
      const b = ev.target.closest("[data-crop]");
      if (!b || b.disabled) return;
      const key = b.closest("[data-farm]").dataset.farm, plot = b.closest("[data-plot]")?.dataset.plot, act = b.dataset.crop, C = CR();
      const keep = plot ? `[data-plot="${plot}"] [data-crop]` : `[data-farm="${key}"] [data-crop="${act}"]`;
      if (act === "choose") choosing = choosing === plot ? null : plot;
      else if (act === "plant") { choosing = null; C.plant(plot, b.dataset.id); }
      else if (act === "water") C.water(plot);
      else if (act === "waterAll") C.waterAll(key);
      else if (act === "clear") C.clear(plot);
      else if (act === "unlock") { const f = C.farms().find(f => f.key === key); if (C.unlock(key)) app.toast(bi(`New farm: ${esc(f.en)}`, `Nueva granja: ${esc(f.es)}`)); }
      else if (act === "addPlot") C.addPlot(key);
      else if (act === "sprinkler") C.sprinkler(key, +b.dataset.days);
      else if (act === "feedbag") { if (window.POCO_FARM.buy(ECO(), item("feed"))) app.save(); }
      else if (act === "harvest") {
        const crop = C.plot(plot)?.crop, n = C.harvest(plot);
        if (n) app.toast(`+${n} ${name(C.produce.find(p => p.id === crop))}`);
      }
      redraw();
      (root.querySelector(keep) || root.querySelector(`[data-farm="${key}"] [data-crop]`))?.focus({ preventScroll: true });
    });
    if (focus) root.querySelector(`[data-farm="${focus}"]`)?.scrollIntoView({ block: "start" });
  }

  /* ---------- Companion jobs (jobs.js): the Manager's report and the hire/fire board ---------- */
  const JB = () => window.POCO_JOBS;
  const petLabel = (id) => { const t = petCare.types.get(id); return t ? name(t) : esc(id); };
  const petEn = (id) => esc(petCare.types.get(id)?.en || id), petEs = (id) => esc(petCare.types.get(id)?.es || id);
  const WHY = {
    taken: ["Someone has this job", "Alguien ya tiene este trabajo"], rod: ["Needs the fishing rod", "Necesita la caña de pescar"],
    animals: ["Needs an animal home", "Necesita una casita de animales"], fields: ["Needs a farm from Fields", "Necesita una granja de Campos"],
    kitchen: ["Opens with the kitchen", "Se abre con la cocina"]
  };
  const DID = { worked: ["Worked", "Trabajó"], idle: ["Nothing to do", "Sin trabajo"], unfed: ["Too hungry", "Con hambre"], broke: ["Not paid", "Sin pago"], manager: ["Manager", "Manda"], waiting: ["Starts tomorrow", "Empieza mañana"],
    off: ["Day off", "Día libre"], unhappy: ["Stayed home, unhappy", "No vino, triste"] };
  const MOOD = { miserable: ["Miserable", "Muy triste"], low: ["Low spirits", "Desanimado"], ok: ["Doing fine", "Bien"], great: ["Great spirits", "Muy contento"] };
  const OUT = { tavern: ["Buy the tavern first", "Primero compra la taberna"], crew: ["Hire a worker first", "Primero contrata a alguien"], early: ["Opens at 5 pm", "Abre a las 5 pm"],
    done: ["The crew already went out tonight", "El equipo ya salió esta noche"], carrots: ["Not enough carrots for the round", "No alcanzan las zanahorias para la ronda"] };
  const dishes = (e) => Object.keys(e.inv || {}).filter((id) => e.inv[id] > 0 && (/^dish_/.test(id) || ["dish", "dishes"].includes(item(id)?.cat)));
  function moraleBar(m) {
    return `<div class="job-morale job-${m.mood}"><span>${bi("Morale", "Ánimo")} · ${bi(...MOOD[m.mood])}</span>
      <i style="--v:${m.value}%" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${m.value}" aria-label="${bi("Morale", "Ánimo")}"></i></div>`;
  }
  function crewCard(e) {
    const h = JB().housing(), crew = JB().beds(), locked = JB().locked();
    const who = crew.map((c) => `<li>${thumb(c.pet)}<span>${petLabel(c.pet)}</span><b class="${c.outside ? "job-outside" : ""}">${c.outside ? bi("Sleeps outside", "Duerme afuera") : bi(`Bed ${c.bed + 1}`, `Cama ${c.bed + 1}`)}</b></li>`).join("");
    const buy = h.nextPrice ? `<button data-job="house" ${locked || e.carrots < h.nextPrice ? "disabled" : ""}>${locked ? bi("Shop closed: pay your taxes", "Tienda cerrada: paga tus impuestos")
      : h.level ? bi(`Add 2 beds (${h.nextBeds} in all)`, `2 camas más (${h.nextBeds} en total)`) : bi("Build the bunkhouse (2 beds)", "Construir el dormitorio (2 camas)")} <span class="farm-cost">${carrot}${h.nextPrice}</span></button>` : "";
    return `<section class="card job-house"><header>${thumb("bunkhouse")}<div><h2>${bi("Room and board", "Cuarto y comida")}</h2>
      <small>${h.level ? bi(`Bunkhouse with ${h.beds} beds · ${h.board} carrot a bed each night`, `Dormitorio con ${h.beds} camas · ${h.board} zanahoria por cama cada noche`)
        : bi("No bunkhouse yet: your crew sleeps outside and works at half pace.", "Aún no hay dormitorio: tu equipo duerme afuera y trabaja a medio ritmo.")}</small></div></header>
      ${who ? `<ul class="job-beds">${who}</ul>` : ""}${buy}</section>`;
  }
  function tavernCard(e) {
    const h = JB().housing(), last = JB().lastOuting(), heads = JB().beds().length, locked = JB().locked();
    if (!h.tavern) return `<section class="card job-tavern"><header>${thumb("tavern")}<div><h2>${bi("The tavern", "La taberna")}</h2>
      <small>${bi("After a long day, a good boss takes the crew out. Morale goes way up.", "Después de un día largo, un buen jefe invita al equipo. El ánimo sube mucho.")}</small></div></header>
      <button data-job="tavern" ${locked || e.carrots < h.tavernPrice ? "disabled" : ""}>${locked ? bi("Shop closed: pay your taxes", "Tienda cerrada: paga tus impuestos") : bi("Buy the tavern", "Comprar la taberna")} <span class="farm-cost">${carrot}${h.tavernPrice}</span></button></section>`;
    const why = JB().outingWhy();
    const drinks = JB().drinks.map((d) => { const w = JB().outingWhy(d.id); return `<button data-job="out" data-id="${d.id}" ${w ? "disabled" : ""}>${bi(d.en, d.es)} <span class="farm-cost">${carrot}${d.price * heads}</span></button>`; }).join("");
    return `<section class="card job-tavern"><header>${thumb("tavern")}<div><h2>${bi("The tavern", "La taberna")}</h2>
      <small>${bi(`Take the crew out after 5 pm, once a day: a round for ${heads}, everyone’s morale +25.`, `Saca al equipo después de las 5 pm, una vez al día: una ronda para ${heads}, el ánimo de todos +25.`)}</small></div></header>
      ${why && why !== "carrots" ? `<p class="job-why">${bi(...OUT[why])}</p>` : ""}<div class="job-drinks">${drinks}</div>${last ? outingCard(last) : ""}</section>`;
  }
  function outingCard(o) {
    return `<div class="job-outing"><b>${bi("Tonight at the tavern", "Esta noche en la taberna")}</b><p class="job-toast">${bi(esc(o.toast.en), esc(o.toast.es))}</p>
      <ul>${o.lines.map((l) => `<li>${bi(esc(l.en), esc(l.es))}</li>`).join("")}</ul></div>`;
  }
  function reportCard() {
    const J = JB(), days = J.report(7), t = J.team();
    const day = (r) => `<li><time>${esc(r.date)}</time><ul>${r.lines.map((l) => `<li class="job-${l.status}">${bi(esc(l.en), esc(l.es))}</li>`).join("")}</ul></li>`;
    return `<section class="card job-report"><header>${t.manager ? thumb(t.manager) : ""}<div>
      <h2>${bi("Manager’s report", "Informe del encargado")}</h2>
      <small>${t.manager ? bi(`${petEn(t.manager)} is your main companion and runs the team, for free.`, `${petEs(t.manager)} es tu compañero principal y dirige al equipo, gratis.`)
        : bi("Choose a main companion to run the team.", "Elige un compañero principal para dirigir al equipo.")}</small></div></header>
      ${days.length ? `<ol class="job-days">${day(days[0])}</ol>${days.length > 1 ? `<details><summary>${bi("Earlier days", "Días anteriores")}</summary><ol class="job-days">${days.slice(1).map(day).join("")}</ol></details>` : ""}` : `<p>${bi("Hire a companion and the report starts today.", "Contrata a un compañero y el informe empieza hoy.")}</p>`}</section>`;
  }
  function jobCard(j, t, e) {
    const w = t.workers.find((x) => x.job === j.id), reason = !w && JB().why(j.id);
    const hire = !w && !reason && t.free.length ? `<div class="job-hire">${t.free.map((id) => `<button data-job="hire" data-pet="${id}" data-id="${j.id}">
      ${thumb(id)}<span>${bi(`Hire ${petEn(id)}`, `Contratar a ${petEs(id)}`)}</span></button>`).join("")}</div>` : "";
    const m = w && JB().morale(w.pet), dish = w && dishes(e)[0];
    return `<article class="card job-card${w ? " job-taken" : ""}" data-jobid="${j.id}">
      <header>${thumb(j.icon)}<div><h3>${bi(j.en, j.es)}</h3><span class="farm-cost">${carrot}${j.wage} ${bi("a day", "al día")}</span></div></header>
      <p>${bi(...j.what)}</p>
      ${w ? `<div class="job-worker">${thumb(w.pet)}<div><b>${petLabel(w.pet)}</b><small>${bi(...(DID[w.today] || DID.waiting))} · ${bi(`paid ${w.paid} so far`, `${w.paid} pagadas`)}</small></div>
        <button data-job="fire" data-pet="${w.pet}">${bi("Let go", "Despedir")}</button></div>
        ${m ? moraleBar(m) : ""}
        <div class="job-care"><button data-job="off" data-pet="${w.pet}" aria-pressed="${!!w.off}">${w.off ? bi("Day off tomorrow · cancel", "Día libre mañana · cancelar") : bi("Give a day off tomorrow", "Dar el día libre mañana")}</button>
        ${dish ? `<button data-job="dish" data-pet="${w.pet}" data-id="${dish}">${thumb(dish)}${bi("Give a dish", "Regalar un platillo")}</button>` : ""}</div>`
        : reason ? `<p class="job-why">${bi(...(WHY[reason] || ["Not available", "No disponible"]))}</p>`
        : hire || `<p class="job-why">${bi("Adopt another companion to hire", "Adopta otro compañero para contratar")}</p>`}
    </article>`;
  }
  function jobs() {
    if (!JB()) return page();
    const draw = () => { const e = ECO(), t = JB().team(); return `${reportCard()}<p class="card farm-guide">${bi(
      "Workers are paid every day from your carrots. If you can’t pay, or they’re hungry, they skip the day. Keep feeding them in My companions.",
      "A los trabajadores se les paga cada día con tus zanahorias. Si no alcanza, o tienen hambre, no trabajan. Sigue alimentándolos en Mis compañeros.")}</p>
      <div class="job-list">${JB().jobs.map((j) => jobCard(j, t, e)).join("")}</div>
      <div class="job-list">${crewCard(e)}${tavernCard(e)}</div>`; };
    open("jobs", `<div class="job-page">${draw()}</div>`);
    JB().seen();
    const root = document.querySelector(".job-page");
    root.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-job]");
      if (!b || b.disabled) return;
      if (b.dataset.job === "hire" && JB().hire(b.dataset.pet, b.dataset.id)) app.toast(bi(`Hired: ${petEn(b.dataset.pet)}`, `Contrataste a: ${petEs(b.dataset.pet)}`));
      if (b.dataset.job === "fire" && JB().fire(b.dataset.pet)) app.toast(bi("Let go", "Despedido"));
      if (b.dataset.job === "off") JB().dayOff(b.dataset.pet);
      if (b.dataset.job === "dish" && JB().giveDish(b.dataset.pet, b.dataset.id)) app.toast(bi("A happy worker", "Un trabajador contento"));
      if (b.dataset.job === "house" && JB().buyHousing()) app.toast(bi("More beds for the crew", "Más camas para el equipo"));
      if (b.dataset.job === "tavern" && JB().buyTavern()) app.toast(bi("The tavern is yours", "La taberna es tuya"));
      let card = null;
      if (b.dataset.job === "out") card = JB().outing(b.dataset.id);
      root.innerHTML = draw();
      const balance = document.querySelector(".shop-balance b");
      if (balance) balance.textContent = ECO().carrots;
      if (card) dialog(`<h2>${bi("A night out", "Una noche de fiesta")}</h2>${outingCard(card)}<p>${bi(`${card.heads} at the table · ${card.cost} carrots · everyone’s morale +25`, `${card.heads} en la mesa · ${card.cost} zanahorias · el ánimo de todos +25`)}</p>`);
    });
  }
  /* ---------- Taxes: the collector's bill and the history ---------- */
  function taxes() {
    if (!JB()) return page();
    const draw = () => {
      const t = JB().tax(), e = ECO();
      const line = (en, es, v) => `<div><span>${bi(en, es)}</span><b>${v}</b></div>`;
      const billCard = (b) => `<article class="card tax-bill${b.late ? " tax-late" : ""}">
        <h3>${bi(`Week of ${b.week}`, `Semana del ${b.week}`)}</h3>
        ${line("Carrots earned", "Zanahorias ganadas", b.earned)}
        ${line(`${b.accountant ? 2 : 5}% of that`, `${b.accountant ? 2 : 5}% de eso`, b.base - b.property * (b.accountant ? 1 : 2))}
        ${line(`Property: ${b.property} × ${b.accountant ? 1 : 2}`, `Propiedades: ${b.property} × ${b.accountant ? 1 : 2}`, b.property * (b.accountant ? 1 : 2))}
        ${b.fee ? line("Late fee", "Recargo por atraso", b.fee) : ""}
        ${line("To pay", "A pagar", `${carrot}${b.total}`)}
        <small>${b.late ? bi("Late since", "Atrasado desde") : bi("Due", "Vence")} ${esc(b.due)}</small></article>`;
      const hist = t.history.map((b) => `<tr><td>${esc(b.week)}</td><td>${b.base + (b.fee || 0)}</td>
        <td>${b.paid ? `${esc(b.paid)} · ${b.by === "accountant" ? bi("accountant", "contador") : bi("you", "tú")}` : bi("Open", "Pendiente")}</td><td>${b.saved || 0}</td></tr>`).join("");
      return `<section class="card tax-head">${thumb("tax_collector")}<div>
        <h2>${t.bills.length ? bi("The tax collector has a bill", "El cobrador trae una cuenta") : bi("Nothing to pay", "Nada que pagar")}</h2>
        <p>${bi(`Every Monday: ${t.rate}% of the carrots you earned the week before, plus ${t.perProperty} for each farm, animal home and bigger island (${t.property} now).`,
          `Cada lunes: ${t.rate}% de las zanahorias que ganaste la semana anterior, más ${t.perProperty} por cada granja, casita de animales e isla más grande (${t.property} ahora).`)}</p>
        <p>${t.accountant ? bi("Your accountant pays the bills on time.", "Tu contador paga a tiempo.")
          : bi("Pay within three days. Late bills add 10% a week and close the shop until paid. An accountant lowers the rate and pays for you.",
            "Paga en tres días. Si se atrasa, sube 10% por semana y la tienda cierra hasta que pagues. Un contador baja la tasa y paga por ti.")}</p>
        ${t.accountant ? "" : `<button data-tax="jobs">${bi("Hire an accountant", "Contratar un contador")}</button>`}</div></section>
        ${t.bills.length ? `<div class="tax-bills">${t.bills.map(billCard).join("")}</div>
          <button class="tax-pay" data-tax="pay" ${e.carrots < t.total ? "disabled" : ""}>${e.carrots < t.total ? bi(`Need ${t.total - e.carrots} more carrots`, `Te faltan ${t.total - e.carrots} zanahorias`) : bi(`Pay ${t.total}`, `Pagar ${t.total}`)}</button>` : ""}
        <section class="card tax-history"><h2>${bi("History", "Historial")}</h2>${hist ? `<table><thead><tr><th>${bi("Week", "Semana")}</th><th>${bi("Bill", "Cuenta")}</th><th>${bi("Paid", "Pagado")}</th><th>${bi("Saved", "Ahorro")}</th></tr></thead><tbody>${hist}</tbody></table>`
          : `<p>${bi("Your first bill comes on Monday.", "Tu primera cuenta llega el lunes.")}</p>`}</section>`;
    };
    open("taxes", `<div class="tax-page">${draw()}</div>`);
    const root = document.querySelector(".tax-page");
    root.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-tax]");
      if (!b || b.disabled) return;
      if (b.dataset.tax === "jobs") return jobs();
      if (JB().payTax()) app.toast(bi("Taxes paid. The shop is open.", "Impuestos pagados. La tienda está abierta."));
      root.innerHTML = draw();
      const balance = document.querySelector(".shop-balance b");
      if (balance) balance.textContent = ECO().carrots;
    });
  }


  // The kitchen page is kitchen.js; it shares this frame through open().
  function kitchen() { return window.POCO_KITCHEN ? POCO_KITCHEN.page() : page(); }
  window.POCO_SHOP = { page, pets, wardrobe, bag, diary, album, fish, farm, fields, kitchen, jobs, taxes, pen, memorial, warning, trophies, open };
})();
