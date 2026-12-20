/* Island life pages: Villagers, Shops, Collection, Events, Quests and the Photo album, opened from Me's "Island life"
   section and from the island phone's Village life folder. Each page reads its life module (npc, shops, collect, events,
   quests, social) and shows a friendly empty card when that module isn't loaded. */
(function () {
  "use strict";
  const L = window.POCO_LIFE_UI, app = window.POCO_APP;
  if (!L || !app) return;
  const { t, two, esc, icon, tile, list, hearts, pill, empty, bar, sheet, section } = L;
  const bilingual = () => app.side() === "en";
  const W = (n) => window["POCO_LIFE_" + n];

  const PAGES = { villagers: ["Villagers", "Vecinos"], shops: ["Shops", "Tiendas"], museum: ["Collection", "Colección"],
    events: ["Events", "Eventos"], quests: ["Quests", "Encargos"], album: ["Photo album", "Álbum de fotos"] };
  const MOD = { villagers: "NPC", shops: "SHOPS", museum: "COLLECT", events: "EVENTS", quests: "QUESTS", album: "SOCIAL" };
  const KEYS = Object.keys(PAGES);
  const tx = (x) => (x ? (typeof x === "string" ? esc(x) : t(esc(x.en), esc(x.es))) : "");
  const VIL = ["en", "es", "geo", "home"], village = window.POCO_LIFE_U.village;
  const islName = (k) => (village(k) ? t(...village(k)) : esc(k || ""));
  const byIsland = (key, all, row, status) => `<div class="lr-list">${VIL.map((k) => {
    const g = all.filter((x) => (VIL.includes(x.island) ? x.island : "home") === k), v = village(k);
    return g.length ? section(`life-${key}-${k}`, { title: v[0], es: bilingual() ? v[1] : "", ic: icon("pin"), ...status(g) }, list(g.map(row))) : "";
  }).join("")}</div>`;

  /* ---------- the page frame ---------- */
  let current = null, from = null, on = {};
  const PERSONAL = ["home", "house", "bunkhouse", "tavern", "deep-sea"];
  const viewNow = () => document.body.dataset.view || ""; // POCO_APP.view is a copy taken at load
  // o.world: opened from the island phone on that island. Otherwise back goes to the page she came from (Me, usually).
  function open(key, o) {
    if (!PAGES[key]) return;
    o = o || {};
    if (viewNow() !== "life") from = o.world ? { world: o.world } : { view: viewNow() && viewNow() !== "island" ? viewNow() : "settings" };
    current = key; on = {};
    app.setAct({ back: goBack });
    const nav = KEYS.map((k) => `<button type="button" class="chip${k === key ? " on" : ""}" data-do="page" data-id="${k}"${k === key ? ' aria-current="page"' : ""}>${icon(k)}${PAGES[k][0]}</button>`).join("");
    const m = W(MOD[key]);
    app.show(`<div class="lf-page lf-${key}">
      <div class="band lf-band"><h1>${PAGES[key][0]}</h1>${bilingual() ? `<div class="es" lang="es">${PAGES[key][1]}</div>` : ""}</div>
      <nav class="lf-nav" aria-label="${esc(t("Island life", "Vida en la isla"))}">${nav}</nav>
      ${m ? RENDER[key](m) : `<div class="card lf-card">${empty(...SOON[key], key)}</div>`}</div>`, "life");
    const page = document.querySelector("#app .lf-page");
    page.addEventListener("click", (e) => {
      const b = e.target.closest("[data-do]");
      if (!b || b.disabled || !page.contains(b)) return;
      if (b.dataset.do === "page") return open(b.dataset.id);
      if (on[b.dataset.do]) on[b.dataset.do](b, e);
    });
    if (m && AFTER[key]) AFTER[key](m, page);
    for (const x of page.querySelectorAll(".lf-nav .on, .lf-seg .on")) { const p = x.parentElement; p.scrollLeft = x.offsetLeft - (p.clientWidth - x.offsetWidth) / 2; }
  }
  const refresh = () => { if (viewNow() === "life" && current) { const y = window.scrollY; open(current); window.scrollTo(0, y); } };
  function goBack() {
    const f = from || { view: "settings" };
    current = null;
    if (f.world) return PERSONAL.includes(f.world) ? app.island({ home: true }) : app.island();
    app.lib.go(f.view === "learn" ? "home" : f.view);
  }
  const SOON = {
    villagers: ["Villagers are moving in. Walk around the villages to meet them.", "Los vecinos se están mudando. Pasea por los pueblos para conocerlos."],
    shops: ["The shops are getting ready to open.", "Las tiendas se preparan para abrir."],
    museum: ["Bugs, shells, fossils and fish you find will fill this book.", "Los bichos, conchas, fósiles y peces que encuentres llenarán este libro."],
    events: ["Fiestas, markets and birthdays will show on a calendar here.", "Aquí verás en un calendario las fiestas, los mercados y los cumpleaños."],
    quests: ["Villagers will ask for your help with learning quests.", "Los vecinos te pedirán ayuda con encargos para aprender."],
    album: ["Take photos with the Camera on your island phone. They'll be kept here.", "Toma fotos con la cámara de tu teléfono en la isla. Aquí se guardan."]
  };

  /* ---------- villagers (life/npc.js) ---------- */
  const LIKE_CATS = { produce: ["Fruit and vegetables", "Frutas y verduras"], dish: ["Home cooking", "Comida casera"], flower: ["Flowers", "Flores"], fish: ["Fish", "Pescado"] };
  const people = () => { try { return app.S.life.npc.people || {}; } catch (e) { return {}; } };
  const nameOf = (x) => (typeof x === "string" ? { en: x, es: x } : x || { en: "", es: "" });
  function villagerList(N) {
    const reg = N.villagers(), seen = new Set(reg.map((v) => v.id)), P = people(), md = app.today().slice(5);
    // Folk you met on an island that hasn't loaded yet this visit: their names from the quests' villager list.
    const folk = (W("QUESTS") && W("QUESTS")._ && W("QUESTS")._.DEFAULT) || {};
    for (const isl of Object.keys(folk)) for (const [id, name] of folk[isl]) if (!seen.has(id) && P[id] && P[id].met) reg.push({ id, name, island: isl });
    return reg.map((v) => {
      const p = P[v.id] || {}, h = (N.hearts(v.id) || 0) / 2;
      const likes = (p.likes || []).map((id) => { const it = (window.ISLAND_CATALOG.items || []).find((x) => x.id === id); return it ? { en: it.en, es: it.es } : LIKE_CATS[id] && { en: LIKE_CATS[id][0], es: LIKE_CATS[id][1] }; }).filter(Boolean);
      return { ...v, name: nameOf(v.name), role: v.role && nameOf(v.role), island: v.island || "home", h, likes, img: v.photo && h >= 2 ? v.photo : "", framed: (p.unlocked || []).some((k) => k.startsWith("photo:")), bday: v.birthday === md, talked: p.talked === app.today() };
    });
  }
  // A villager's photo comes at four hearts: the portrait goes in a frame.
  const avatar = (x, size) => {
    let h = 0; for (const c of String(x.name.en || x.id)) h = (h * 31 + c.charCodeAt(0)) % 360;
    const a = x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : `<span class="lf-ava" style="--h:${h}${size ? `;--s:${size}px` : ""}">${esc(String(x.name.en || x.id).charAt(0).toUpperCase())}</span>`;
    return x.framed ? `<span class="npc-frame">${a}</span>` : a;
  };
  function villagers(N) {
    const all = villagerList(N), byId = Object.fromEntries(all.map((x) => [x.id, x]));
    if (!all.length) return `<div class="card lf-card">${empty("No villagers yet.", "Todavía no hay vecinos.", "villagers")}</div>`;
    on.villager = (b) => villagerSheet(byId[b.dataset.id]);
    const status = (g) => ({ status: t(`${g.length} ${g.length === 1 ? "villager" : "villagers"}`, `${g.length} ${g.length === 1 ? "vecino" : "vecinos"}`), pct: g.reduce((s, x) => s + x.h / 5, 0) / g.length });
    const mail = N.mail().slice().reverse();
    N.readMail();
    return byIsland("vil", all, (x) => ({ title: esc(x.name.en), sub: `${tx(x.role)}${x.bday ? pill(t("Birthday today", "Cumpleaños hoy"), "new") : ""}${x.talked ? pill(t("Said hi", "Saludado"), "done") : ""}`,
      art: avatar(x), right: hearts(x.h, 5), do: "villager", id: x.id }), status)
      + (mail.length ? `<h2 class="lf-h">${two("Letters", "Cartas")}</h2>${mail.map((m) => `<div class="card lf-card npc-letter${m.read ? "" : " unread"}"><b>${esc(nameOf((N.villager(m.from) || { name: m.from }).name).en)}</b> · <time>${esc(m.date)}</time><p>${t(esc(m.en), esc(m.es))}</p></div>`).join("")}` : "");
  }
  function villagerSheet(x) {
    if (!x) return;
    const n = x.h, bd = x.birthday ? new Date(2000, +x.birthday.slice(0, 2) - 1, +x.birthday.slice(3)) : null;
    const words = n >= 5 ? t("Best friends", "Mejores amigos") : n >= 3 ? t("Good friends", "Buenos amigos") : n >= 1 ? t("Getting to know you", "Conociéndose") : t("Just met", "Recién conocidos");
    sheet({
      title: esc(x.name.en), sub: `${tx(x.role)} <span>${icon("pin")} ${islName(x.island)}</span>`, art: avatar(x, 56),
      body: `<p class="lf-sh-hearts">${hearts(n, 5)} <b>${words}</b></p>
        ${bd ? `<dl class="lf-facts"><dt>${icon("cake")}${t("Birthday", "Cumpleaños")}</dt><dd>${dayName(bd)}</dd></dl>` : ""}
        ${x.likes.length ? `<h3>${t("Likes", "Le gusta")}</h3><div class="lf-tags">${x.likes.map((l) => pill(tx(l))).join("")}</div>` : ""}
        <p class="small muted">${t("Say hi and help with quests to grow your friendship.", "Saluda y ayuda con sus encargos para ser más amigos.")}</p>`
    });
  }
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const dayName = (d) => t(`${MONTHS[d.getMonth()]} ${d.getDate()}`, `${d.getDate()} de ${MESES[d.getMonth()]}`);

  /* ---------- shops (life/shops.js): a row opens the shop's own sheet, without counting a visit ---------- */
  const ampm = (h) => `${h % 12 || 12} ${h < 12 || h === 24 ? "am" : "pm"}`;
  function shops(S) {
    const all = S.list(), n = all.filter((x) => x.open).length, now = new Date();
    on.shop = (b) => S.open(b.dataset.id, { look: true, onClose: refresh });
    const status = (g) => ({ status: t(`${g.filter((x) => x.open).length} open now`, `${g.filter((x) => x.open).length} abiertas`) });
    return `<div class="card lf-card lf-summary">${icon("clock", 26)}<div><b>${t(`${n} of ${all.length} open now`, `${n} de ${all.length} abiertas ahora`)}</b><small class="muted">${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")} · ${t("Shops keep island time: your phone's clock.", "Las tiendas siguen la hora de tu teléfono.")}</small></div></div>
      ${byIsland("shop", all.sort((a, b) => b.open - a.open), (x) => ({ title: esc(x.en), es: esc(x.es), art: tile("shops"), dim: !x.open, do: "shop", id: x.id,
        sub: `${x.open ? pill(t("Open now", "Abierto"), "open") : pill(x.why === "sunday" ? t("Closed Sundays", "Cierra los domingos") : x.why === "dayoff" ? t("Day off", "Día de descanso") : x.why === "taxes" ? t("Closed: pay taxes", "Cerrado: impuestos") : t("Closed", "Cerrado"), "closed")}<span>${esc(x.keeper.name)} · ${ampm(x.opens)} – ${ampm(x.closes)}</span>` }), status)}`;
  }

  /* ---------- the Collection: the museum book (life/collect.js) ---------- */
  // Painted shapes for each kind; a find not made yet is the same shape as a silhouette.
  const SHAPES = {
    bug: ["#ff8a7a", '<ellipse cx="24" cy="27" rx="11" ry="13"/><circle cx="24" cy="12" r="5.5"/><path d="M24 14v26M13 22l-7-4m7 10H5m8 6-7 5m29-17 7-4m-7 10h8m-8 6 7 5M21 8l-4-5m10 5 4-5" fill="none"/>'],
    beach: ["#ffc58a", '<path d="M24 41 7 19c4-9 30-9 34 0Z"/><path d="M24 41 15 17m9 24V15m0 26 9-24" fill="none"/><path d="M19 41h10l-5 4Z"/>'],
    fossil: ["#e7d3b0", '<circle cx="24" cy="25" r="16"/><path d="M24 25a4 4 0 1 1 4 4 8 8 0 1 1-8-8 12 12 0 1 1 12 12" fill="none"/>'],
    fish: ["#7cc8ff", '<path d="M14 14Q30 6 38 21L46 14Q48 24 46 33L38 27Q24 44 4 25Q7 18 14 14Z"/><circle cx="12" cy="22" r="2.5" fill="#5a3a40" stroke="none"/>'],
    deep: ["#9d8cff", '<path d="M8 24a16 14 0 0 1 32 0v4H8Z"/><path d="M12 28c0 6-3 8-3 12m9-12c0 6 2 9 0 13m6-13v14m6-14c-2 6 0 9 0 13m6-13c0 6 3 8 3 12" fill="none"/><circle cx="19" cy="20" r="2" fill="#5a3a40" stroke="none"/><circle cx="29" cy="20" r="2" fill="#5a3a40" stroke="none"/>']
  };
  const shape = (kind, lit, size = 52) => { const s = SHAPES[kind] || SHAPES.bug; return `<svg class="lf-shape${lit ? "" : " sil"}" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" fill="${lit ? s[0] : "currentColor"}" stroke="${lit ? "#5a3a40" : "currentColor"}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${s[1]}</svg>`; };
  const KIND_IC = { bug: "bug", beach: "shell", fossil: "fossil", fish: "fish", deep: "deep" };
  const SUBS = [["museum", "Museum", "Museo"], ["bag", "Bag", "Bolsa"], ["trophies", "Trophies", "Trofeos"], ["titles", "Titles", "Títulos"], ["decor", "Decorations", "Decoraciones"]];
  let sub = "museum";
  const rarity = (C, r) => (r ? pill(esc(C.rarityName(r)), "r-" + r) : "");
  const sum = (hs, k) => hs.reduce((s, h) => s + h[k], 0);
  const trophyOf = (ts, f) => { const tr = ts.find(f); return tr ? `${t("Trophy", "Trofeo")}: ${tx(tr)}` : ""; };
  function museum(C) {
    on.sub = (b) => { sub = b.dataset.id; refresh(); };
    on.item = (b) => itemSheet(C, b.dataset.kind, b.dataset.id);
    return `<div class="lf-seg" role="tablist">${SUBS.map(([k, en, es]) => `<button type="button" role="tab" data-do="sub" data-id="${k}" aria-selected="${k === sub}" class="${k === sub ? "on" : ""}">${t(en, es)}</button>`).join("")}</div>`
      + ({ museum: halls, bag: bagTab, trophies: trophyTab, titles: titleTab, decor: decorTab }[sub] || halls)(C);
  }
  function halls(C) {
    const hs = C.museum(), total = sum(hs, "total"), don = sum(hs, "donated"), cur = C.CURATOR;
    return `<div class="card lf-card lf-summary">${window.POCO_UI.ring(total ? don / total : 0, 56, `${total ? Math.round(don / total * 100) : 0}%`)}<div><b>${t(`${don} of ${total} in the museum`, `${don} de ${total} en el museo`)}</b><small class="muted">${t(`${sum(hs, "found")} found`, `${sum(hs, "found")} encontrados`)}</small></div></div>
      <div class="card lf-card lf-curator"><span class="lf-row-art">${tile("museum")}</span><p><b>${tx(cur)}</b> <small class="muted">${tx(cur.role)}</small><br>${esc(C.curatorSays(null, null, "hello").text)}</p></div>
      <div class="lr-list">${hs.map((h) => section("life-hall-" + h.kind, { title: esc(h.name.en), es: bilingual() ? esc(h.name.es) : "", ic: icon(KIND_IC[h.kind]), pct: h.total ? h.donated / h.total : 0,
        status: t(`${h.donated}/${h.total} donated, ${h.found} found`, `${h.donated}/${h.total} donados, ${h.found} encontrados`) },
        h.items.length ? `<div class="lf-grid">${h.items.map((it) => cell(C, h.kind, it)).join("")}</div>` : empty("Nothing to find here yet.", "Aún no hay nada aquí.")
      )).join("")}</div>`;
  }
  function cell(C, kind, it) {
    const parts = kind === "fossil" && !it.found ? C.pieces(it.id) : null, partial = parts && parts.have.length;
    const btn = (cls, attrs, html) => `<button type="button" class="lf-cell r-${esc(it.rarity)}${cls}" data-do="item" data-kind="${kind}" data-id="${esc(it.id)}"${attrs}>${html}</button>`;
    if (!it.found && !partial) return btn(" unknown", ` aria-label="${esc(t("Not found yet", "Sin encontrar"))}"`, `${shape(kind, false)}<span>?</span>`);
    return btn(it.donated ? " donated" : "", "", `${shape(kind, !partial)}<span>${tx(it)}</span>${partial ? `<small>${t(`${parts.have.length} of ${parts.of.length} pieces`, `${parts.have.length} de ${parts.of.length} piezas`)}</small>` : ""}${it.donated ? `<i class="lf-cell-tag" aria-label="${esc(t("In the museum", "En el museo"))}">${icon("museum", 14)}</i>` : it.have > 1 ? `<i class="lf-cell-n">×${it.have}</i>` : ""}`);
  }
  function itemSheet(C, kind, id) {
    const info = C.info(kind, id);
    if (!info) return;
    const view = () => C.museum().find((x) => x.kind === kind).items.find((x) => x.id === id) || {};
    const v = view(), inMuseum = pill(t("In the museum", "En el museo"), "done");
    const body = (said) => {
      if (said) return `<blockquote class="lf-say">${tile("museum")}<p><b>${tx(C.CURATOR)}</b><br>${esc(said.line.text)}</p></blockquote>${(said.rewards || []).map((r) => `<p class="lf-reward">${icon("trophy")}${esc(r.text)}${r.title ? ` · ${t("New title", "Título nuevo")}: ${tx(r.title)}` : ""}</p>`).join("")}`;
      if (v.found) return `<h3>${t("Did you know?", "¿Sabías que...?")}</h3><p>${tx(info.fact)}</p>`;
      const parts = kind === "fossil" ? C.pieces(id) : null, steps = parts && parts.of.length > 1;
      return `<p>${steps ? t("Dig up every piece and it comes together.", "Desentierra todas las piezas y se arma solo.") : kind === "fish" || kind === "deep" ? t("Not caught yet. Keep fishing!", "Todavía no lo pescas. ¡Sigue pescando!") : t("Not found yet. Some only come out at certain times of day or seasons.", "Todavía no lo encuentras. Algunos solo salen a ciertas horas o temporadas.")}</p>
        ${steps ? `<ul class="lf-steps">${parts.of.map((p) => { const got = parts.have.includes(p); return `<li class="${got ? "done" : ""}">${got ? icon("check") : '<i class="lf-box"></i>'}<span>${tx(parts.names[p])}</span></li>`; }).join("")}</ul>` : ""}`;
    };
    sheet({
      title: v.found ? esc(info.en) : t("Not found yet", "Sin encontrar"), es: v.found ? esc(info.es) : "", art: shape(kind, !!v.found, 48),
      sub: `${rarity(C, info.rarity)}${v.donated ? inMuseum : v.have ? pill(t(`${v.have} in your bag`, `${v.have} en tu bolsa`)) : ""}`,
      body: body(), actions: !v.donated && C.has(kind, id) ? [{ label: "Give to the museum", es: "Regalar al museo", do: "donate", primary: true }] : [],
      on: {
        donate: (b, sh) => {
          const r = C.donate(kind, id);
          if (!r.ok) return app.toast(esc(r.line.text));
          sh.set(body(r));
          sh.el.querySelector(".lf-sh-acts")?.remove();
          sh.el.querySelector(".lf-sh-sub").innerHTML = rarity(C, info.rarity) + inMuseum;
          app.toast(t("Thank you! It's in the museum now.", "¡Gracias! Ya está en el museo."));
        }
      },
      onClose: refresh
    });
  }
  function bagTab(C) {
    return list(C.bag().map((x) => {
      const piece = x.kind === "fossil-piece", kind = piece ? "fossil" : x.kind;
      return { title: tx(x), art: shape(kind, !piece, 40), do: "item", data: { kind }, id: x.id, right: piece ? "" : `<b class="lf-n">×${x.n}</b>`,
        sub: `${rarity(C, x.rarity)}${piece ? `<span>${t(`${x.n} of ${x.of} pieces`, `${x.n} de ${x.of} piezas`)}</span>` : x.donated ? pill(t("One is in the museum", "Uno está en el museo"), "done") : ""}` };
    }), { empty: ["Your collection bag is empty. Catch bugs, comb the beach and dig for fossils on the islands.", "Tu bolsa de colección está vacía. Atrapa bichos, busca en la playa y excava fósiles en las islas."], emptyIcon: "museum" });
  }
  function trophyTab(C) {
    return list(C.trophies().map((x) => ({
      title: tx(x), art: `<span class="lf-tro${x.got ? " got" : ""}">${icon("trophy", 26)}</span>`, dim: !x.got, right: x.got ? pill(t("Earned", "Ganado"), "done") : "",
      sub: `<span>${tx(x.desc)}</span>${x.got ? "" : `<span class="lf-prog">${bar(x.prog[0], x.prog[1])}<small>${x.prog[0]}/${x.prog[1]}</small></span>`}${[x.title ? `${t("Title", "Título")}: ${tx(x.title)}` : "", x.decor ? `${t("Decoration", "Decoración")}: ${tx(x.decor)}` : ""].filter(Boolean).map((r) => `<span>${icon("gift")} ${r}</span>`).join("")}`
    })));
  }
  function titleTab(C) {
    const got = C.titles(), cur = C.title(), curId = cur && cur.id, ts = C.trophies(), locked = Object.keys(C.TITLES).filter((id) => !got.some((x) => x.id === id));
    on.title = (b) => { const r = C.title(b.dataset.id === "none" ? null : b.dataset.id); app.toast(r ? t("Your title", "Tu título") + ": " + esc(r.text) : t("No title", "Sin título")); refresh(); };
    const mark = (x) => `<span class="lf-radio${x ? " on" : ""}" aria-hidden="true"></span>`;
    return `<p class="muted">${t("Your title shows under your name on the island. Earn more with museum trophies.", "Tu título sale debajo de tu nombre en la isla. Gana más con los trofeos del museo.")}</p>
      ${list([{ title: t("No title", "Sin título"), do: "title", id: "none", right: mark(!curId) }].concat(got.map((x) => ({ title: tx(x), do: "title", id: x.id, right: mark(x.id === curId) }))))}
      ${locked.length ? `<h2 class="lf-h">${two("Still to earn", "Por ganar")}</h2>${list(locked.map((id) => ({ title: tx(C.TITLES[id]), art: icon("lock", 22), dim: true, sub: trophyOf(ts, (x) => x.title && x.title.id === id) })))}` : ""}`;
  }
  function decorTab(C) {
    const ts = C.trophies();
    return `<p class="muted">${t("Museum trophies give decorations for your island. Find them in your bag to place them.", "Los trofeos del museo dan decoraciones para tu isla. Búscalas en tu bolsa para ponerlas.")}</p>
      ${list(C.decorations().map((x) => ({ title: tx(x), art: x.got ? icon("gift", 26) : icon("lock", 22), dim: !x.got,
        sub: x.got ? pill(t("Yours", "Tuya"), "done") : trophyOf(ts, (y) => y.decor && y.decor.id === x.id) })))}`;
  }
  // The Progress tab: a card into the museum book.
  function trophyCard() {
    const C = W("COLLECT");
    if (!C) return "";
    const hs = C.museum(), ts = C.trophies(), cur = C.title(), total = sum(hs, "total"), don = sum(hs, "donated"), got = ts.filter((x) => x.got).length;
    return `<button type="button" class="card lf-card lf-trophy-card" data-act="life" data-p="museum">${window.POCO_UI.ring(total ? don / total : 0, 52, `${don}`)}<span><b>${two("Collection", "Colección")}</b><small class="muted">${t(`${don} of ${total} in the museum, ${got} of ${ts.length} trophies`, `${don} de ${total} en el museo, ${got} de ${ts.length} trofeos`)}${cur ? ` · ${esc(cur.text)}` : ""}</small></span>${icon("arrow")}</button>`;
  }

  /* ---------- quests (life/quests.js): a row opens the villager's quest card ---------- */
  const KIND = { word: ["Words", "Palabras"], cap: ["Capitals", "Capitales"], pres: ["Presidents", "Presidentes"], flag: ["Flags", "Banderas"] };
  const QGROUPS = [["started", "In progress", "En curso", "quests"], ["new", "Villagers are asking", "Los vecinos piden", "quests"], ["done", "Done", "Terminados", "check"]];
  function quests(Q) {
    const all = Q.today();
    if (!all.length) return `<div class="card lf-card">${empty("No quests right now. Say hi to the villagers.", "No hay encargos ahora. Saluda a los vecinos.", "quests")}</div>`;
    on.quest = (b) => Q.open(b.dataset.id, { onClose: refresh });
    return `<div class="lr-list">${QGROUPS.map(([g, en, es, ic]) => {
      const qs = all.filter((q) => q.state === g);
      return qs.length ? section("life-q-" + g, { title: en, es: bilingual() ? es : "", ic: icon(ic), badge: g === "done" ? "" : String(qs.length) },
        list(qs.map((q) => { const k = KIND[q.kind] || KIND.word; return { title: t(`${k[0]}: ${q.n} ${q.n === 1 ? "question" : "questions"}`, `${k[1]}: ${q.n} ${q.n === 1 ? "pregunta" : "preguntas"}`),
          art: tile("quests"), done: g === "done", sub: `<span>${icon("villagers")} ${esc(q.name)}</span>`, do: "quest", id: q.id }; }))) : "";
    }).join("")}</div>`;
  }

  /* ---------- events (life/events.js draws its calendar here) and the album (life/social.js) ---------- */
  const RENDER = { villagers, shops, museum, quests, events: () => '<div class="lf-host"></div>', album: () => '<div class="card lf-card lf-host"></div>' };
  const AFTER = { events: (E, page) => E.render(page.querySelector(".lf-host")), album: (P, page) => P.album.view(page.querySelector(".lf-host")) };

  /* ---------- status lines for Me and the phone ---------- */
  const todayEvents = () => { const E = W("EVENTS"); return E && E.today ? E.today() : null; };
  const STATUS = {
    villagers: (N) => { const n = villagerList(N).length; return t(`${n} villagers`, `${n} vecinos`); },
    shops: (S) => { const n = S.list().filter((x) => x.open).length; return t(`${n} open now`, `${n} abiertas`); },
    museum: (C) => { const hs = C.museum(), d = sum(hs, "donated"); return t(`${d} of ${sum(hs, "total")} in the museum`, `${d} en el museo`); },
    events: () => { const ev = todayEvents() || []; return ev.length ? t(`Today: ${esc(ev[0].title[0])}`, `Hoy: ${esc(ev[0].title[1])}`) : t("Nothing today", "Nada hoy"); },
    quests: (Q) => { const n = Q.today().filter((q) => q.state !== "done").length; return t(`${n} to help with`, `${n} pendientes`); },
    album: (P) => { const n = P.album.list().length; return t(`${n} photos`, `${n} fotos`); }
  };
  function status(k) {
    const m = W(MOD[k]);
    try { return m ? STATUS[k](m) : ""; } catch (e) { console.error("life status", e); return ""; }
  }
  // Something waits: an event today.
  const dots = () => ({ events: !!(todayEvents() || []).length });
  const badge = () => dots().events;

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

  Object.assign(L, { open, pages: PAGES, meSection, phoneMenu, badge, dots, status, refresh, trophyCard });
})();
