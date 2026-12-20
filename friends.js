/* Personal island visits and gifts. The account and navigation belong to app.js. */
(function () {
  "use strict";
  const app = window.POCO_APP, cloud = window.POCO_CLOUD, api = cloud.isl;
  const { esc, bi } = app, catalog = window.ISLAND_CATALOG.items;
  const account = () => app.S && cloud.on && cloud.user()?.id;
  const retry = () => app.toast(bi("Couldn't connect. Try again.", "No se pudo conectar. Inténtalo de nuevo."));
  const label = (item) => bi(esc(item.en), esc(item.es));
  const art = {
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2"/>',
    heart: '<path fill="currentColor" d="M12 21C8 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-6 10-10 13Z"/>',
    gift: '<path d="M4 11v10h16V11M2 7h20v4H2zM12 7v14M12 7C2 8 5 0 9 3q2 1 3 4c10 1 7-7 3-4q-2 1-3 4Z"/>',
    boat: '<path d="M2 16h20l-4 5H6zM11 3v10H4zM14 5v8h6z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>'
  };
  const icon = (id) => `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round">${art[id]}</svg>`;

  // Compare only public fields, so ordinary lesson saves and caching the code don't
  // restart the timer. Check the current account and side again before publishing.
  let timer, pending, published;
  function snapshot(id, eco) {
    return JSON.stringify([id, app.S.settings.name, eco.placed, eco.indoor, eco.wall, eco.floor, eco.wear, eco.coop, eco.land, eco.total, app.look?.(), window.POCO_CROPS?.publicView(eco)]); // crops: cloud.js publishes them as land.crops
  }
  async function publish(id, eco) {
    clearTimeout(timer);
    pending = null;
    const version = snapshot(id, eco);
    if (published === version && eco.code) return eco.code;
    const code = await api.publish(eco, app.S.settings.name, app.look?.());
    if (account() === id && app.S.eco === eco) {
      published = version;
      if (code !== eco.code) { eco.code = code; app.save(); }
    }
    return code;
  }
  function schedule() {
    const id = account(), eco = app.S?.eco;
    if (!id || !eco) { clearTimeout(timer); pending = null; return; }
    const version = snapshot(id, eco);
    if (pending === version) return;
    clearTimeout(timer);
    pending = null;
    if (version === published) return;
    pending = version;
    timer = setTimeout(() => {
      pending = null;
      if (account() === id && app.S.eco) publish(id, app.S.eco).catch(() => {}); // retry on the next save
    }, 5000);
  }
  app.onSave.push(schedule);
  window.addEventListener("online", schedule);
  setTimeout(async () => {
    const id = account();
    if (!id) return;
    schedule();
    try {
      const gifts = await api.inbox();
      if (gifts.length && account() === id && !document.querySelector(".fr-page")) {
        app.toast(bi("A gift is waiting in Friends", "Tienes un regalo en Amistades"));
      }
    } catch (e) { /* offline */ }
  }, 1800);

  /* ---------- who is online now, and where (realtime.js) ---------- */
  const RT = window.POCO_RT;
  const isles = { en: ["On English Island", "En la isla de Inglés"], geo: ["On Geography Island", "En la isla de Geografía"], es: ["On Spanish Island", "En la isla de Español"] };
  function where(loc, friends) {
    if (!loc || !loc.w) return { text: bi("Online", "En línea") };
    if (loc.w !== "home") return { text: bi(...isles[loc.w]), to: loc.w };
    const mine = loc.o === account(), theirs = !mine && friends.find((f) => f.user_id === loc.o);
    const join = { owner: loc.o, inside: loc.in };
    if (mine) return Object.assign({ text: loc.in ? bi("In your house", "En tu casa") : bi("On your island", "En tu isla") }, join);
    if (!theirs) return { text: bi("Visiting a friend", "De visita") };
    if (loc.o === loc.id) return Object.assign({ text: loc.in ? bi("In their house", "En su casa") : bi("On their island", "En su isla") }, join);
    const name = esc(theirs.name || bi("a friend", "una amistad"));
    return Object.assign({ text: loc.in ? bi(`In ${name}'s house`, `En la casa de ${name}`) : bi(`On ${name}'s island`, `En la isla de ${name}`) }, join);
  }
  function onlineRows(friends) {
    const list = RT && RT.on ? RT.online() : [];
    if (!list.length) return "";
    return `<h2><i class="fr-dot" aria-hidden="true"></i>${bi("Online now", "En línea ahora")}</h2>` + list.map((f) => {
      const w = where(f.loc && Object.assign({ id: f.id }, f.loc), friends), name = esc(f.name || bi("Friend", "Amistad"));
      const can = w.to || w.owner;
      return `<div class="fr-line fr-here"><div><b>${name}</b><span class="small">${w.text}</span></div>
        ${can ? `<button class="btn small" data-act="join" data-id="${esc(f.id)}">${bi("Join", "Ir")}</button>` : ""}</div>`;
    }).join("");
  }
  async function visitFriend(userId, inside) {
    const island = await api.visit(userId);
    if (!island) { app.toast(bi("Island not found", "No se encontró la isla")); return false; }
    window.MISSIONS?.note("visit"); // MISSION HOOK
    if (RT) RT.pending = inside ? { owner: userId, inside: true } : null;
    app.island({ home: true, visit: { id: userId, name: island.name, eco: island.eco, heart: () => window.POCO_FRIENDS.heart(userId) } });
    return true;
  }

  const sent = () => bi("Heart sent", "Corazón enviado");
  const sending = new Set();
  async function heart(userId) {
    const id = account();
    if (!id || sending.has(userId)) return;
    sending.add(userId);
    try {
      const ok = await api.send(userId, "heart");
      if (account() !== id) return;
      app.toast(ok ? sent() : bi("You already sent a heart today", "Ya mandaste un corazón hoy"));
      return true;
    } catch (e) {
      if (account() === id) retry();
    } finally { sending.delete(userId); }
  }

  function available(eco, item) {
    if (item.cat === "companions" || item.id === "memorial" || item.cat === "land" || item.cat === "fields" || item.cat === "crew" || (item.cat === "farm" && item.id !== "coop")) return false;
    if (item.id === "coop" && (eco.coop.eggs.length || eco.coop.chickens.length || eco.farm.pens.coop?.ready || eco.farm.pens.coop?.limit > 1)) return false;
    if (item.finish && eco[item.finish] === item.id) return false;
    const used = (item.cat === "home" ? eco.indoor : eco.placed).filter((p) => p.id === item.id).length;
    const worn = item.who && eco.wear[item.who]?.[item.slot];
    return eco.inv[item.id] > used + (worn && (worn === item.id || worn === item.color) ? 1 : 0);
  }

  function friendRow(f, index) {
    const name = esc(f.name || bi("Friend", "Amistad"));
    return `<article class="fr-friend" data-index="${index}">
      <div class="fr-line"><h3><span aria-hidden="true">${icon("boat")}</span>${name}</h3>
        ${window.POCO_CHAT ? `<button class="btn small alt fr-chat" data-act="chat">${icon("chat")}<span>${bi("Messages", "Mensajes")}</span><b class="ch-count" data-chat-count="${esc(f.user_id)}" hidden></b></button>` : ""}
        <button class="btn small" data-act="visit">${bi("Visit", "Visitar")}</button></div>
      <div class="fr-actions">
        <button class="btn alt" data-act="heart" ${f.sent_today ? "disabled" : ""}>${icon("heart")}<span>${f.sent_today ? sent() : bi("Send a heart", "Mandar un corazón")}</span></button>
        <button class="btn alt" data-act="gift" aria-expanded="false">${icon("gift")}<span>${bi("Send a gift", "Mandar un regalo")}</span></button>
      </div>
      <div class="fr-picker" hidden></div>
    </article>`;
  }
  function giftRow(g, index, friends) {
    const who = esc(friends.find((f) => f.user_id === g.from_id)?.name || "");
    const msg = g.kind === "heart" ? bi(`${who || "A friend"} sent you a heart`, `${who || "Una amistad"} te mandó un corazón`)
      : bi(`${who || "A friend"} sent you an item`, `${who || "Una amistad"} te mandó un objeto`);
    return `<article class="fr-line fr-gift" data-index="${index}">
      ${icon(g.kind === "heart" ? "heart" : "gift")}<div>${msg}
      ${g.note ? `<p class="small">“${esc(g.note)}”</p>` : ""}</div>
      <button class="btn small alt" data-act="open">${bi("Open", "Abrir")}</button>
    </article>`;
  }
  function picker(eco) {
    const items = catalog.filter((item) => available(eco, item));
    if (!items.length) return `<p>${bi("No unused items to send yet.", "Todavía no tienes objetos libres para mandar.")}</p>`;
    return `<label>${bi("Choose an item", "Elige un objeto")}
      <select>${items.map((i) => `<option value="${i.id}">${label(i)}</option>`).join("")}</select></label>
      <input type="text" maxlength="140" placeholder="${bi("Note", "Nota")}" aria-label="${bi("Optional note", "Nota opcional")}">
      <button class="btn" data-act="send">${bi("Send one", "Mandar uno")}</button>`;
  }

  function render(code, friends, gifts) {
    return `<div class="fr-grid">
      <section class="card fr-invite">
        <div class="fr-postcard">
          <div>${bi("Your code", "Tu código")}
            <strong>${esc(code)}</strong>
            <button class="btn small" data-act="copy">${icon("copy")}${bi("Copy", "Copiar")}</button>
          </div>
        </div>
        <form id="fr-add">
          <h2><label for="fr-code">${bi("Add a friend", "Agregar amiga/o")}</label></h2>
          <div class="fr-line"><input id="fr-code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="6" placeholder="${bi("Code", "Código")}">
          <button type="submit" class="btn small">${bi("Add", "Agregar")}</button></div>
        </form>
      </section>
      <section class="card fr-inbox" ${gifts.length ? "" : "hidden"}>
        <h2>${bi("Gifts", "Regalos")}</h2>
        ${gifts.map((g, i) => giftRow(g, i, friends)).join("")}
      </section>
      <section class="card fr-list">
        <div class="fr-online">${onlineRows(friends)}</div>
        <h2>${bi("My friends", "Mis amistades")}</h2>
        ${friends.map(friendRow).join("") || `<p>${bi("Share your code to connect your islands.", "Comparte tu código para conectar sus islas.")}</p>`}
      </section>
    </div>`;
  }

  function page() { return showFriends(); }
  async function showFriends(host) {
    const id = account();
    // Embedded lists share all of the usual actions. Keep the island's global handlers intact.
    const again = () => showFriends(host);
    function actions(handlers) {
      if (!host) return app.setAct(handlers);
      host.onclick = e => {
        const b = e.target.closest("[data-act]");
        if (b && handlers[b.dataset.act]) {
          e.stopPropagation();
          handlers[b.dataset.act](b);
        }
      };
    }
    function show(html) {
      if (host) host.innerHTML = html;
      else app.show(html, "friends");
    }
    actions({ back: () => app.island({ home: true }) }); // BASE.acct opens the existing sign-in page.
    show(`<div class="fr-page">
      <div class="topbar"><button data-act="back" aria-label="${bi("Back", "Volver")}">${icon("back")}</button>
        <h1>${bi("Friends", "Amistades")}</h1><img alt="" src="art/cozy/bunny-happy.png"></div>
      <div id="fr-body">${id ? `<p class="center">${bi("Loading…", "Cargando…")}</p>` :
        `<section class="card center"><p>${bi("You need an account to visit friends and exchange gifts.", "Necesitas una cuenta para visitar a tus amistades e intercambiar regalos.")}</p>
        ${cloud.on ? `<button class="btn" data-act="acct">${bi("Sign in", "Entrar")}</button>` : bi("Accounts are unavailable.", "Las cuentas no están disponibles.")}</section>`}</div>
    </div>`);
    if (!id) return;
    const root = (host || document).querySelector("#fr-body"), eco = app.ECO();
    const active = () => root.isConnected && account() === id && app.S.eco === eco;
    let code, friends, gifts;
    try {
      code = await publish(id, eco);
      if (!active()) return;
      [friends, gifts] = await Promise.all([api.friends(), api.inbox()]);
    } catch (e) {
      if (!root.isConnected) return;
      if (!account()) return again();
      actions({ back: () => app.island({ home: true }), again });
      root.innerHTML = `<div class="card center"><p>${bi("Couldn't load your friends.", "No se pudieron cargar tus amistades.")}</p>
        <button class="btn" data-act="again">${bi("Try again", "Intentar de nuevo")}</button></div>`;
      return;
    }
    if (!active()) return;
    window.MISSIONS?.friends(friends.length); // MISSION HOOK: "visit a friend" or "add a friend"
    root.innerHTML = render(code, friends, gifts);
    window.POCO_CHAT?.badges(root); // unread messages per friend (chat.js)
    if (RT && RT.on) {
      RT.start();
      const live = root.querySelector(".fr-online"), off = RT.listen((e) => {
        if (!active()) { off(); return; }
        if (e.type === "presence") live.innerHTML = onlineRows(friends);
      });
    }
    let busy = false;
    const form = root.querySelector("form"), input = form.querySelector("input");
    form.onsubmit = async (e) => {
      e.preventDefault();
      const add = form.querySelector("button"), value = input.value.trim().toUpperCase();
      if (busy || add.disabled || !active()) return;
      if (!/^[A-HJ-NP-Z2-9]{6}$/.test(value)) return app.toast(bi("Check the six characters", "Revisa los seis caracteres"));
      if (value === code) return app.toast(bi("That's your own code", "Ese es tu propio código"));
      busy = add.disabled = true;
      try {
        const friend = await api.addFriend(value);
        if (!active()) return;
        if (friends.some((f) => f.user_id === friend.user_id)) return app.toast(bi("Already friends", "Ya son amigos"));
        app.toast(bi("Friend added", "Amistad agregada"));
        if (RT) RT.refresh();
        window.MISSIONS?.note("friend"); // MISSION HOOK
        again();
      } catch (e) {
        if (!active()) return;
        if (e.status === 404) app.toast(bi("Code not found", "No se encontró el código"));
        else retry();
      } finally { busy = add.disabled = false; }
    };

    const row = (b) => b.closest("article");
    const friendId = (b) => friends[row(b).dataset.index].user_id;
    // Keep a second click from spending the same item while awaiting the server.
    const run = (fn) => async (b) => {
      if (busy || !active()) return;
      busy = true;
      b.disabled = true;
      try { await fn(b); }
      catch (e) { if (active()) retry(); }
      finally { busy = false; b.disabled = false; }
    };
    actions({
      back: () => { if (!busy) app.island({ home: true }); },
      copy: async () => {
        try {
          await navigator.clipboard.writeText(code);
          if (active()) app.toast(bi("Code copied", "Código copiado"));
        } catch (e) {
          if (!active()) return;
          const selection = window.getSelection();
          selection.selectAllChildren(root.querySelector(".fr-postcard strong"));
          let copied = false;
          try { copied = document.execCommand("copy"); } catch (err) { /* keep selected for manual copy */ }
          if (copied) selection.removeAllRanges();
          app.toast(copied ? bi("Code copied", "Código copiado") : bi("Hold the code to copy it", "Mantén presionado el código para copiarlo"));
        }
      },
      chat: (b) => { const f = friends[row(b).dataset.index]; window.POCO_CHAT?.page(f.user_id, f.name); },
      visit: run(async (b) => {
        if (active()) await visitFriend(friendId(b));
      }),
      // Sail to a friend who is online right now: their island, their house, or a learning island.
      join: run(async (b) => {
        const f = RT.online().find((x) => x.id === b.dataset.id);
        const w = f && where(f.loc && Object.assign({ id: f.id }, f.loc), friends);
        if (!w || (!w.to && !w.owner)) { root.querySelector(".fr-online").innerHTML = onlineRows(friends); return; }
        if (w.to) return app.sail(w.to);
        if (w.owner === id) { RT.pending = w.inside ? { owner: id, inside: true } : null; return app.sail("home"); }
        await visitFriend(w.owner, w.inside);
      }),
      heart: async (b) => {
        b.disabled = true;
        if (await heart(friendId(b))) b.querySelector("span").textContent = sent();
        else b.disabled = false;
      },
      gift: (b) => {
        const box = row(b).querySelector(".fr-picker");
        box.hidden = !box.hidden;
        b.setAttribute("aria-expanded", String(!box.hidden));
        if (!box.hidden) box.innerHTML = picker(eco);
      },
      send: run(async (b) => {
        const box = row(b).querySelector(".fr-picker"), value = box.querySelector("select").value;
        const item = catalog.find((i) => i.id === value);
        if (!available(eco, item)) { box.innerHTML = picker(eco); return; }
        if (!await api.send(friendId(b), "item", item.id, box.querySelector("input").value.trim())) return retry();
        if (account() !== id || app.S.eco !== eco) return;
        if (--eco.inv[item.id] === 0) delete eco.inv[item.id];
        app.save();
        if (item.cat === "dish") window.POCO_KITCHEN?.gave?.(item.id);
        root.querySelectorAll(".fr-picker").forEach((p) => { p.hidden = true; });
        root.querySelectorAll('[data-act="gift"]').forEach((g) => g.setAttribute("aria-expanded", "false"));
        app.toast(bi("Gift sent", "Regalo enviado"));
      }),
      open: run(async (b) => {
        const gift = gifts[row(b).dataset.index], item = catalog.find((i) => i.id === gift.item);
        if (gift.kind === "item") {
          if (!item) return app.toast(bi("Update the app to open this gift", "Actualiza la app para abrir este regalo"));
          if (item.cat !== "basket" && item.cat !== "produce" && item.cat !== "dish" && eco.inv[item.id] >= (item.max || 1)) {
            return app.toast(bi("You have the maximum. Your gift will wait.", "Ya tienes el máximo. Tu regalo te espera."));
          }
        }
        const opened = await api.open(gift.id);
        if (account() !== id || app.S.eco !== eco) return;
        if (!opened) app.toast(bi("Already opened", "Ya se abrió"));
        else if (gift.kind === "item") {
          eco.inv[item.id] = (eco.inv[item.id] || 0) + 1;
          app.save();
          app.toast(label(item));
        } else app.toast(bi("A heart for you!", "¡Un corazón para ti!"));
        row(b).remove();
        if (!root.querySelector(".fr-gift")) root.querySelector(".fr-inbox").hidden = true;
      })
    });
  }
  window.POCO_FRIENDS = { page, heart, phone: showFriends };
})();
