/* Island life pages: Villagers, Shops, Collections, Events, Quests and the Photo album, opened from Me's "Island life"
   section and from the island phone's Village life folder. Each page reads its module when it is there and shows a
   friendly empty page when it isn't, so the pages work before the other life modules are merged.

   What a page reads (every field is optional except what makes a row; a module can also hand in its own adapter with
   POCO_LIFE_UI.provide(page, { list() {...}, ... })):
   villagers  POCO_LIFE_NPC.list() -> [{ id, name, role, roleEs, island ("en"|"es"|"geo"|"home"), hearts (0..5) or
              friendship (0..100), maxHearts, img, birthday ("MM-DD"), likes: [text], about, aboutEs }]
              optional find(id) (walk to her on the island).
   shops      POCO_LIFE_SHOPS.list() -> [{ id, name, es, island, keeper, hours ([8, 18] or {open, close} or "08:00-18:00"),
              days ([0..6] open days), stock: [{ id, name, es, price, owned, soldOut }] }]
              optional isOpen(id), stock(id), buy(shopId, itemId) (spends carrots; returns false when it can't).
   museum     POCO_LIFE_COLLECT (life/collect.js): museum(), info(kind, id), bag(), pieces(id), donate(kind, id), trophies(),
              titles(), title(id), decorations(), CURATOR, curatorSays(), rarityName(), TITLES.
   events     POCO_LIFE_EVENTS.list(fromISO, toISO) -> [{ id, name, es, date ("YYYY-MM-DD", or "MM-DD" every year),
              weekday (0..6, every week), time ("18:00"), where, about, aboutEs }]  optional go(id).
   quests     POCO_LIFE_QUESTS.list() -> [{ id, title, es, from, status ("available"|"active"|"ready"|"done"),
              progress ([n, of] or 0..1), reward (carrots), steps: [{ en, es, done }], about }]
              optional start(id), claim(id), go(id).
   album      POCO_LIFE_SOCIAL.photos() -> [{ id, url, date, island, caption, with: [names] }]  optional remove(id).
   Module names tried in order are in MODS below. */
(function () {
  "use strict";
  const L = window.POCO_LIFE_UI, app = window.POCO_APP;
  if (!L || !app) return;
  const { t, two, esc, icon, tile, list, hearts, price, pill, empty, bar, sheet } = L;
  const bilingual = () => app.side() === "en";

  const PAGES = {
    villagers: ["Villagers", "Vecinos"], shops: ["Shops", "Tiendas"], museum: ["Collection", "Colección"],
    events: ["Events", "Eventos"], quests: ["Quests", "Encargos"], album: ["Photo album", "Álbum de fotos"]
  };
  const KEYS = Object.keys(PAGES);
  const MODS = {
    villagers: ["POCO_LIFE_NPC", "POCO_LIFE_VILLAGERS"], shops: ["POCO_LIFE_SHOPS"],
    museum: ["POCO_LIFE_COLLECT"], events: ["POCO_LIFE_EVENTS", "POCO_LIFE_CALENDAR"],
    quests: ["POCO_LIFE_QUESTS"], album: ["POCO_LIFE_SOCIAL", "POCO_LIFE_PHOTOS", "POCO_LIFE_PHOTO", "POCO_LIFE_ALBUM"]
  };
  const LISTS = { villagers: ["list", "all", "villagers"], shops: ["list", "all", "shops"], museum: [],
    events: ["list", "upcoming", "all", "events"], quests: ["list", "all", "quests"], album: ["photos", "list", "all"] };
  const provided = {};
  const provide = (k, impl) => { provided[k] = impl; };
  let mod = (k) => provided[k] || MODS[k].map((n) => window[n]).find(Boolean) || null; // the adapters below replace it
  // The page's rows, or null when its module isn't here.
  function rows(k, ...args) {
    const m = mod(k);
    if (!m) return null;
    for (const n of LISTS[k]) {
      const v = m[n];
      if (v == null) continue;
      try { const r = typeof v === "function" ? v.apply(m, args) : v; if (Array.isArray(r)) return r.filter(Boolean); } catch (e) { console.error("life " + k, e); return []; }
    }
    return [];
  }
  const call = (k, names, ...args) => { const m = mod(k); const n = m && names.find((x) => typeof m[x] === "function"); return n ? m[n](...args) : undefined; };
  const has = (k, names) => { const m = mod(k); return !!(m && names.some((x) => typeof m[x] === "function")); };

  // Field helpers: modules name things a little differently.
  const nm = (x) => esc(x.name || x.en || x.title || x.id || "");
  const nmEs = (x) => esc(x.es || x.nameEs || x.titleEs || "");
  const tx = (en, es) => (en ? t(esc(en), es ? esc(es) : "") : "");
  const ISL = { en: ["English village", "Pueblo inglés"], es: ["Spanish village", "Pueblo español"], geo: ["Geography village", "Pueblo de geografía"], home: ["My island", "Mi isla"] };
  const islName = (k) => (ISL[k] ? t(...ISL[k]) : esc(k || ""));
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const pad = (n) => String(n).padStart(2, "0");
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayName = (d) => t(`${MONTHS[d.getMonth()]} ${d.getDate()}`, `${d.getDate()} de ${MESES[d.getMonth()]}`);
  const hhmm = (h) => { const m = Math.round((h % 1) * 60); return `${Math.floor(h) % 24}:${pad(m)}`; };
  const avatar = (x, size) => {
    const src = x.img || x.portrait || x.art || x.url;
    if (src) return `<img src="${esc(src)}" alt="" loading="lazy">`;
    let h = 0; for (const c of String(x.name || x.id || "?")) h = (h * 31 + c.charCodeAt(0)) % 360;
    return `<span class="lf-ava" style="--h:${h}${size ? `;--s:${size}px` : ""}">${esc(String(x.name || x.id || "?").charAt(0).toUpperCase())}</span>`;
  };
  const heartsOf = (x) => {
    const max = x.maxHearts || 5;
    if (x.hearts != null) return [Number(x.hearts) || 0, max];
    if (x.friendship != null) { const f = Number(x.friendship) || 0; return [f > max ? f / (100 / max) : f, max]; }
    return [Number(x.level) || 0, max];
  };
  const viewNow = () => document.body.dataset.view || ""; // POCO_APP.view is a copy taken at load
  const wallet = () => { try { return app.S.eco.carrots || 0; } catch (e) { return 0; } };

  /* ---------- the page frame ---------- */
  let current = null, from = null, on = {}, month = 0;
  const PERSONAL = ["home", "house", "bunkhouse", "tavern", "deep-sea"];
  // o.world: opened from the island phone on that island. Otherwise back goes to the page she came from (Me, usually).
  function open(key, o) {
    if (!PAGES[key]) return;
    o = o || {};
    if (viewNow() !== "life") from = o.world ? { world: o.world } : { view: viewNow() && viewNow() !== "island" ? viewNow() : "settings" };
    if (key !== current) month = 0;
    current = key;
    app.setAct({ back: goBack });
    const nav = KEYS.map((k) => `<button type="button" class="chip${k === key ? " on" : ""}" data-do="page" data-id="${k}"${k === key ? ' aria-current="page"' : ""}>${icon(k)}${PAGES[k][0]}</button>`).join("");
    on = {};
    const body = (RENDER[key] || (() => ""))();
    app.show(`<div class="lf-page lf-${key}">
      <div class="band lf-band"><h1>${PAGES[key][0]}</h1>${bilingual() ? `<div class="es" lang="es">${PAGES[key][1]}</div>` : ""}</div>
      <nav class="lf-nav" aria-label="${esc(t("Island life", "Vida en la isla"))}">${nav}</nav>
      ${body}</div>`, "life");
    const page = document.querySelector("#app .lf-page");
    page.addEventListener("click", (e) => {
      const b = e.target.closest("[data-do]");
      if (!b || b.disabled || !page.contains(b)) return;
      if (b.dataset.do === "page") return open(b.dataset.id);
      if (on[b.dataset.do]) on[b.dataset.do](b, e);
    });
    for (const on of page.querySelectorAll(".lf-nav .on, .lf-seg .on")) { const bar = on.parentElement; bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2; }
  }
  const refresh = () => { if (viewNow() === "life" && current) { const y = window.scrollY; open(current); window.scrollTo(0, y); } };
  function goBack() {
    const f = from || { view: "settings" };
    current = null;
    if (f.world) return PERSONAL.includes(f.world) ? app.island({ home: true }) : app.island();
    app.lib.go(f.view === "learn" ? "home" : f.view);
  }
  const notYet = (en, es, k) => `<div class="card lf-card">${empty(en, es, k)}</div>`;

  /* ---------- villagers ---------- */
  function villagers() {
    const all = rows("villagers");
    if (!all) return notYet("Villagers are moving in. Walk around the villages to meet them.", "Los vecinos se están mudando. Pasea por los pueblos para conocerlos.", "villagers");
    if (!all.length) return notYet("No villagers yet.", "Todavía no hay vecinos.", "villagers");
    const byId = {}; all.forEach((x) => { byId[x.id] = x; });
    const groups = {};
    all.forEach((x) => { const k = x.island || x.world || "other"; (groups[k] = groups[k] || []).push(x); });
    const order = ["en", "es", "geo", "home"].filter((k) => groups[k]).concat(Object.keys(groups).filter((k) => !ISL[k]));
    const md = new Date().toISOString().slice(5, 10);
    const row = (x) => {
      const [n, max] = heartsOf(x);
      const tags = [x.birthday === md ? pill(t("Birthday today", "Cumpleaños hoy"), "new") : "", x.talkedToday ? pill(t("Said hi", "Saludado"), "done") : ""].join("");
      return { title: nm(x), sub: `${tx(x.role || x.job, x.roleEs || x.jobEs)}${tags}`, art: avatar(x), right: hearts(n, max), do: "villager", id: x.id };
    };
    on.villager = (b) => villagerSheet(byId[b.dataset.id]);
    return `<div class="lr-list">${order.map((k) => {
      const g = groups[k], avg = g.reduce((s, x) => { const [n, max] = heartsOf(x); return s + n / max; }, 0) / g.length;
      return L.section("life-vil-" + k, { title: ISL[k] ? ISL[k][0] : esc(k), es: ISL[k] && bilingual() ? ISL[k][1] : "", ic: icon("pin"),
        status: t(`${g.length} ${g.length === 1 ? "villager" : "villagers"}`, `${g.length} ${g.length === 1 ? "vecino" : "vecinos"}`), pct: avg },
        list(g.map(row)));
    }).join("")}</div>`;
  }
  function villagerSheet(x) {
    if (!x) return;
    const [n, max] = heartsOf(x);
    const bd = x.birthday && /^\d\d-\d\d$/.test(x.birthday) ? dayName(new Date(2000, +x.birthday.slice(0, 2) - 1, +x.birthday.slice(3))) : "";
    const likes = (x.likes || []).map((l) => pill(typeof l === "string" ? esc(l) : tx(l.en || l.name, l.es))).join("");
    const words = n >= max ? t("Best friends", "Mejores amigos") : n >= max * 0.6 ? t("Good friends", "Buenos amigos") : n >= 1 ? t("Getting to know you", "Conociéndose") : t("Just met", "Recién conocidos");
    sheet({
      title: nm(x), sub: `${tx(x.role || x.job, x.roleEs || x.jobEs)}${x.island ? ` <span>${icon("pin")} ${islName(x.island)}</span>` : ""}`, art: avatar(x, 56),
      body: `<p class="lf-sh-hearts">${hearts(n, max)} <b>${words}</b></p>
        ${x.about ? `<p>${tx(x.about, x.aboutEs)}</p>` : ""}
        <dl class="lf-facts">${bd ? `<dt>${icon("cake")}${t("Birthday", "Cumpleaños")}</dt><dd>${bd}</dd>` : ""}${x.home ? `<dt>${icon("pin")}${t("Lives", "Vive")}</dt><dd>${tx(x.home, x.homeEs)}</dd>` : ""}</dl>
        ${likes ? `<h3>${t("Likes", "Le gusta")}</h3><div class="lf-tags">${likes}</div>` : ""}
        <p class="small muted">${t("Say hi and help with quests to grow your friendship.", "Saluda y ayuda con sus encargos para ser más amigos.")}</p>`,
      actions: has("villagers", ["find", "visit", "goTo"]) ? [{ label: "Find on the island", es: "Buscar en la isla", do: "find", primary: true }] : [],
      on: { find: (b, s) => { s.close(); call("villagers", ["find", "visit", "goTo"], x.id); } }
    });
  }

  /* ---------- shops ---------- */
  function hoursOf(x) {
    let h = x.hours;
    if (typeof h === "string") { const m = h.match(/(\d{1,2})(?::(\d\d))?\s*[-–]\s*(\d{1,2})(?::(\d\d))?/); h = m ? [+m[1] + (+m[2] || 0) / 60, +m[3] + (+m[4] || 0) / 60] : null; }
    else if (h && !Array.isArray(h)) h = [h.open, h.close];
    return h && h.length === 2 && h.every((v) => typeof v === "number" && isFinite(v)) ? h : null;
  }
  function isOpen(x, now) {
    const m = mod("shops");
    if (m && typeof m.isOpen === "function") { try { const r = m.isOpen(x.id); if (typeof r === "boolean") return r; } catch (e) { /* use the hours */ } }
    if (typeof x.open === "boolean") return x.open;
    const h = hoursOf(x);
    if (!h) return true;
    now = now || new Date();
    if (x.days && !x.days.includes(now.getDay())) return false;
    const at = now.getHours() + now.getMinutes() / 60;
    const [o, c] = h;
    if (c - o >= 24) return true;
    return c > o ? at >= o && at < c : at >= o || at < c; // c < o: open past midnight
  }
  const hoursText = (x) => { const h = hoursOf(x); return h ? (h[1] - h[0] >= 24 ? t("Open all day", "Abierto todo el día") : `${hhmm(h[0])} – ${hhmm(h[1])}`) : ""; };
  const stockOf = (x) => { const s = x.stock || x.items; if (Array.isArray(s)) return s; const r = call("shops", ["stock"], x.id); return Array.isArray(r) ? r : []; };
  function shops() {
    const all = rows("shops");
    if (!all) return notYet("The shops are getting ready to open. Their hours and goods will show here.", "Las tiendas se preparan para abrir. Aquí verás sus horarios y productos.", "shops");
    if (!all.length) return notYet("No shops yet.", "Todavía no hay tiendas.", "shops");
    const now = new Date(), byId = {};
    all.forEach((x) => { byId[x.id] = x; x._open = isOpen(x, now); });
    const openN = all.filter((x) => x._open).length;
    const groups = {};
    all.forEach((x) => { const k = x.island || x.world || "other"; (groups[k] = groups[k] || []).push(x); });
    const order = ["en", "es", "geo", "home"].filter((k) => groups[k]).concat(Object.keys(groups).filter((k) => !ISL[k]));
    on.shop = (b) => shopSheet(byId[b.dataset.id]);
    return `<div class="card lf-card lf-summary">${icon("clock", 26)}<div><b>${t(`${openN} of ${all.length} open now`, `${openN} de ${all.length} abiertas ahora`)}</b><small class="muted">${hhmm(now.getHours() + now.getMinutes() / 60)} · ${t("Shops keep island time: your phone's clock.", "Las tiendas siguen la hora de tu teléfono.")}</small></div></div>
      <div class="lr-list">${order.map((k) => L.section("life-shop-" + k, { title: ISL[k] ? ISL[k][0] : esc(k), es: ISL[k] && bilingual() ? ISL[k][1] : "", ic: icon("pin"), status: t(`${groups[k].filter((x) => x._open).length} open now`, `${groups[k].filter((x) => x._open).length} abiertas`) },
        list(groups[k].slice().sort((a, b) => b._open - a._open).map((x) => ({
          title: nm(x), es: nmEs(x), art: x.img ? avatar(x) : tile("shops"), dim: !x._open,
          sub: `${x._open ? pill(t("Open now", "Abierto"), "open") : pill(t("Closed", "Cerrado"), "closed")}<span>${x.keeper ? `${esc(x.keeper)} · ` : ""}${hoursText(x)}</span>`,
          do: "shop", id: x.id
        }))))).join("")}</div>`;
  }
  function shopSheet(x) {
    if (!x) return;
    const canBuy = has("shops", ["buy"]);
    const body = () => {
      const open = isOpen(x), stock = stockOf(x), have = wallet();
      return `${open ? "" : `<p class="lf-note">${pill(t("Closed", "Cerrado"), "closed")} ${t("Come back when it opens", "Vuelve cuando abra")}${hoursText(x) ? `: ${hoursText(x)}` : ""}.</p>`}
        ${stock.length ? list(stock.map((it) => {
          const p = Number(it.price) || 0, gone = it.soldOut || it.owned;
          const btn = canBuy ? `<button type="button" class="btn small" data-do="buy" data-item="${esc(it.id)}"${!open || gone || p > have ? " disabled" : ""}>${gone ? (it.owned ? t("Owned", "Ya lo tienes") : t("Sold out", "Agotado")) : t("Buy", "Comprar")}</button>` : "";
          return { title: nm(it), es: nmEs(it), art: it.img ? avatar(it) : "", sub: it.about ? tx(it.about, it.aboutEs) : "", right: `${price(p, { have })}${btn}`, dim: gone };
        }), { cls: "lf-stock" }) : empty("Fresh goods arrive every day.", "Llegan productos nuevos cada día.", "shops")}
        <p class="lf-wallet">${t("You have", "Tienes")} ${price(have, { have: Infinity, free: false })}</p><p class="small muted">${t("Carrots come from learning.", "Las zanahorias se ganan aprendiendo.")}</p>`;
    };
    sheet({
      title: nm(x), es: nmEs(x), art: x.img ? avatar(x, 56) : tile("shops"),
      sub: `${x.keeper ? `${esc(x.keeper)} · ` : ""}${hoursText(x)}${x.island ? ` · ${islName(x.island)}` : ""}`,
      body: body(),
      on: {
        buy: (b, s) => {
          let r; try { r = call("shops", ["buy"], x.id, b.dataset.item); } catch (e) { console.error("life buy", e); r = false; }
          Promise.resolve(r).then((ok) => {
            app.toast(ok === false ? t("Not this time", "Esta vez no") : t("Bought. It's in your bag.", "Comprado. Está en tu bolsa."));
            s.set(body());
          });
        }
      }
    });
  }

  /* ---------- the Collection: the museum book (POCO_LIFE_COLLECT, life/collect.js) ---------- */
  // Painted shapes for each kind; a find not made yet is the same shape as a silhouette.
  const SHAPES = {
    bug: ["#ff8a7a", '<ellipse cx="24" cy="27" rx="11" ry="13"/><circle cx="24" cy="12" r="5.5"/><path d="M24 14v26M13 22l-7-4m7 10H5m8 6-7 5m29-17 7-4m-7 10h8m-8 6 7 5M21 8l-4-5m10 5 4-5" fill="none"/>'],
    beach: ["#ffc58a", '<path d="M24 41 7 19c4-9 30-9 34 0Z"/><path d="M24 41 15 17m9 24V15m0 26 9-24" fill="none"/><path d="M19 41h10l-5 4Z"/>'],
    fossil: ["#e7d3b0", '<circle cx="24" cy="25" r="16"/><path d="M24 25a4 4 0 1 1 4 4 8 8 0 1 1-8-8 12 12 0 1 1 12 12" fill="none"/>'],
    fish: ["#7cc8ff", '<path d="M14 14Q30 6 38 21L46 14Q48 24 46 33L38 27Q24 44 4 25Q7 18 14 14Z"/><circle cx="12" cy="22" r="2.5" fill="#5a3a40" stroke="none"/>'],
    deep: ["#9d8cff", '<path d="M8 24a16 14 0 0 1 32 0v4H8Z"/><path d="M12 28c0 6-3 8-3 12m9-12c0 6 2 9 0 13m6-13v14m6-14c-2 6 0 9 0 13m6-13c0 6 3 8 3 12" fill="none"/><circle cx="19" cy="20" r="2" fill="#5a3a40" stroke="none"/><circle cx="29" cy="20" r="2" fill="#5a3a40" stroke="none"/>']
  };
  const shape = (kind, on, size) => { const s = SHAPES[kind] || SHAPES.bug; return `<svg class="lf-shape${on ? "" : " sil"}" viewBox="0 0 48 48" width="${size || 52}" height="${size || 52}" aria-hidden="true" fill="${on ? s[0] : "currentColor"}" stroke="${on ? "#5a3a40" : "currentColor"}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${s[1]}</svg>`; };
  const KIND_IC = { bug: "bug", beach: "shell", fossil: "fossil", fish: "fish", deep: "deep" };
  const SUBS = [["museum", "Museum", "Museo"], ["bag", "Bag", "Bolsa"], ["trophies", "Trophies", "Trofeos"], ["titles", "Titles", "Títulos"], ["decor", "Decorations", "Decoraciones"]];
  let sub = "museum";
  const twoOf = (o) => (o ? tx(o.en, o.es) : "");
  const rarity = (r) => { const C = mod("museum"); return r ? pill(C && C.rarityName ? esc(C.rarityName(r)) : esc(r), "r-" + r) : ""; };
  function museum() {
    const C = mod("museum");
    if (!C || typeof C.museum !== "function") return notYet("Bugs, shells, fossils and fish you find will fill this book, and the museum shows what you give it.", "Los bichos, conchas, fósiles y peces que encuentres llenarán este libro, y el museo muestra lo que le regales.", "museum");
    on.sub = (b) => { sub = b.dataset.id; refresh(); };
    on.item = (b) => itemSheet(b.dataset.kind, b.dataset.id);
    const seg = `<div class="lf-seg" role="tablist">${SUBS.map(([k, en, es]) => `<button type="button" role="tab" data-do="sub" data-id="${k}" aria-selected="${k === sub}" class="${k === sub ? "on" : ""}">${t(en, es)}</button>`).join("")}</div>`;
    let body = "";
    try { body = ({ museum: halls, bag: bagTab, trophies: trophyTab, titles: titleTab, decor: decorTab }[sub] || halls)(C); } catch (e) { console.error("life collection", e); body = notYet("This part of the book didn't open.", "Esta parte del libro no abrió.", "museum"); }
    return seg + body;
  }
  function halls(C) {
    const hs = C.museum(), total = hs.reduce((s, h) => s + h.total, 0), don = hs.reduce((s, h) => s + h.donated, 0), fnd = hs.reduce((s, h) => s + h.found, 0);
    const cur = C.CURATOR, hello = C.curatorSays ? C.curatorSays(null, null, "hello") : null;
    return `<div class="card lf-card lf-summary">${window.POCO_UI ? window.POCO_UI.ring(total ? don / total : 0, 56, `${total ? Math.round(don / total * 100) : 0}%`) : ""}<div><b>${t(`${don} of ${total} in the museum`, `${don} de ${total} en el museo`)}</b><small class="muted">${t(`${fnd} found`, `${fnd} encontrados`)}</small></div></div>
      ${cur && hello ? `<div class="card lf-card lf-curator"><span class="lf-row-art">${tile("museum")}</span><p><b>${twoOf(cur)}</b> <small class="muted">${twoOf(cur.role)}</small><br>${esc(hello.text)}</p></div>` : ""}
      <div class="lr-list">${hs.map((h) => L.section("life-hall-" + h.kind, { title: esc(h.name.en), es: bilingual() ? esc(h.name.es) : "", ic: icon(KIND_IC[h.kind]), pct: h.total ? h.donated / h.total : 0,
        status: t(`${h.donated}/${h.total} donated, ${h.found} found`, `${h.donated}/${h.total} donados, ${h.found} encontrados`) },
        h.items.length ? `<div class="lf-grid">${h.items.map((it) => cell(C, h.kind, it)).join("")}</div>` : empty("Nothing to find here yet.", "Aún no hay nada aquí.")
      )).join("")}</div>`;
  }
  function cell(C, kind, it) {
    const parts = kind === "fossil" && !it.found && C.pieces ? C.pieces(it.id) : null, partial = parts && parts.have.length;
    if (!it.found && !partial) return `<button type="button" class="lf-cell unknown r-${esc(it.rarity)}" data-do="item" data-kind="${kind}" data-id="${esc(it.id)}" aria-label="${esc(t("Not found yet", "Sin encontrar"))}">${shape(kind, false)}<span>?</span></button>`;
    return `<button type="button" class="lf-cell r-${esc(it.rarity)}${it.donated ? " donated" : ""}" data-do="item" data-kind="${kind}" data-id="${esc(it.id)}">${shape(kind, !partial)}<span>${tx(it.en, it.es)}</span>${partial ? `<small>${t(`${parts.have.length} of ${parts.of.length} pieces`, `${parts.have.length} de ${parts.of.length} piezas`)}</small>` : ""}${it.donated ? `<i class="lf-cell-tag" aria-label="${esc(t("In the museum", "En el museo"))}">${icon("museum", 14)}</i>` : it.have > 1 ? `<i class="lf-cell-n">×${it.have}</i>` : ""}</button>`;
  }
  function itemSheet(kind, id) {
    const C = mod("museum"), info = C && C.info(kind, id);
    if (!info) return;
    const view = () => { const h = C.museum().find((x) => x.kind === kind); return (h && h.items.find((x) => x.id === id)) || {}; };
    const body = (said) => {
      const v = view(), parts = kind === "fossil" && C.pieces ? C.pieces(id) : null;
      const steps = parts && parts.of.length > 1 && !v.found ? `<ul class="lf-steps">${parts.of.map((p) => { const got = parts.have.includes(p); return `<li class="${got ? "done" : ""}">${got ? icon("check") : '<i class="lf-box"></i>'}<span>${twoOf(parts.names[p])}</span></li>`; }).join("")}</ul>` : "";
      return `${said ? `<blockquote class="lf-say">${tile("museum")}<p><b>${twoOf(C.CURATOR)}</b><br>${esc(said.line.text)}</p></blockquote>${(said.rewards || []).map((r) => `<p class="lf-reward">${icon("trophy")}${esc(r.text)}${r.title ? ` · ${t("New title", "Título nuevo")}: ${twoOf(r.title)}` : ""}</p>`).join("")}` : ""}
        ${said ? "" : v.found ? `<h3>${t("Did you know?", "¿Sabías que...?")}</h3><p>${tx(info.fact && info.fact.en, info.fact && info.fact.es)}</p>`
          : `<p>${steps ? t("Dig up every piece and it comes together.", "Desentierra todas las piezas y se arma solo.") : kind === "fish" || kind === "deep" ? t("Not caught yet. Keep fishing!", "Todavía no lo pescas. ¡Sigue pescando!") : t("Not found yet. Some only come out at certain times of day or seasons.", "Todavía no lo encuentras. Algunos solo salen a ciertas horas o temporadas.")}</p>${steps}`}`;
    };
    const can = () => { const v = view(); return !v.donated && C.has(kind, id); };
    const s = sheet({
      title: view().found ? esc(info.en) : t("Not found yet", "Sin encontrar"), es: view().found ? esc(info.es) : "", art: shape(kind, !!view().found, 48),
      sub: `${rarity(info.rarity)}${view().donated ? pill(t("In the museum", "En el museo"), "done") : view().have ? pill(t(`${view().have} in your bag`, `${view().have} en tu bolsa`)) : ""}`,
      body: body(), actions: can() ? [{ label: "Give to the museum", es: "Regalar al museo", do: "donate", primary: true }] : [],
      on: {
        donate: (b, sh) => {
          const r = C.donate(kind, id);
          if (!r || !r.ok) { app.toast(esc(r && r.line ? r.line.text : t("Not this time", "Esta vez no"))); return; }
          sh.set(body(r));
          sh.el.querySelector(".lf-sh-acts")?.remove();
          sh.el.querySelector(".lf-sh-sub").innerHTML = `${rarity(info.rarity)}${pill(t("In the museum", "En el museo"), "done")}`;
          app.toast(t("Thank you! It's in the museum now.", "¡Gracias! Ya está en el museo."));
        }
      },
      onClose: refresh
    });
    return s;
  }
  function bagTab(C) {
    const b = C.bag ? C.bag() : [];
    return list(b.map((x) => {
      const kind = x.kind === "fossil-piece" ? "fossil" : x.kind;
      return { title: tx(x.en, x.es), art: shape(kind, x.kind !== "fossil-piece", 40), do: "item", data: { kind }, id: x.id,
        sub: `${rarity(x.rarity)}${x.kind === "fossil-piece" ? `<span>${t(`${x.n} of ${x.of} pieces`, `${x.n} de ${x.of} piezas`)}</span>` : x.donated ? pill(t("One is in the museum", "Uno está en el museo"), "done") : ""}`,
        right: x.kind === "fossil-piece" ? "" : `<b class="lf-n">×${x.n}</b>` };
    }), { empty: ["Your collection bag is empty. Catch bugs, comb the beach and dig for fossils on the islands.", "Tu bolsa de colección está vacía. Atrapa bichos, busca en la playa y excava fósiles en las islas."], emptyIcon: "museum" });
  }
  function trophyTab(C) {
    const ts = C.trophies ? C.trophies() : [];
    return list(ts.map((x) => ({
      title: tx(x.en, x.es), art: `<span class="lf-tro${x.got ? " got" : ""}">${icon("trophy", 26)}</span>`, done: false, dim: !x.got,
      sub: `<span>${twoOf(x.desc)}</span>${x.got ? "" : `<span class="lf-prog">${bar(x.prog[0], x.prog[1])}<small>${x.prog[0]}/${x.prog[1]}</small></span>`}${[x.title ? `${t("Title", "Título")}: ${twoOf(x.title)}` : "", x.decor ? `${t("Decoration", "Decoración")}: ${twoOf(x.decor)}` : ""].filter(Boolean).map((r) => `<span>${icon("gift")} ${r}</span>`).join("")}`,
      right: x.got ? pill(t("Earned", "Ganado"), "done") : ""
    })), { empty: ["No trophies yet.", "Todavía no hay trofeos."] });
  }
  function titleTab(C) {
    const got = C.titles ? C.titles() : [], cur = C.title ? C.title() : null, curId = cur && cur.id;
    on.title = (b) => { const r = C.title(b.dataset.id === "none" ? null : b.dataset.id); app.toast(r && r.text ? t("Your title", "Tu título") + ": " + esc(r.text) : t("No title", "Sin título")); refresh(); };
    const ts = C.trophies ? C.trophies() : [], locked = Object.keys(C.TITLES || {}).filter((id) => !got.some((x) => x.id === id));
    const mark = (on) => `<span class="lf-radio${on ? " on" : ""}" aria-hidden="true"></span>`;
    return `<p class="muted">${t("Your title shows under your name on the island. Earn more with museum trophies.", "Tu título sale debajo de tu nombre en la isla. Gana más con los trofeos del museo.")}</p>
      ${list([{ title: t("No title", "Sin título"), do: "title", id: "none", right: mark(!curId) }].concat(got.map((x) => ({ title: twoOf(x), do: "title", id: x.id, right: mark(x.id === curId) }))))}
      ${locked.length ? `<h2 class="lf-h">${two("Still to earn", "Por ganar")}</h2>${list(locked.map((id) => { const tr = ts.find((x) => x.title && x.title.id === id); return { title: twoOf(C.TITLES[id]), art: icon("lock", 22), dim: true, sub: tr ? `${t("Trophy", "Trofeo")}: ${tx(tr.en, tr.es)}` : "" }; }))}` : ""}`;
  }
  function decorTab(C) {
    const ds = C.decorations ? C.decorations() : [], ts = C.trophies ? C.trophies() : [];
    return `<p class="muted">${t("Museum trophies give decorations for your island. Find them in your bag to place them.", "Los trofeos del museo dan decoraciones para tu isla. Búscalas en tu bolsa para ponerlas.")}</p>
      ${list(ds.map((x) => { const tr = ts.find((y) => y.decor && y.decor.id === x.id); return { title: twoOf(x), art: x.got ? icon("gift", 26) : icon("lock", 22), dim: !x.got,
        sub: x.got ? pill(t("Yours", "Tuya"), "done") : tr ? `${t("Trophy", "Trofeo")}: ${tx(tr.en, tr.es)}` : "" }; }))}`;
  }
  // The Trophies tab: a card into the museum book.
  function trophyCard() {
    const C = mod("museum");
    if (!C || typeof C.museum !== "function") return "";
    let hs = [], ts = [], cur = null;
    try { hs = C.museum(); ts = C.trophies ? C.trophies() : []; cur = C.title ? C.title() : null; } catch (e) { return ""; }
    const total = hs.reduce((s, h) => s + h.total, 0), don = hs.reduce((s, h) => s + h.donated, 0), got = ts.filter((x) => x.got).length;
    return `<button type="button" class="card lf-card lf-trophy-card" data-act="life" data-p="museum">${window.POCO_UI ? window.POCO_UI.ring(total ? don / total : 0, 52, `${don}`) : ""}<span><b>${two("Collection", "Colección")}</b><small class="muted">${t(`${don} of ${total} in the museum, ${got} of ${ts.length} trophies`, `${don} de ${total} en el museo, ${got} de ${ts.length} trofeos`)}${cur ? ` · ${esc(cur.text)}` : ""}</small></span>${icon("arrow")}</button>`;
  }

  /* ---------- events calendar ---------- */
  // Every event on each day of [from, to): dated, yearly ("MM-DD") and weekly (weekday).
  function eventsBetween(from, to) {
    const all = rows("events", isoOf(from), isoOf(to));
    if (!all) return null;
    const days = {};
    const add = (d, x) => { const k = isoOf(d); (days[k] = days[k] || []).push(x); };
    for (const x of all) {
      const raw = x.date || x.day || x.on;
      if (typeof x.weekday === "number") {
        for (let d = new Date(from); d < to; d.setDate(d.getDate() + 1)) if (d.getDay() === x.weekday) add(new Date(d), x);
      } else if (typeof raw === "string" && /^\d\d-\d\d$/.test(raw)) {
        for (let y = from.getFullYear(); y <= to.getFullYear(); y++) { const d = new Date(y, +raw.slice(0, 2) - 1, +raw.slice(3)); if (d >= from && d < to) add(d, x); }
      } else if (raw != null) {
        const d = typeof raw === "string" && /^\d{4}-\d\d-\d\d$/.test(raw) ? new Date(+raw.slice(0, 4), +raw.slice(5, 7) - 1, +raw.slice(8, 10)) : new Date(raw);
        if (!isNaN(d) && d >= from && d < to) add(new Date(d.getFullYear(), d.getMonth(), d.getDate()), x);
      }
    }
    Object.values(days).forEach((v) => v.sort((a, b) => String(a.time || "").localeCompare(String(b.time || ""))));
    return days;
  }
  const evRow = (x, d) => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const n = Math.round((d - today) / 864e5);
    const when = n === 0 ? pill(t("Today", "Hoy"), "new") : n === 1 ? pill(t("Tomorrow", "Mañana"), "soon") : pill(t(`In ${n} days`, `En ${n} días`));
    return { title: nm(x), es: nmEs(x), art: `<span class="lf-date"><b>${d.getDate()}</b><small>${MONTHS[d.getMonth()].slice(0, 3)}</small></span>`,
      sub: `${when}<span>${[x.time ? esc(x.time) : "", x.where ? tx(x.where, x.whereEs) : "", x.island ? islName(x.island) : ""].filter(Boolean).join(" · ")}</span>`, do: "event", id: x.id, data: { d: isoOf(d) } };
  };
  function events() {
    const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + month, 1), next = new Date(first.getFullYear(), first.getMonth() + 1, 1);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), soonEnd = new Date(today); soonEnd.setDate(soonEnd.getDate() + 31);
    const days = eventsBetween(new Date(Math.min(first, today)), new Date(Math.max(next, soonEnd)));
    if (!days) return notYet("Fiestas, markets and birthdays will show on a calendar here.", "Aquí verás en un calendario las fiestas, los mercados y los cumpleaños.", "events");
    const byId = {}; Object.values(days).flat().forEach((x) => { byId[x.id] = x; });
    on.month = (b) => { month += +b.dataset.d; refresh(); };
    on.day = (b) => daySheet(b.dataset.d, days[b.dataset.d] || []);
    on.event = (b) => eventSheet(byId[b.dataset.id], b.dataset.d);
    const wk = ["S", "M", "T", "W", "T", "F", "S"];
    const cells = [];
    for (let i = 0; i < first.getDay(); i++) cells.push('<span class="lf-cal-d pad" aria-hidden="true"></span>');
    for (let d = new Date(first); d < next; d.setDate(d.getDate() + 1)) {
      const k = isoOf(d), ev = days[k] || [], isT = k === isoOf(today);
      const label = `${dayName(d)}${ev.length ? ", " + ev.map((x) => x.name || x.en || x.title).join(", ") : ""}`;
      cells.push(ev.length ? `<button type="button" class="lf-cal-d has${isT ? " today" : ""}" data-do="day" data-d="${k}" aria-label="${esc(label)}">${d.getDate()}<i></i></button>`
        : `<span class="lf-cal-d${isT ? " today" : ""}" aria-label="${esc(label)}">${d.getDate()}</span>`);
    }
    const soon = [];
    for (let d = new Date(today); d < soonEnd; d.setDate(d.getDate() + 1)) (days[isoOf(d)] || []).forEach((x) => soon.push(evRow(x, new Date(d))));
    return `<div class="card lf-card lf-cal">
        <div class="lf-cal-top"><button type="button" class="lf-x" data-do="month" data-d="-1" aria-label="${esc(t("Last month", "Mes anterior"))}"${month <= -1 ? " disabled" : ""}>‹</button>
          <h2>${MONTHS[first.getMonth()]} ${first.getFullYear()}${bilingual() ? `<small class="es" lang="es">${MESES[first.getMonth()]}</small>` : ""}</h2>
          <button type="button" class="lf-x" data-do="month" data-d="1" aria-label="${esc(t("Next month", "Mes siguiente"))}"${month >= 11 ? " disabled" : ""}>›</button></div>
        <div class="lf-cal-g">${wk.map((w) => `<span class="lf-cal-w" aria-hidden="true">${w}</span>`).join("")}${cells.join("")}</div></div>
      <h2 class="lf-h">${two("Coming up", "Próximamente")}</h2>
      ${list(soon, { empty: ["Nothing planned this month. Check back soon.", "No hay nada este mes. Vuelve pronto."], emptyIcon: "events" })}`;
  }
  function daySheet(k, evs) {
    const d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
    const byId = {}; evs.forEach((x) => { byId[x.id] = x; });
    sheet({ title: dayName(d), art: tile("events"), body: list(evs.map((x) => evRow(x, d))), on: { event: (b, s) => { s.close(); eventSheet(byId[b.dataset.id], k); } } });
  }
  function eventSheet(x, k) {
    if (!x) return;
    const d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
    sheet({
      title: nm(x), es: nmEs(x), art: tile("events"),
      sub: `${dayName(d)}${x.time ? " · " + esc(x.time) : ""}`,
      body: `${x.about ? `<p>${tx(x.about, x.aboutEs)}</p>` : ""}<dl class="lf-facts">${x.where ? `<dt>${icon("pin")}${t("Where", "Dónde")}</dt><dd>${tx(x.where, x.whereEs)}</dd>` : ""}${x.island ? `<dt>${icon("pin")}${t("Island", "Isla")}</dt><dd>${islName(x.island)}</dd>` : ""}${x.host ? `<dt>${icon("villagers")}${t("Host", "Anfitrión")}</dt><dd>${esc(x.host)}</dd>` : ""}</dl>`,
      actions: has("events", ["go"]) ? [{ label: "Go there", es: "Ir allá", do: "go", primary: true }] : [],
      on: { go: (b, s) => { s.close(); call("events", ["go"], x.id); } }
    });
  }

  /* ---------- quests ---------- */
  const progOf = (q) => { const p = q.progress; if (Array.isArray(p)) return [+p[0] || 0, +p[1] || 1]; if (p && typeof p === "object") return [+(p.n ?? p.done) || 0, +(p.of ?? p.total) || 1]; if (typeof p === "number") return p <= 1 ? [Math.round(p * 100), 100] : [p, p]; const s = q.steps || []; return s.length ? [s.filter((x) => x.done).length, s.length] : null; };
  const statusOf = (q) => { const s = String(q.status || q.state || "").toLowerCase(); if (["ready", "complete", "completed", "claimable"].includes(s)) return "ready"; if (["done", "claimed", "finished"].includes(s)) return "done"; if (["available", "offered", "new", "open"].includes(s)) return "available"; if (s) return "active"; const p = progOf(q); return p && p[0] >= p[1] ? "ready" : "active"; };
  const GROUPS = [["ready", "Ready to hand in", "Listo para entregar"], ["active", "In progress", "En curso"], ["available", "Villagers are asking", "Los vecinos piden"], ["done", "Done", "Terminados"]];
  function quests() {
    const all = rows("quests");
    if (!all) return notYet("Villagers will ask for your help with learning quests. Finish them for carrots and friendship.", "Los vecinos te pedirán ayuda con encargos para aprender. Termínalos y gana zanahorias y amistad.", "quests");
    if (!all.length) return notYet("No quests right now. Say hi to the villagers.", "No hay encargos ahora. Saluda a los vecinos.", "quests");
    const byId = {}; all.forEach((q) => { byId[q.id] = q; });
    on.quest = (b) => questSheet(byId[b.dataset.id]);
    return `<div class="lr-list">${GROUPS.map(([g, en, es]) => {
      const qs = all.filter((q) => statusOf(q) === g);
      if (!qs.length) return "";
      return L.section("life-q-" + g, { title: en, es: bilingual() ? es : "", ic: icon(g === "done" ? "check" : g === "ready" ? "gift" : "quests"), badge: g === "done" ? "" : String(qs.length) },
        list(qs.map((q) => { const p = progOf(q); return {
          title: nm(q), es: nmEs(q), art: tile("quests"), done: g === "done", dot: g === "ready",
          sub: `${q.from ? `<span>${icon("villagers")} ${esc(q.from)}</span>` : ""}${p && g !== "done" && g !== "available" ? `<span class="lf-prog">${bar(p[0], p[1])}<small>${p[0]}/${p[1]}</small></span>` : ""}`,
          right: q.reward ? price(q.reward, { have: Infinity }) : "", do: "quest", id: q.id }; })));
    }).join("")}</div>`;
  }
  function questSheet(q) {
    if (!q) return;
    const g = statusOf(q), p = progOf(q);
    const steps = (q.steps || []).map((s) => `<li class="${s.done ? "done" : ""}">${s.done ? icon("check") : '<i class="lf-box"></i>'}<span>${tx(s.en || s.text || s.name, s.es)}</span></li>`).join("");
    const acts = [];
    if (g === "available" && has("quests", ["start", "accept"])) acts.push({ label: "Accept", es: "Aceptar", do: "start", primary: true });
    if (g === "ready" && has("quests", ["claim", "turnIn", "complete"])) acts.push({ label: "Hand in", es: "Entregar", do: "claim", primary: true });
    if ((g === "active" || g === "available") && has("quests", ["go"])) acts.push({ label: "Go", es: "Ir", do: "go", primary: !acts.length });
    sheet({
      title: nm(q), es: nmEs(q), art: tile("quests"),
      sub: `${q.from ? `<span>${icon("villagers")} ${esc(q.from)}</span> ` : ""}${t(...GROUPS.find((x) => x[0] === g).slice(1))}`,
      body: `${q.about ? `<p>${tx(q.about, q.aboutEs)}</p>` : ""}${p && g !== "available" ? `<div class="lf-prog big">${bar(p[0], p[1])}<small>${p[0]}/${p[1]}</small></div>` : ""}
        ${steps ? `<ul class="lf-steps">${steps}</ul>` : ""}${q.reward ? `<p class="lf-reward">${icon("gift")}${t("Reward", "Premio")}: ${price(q.reward, { have: Infinity })}</p>` : ""}`,
      actions: acts,
      on: {
        start: (b, s) => { call("quests", ["start", "accept"], q.id); s.close(); refresh(); },
        claim: (b, s) => { Promise.resolve(call("quests", ["claim", "turnIn", "complete"], q.id)).then(() => { s.close(); refresh(); }); },
        go: (b, s) => { s.close(); call("quests", ["go"], q.id); }
      }
    });
  }

  /* ---------- photo album ---------- */
  const srcOf = (x) => x.url || x.src || x.img || x.dataUrl || x.data || "";
  function album() {
    const all = rows("album");
    if (!all) return notYet("Take photos with the Camera on your island phone. They'll be kept here.", "Toma fotos con la cámara de tu teléfono en la isla. Aquí se guardan.", "album");
    const ph = all.filter(srcOf).slice().sort((a, b) => new Date(b.date || b.at || 0) - new Date(a.date || a.at || 0));
    if (!ph.length) return notYet("No photos yet. Open the Camera on your island phone.", "Todavía no hay fotos. Abre la cámara en tu teléfono de la isla.", "album");
    const byId = {}; ph.forEach((x, i) => { byId[x.id ?? i] = x; });
    on.photo = (b) => photoSheet(byId[b.dataset.id]);
    return `<p class="muted lf-count">${t(`${ph.length} ${ph.length === 1 ? "photo" : "photos"}`, `${ph.length} fotos`)}</p>
      <div class="lf-photos">${ph.map((x, i) => `<button type="button" class="lf-photo" data-do="photo" data-id="${esc(x.id ?? i)}" aria-label="${esc(x.caption || t("Photo", "Foto"))}"><img src="${esc(srcOf(x))}" alt="" loading="lazy"></button>`).join("")}</div>`;
  }
  function photoSheet(x) {
    if (!x) return;
    const d = x.date || x.at ? new Date(x.date || x.at) : null;
    const acts = [{ label: "Save", es: "Guardar", do: "save", primary: true }];
    if (has("album", ["remove", "delete"])) acts.push({ label: "Delete", es: "Borrar", do: "del" });
    sheet({
      title: x.caption ? esc(x.caption) : t("Photo", "Foto"), art: tile("album"), cls: "lf-photo-sheet",
      sub: [d && !isNaN(d) ? dayName(d) : "", x.island ? islName(x.island) : "", (x.with || []).length ? `${t("With", "Con")} ${x.with.map(esc).join(", ")}` : ""].filter(Boolean).join(" · "),
      body: `<img class="lf-big" src="${esc(srcOf(x))}" alt="">`,
      actions: acts,
      on: {
        save: () => { if (has("album", ["download"])) return call("album", ["download"], x.id); const a = document.createElement("a"); a.href = srcOf(x); a.download = "poco-island-photo.png"; document.body.append(a); a.click(); a.remove(); },
        del: (b, s) => { if (!confirm(t("Delete this photo?", "¿Borrar esta foto?"))) return; call("album", ["remove", "delete"], x.id); s.close(); refresh(); }
      }
    });
  }


  /* ---------- adapters: the real life modules, read into the page shapes above ----------
     Each is used only when its real module is here (a stand-in in the shape above, or POCO_LIFE_UI.provide(), wins). */
  const two2 = (x) => (!x ? ["", ""] : typeof x === "string" ? [x, ""] : [x.en || "", x.es || ""]);
  const catItem = (id) => { try { return (window.ISLAND_CATALOG.items || []).find((it) => it.id === id) || null; } catch (e) { return null; } };
  const LIKE_CATS = { produce: ["Fruit and vegetables", "Frutas y verduras"], dish: ["Home cooking", "Comida casera"], flower: ["Flowers", "Flores"], fish: ["Fish", "Pescado"] };
  const ADAPT = {
    villagers(N) {
      if (!N || typeof N.list === "function" || typeof N.villagers !== "function" || typeof N.register !== "function") return null;
      const people = () => { try { return app.S.life.npc.people || {}; } catch (e) { return {}; } };
      const shape = (v) => {
        const p = people()[v.id] || {}, [en, es] = two2(v.name), [role, roleEs] = two2(v.role);
        const likes = (p.likes || []).map((id) => { const it = catItem(id); return it ? { en: it.en, es: it.es } : LIKE_CATS[id] ? { en: LIKE_CATS[id][0], es: LIKE_CATS[id][1] } : null; }).filter(Boolean);
        return { id: v.id, name: en, nameEs: es, role, roleEs, island: v.island || "home", hearts: (N.hearts(v.id) || 0) / 2, maxHearts: 5,
          birthday: v.birthday, likes, img: v.photo && (N.hearts(v.id) || 0) >= 4 ? v.photo : "", talkedToday: p.talked === app.today() };
      };
      return {
        list() {
          const reg = N.villagers(), seen = new Set(reg.map((v) => v.id)), out = reg.map(shape);
          // Folk you met on an island that hasn't loaded yet this visit: their names from the quests' villager list.
          const Q = window.POCO_LIFE_QUESTS, folk = (Q && Q._ && Q._.DEFAULT) || {};
          for (const isl of Object.keys(folk)) for (const [id, name] of folk[isl]) if (!seen.has(id) && people()[id] && people()[id].met) out.push(shape({ id, name, island: isl }));
          return out;
        }
      };
    },
    shops(M) {
      if (!M || typeof M.view !== "function" || typeof M.list !== "function") return null;
      const shape = (s) => ({ id: s.id, name: s.en, es: s.es, island: s.island, keeper: s.keeper ? two2(s.keeper.name || s.keeper)[0] : "",
        hours: s.hours ? [s.hours.opens, s.hours.closes] : s.opens != null ? [s.opens, s.closes] : null, open: !!s.open });
      return {
        list: () => M.list().map(shape),
        isOpen: (id) => M.isOpen(id),
        stock: (id) => { const v = M.view(id); return v && v.stock ? v.stock.map((it) => ({ id: it.id, name: it.en, es: it.es, price: it.price, owned: !!it.owned && it.why === "owned", soldOut: !!it.soldOut })) : []; },
        buy: (s, i) => { const r = M.buy(s, i); return !!(r && r.ok); }
      };
    },
    events(E) {
      if (!E || typeof E.list === "function" || !E.core || typeof E.core.on !== "function") return null;
      const C = E.core;
      return {
        list(from, to) {
          const o = { pets: typeof E.pets === "function" ? E.pets() : [], side: app.side() }, today = isoOf(new Date()), out = [];
          let prev = new Set();
          for (let k = from; k < to; k = C.addDays(k, 1)) {
            const occ = C.on(k, o), ids = new Set(occ.map((x) => x.id));
            // A run of days (Christmas lights, Las Posadas) shows on its first day, and today when it is on.
            for (const x of occ) {
              if (prev.has(x.id) && k !== today) continue;
              const [en, es] = two2(Array.isArray(x.title) ? { en: x.title[0], es: x.title[1] } : x.title), [ab, abEs] = Array.isArray(x.about) ? x.about : ["", ""];
              const isl = (x.islands || []).filter((i) => i !== "house");
              out.push({ id: x.uid || x.id + ":" + k, name: en, es, date: k, time: x.from > 0 && x.from < 24 ? hhmm(x.from) : "", about: ab, aboutEs: abEs, island: isl.length === 1 ? isl[0] : "" });
            }
            prev = ids;
          }
          return out;
        }
      };
    },
    quests(Q) {
      if (!Q || typeof Q.list === "function" || typeof Q.today !== "function" || typeof Q.forNpc !== "function") return null;
      const KIND = { word: ["Words", "Palabras"], cap: ["Capitals", "Capitales"], pres: ["Presidents", "Presidentes"], flag: ["Flags", "Banderas"] };
      return {
        list: () => Q.today().map((q) => {
          const k = KIND[q.kind] || KIND.word;
          return { id: q.id, title: `${k[0]}: ${q.n} ${q.n === 1 ? "question" : "questions"}`, es: `${k[1]}: ${q.n} ${q.n === 1 ? "pregunta" : "preguntas"}`, from: q.name,
            status: q.state === "done" ? "done" : q.state === "started" ? "active" : "available",
            about: t("Answer from memory to help. Tap Go to open the favour.", "Responde de memoria para ayudar. Toca Ir para abrir el favor.") };
        }),
        go: (id) => Q.open(id)
      };
    },
    album(P) {
      const A = P && P.album;
      if (!A || typeof P.photos === "function" || typeof A.list !== "function") return null;
      return {
        photos: () => A.list().map((p) => ({ id: p.id, url: p.thumb, date: p.at, caption: p.place || "", with: p.with || [] })),
        remove: (id) => A.remove(id), download: (id) => A.download(id)
      };
    }
  };
  const adapted = {};
  const realMod = (k) => MODS[k].map((n) => window[n]).find(Boolean) || null;
  mod = (k) => {
    if (provided[k]) return provided[k];
    const m = realMod(k);
    if (!m || !ADAPT[k]) return m;
    if (!adapted[k] || adapted[k].src !== m) adapted[k] = { src: m, a: ADAPT[k](m) };
    return adapted[k].a || m;
  };

  const RENDER = { villagers, shops, museum, events, quests, album };

  /* ---------- status lines for Me and the phone ---------- */
  function status(k) {
    try {
      if (k === "villagers") { const r = rows(k); return r ? t(`${r.length} villagers`, `${r.length} vecinos`) : ""; }
      if (k === "shops") { const r = rows(k); if (!r) return ""; const n = r.filter((x) => isOpen(x)).length; return t(`${n} open now`, `${n} abiertas`); }
      if (k === "museum") { const C = mod(k); if (!C || !C.museum) return ""; const hs = C.museum(); return t(`${hs.reduce((s, h) => s + h.donated, 0)} of ${hs.reduce((s, h) => s + h.total, 0)} in the museum`, `${hs.reduce((s, h) => s + h.donated, 0)} en el museo`); }
      if (k === "events") { const now = new Date(), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), d1 = new Date(d0); d1.setDate(d1.getDate() + 1); const days = eventsBetween(d0, d1); if (!days) return ""; const ev = days[isoOf(d0)] || []; return ev.length ? t(`Today: ${nm(ev[0])}`, `Hoy: ${nm(ev[0])}`) : t("Nothing today", "Nada hoy"); }
      if (k === "quests") { const r = rows(k); if (!r) return ""; const n = r.filter((q) => statusOf(q) === "ready").length, a = r.filter((q) => statusOf(q) === "active").length; return n ? t(`${n} ready`, `${n} listos`) : t(`${a} in progress`, `${a} en curso`); }
      if (k === "album") { const r = rows(k); return r ? t(`${r.length} photos`, `${r.length} fotos`) : ""; }
    } catch (e) { console.error("life status", e); }
    return "";
  }
  // Something waits: a quest to hand in or an event today.
  function dots() {
    const out = {};
    try { const q = rows("quests"); out.quests = !!(q && q.some((x) => statusOf(x) === "ready")); } catch (e) { /* none */ }
    try { const now = new Date(), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), d1 = new Date(d0); d1.setDate(d1.getDate() + 1); const days = eventsBetween(d0, d1); out.events = !!(days && (days[isoOf(d0)] || []).length); } catch (e) { /* none */ }
    return out;
  }
  const badge = () => Object.values(dots()).some(Boolean);

  // Me: the Island life section.
  function meSection() {
    const d = dots();
    return `<section class="set-sec" id="set-life" data-sec="life"><h2 class="set-h">${icon("villagers")}Island life${bilingual() ? ' <small class="es">· Vida en la isla</small>' : ""}</h2>
      <div class="set-grid lf-me">${KEYS.map((k) => { const s = status(k); return `<button class="btn alt set-row" data-act="life" data-p="${k}">${icon(k)}<span>${t(...PAGES[k])}${s ? `<small>${s}</small>` : ""}</span>${d[k] ? '<i class="lf-dot" aria-hidden="true"></i>' : ""}</button>`; }).join("")}</div></section>`;
  }
  app.act("life", (b) => open(b.dataset.p));

  // The island phone's Village life folder. close() puts the phone away; the page opens once its history step is gone.
  function phoneMenu(node, o) {
    o = o || {};
    const d = dots();
    node.innerHTML = `<div class="phone-grid lf-folder">${KEYS.map((k) => `<button class="phone-app${d[k] ? " dot" : ""}" type="button" data-life="${k}">${tile(k)}<span>${PAGES[k][0]}${bilingual() ? `<small lang="es">${PAGES[k][1]}</small>` : ""}</span></button>`).join("")}</div>`;
    node.addEventListener("click", (e) => {
      const b = e.target.closest("[data-life]");
      if (!b) return;
      const k = b.dataset.life, had = history.state && history.state.islandPhone;
      let done = false;
      const go = () => { if (done) return; done = true; removeEventListener("popstate", go); open(k, { world: o.world || "en" }); };
      if (had) { addEventListener("popstate", go); setTimeout(go, 400); }
      if (o.close) o.close();
      if (!had) go();
    });
  }

  Object.assign(L, { open, provide, pages: PAGES, meSection, phoneMenu, badge, dots, status, isOpen, refresh, trophyCard });
})();
