// Island chat: one Chat button on the island bar and a small panel with the log and a text box.
// What you write goes out on your own channel (multiplayer.js sends it) and shows in a bubble over
// your head for friends in the same place. Private messages that arrive (chat.js) show in the log too,
// and open the Messages view when tapped. The log and unread counts live in window.POCO_CHAT, so they
// survive sailing between islands. Every piece of text is set with textContent, never as HTML.
const ICON = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>';
const SEND = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 11.5 21 3l-6.5 18-3-7.5zM11.5 13.5 21 3"/></svg>';
const FLAG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 21V4m0 0h12l-2.5 4.5L17 13H5"/></svg>';
const CLOSE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

export function islandChat({ el, api, tools, say, place }) {
  const { two } = api;
  const rules = window.POCO_CHAT_RULES, store = window.POCO_CHAT;
  if (!rules || !store) return null;
  const tool = (en, es) => api.bilingual ? `${en}<small>${es}</small>` : en;

  const button = document.createElement("button");
  button.type = "button"; button.dataset.eco = "chat"; button.className = "ch-open";
  button.setAttribute("aria-expanded", "false");
  button.innerHTML = `${ICON}<span>${tool("Chat", "Platicar")}</span><b class="ch-badge" hidden></b>`;
  const panel = document.createElement("section");
  panel.className = "ch-panel"; panel.hidden = true;
  panel.id = "islMessages";
  button.setAttribute("aria-controls", panel.id);
  panel.setAttribute("aria-label", two("Chat", "Platicar"));
  panel.innerHTML = `<header><b>${two("Chat", "Platicar")}</b><span class="ch-who"></span>
      <button type="button" class="ch-x" aria-label="${two("Close", "Cerrar")}">${CLOSE}</button></header>
    <ol class="ch-log" aria-live="polite"></ol>
    <form class="ch-say" autocomplete="off">
      <input type="text" maxlength="${rules.MAX}" enterkeyhint="send" autocapitalize="sentences" spellcheck="true"
        aria-label="${two("Say something", "Di algo")}" placeholder="${two("Say something…", "Di algo…")}">
      <button type="submit" aria-label="${two("Send", "Enviar")}">${SEND}</button>
    </form>`;
  el.append(panel);
  const log = panel.querySelector(".ch-log"), form = panel.querySelector("form"), input = form.querySelector("input");
  const badge = button.querySelector(".ch-badge"), who = panel.querySelector(".ch-who");
  const { bar } = tools;
  const more = bar.querySelector('[data-eco="more"]'), missions = bar.querySelector('[data-eco="missions"]');
  if (more) more.before(button);
  else bar.append(button);
  // Make room for chat and quick replies on small screens. Move the actual
  // Missions button, so the reward indicator and click handler stay live.
  const compact = matchMedia(bar.querySelector(".isl-compass") ? "(max-width: 540px)" : "(max-width: 379px)");
  function fit() {
    if (!missions) return;
    if (compact.matches) bar.querySelector(".isle-more").prepend(missions);
    else bar.querySelector(".mp-dock").before(missions);
  }
  fit();
  compact.addEventListener("change", fit);

  // Typing must not walk the character (world.js listens for WASD and the arrows on window).
  for (const t of ["keydown", "keyup"]) panel.addEventListener(t, (e) => { e.stopPropagation(); if (t === "keydown" && e.key === "Escape") show(false); });
  function show(on) {
    if (on === !panel.hidden) return;
    if (on) tools.toggle(panel, button);
    else tools.close(true);
    if (on) {
      store.seen(); draw();
      log.scrollTop = log.scrollHeight;
      if (!matchMedia("(pointer: coarse)").matches) input.focus({ preventScroll: true });
      lift();
    } else input.blur();
  }
  button.addEventListener("click", () => show(panel.hidden));
  panel.querySelector(".ch-x").addEventListener("click", () => show(false));

  let last = [];
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const c = rules.clean(input.value);
    if (!c.ok) { if (c.why === "long") api.toast?.(two(`Keep it under ${rules.MAX} characters`, `Máximo ${rules.MAX} caracteres`)); return; }
    const now = Date.now();
    last = last.filter((t) => now - t < 60000);
    if (last.length >= 20 || now - (last.at(-1) || 0) < 700) { api.toast?.(two("Slow down a little", "Más despacio")); return; }
    last.push(now);
    input.value = "";
    say(c.text);
    store.note({ from: "me", name: two("You", "Tú"), text: c.text });
  });

  // ---------- the log ----------
  let asking = null; // the line whose report choices are open
  function line(e) {
    const li = document.createElement("li");
    li.className = "ch-line" + (e.from === "me" ? " me" : "") + (e.dm ? " dm" : "");
    const head = document.createElement("div");
    const name = document.createElement("b"); name.textContent = e.name || two("Friend", "Amistad");
    const time = document.createElement("time"); time.textContent = rules.clock(e.at);
    head.append(name);
    if (e.dm) { const tag = document.createElement("span"); tag.className = "ch-tag"; tag.textContent = two("private", "privado"); head.append(tag); }
    head.append(time);
    const text = document.createElement("p"); text.textContent = e.text;
    li.append(head, text);
    if (e.dm) {
      const go = document.createElement("button");
      go.type = "button"; go.className = "ch-go"; go.textContent = two("Open messages", "Abrir mensajes");
      go.addEventListener("click", () => store.page(e.from, e.name));
      li.append(go);
    } else if (e.from !== "me") {
      const flag = document.createElement("button");
      flag.type = "button"; flag.className = "ch-flag"; flag.innerHTML = FLAG;
      flag.setAttribute("aria-label", two("Report or mute", "Reportar o silenciar")); flag.title = flag.getAttribute("aria-label");
      flag.addEventListener("click", () => { asking = asking === e ? null : e; draw(); });
      li.append(flag);
      if (asking === e) {
        const row = document.createElement("div"); row.className = "ch-ask";
        const b = (label, fn) => { const x = document.createElement("button"); x.type = "button"; x.textContent = label; x.addEventListener("click", fn); return x; };
        row.append(
          b(two("Hide and report", "Ocultar y reportar"), () => { asking = null; store.reportLive(Object.assign(e, { place })); api.toast?.(two("Reported", "Reportado")); }),
          b(two(`Block ${e.name}`, `Bloquear a ${e.name}`), () => { asking = null; store.block(e.from, true); api.toast?.(two("Blocked", "Bloqueado")); }),
          b(two("Cancel", "Cancelar"), () => { asking = null; draw(); }));
        li.append(row);
      }
    }
    return li;
  }
  function draw() {
    const items = store.log.filter((e) => e.from === "me" || !store.blocked(e.from));
    const near = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
    if (items.length) log.replaceChildren(...items.map(line));
    else {
      const li = document.createElement("li"); li.className = "ch-empty";
      li.textContent = two("Friends in the same place see what you say.", "Tus amistades en el mismo lugar ven lo que dices.");
      log.replaceChildren(li);
    }
    if (near) log.scrollTop = log.scrollHeight;
  }
  function count() {
    if (!panel.hidden) store.seen();
    const n = store.log.filter((e) => e.fresh && !e.dm && !store.blocked(e.from)).length + store.unread();
    badge.hidden = !n; badge.textContent = n > 99 ? "99+" : String(n);
    button.setAttribute("aria-label", n ? two(`Chat, ${n} new`, `Platicar, ${n} nuevos`) : two("Chat", "Platicar"));
  }
  const off = store.listen(() => { if (!el.isConnected) return stop(); count(); if (!panel.hidden) draw(); });
  draw(); count();
  store.poll();

  // Phones: keep the panel above the on-screen keyboard.
  const vv = window.visualViewport;
  function lift() {
    if (!vv || panel.hidden) return;
    const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
    panel.style.setProperty("--kb", kb > 60 ? kb + "px" : "0px");
    if (kb > 60) log.scrollTop = log.scrollHeight;
  }
  vv?.addEventListener("resize", lift); vv?.addEventListener("scroll", lift);

  function stop() {
    off(); vv?.removeEventListener("resize", lift); vv?.removeEventListener("scroll", lift);
    compact.removeEventListener("change", fit);
    if (!panel.hidden) tools.close();
    button.remove(); panel.remove();
  }
  return {
    // Something a friend here said (multiplayer.js has already checked it).
    heard(from, name, text) { store.note({ from, name, text, fresh: panel.hidden, place }); },
    // How many friends are in this place now, shown in the panel's header.
    here(n) { who.textContent = n ? two(`${n} here`, `${n} aquí`) : two("No friends here now", "Nadie aquí ahora"); },
    stop, show,
    get open() { return !panel.hidden; }
  };
}
