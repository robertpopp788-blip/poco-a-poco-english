/* Chat between friends.
   - Private messages (Friends > Messages): saved by the server (setup_chat.sql), so they wait for a friend
     who is offline. They arrive live on the private "inbox:<id>" topic (realtime.js), and the app also polls.
   - Island chat (world/src/chat.js): what you say shows in a bubble over your head for friends in the same
     place, and in a small log. It is not saved.
   All text is shown with textContent, never as HTML. Blocking a friend stops their messages (the server
   refuses them) and hides what they say on the island. Reporting hides a message and flags it. */
(function () {
  "use strict";
  /* ---------- the rules, shared with the island and the tests ---------- */
  const MAX = 280;
  // Control characters and the invisible ones that flip text direction (the server strips the same set).
  const STRIP = /[\u0000-\u0008\u000B-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
  const size = (s) => Array.from(s).length; // characters, as the server counts them (an emoji is one)
  function clean(text) {
    if (typeof text !== "string") return { ok: false, text: "", why: "empty" };
    const t = text.replace(STRIP, "").replace(/\s+/g, " ").trim();
    if (!t) return { ok: false, text: "", why: "empty" };
    if (size(t) > MAX) return { ok: false, text: t, why: "long" };
    return { ok: true, text: t, why: "" };
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ID = /^[0-9a-f-]{36}$/i;
  // A private message from the server or the live topic, read defensively.
  function incoming(m, me) {
    if (!m || typeof m !== "object" || !ID.test(String(m.sender)) || !ID.test(String(m.receiver))) return null;
    const c = clean(m.body);
    if (!c.ok) return null;
    const id = Number(m.id), at = Date.parse(m.created);
    if (!Number.isSafeInteger(id) || id <= 0) return null;
    return { id, sender: m.sender, receiver: m.receiver, body: c.text, at: Number.isFinite(at) ? at : Date.now(), read: !!m.read, reported: !!m.reported, mine: m.sender === me };
  }
  function clock(at, now = Date.now()) {
    const d = new Date(at), today = new Date(now).toDateString() === d.toDateString();
    const t = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return today ? t : d.toLocaleDateString([], { month: "short", day: "numeric" }) + " " + t;
  }
  window.POCO_CHAT_RULES = { MAX, clean, esc, incoming, clock, size };

  const app = window.POCO_APP, cloud = window.POCO_CLOUD;
  if (!app || !cloud || !cloud.chat) return; // the tests load only the rules
  const api = cloud.chat, RT = window.POCO_RT, bi = app.bi;
  const me = () => (cloud.on && cloud.user()?.id) || null;

  /* ---------- state: blocked friends, unread counts, the island log ---------- */
  const listeners = new Set();
  const emit = () => listeners.forEach((f) => { try { f(); } catch (e) { console.error("chat", e); } });
  let blocked = new Set(), unread = new Map(), owner = null, open = null; // open = { id, add(msg) } while a Messages view shows
  const log = []; // island log: { key, from, name, text, at, dm, fresh }, newest last, 50 at most
  const KEY = () => "pocoapoco.chat.blocked." + owner;
  function reset() {
    const id = me();
    if (id === owner) return !!id;
    owner = id; unread = new Map(); log.length = 0;
    try { blocked = new Set(id ? JSON.parse(localStorage.getItem(KEY()) || "[]") : []); } catch (e) { blocked = new Set(); }
    if (id) { syncBlocks(); poll(); }
    emit();
    return !!id;
  }
  async function syncBlocks() {
    const id = owner;
    try {
      const list = await api.blocks();
      if (owner !== id) return;
      blocked = new Set(list); keepBlocks(); emit();
    } catch (e) { /* offline or setup_chat.sql not applied: keep the copy on this phone */ }
  }
  function keepBlocks() { try { localStorage.setItem(KEY(), JSON.stringify([...blocked])); } catch (e) { /* ignore */ } }
  function note(entry) {
    log.push(Object.assign({ key: Math.random().toString(36).slice(2), at: Date.now() }, entry));
    if (log.length > 50) log.splice(0, log.length - 50);
    emit();
  }
  const total = () => { let n = 0; unread.forEach((v, k) => { if (!blocked.has(k)) n += v; }); return n; };

  /* ---------- live and polled delivery ---------- */
  let pollT = 0, polling = false;
  async function poll() {
    clearTimeout(pollT);
    if (!reset() || document.hidden) return;
    const id = owner;
    if (!polling) {
      polling = true;
      try {
        const rows = await api.unread();
        if (owner === id) {
          const next = new Map((rows || []).filter((r) => ID.test(String(r.sender)) && r.n > 0).map((r) => [r.sender, Math.min(999, r.n | 0)]));
          if (open?.alive()) next.delete(open.id);
          const grew = [...next].some(([k, n]) => n > (unread.get(k) || 0));
          unread = next;
          if (grew || next.size) emit();
        }
      } catch (e) { /* offline or setup_chat.sql not applied */ }
      polling = false;
      open?.poll();
    }
    // Live delivery covers most of it: poll slowly when the inbox topic is up, faster when it isn't.
    pollT = setTimeout(poll, open ? (RT?.inboxLive?.() ? 20000 : 6000) : RT?.inboxLive?.() ? 90000 : 30000);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) poll(); });
  addEventListener("online", () => poll());
  if (RT && RT.on) RT.listen((e) => {
    if (e.type !== "dm" || !reset()) return;
    const m = incoming(e.data, owner);
    if (!m || m.receiver !== owner || blocked.has(m.sender)) return;
    const name = RT.friend(m.sender)?.name || "";
    if (open && open.id === m.sender && open.alive()) { open.add(m); return; }
    unread.set(m.sender, (unread.get(m.sender) || 0) + 1);
    note({ from: m.sender, name, text: m.body, at: m.at, dm: true, fresh: true });
  });
  setTimeout(() => { if (me()) poll(); }, 2500);

  /* ---------- block, report ---------- */
  async function block(id, on) {
    if (!reset() || !ID.test(String(id))) return false;
    if (on) blocked.add(id); else blocked.delete(id);
    keepBlocks();
    if (on) { for (let i = log.length - 1; i >= 0; i--) if (log[i].from === id) log.splice(i, 1); unread.delete(id); }
    emit();
    try { await api.block(id, on); return true; } catch (e) { return false; } // stays on this phone; the server catches up on the next change
  }
  // Island talk is not stored: hide the line and send a copy to the reports table.
  function reportLive(entry) {
    const i = log.indexOf(entry);
    if (i >= 0) log.splice(i, 1);
    emit();
    if (entry && ID.test(String(entry.from))) api.reportLive(entry.from, entry.text, entry.place || "island").catch(() => {});
  }

  /* ---------- the Messages view, one friend ---------- */
  const icons = {
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    send: '<path d="M3 11.5 21 3l-6.5 18-3-7.5zM11.5 13.5 21 3"/>',
    flag: '<path d="M5 21V4m0 0h12l-2.5 4.5L17 13H5"/>',
    block: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>'
  };
  const icon = (k, s = 20) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${icons[k]}</svg>`;
  const fail = (e) => app.toast(e && e.status === 429 ? bi("Slow down: wait a minute", "Más despacio: espera un minuto")
    : e && (e.status === 403 || e.status === 401) ? bi("Message not sent", "Mensaje no enviado") : bi("Couldn't send. Try again.", "No se pudo enviar. Inténtalo de nuevo."));

  async function page(friend, name) {
    if (!reset() || !ID.test(String(friend))) return window.POCO_FRIENDS?.page();
    const id = owner;
    name = String(name || RT?.friend(friend)?.name || "").slice(0, 64) || bi("Friend", "Amistad");
    const back = () => { open = null; window.POCO_FRIENDS ? POCO_FRIENDS.page() : app.home(); };
    app.setAct({ back });
    app.show(`<div class="fr-page ch-page">
      <div class="topbar"><button data-act="back" aria-label="${bi("Back", "Volver")}">${icon("back", 21)}</button>
        <h1>${bi("Messages", "Mensajes")}</h1></div>
      <section class="card ch-card">
        <div class="ch-head"><h2 class="ch-name"></h2>
          <button class="btn small alt" data-act="chBlock" aria-pressed="false">${icon("block", 18)}<span></span></button></div>
        <p class="small ch-blocked" hidden></p>
        <ol class="ch-hist" aria-live="polite"><li class="ch-empty">${bi("Loading…", "Cargando…")}</li></ol>
        <form class="ch-form" autocomplete="off">
          <input type="text" maxlength="${MAX}" enterkeyhint="send" autocapitalize="sentences" spellcheck="true"
            aria-label="${bi("Message", "Mensaje")}" placeholder="${bi("Write a message", "Escribe un mensaje")}">
          <button type="submit" class="btn" aria-label="${bi("Send", "Enviar")}">${icon("send")}<span>${bi("Send", "Enviar")}</span></button>
        </form>
        <p class="small ch-note"></p>
      </section></div>`, "friends");
    const root = document.querySelector(".ch-page"), list = root.querySelector(".ch-hist"), form = root.querySelector("form");
    const input = form.querySelector("input"), sendB = form.querySelector("button");
    root.querySelector(".ch-name").textContent = name;
    root.querySelector(".ch-note").textContent = bi(`Only you and ${name} can read these.`, `Solo tú y ${name} pueden leerlos.`);
    const alive = () => root.isConnected && owner === id;
    const msgs = new Map(); // id -> message (pending ones use negative ids)
    let pend = 0;
    function row(m) {
      const li = document.createElement("li");
      li.className = "ch-msg " + (m.mine ? "me" : "them") + (m.id < 0 ? " pending" : "");
      li.dataset.id = m.id;
      const p = document.createElement("p"); p.textContent = m.body;
      const t = document.createElement("time"); t.textContent = m.id < 0 ? bi("Sending…", "Enviando…") : clock(m.at);
      li.append(p, t);
      if (!m.mine) {
        const r = document.createElement("button");
        r.type = "button"; r.className = "ch-report"; r.dataset.act = "chReport";
        r.setAttribute("aria-label", bi("Hide and report", "Ocultar y reportar")); r.title = r.getAttribute("aria-label");
        r.innerHTML = icon("flag", 16);
        li.append(r);
      }
      return li;
    }
    function draw() {
      const all = [...msgs.values()].filter((m) => !m.reported).sort((a, b) => (a.id < 0) - (b.id < 0) || Math.abs(a.id) - Math.abs(b.id));
      const near = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
      list.replaceChildren(...all.map(row));
      if (!all.length) { const li = document.createElement("li"); li.className = "ch-empty"; li.textContent = bi(`Say hi to ${name}!`, `¡Saluda a ${name}!`); list.append(li); }
      if (near || pend) list.scrollTop = list.scrollHeight;
    }
    function drawBlock() {
      const on = blocked.has(friend), b = root.querySelector("[data-act=chBlock]");
      b.setAttribute("aria-pressed", String(on));
      b.querySelector("span").textContent = on ? bi("Unblock", "Desbloquear") : bi("Block", "Bloquear");
      const note = root.querySelector(".ch-blocked");
      note.hidden = !on;
      note.textContent = bi(`You blocked ${name}: they can't send you messages, and you won't see what they say on the islands.`,
        `Bloqueaste a ${name}: no te puede mandar mensajes y no verás lo que dice en las islas.`);
      input.disabled = sendB.disabled = on;
    }
    let reading = 0;
    function markRead() {
      clearTimeout(reading);
      reading = setTimeout(() => { if (alive()) api.read(friend).catch(() => {}); }, 400);
      if (unread.delete(friend)) emit();
      for (const e of log) if (e.dm && e.from === friend) e.fresh = false;
    }
    async function load() {
      try {
        const rows = await api.history(friend);
        if (!alive()) return;
        let added = false;
        for (const r of rows || []) {
          const m = incoming(r, id);
          if (!m || (m.sender !== friend && m.receiver !== friend)) continue;
          const old = msgs.get(m.id);
          if (!old || old.reported !== m.reported) { msgs.set(m.id, m); added = true; }
        }
        if (added || !msgs.size) draw();
        markRead();
      } catch (e) {
        if (!alive() || msgs.size) return;
        list.replaceChildren(Object.assign(document.createElement("li"), { className: "ch-empty", textContent: bi("Couldn't load your messages.", "No se pudieron cargar tus mensajes.") }));
      }
    }
    const view = { id: friend, alive, add(m) { msgs.set(m.id, m); draw(); markRead(); }, poll: () => { if (alive()) load(); else if (open === view) open = null; } };
    open = view;
    drawBlock();
    await load();
    poll();
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (!alive() || blocked.has(friend)) return;
      const c = clean(input.value);
      if (!c.ok) return app.toast(c.why === "long" ? bi(`Keep it under ${MAX} characters`, `Máximo ${MAX} caracteres`) : bi("Write something first", "Escribe algo primero"));
      const temp = { id: -(++pend), sender: id, receiver: friend, body: c.text, at: Date.now(), mine: true };
      msgs.set(temp.id, temp); input.value = ""; draw();
      try {
        const r = await api.send(friend, c.text);
        if (!alive()) return;
        msgs.delete(temp.id);
        const m = incoming(Object.assign({ sender: id, receiver: friend }, r), id);
        if (m) msgs.set(m.id, m);
      } catch (err) {
        if (!alive()) return;
        msgs.delete(temp.id);
        if (!input.value) input.value = c.text; // give the words back
        fail(err);
      }
      pend--; draw();
      input.focus();
    };
    app.setAct({
      back,
      chBlock: async () => {
        const on = !blocked.has(friend);
        if (on && !confirm(bi(`Block ${name}? You can unblock later.`, `¿Bloquear a ${name}? Puedes desbloquear después.`))) return;
        const saved = await block(friend, on);
        if (!alive()) return;
        drawBlock();
        app.toast(on ? bi("Blocked", "Bloqueado") : bi("Unblocked", "Desbloqueado"));
        if (!saved) app.toast(bi("Saved on this phone. It will reach the server later.", "Guardado en este teléfono. Llegará al servidor después."));
      },
      chReport: async (b) => {
        const m = msgs.get(Number(b.closest("li").dataset.id));
        if (!m || m.mine || !confirm(bi("Hide this message and report it?", "¿Ocultar este mensaje y reportarlo?"))) return;
        m.reported = true; draw();
        app.toast(bi(`Reported. You can also block ${esc(name)}.`, `Reportado. También puedes bloquear a ${esc(name)}.`));
        try { await api.report(m.id); } catch (e) { /* hidden here anyway */ }
      }
    });
  }

  /* ---------- the Friends page: unread counts on each friend's Messages button ---------- */
  function paint(root) {
    root.querySelectorAll("[data-chat-count]").forEach((b) => {
      const n = blocked.has(b.dataset.chatCount) ? 0 : unread.get(b.dataset.chatCount) || 0;
      b.textContent = n > 99 ? "99+" : String(n); b.hidden = !n;
      b.closest("button")?.setAttribute("aria-label", n ? bi(`Messages, ${n} new`, `Mensajes, ${n} nuevos`) : bi("Messages", "Mensajes"));
    });
  }
  function badges(root) {
    paint(root);
    const off = listen(() => { if (!root.isConnected) off(); else paint(root); });
    poll();
  }
  function listen(fn) { listeners.add(fn); return () => listeners.delete(fn); }

  window.POCO_CHAT = {
    page, badges, listen, block, reportLive, note, poll,
    log, // the island log (world/src/chat.js reads it)
    blocked: (id) => blocked.has(id),
    unread: (id) => (id ? (blocked.has(id) ? 0 : unread.get(id) || 0) : total()),
    seen() { let n = 0; for (const e of log) if (e.fresh && !e.dm) { e.fresh = false; n++; } if (n) emit(); },
    ready: () => reset()
  };
})();
