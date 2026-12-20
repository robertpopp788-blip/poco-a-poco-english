import { scenery, tile } from "./phoneArt.js";

const apps = {
  map: ["Map", "Mapa"], missions: ["Missions", "Misiones"], chat: ["Chat", "Platicar"], friends: ["Friends", "Amigos"],
  shop: ["Shop", "Tienda"], bag: ["Bag", "Bolsa"], decorate: ["Decorate", "Decorar"], home: ["My island", "Mi isla"],
  farm: ["Farm & Fields", "Granja y huerto"], kitchen: ["Kitchen", "Cocina"], pets: ["Companions", "Mascotas"], trophy: ["Trophies", "Trofeos"],
  diary: ["Diary", "Diario"], wardrobe: ["Wardrobe", "Ropero"], camera: ["Camera", "Cámara"], settings: ["Settings", "Ajustes"],
  taxes: ["Taxes", "Impuestos"], list: ["List", "Lista"], heart: ["Leave a heart", "Dejar corazón"],
  life: ["Village", "Pueblo"]
};
const carrot = '<svg viewBox="0 0 28 28" width="23" height="23" aria-hidden="true"><path d="M17 11Q12 0 17 1Q20 1 19 8Q23 0 26 3Q28 6 21 9Q30 8 26 13L17 12" fill="#429660"/><path d="M3 25Q1 23 10 10C15 3 25 12 19 17Q5 27 3 25" fill="#fa8234" stroke="#d45d21"/><path d="m10 12 3 2m0 5 2 1m-9-2 2 1" stroke="#ffcc81" stroke-width="2" stroke-linecap="round"/></svg>';
const arrow = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>';

// Keep the existing data-eco actions in one place, including while the phone is tucked away.
export function islandBar({ el, api, eco, visit, decorate, home }) {
  const { two, bilingual } = api;
  const jobs = !visit && window.POCO_JOBS;
  const tray = jobs ? ["camera","taxes","settings","list"] : ["camera","settings","list"];
  const bar = document.createElement("nav");
  bar.setAttribute("aria-label", two("Island", "Isla"));
  bar.className = "isle-tools";
  el.append(bar); el.classList.add("isle-bar");
  const name = { en: "English Island", geo: "Geography Island", es: "Spanish Island", home: visit ? "Island visit" : "My island" }[api.world];
  const wallet = visit ? tile("heart") : `<span class="isle-wallet" aria-label="${two("Carrots", "Zanahorias")}">${carrot}<b></b></span>`;
  const life = !visit && window.POCO_LIFE_UI?.phoneMenu; // life/ui-pages.js: villagers, shops, collections, events, quests, album
  const icon = id => `<button class="phone-app" type="button" data-eco="${id}">${id === "life" ? window.POCO_LIFE_UI.tile("life") : tile(id)}<span>${apps[id][0]}${bilingual ? `<small lang="es">${apps[id][1]}</small>` : ""}</span></button>`;
  const ids = visit ? ["heart", "chat", "friends"] :
    ["map", "missions", "chat", "friends", "shop", "bag", decorate ? "decorate" : "home", "farm", ...(api.kitchen ? ["kitchen"] : []), "pets", "trophy", "diary", "wardrobe", ...(life ? ["life"] : [])];
  bar.innerHTML = `<button type="button" class="phone-peek" aria-haspopup="dialog" aria-controls="islandPhone" aria-expanded="false">
      ${wallet}<span class="phone-pull">${arrow}Apps</span>
      <span class="phone-lights">${visit ? "" : tile("missions")}${tile("chat")}</span></button>
    <dialog id="islandPhone" class="isle-phone" aria-label="${two("Island phone", "Teléfono de la isla")}">
      <div class="phone-toast" role="status"></div>
      <div class="phone-display">
        <header class="phone-handle">
          <button type="button" class="phone-back" aria-label="${two("Apps", "Aplicaciones")}" hidden>${arrow}</button>
          ${wallet}<button type="button" class="phone-hide" aria-label="${two("Put away", "Guardar")}">${arrow}</button>
          <strong></strong>
        </header>
        <div class="phone-menu">
          <div class="phone-banner">${scenery}<time></time><b>${name}</b></div>
          <div class="phone-grid">${ids.map(icon).join("")}</div>
          <div class="phone-tray">${tray.map(icon).join("")}</div>
        </div>
      </div>
    </dialog>
    <div class="isle-alerts"></div>`;
  const peek = bar.querySelector(".phone-peek"), dialog = bar.querySelector("dialog");
  const screen = dialog.querySelector(".phone-display"), grid = screen.querySelector(".phone-menu");
  const heading = screen.querySelector(".phone-handle strong"), clock = screen.querySelector("time");
  const back = screen.querySelector(".phone-back"), hide = screen.querySelector(".phone-hide");
  const app = id => grid.querySelector('[data-eco="' + id + '"]');
  const alerts = bar.querySelector(".isle-alerts");
  if (!visit && api.petWarning) {
    const b = document.createElement("button");
    b.dataset.eco = "warning"; b.textContent = api.petWarning;
    if (!decorate) b.classList.add("guide-warning");
    alerts.append(b);
  }

  let page, opener, dispose, clockTimer, walking = false, messages = 0;
  const clockFormat = new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" });
  function time() { clock.textContent = clockFormat.format(new Date()); }
  function badge(id, ready, label) {
    const b = app(id);
    if (!b) return;
    b.classList.toggle("dot", !!ready);
    b.title = ready ? label : "";
    b.setAttribute("aria-label", two(...apps[id]) + (ready ? ", " + label : ""));
  }
  function refresh() {
    if (!el.isConnected) return;
    const n = Number(api.carrots?.() ?? eco?.carrots) || 0;
    for (const b of bar.querySelectorAll(".isle-wallet b")) b.textContent = n;
    const missions = !visit && api.dot?.();
    const state = api.eco || eco;
    const pets = !visit && api.today && state?.pets?.owned?.some(p => window.POCO_PETS?.mood(p, api.today()).missed);
    const pens = Object.values(state?.farm?.pens || {});
    const hungry = !visit && pens.some(p => p.animals.some(a => a.hunger > 0));
    const ready = !visit && window.POCO_CROPS?.status()?.ready;
    badge("missions", missions, two("Reward ready", "Premio listo"));
    const report = jobs && jobs.badge(), due = jobs && jobs.taxBadge();
    badge("pets", pets || report, [pets && two("Time to feed", "Hora de comer"),
      report && two("Daily report ready", "Informe diario listo")].filter(Boolean).join(", "));
    badge("taxes", due, two("Tax bill due", "Impuestos pendientes"));
    badge("farm", hungry || ready, hungry ? two("Hungry animals", "Animales con hambre") : two("Harvest ready", "Cosecha lista"));
    if (life) badge("life", window.POCO_LIFE_UI.badge?.(), two("Something's happening", "Algo está pasando"));
    peek.classList.toggle("reward", !!missions);
    peek.classList.toggle("care", !!(pets || hungry || ready || report || due));
    peek.setAttribute("aria-label", [two("Open phone", "Abrir teléfono"), !visit && two(n + " carrots", n + " zanahorias"),
      messages && two(messages + " new messages", messages + " mensajes nuevos"),
      ...Array.from(grid.querySelectorAll(".dot"), b => b.title)].filter(Boolean).join(", "));
  }
  function unread(n) {
    if (messages === n) return;
    messages = n;
    peek.classList.toggle("unread", n > 0);
    refresh();
  }
  refresh();
  addEventListener("poco:saved", refresh);
  const off = window.POCO_CROPS?.onChange(refresh);
  const offJobs = jobs ? jobs.onChange(refresh) : null;

  function reveal() { bar.classList.remove("dim"); }
  function motion(moving) {
    if (walking !== moving) bar.classList.toggle("dim", moving && !dialog.open);
    walking = moving;
  }
  el.addEventListener("pointerdown", reveal, true);
  bar.addEventListener("focusin", reveal);
  function open() {
    if (dialog.open) return;
    reveal(); refresh(); time();
    clockTimer = setInterval(time, 15000);
    peek.setAttribute("aria-expanded", "true");
    el.classList.add("isle-popup");
    dialog.showModal();
    grid.scrollTop = 0;
    // WebViews can deliver Android Back as history traversal instead of a dialog cancel.
    if (!history.state?.islandPhone) history.pushState({ islandPhone: true }, "");
  }
  function menu(restore = true) {
    const prev = opener, cleanup = dispose;
    if (page) page.hidden = true;
    page = opener = dispose = null;
    prev?.setAttribute("aria-expanded", "false");
    back.hidden = true; grid.hidden = false; heading.textContent = "";
    screen.classList.remove("phone-detail");
    dialog.style.removeProperty("--kb");
    cleanup?.();
    if (restore && dialog.open) prev?.focus({preventScroll:true});
  }
  function close(restore = false, popped = false) {
    if (!dialog.open) return;
    menu(false); clearInterval(clockTimer);
    dialog.close(); el.classList.remove("isle-popup");
    peek.setAttribute("aria-expanded", "false");
    if (restore) peek.focus({ preventScroll:true });
    if (!popped && history.state?.islandPhone) history.back();
  }
  function pop() { if (dialog.open && !history.state?.islandPhone) close(true, true); }
  addEventListener("popstate", pop);
  function panel(node, trigger, title, cleanup) {
    open();
    menu(false);
    page = node; opener = trigger; dispose = cleanup;
    if (node.parentElement !== screen) screen.append(node);
    screen.classList.add("phone-detail");
    grid.hidden = true; back.hidden = false; heading.textContent = title;
    trigger.setAttribute("aria-expanded", "true");
    node.hidden = false; node.scrollTop = 0;
    back.focus({ preventScroll:true });
  }
  function view(id, cleanup) {
    const node = document.createElement("section");
    node.className = "phone-view phone-" + id;
    panel(node, app(id), two(...apps[id]), () => { node.remove(); cleanup?.(); });
    return node;
  }
  function friends() {
    if (window.POCO_FRIENDS?.phone) window.POCO_FRIENDS.phone(view("friends"));
    else { close(); api.friends?.(); }
  }
  dialog.addEventListener("cancel", e => { e.preventDefault(); close(true); });
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(true);
  });
  back.onclick = () => menu();
  hide.onclick = () => close(true);
  peek.onclick = open;
  // The handle owns its gesture. Lists, chat and the map retain native scrolling.
  function swipe(handle, down) {
    let start, dragged = false;
    handle.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0) return;
      dragged = false;
      start = e.clientY;
      e.target.setPointerCapture(e.pointerId);
    });
    handle.addEventListener("pointermove", e => {
      if (!down || start == null || !e.isPrimary || api.reduce) return;
      const offset = Math.max(0, e.clientY - start);
      if (offset > 4) dialog.style.translate = "0 " + offset + "px";
    });
    handle.addEventListener("pointercancel", () => { start = null; dialog.style.removeProperty("translate"); });
    handle.addEventListener("pointerup", e => {
      if (start == null || !e.isPrimary) return;
      const distance = (e.clientY - start) * (down ? 1 : -1);
      start = null;
      dialog.style.removeProperty("translate");
      if (distance > 28) {
        dragged = true;
        if (down) close(true); else open();
      }
    });
    handle.addEventListener("click", e => {
      if (dragged && e.detail) { e.stopImmediatePropagation(); e.preventDefault(); }
      dragged = false;
    }, true);
  }
  swipe(peek, false);
  swipe(screen.querySelector(".phone-handle"), true);
  swipe(screen.querySelector(".phone-banner"), true);
  swipe(screen.querySelector(".phone-grid"), true);
  swipe(screen.querySelector(".phone-tray"), true);

  bar.addEventListener("click", async e => {
    const b = e.target.closest("[data-eco]");
    if (!b || b.disabled) return;
    const id = b.dataset.eco;
    if (id === "map" || b.classList.contains("ch-open")) return;
    if (id === "missions") {
      const node = view(id, () => window.MISSIONS?.close());
      api.missions?.(node, () => { if (page === node) menu(); });
      return;
    }
    if (id === "friends") return friends();
    if (id === "chat") {
      const node = view(id);
      node.innerHTML = `<p>${two("Sign in to chat with friends on the island.", "Entra para platicar con tus amigos en la isla.")}</p><button type="button" data-eco="friends">${two("Friends", "Amigos")}</button>`;
      return;
    }
    if (id === "camera") {
      const node = view(id);
      const url = api.photo();
      node.innerHTML = `<img alt="${name}"><a download="poco-island.png">${two("Save photo", "Guardar foto")}</a>`;
      node.querySelector("img").src = node.querySelector("a").href = url;
      return;
    }
    if (id === "pets" && jobs) {
      const node = view(id);
      node.innerHTML = `<button data-eco="jobs">${two("Jobs & report", "Trabajos e informe")}</button><button data-eco="care">${two("Care & feeding", "Cuidado y comida")}</button>`;
      return;
    }
    if (id === "life" && life) return window.POCO_LIFE_UI.phoneMenu(view(id), { world: api.world, close });
    if (id === "farm" && window.POCO_SHOP?.fields) {
      const node = view(id);
      node.innerHTML = `<button data-eco="animals">${two("Animals", "Animales")}</button><button data-eco="fields">${two("Fields", "Cultivos")}</button>`;
      return;
    }
    close();
    switch (id) {
      case "animals": case "farm": window.POCO_SHOP.farm(); break;
      case "fields": case "bag": case "wardrobe": case "diary": window.POCO_SHOP[id](); break;
      case "taxes": jobs.taxPage(); break;
      case "jobs": jobs.page(); break;
      case "pets": case "care": case "warning": api.pets(); break;
      case "shop": api.shop(); break;
      case "kitchen": api.kitchen?.(); break;
      case "trophy": window.MEM.trophy(); break;
      case "settings": api.settings(); break;
      case "list": api.exit(); break;
      case "decorate": decorate?.(); break;
      case "home": home?.(); break;
      case "heart":
        b.disabled = true;
        try {
          if (await visit.heart() === false) { b.disabled = false; break; }
          b.querySelector("span").textContent = two("Heart left", "Corazón enviado");
        } catch {
          b.disabled = false;
          api.toast(two("Try again", "Inténtalo de nuevo"));
        }
        break;
    }
  });
  function stop() {
    close(); off?.(); offJobs?.(); clearInterval(clockTimer);
    removeEventListener("popstate", pop);
    removeEventListener("poco:saved", refresh);
  }
  return { bar, app, dialog, panel, menu, close, stop, friends, refresh, unread, motion, get open() { return dialog.open; } };
}
