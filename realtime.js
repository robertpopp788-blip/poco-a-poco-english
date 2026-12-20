/* Realtime (Supabase Phoenix socket): presence, island channels and the private inbox. */
(function () {
  "use strict";
  const CFG = window.POCO_CONFIG || {}, cloud = window.POCO_CLOUD;
  const ON = !!(cloud && cloud.on && typeof WebSocket !== "undefined");
  const ENDPOINT = ON ? (CFG.realtime || CFG.url.replace(/\/+$/, "").replace(/^http/, "ws") + "/realtime/v1/websocket") : "";
  const WAIT = [1000, 2000, 5000, 10000, 30000], wait = (n) => WAIT[Math.min(n, 4)];
  const WORLDS = ["home", "en", "geo", "es"], PLAYERS = ["girl", "boy"], PETS = ["bunny", "parrot", "ajo"];
  const isPet = id => PETS.includes(id) || window.POCO_PETS?.types.has(id);
  const SLOT = /^[a-z][a-z0-9_]{0,23}$/;
  const ride = id => typeof id === "string" && SLOT.test(id) ? id : null;

  let ws = null, refs = 0, beat = 0, beatRef = null, tries = 0, retryT = 0, wanted = false, tokenT = 0, lastToken = null;
  const channels = new Map(), replies = new Map(), listeners = new Set();
  const ref = () => String(++refs);
  const up = () => ws && ws.readyState === 1;
  const raw = (msg) => up() ? (ws.send(JSON.stringify(msg)), true) : false;
  const emit = (e) => listeners.forEach((f) => { try { f(e); } catch (err) { console.error("realtime", err); } });
  const shut = (c) => { c.state = "closed"; c.presence = {}; };
  const dropAll = () => { replies.clear(); channels.forEach(shut); emit({ type: "presence" }); emit({ type: "status" }); };

  function connect() {
    if (!ON || !wanted || ws || document.hidden) return;
    const sock = ws = new WebSocket(ENDPOINT + "?apikey=" + encodeURIComponent(CFG.key) + "&vsn=1.0.0");
    sock.onopen = () => {
      if (ws !== sock) return;
      tries = 0;
      clearInterval(beat); beatRef = null;
      beat = setInterval(() => {
        if (beatRef) return sock.close();
        raw({ topic: "phoenix", event: "heartbeat", payload: {}, ref: beatRef = ref() });
      }, 25000);
      channels.forEach(join);
      emit({ type: "status" });
    };
    sock.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (err) { return; } if (ws === sock) route(m); };
    sock.onclose = () => {
      if (ws !== sock) return;
      ws = null; clearInterval(beat); dropAll();
      if (wanted && !document.hidden) { clearTimeout(retryT); retryT = setTimeout(connect, wait(tries++)); }
    };
  }
  function disconnect() {
    clearTimeout(retryT); clearInterval(beat);
    const sock = ws; ws = null;
    if (sock) try { sock.close(1000); } catch (e) {}
    dropAll();
  }
  function route(m) {
    if (m.event === "phx_reply") {
      if (m.ref === beatRef) { beatRef = null; return; }
      const cb = replies.get(m.ref); replies.delete(m.ref);
      return cb && cb(m.payload || {});
    }
    const c = channels.get(String(m.topic || "").replace(/^realtime:/, ""));
    if (!c || (m.join_ref && c.joinRef && m.join_ref !== c.joinRef)) return;
    const p = m.payload || {}, ev = m.event;
    if (ev === "presence_state") { c.presence = {}; for (const k in p) if (Array.isArray(p[k]?.metas)) c.presence[k] = { metas: p[k].metas.slice() }; emit({ type: "presence" }); }
    else if (ev === "presence_diff") { diff(c, p); emit({ type: "presence" }); }
    else if (ev === "broadcast") {
      if (c.sub === inbox()) { if (p.event === "dm") emit({ type: "dm", data: p.payload || {} }); }
      else if (p.event && c.sub !== mine()) emit({ type: "msg", from: c.id, ev: p.event, data: p.payload || {} });
    } else if (ev === "phx_error" || ev === "phx_close") { shut(c); emit({ type: "presence" }); rejoin(c); }
    else if (ev === "system" && p.status === "error") { c.state = "closed"; rejoin(c); }
  }
  function diff(c, { joins = {}, leaves = {} }) {
    const refsOf = (x) => new Set((x.metas || []).map((y) => y.phx_ref));
    for (const k in joins) {
      const fresh = refsOf(joins[k]);
      c.presence[k] = { metas: (c.presence[k]?.metas || []).filter((x) => !fresh.has(x.phx_ref)).concat(joins[k].metas || []) };
    }
    for (const k in leaves) {
      if (!c.presence[k]) continue;
      const gone = refsOf(leaves[k]), left = c.presence[k].metas.filter((x) => !gone.has(x.phx_ref));
      if (left.length) c.presence[k].metas = left; else delete c.presence[k];
    }
  }
  function push(c, event, payload, cb) {
    if (c.state !== "joined") return false;
    const r = ref();
    if (cb) replies.set(r, cb);
    return raw({ topic: "realtime:" + c.sub, event, payload, ref: r, join_ref: c.joinRef });
  }
  async function join(c) {
    if (!up() || c.state === "joining" || c.state === "joined") return;
    c.state = "joining";
    const token = await cloud.token().catch(() => null);
    if (!token || !up() || channels.get(c.sub) !== c) { c.state = "closed"; return; }
    lastToken = token;
    const r = c.joinRef = ref();
    replies.set(r, (p) => {
      if (channels.get(c.sub) !== c) return;
      if (p.status !== "ok") { c.state = "denied"; return; }
      c.state = "joined"; c.fails = 0;
      if (c.sub === mine()) track();
      emit({ type: "status" });
    });
    raw({
      topic: "realtime:" + c.sub, event: "phx_join", ref: r, join_ref: r,
      payload: { config: { broadcast: { self: false, ack: false }, presence: { key: me || "", enabled: c.sub !== inbox() }, postgres_changes: [], private: true }, access_token: token }
    });
  }
  function rejoin(c) {
    if (channels.get(c.sub) !== c) return;
    clearTimeout(c.t);
    c.t = setTimeout(() => join(c), wait(c.fails = (c.fails || 0) + 1));
  }
  function open(sub) {
    if (!channels.has(sub)) { const c = { sub, id: sub.slice(sub.indexOf(":") + 1), state: "closed", joinRef: null, presence: {} }; channels.set(sub, c); join(c); }
    return channels.get(sub);
  }
  function close(sub) {
    const c = channels.get(sub);
    if (!c) return;
    channels.delete(sub); clearTimeout(c.t);
    if (c.state === "joined") raw({ topic: "realtime:" + sub, event: "phx_leave", payload: {}, ref: ref(), join_ref: c.joinRef });
  }
  async function refreshToken() {
    const t = await cloud.token().catch(() => null);
    if (!t || t === lastToken) return;
    lastToken = t;
    channels.forEach((c) => push(c, "access_token", { access_token: t }));
  }

  let me = null, friends = new Map(), here = null, look = null, loaded = 0;
  const mine = () => "user:" + me, inbox = () => "inbox:" + me;
  const live = (sub) => !!(up() && channels.get(sub)?.state === "joined");
  function track() {
    const c = channels.get(mine()), h = here || {}, l = look || {};
    if (c) push(c, "presence", { type: "presence", event: "track", payload: { v: 1, w: h.w || null, o: h.o || null, in: !!h.in, riding: h.riding || null, p: l.p || null, pk: l.pk || null, wear: l.wear || null } });
  }
  function wear(w) {
    const out = { player: {}, pet: {} };
    for (const who in out) {
      const slots = w && w[who];
      if (slots && typeof slots === "object") for (const s in slots) if (SLOT.test(s) && typeof slots[s] === "string" && SLOT.test(slots[s])) out[who][s] = slots[s];
    }
    return out;
  }
  const lookOf = (m) => ({ p: PLAYERS.includes(m.p) ? m.p : "girl", pk: isPet(m.pk) ? m.pk : "bunny", wear: wear(m.wear) });
  function where(id) {
    const c = channels.get("user:" + id), metas = c && c.state === "joined" && c.presence[id]?.metas;
    if (!metas || !metas.length) return null;
    const m = metas[metas.length - 1] || {}, w = WORLDS.includes(m.w) ? m.w : null;
    return { w, o: w === "home" && typeof m.o === "string" && /^[0-9a-f-]{36}$/i.test(m.o) ? m.o : null, in: w === "home" && m.in === true, riding: ride(m.riding), ...lookOf(m) };
  }
  async function loadFriends() {
    const id = me;
    if (!id) return;
    try {
      const list = await cloud.isl.friends();
      if (me !== id) return;
      loaded = Date.now();
      const next = new Map(list.map((f) => [f.user_id, { id: f.user_id, name: String(f.name || "").slice(0, 64) }]));
      friends.forEach((f, k) => { if (!next.has(k)) close("user:" + k); });
      friends = next;
      friends.forEach((f, k) => open("user:" + k));
      emit({ type: "presence" });
    } catch (e) {}
  }
  function start() {
    const u = ON && cloud.user();
    if (!u || !u.id) { if (me) stop(); return false; }
    if (me && me !== u.id) stop();
    if (!me) { me = u.id; open(mine()); open(inbox()); }
    wanted = true;
    connect();
    if (Date.now() - loaded > 60000) loadFriends();
    clearInterval(tokenT); tokenT = setInterval(refreshToken, 240000);
    return true;
  }
  function stop() {
    wanted = false; clearInterval(tokenT);
    channels.forEach((c, k) => close(k));
    disconnect();
    channels.clear(); friends = new Map(); me = null; loaded = 0;
  }
  const wake = () => { if (wanted) { tries = 0; connect(); } };
  document.addEventListener("visibilitychange", () => document.hidden ? disconnect() : wake());
  addEventListener("pagehide", disconnect);
  addEventListener("online", wake);
  if (ON) { const out = cloud.signOut; cloud.signOut = function () { stop(); return out.apply(this, arguments); }; }

  window.POCO_RT = {
    on: ON, start, stop,
    me: () => me,
    connected: () => live(mine()),
    inboxLive: () => live(inbox()),
    here(loc, lk) {
      if (!start()) return;
      here = loc && WORLDS.includes(loc.w) ? { w: loc.w, o: loc.w === "home" ? loc.o || me : null, in: !!loc.in, riding: ride(loc.riding) } : null;
      if (lk) look = lookOf(lk);
      track();
    },
    where: () => here,
    online: () => [...friends.values()].filter((f) => channels.get("user:" + f.id)?.presence[f.id]).map((f) => ({ id: f.id, name: f.name, loc: where(f.id) })),
    friend: (id) => friends.get(id) || null,
    send: (ev, data) => { const c = channels.get(mine()); return !!(c && push(c, "broadcast", { type: "broadcast", event: ev, payload: data || {} })); },
    listen(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    refresh() { loaded = 0; if (me) loadFriends(); }
  };
  if (ON) setTimeout(start, 1500);
})();
