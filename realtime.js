/* Friends in real time: Supabase Realtime over its WebSocket (Phoenix channels), written by hand.
   Every account has one PRIVATE channel, "user:<id>". You are the only one who may write to yours
   (presence: where you are and how you look; broadcast: your steps, waves, preset phrases and what you
   say in the island chat), and only your friends may read it (setup_realtime.sql). So only friends ever see you.
   Private messages are saved by the server (setup_chat.sql) and pushed to "inbox:<id>", which only <id>
   may read. Nothing else is sent: no progress, no carrots. Hidden app = offline.
   Without Realtime (offline, not signed in, SQL not applied) the app simply works alone. */
(function () {
  "use strict";
  const CFG = window.POCO_CONFIG || {}, cloud = window.POCO_CLOUD;
  const ON = !!(cloud && cloud.on && typeof WebSocket !== "undefined");
  const ENDPOINT = ON ? (CFG.realtime || CFG.url.replace(/\/+$/, "").replace(/^http/, "ws") + "/realtime/v1/websocket") : "";
  const HEARTBEAT = 25000, WAIT = [1000, 2000, 5000, 10000, 30000];
  const WORLDS = ["home", "en", "geo", "es"], PLAYERS = ["girl", "boy"], PETS = ["bunny", "parrot", "ajo"];
  const isPet = id => PETS.includes(id) || window.POCO_PETS?.types.has(id);
  const SLOT = /^[a-z][a-z0-9_]{0,23}$/;
  const ride = id => typeof id === "string" && SLOT.test(id) ? id : null;

  /* ---------- Phoenix socket ---------- */
  let ws = null, refs = 0, beat = 0, beatRef = null, tries = 0, retryT = 0, wanted = false, tokenT = 0, lastToken = null;
  const channels = new Map(); // sub-topic -> channel
  const replies = new Map(); // ref -> callback
  const ref = () => String(++refs);
  const raw = (msg) => { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(msg)); return true; } return false; };

  function connect() {
    if (!ON || !wanted || ws || document.hidden) return;
    const sock = ws = new WebSocket(ENDPOINT + "?apikey=" + encodeURIComponent(CFG.key) + "&vsn=1.0.0");
    sock.onopen = () => {
      if (ws !== sock) return;
      tries = 0;
      clearInterval(beat); beatRef = null;
      beat = setInterval(() => {
        if (beatRef) { sock.close(); return; } // the last heartbeat never came back: start over
        beatRef = ref();
        raw({ topic: "phoenix", event: "heartbeat", payload: {}, ref: beatRef });
      }, HEARTBEAT);
      channels.forEach(join);
      emit({ type: "status" });
    };
    sock.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (err) { return; } if (ws === sock) route(m); };
    sock.onclose = () => {
      if (ws !== sock) return;
      ws = null; clearInterval(beat); replies.clear();
      channels.forEach((c) => { c.state = "closed"; c.presence = {}; });
      emit({ type: "presence" }); emit({ type: "status" });
      if (wanted && !document.hidden) { clearTimeout(retryT); retryT = setTimeout(connect, WAIT[Math.min(tries++, WAIT.length - 1)]); }
    };
    sock.onerror = () => { /* onclose follows */ };
  }
  function disconnect() {
    clearTimeout(retryT); clearInterval(beat);
    const sock = ws; ws = null; replies.clear();
    channels.forEach((c) => { c.state = "closed"; c.presence = {}; });
    if (sock) { try { sock.close(1000); } catch (e) { /* closed */ } }
    emit({ type: "presence" }); emit({ type: "status" });
  }
  function route(m) {
    if (m.event === "phx_reply") {
      if (m.ref === beatRef) { beatRef = null; return; }
      const cb = replies.get(m.ref); replies.delete(m.ref);
      if (cb) cb(m.payload || {});
      return;
    }
    const sub = String(m.topic || "").replace(/^realtime:/, ""), c = channels.get(sub);
    if (!c || (m.join_ref && c.joinRef && m.join_ref !== c.joinRef)) return;
    const p = m.payload || {};
    switch (m.event) {
      case "presence_state": c.presence = clean(p); emit({ type: "presence" }); break;
      case "presence_diff": diff(c, p); emit({ type: "presence" }); break;
      case "broadcast":
        if (c.sub === inbox()) { if (p.event === "dm") emit({ type: "dm", data: p.payload || {} }); } // a private message, saved by the server
        else if (p.event && c.sub !== mine()) emit({ type: "msg", from: c.id, ev: p.event, data: p.payload || {} });
        break;
      case "phx_error": case "phx_close": c.state = "closed"; c.presence = {}; emit({ type: "presence" }); rejoin(c); break;
      case "system": if (p.status === "error") { c.state = "closed"; rejoin(c); } break;
    }
  }
  function clean(state) { const o = {}; for (const k in state) if (state[k] && Array.isArray(state[k].metas)) o[k] = { metas: state[k].metas.slice() }; return o; }
  function diff(c, { joins = {}, leaves = {} }) {
    for (const k in joins) {
      const now = c.presence[k] ? c.presence[k].metas : [], add = joins[k].metas || [];
      const fresh = new Set(add.map((x) => x.phx_ref));
      c.presence[k] = { metas: now.filter((x) => !fresh.has(x.phx_ref)).concat(add) };
    }
    for (const k in leaves) {
      if (!c.presence[k]) continue;
      const gone = new Set((leaves[k].metas || []).map((x) => x.phx_ref));
      const left = c.presence[k].metas.filter((x) => !gone.has(x.phx_ref));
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
    if (!ws || ws.readyState !== 1 || c.state === "joining" || c.state === "joined") return;
    c.state = "joining";
    const token = await cloud.token().catch(() => null);
    if (!token || !ws || ws.readyState !== 1 || channels.get(c.sub) !== c) { c.state = "closed"; return; }
    lastToken = token;
    const r = c.joinRef = ref();
    replies.set(r, (p) => {
      if (channels.get(c.sub) !== c) return;
      if (p.status !== "ok") { c.state = "denied"; return; } // not friends (anymore) or the SQL isn't applied: stay alone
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
    c.fails = (c.fails || 0) + 1;
    clearTimeout(c.t);
    c.t = setTimeout(() => join(c), WAIT[Math.min(c.fails, WAIT.length - 1)]);
  }
  function open(sub) {
    if (channels.has(sub)) return channels.get(sub);
    const c = { sub, id: sub.slice(sub.indexOf(":") + 1), state: "closed", joinRef: null, presence: {} };
    channels.set(sub, c);
    join(c);
    return c;
  }
  function close(sub) {
    const c = channels.get(sub);
    if (!c) return;
    channels.delete(sub); clearTimeout(c.t);
    if (c.state === "joined") raw({ topic: "realtime:" + sub, event: "phx_leave", payload: {}, ref: ref(), join_ref: c.joinRef });
  }
  // Keep every channel on the current access token, so a long visit doesn't drop when it expires.
  async function refreshToken() {
    const t = await cloud.token().catch(() => null);
    if (!t || t === lastToken) return;
    lastToken = t;
    channels.forEach((c) => push(c, "access_token", { access_token: t }));
  }

  /* ---------- friends, where they are, what they send ---------- */
  let me = null, friends = new Map(), here = null, look = null, loaded = 0;
  const listeners = new Set();
  const mine = () => "user:" + me, inbox = () => "inbox:" + me;
  function emit(e) { listeners.forEach((f) => { try { f(e); } catch (err) { console.error("realtime", err); } }); }
  function meta() {
    return { v: 1, w: here ? here.w : null, o: here && here.o || null, in: !!(here && here.in), riding: here?.riding || null, p: look ? look.p : null, pk: look ? look.pk : null, wear: look ? look.wear : null };
  }
  function track() {
    const c = channels.get(mine());
    if (c) push(c, "presence", { type: "presence", event: "track", payload: meta() });
  }
  function wear(w) {
    const out = {};
    for (const who of ["player", "pet"]) {
      out[who] = {};
      const slots = w && w[who];
      if (slots && typeof slots === "object") for (const s in slots) if (SLOT.test(s) && typeof slots[s] === "string" && SLOT.test(slots[s])) out[who][s] = slots[s];
    }
    return out;
  }
  // Read a friend's presence defensively: it comes from another device.
  function where(id) {
    const c = channels.get("user:" + id), entry = c && c.state === "joined" && c.presence[id];
    if (!entry || !entry.metas.length) return null;
    const m = entry.metas[entry.metas.length - 1] || {};
    const w = WORLDS.includes(m.w) ? m.w : null;
    return {
      w, o: w === "home" && typeof m.o === "string" && /^[0-9a-f-]{36}$/i.test(m.o) ? m.o : null, in: w === "home" && m.in === true,
      riding: ride(m.riding), p: PLAYERS.includes(m.p) ? m.p : "girl", pk: isPet(m.pk) ? m.pk : "bunny", wear: wear(m.wear)
    };
  }
  async function loadFriends() {
    if (!me) return;
    const id = me;
    try {
      const list = await cloud.isl.friends();
      if (me !== id) return;
      loaded = Date.now();
      const next = new Map(list.map((f) => [f.user_id, { id: f.user_id, name: String(f.name || "").slice(0, 64) }]));
      friends.forEach((f, k) => { if (!next.has(k)) close("user:" + k); });
      friends = next;
      friends.forEach((f, k) => open("user:" + k));
      emit({ type: "presence" });
    } catch (e) { /* offline or no island yet: try again on the next start */ }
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
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) disconnect(); // offline while the app is hidden
    else if (wanted) { tries = 0; connect(); }
  });
  addEventListener("pagehide", () => disconnect());
  addEventListener("online", () => { if (wanted) { tries = 0; connect(); } });
  // Signing out ends the session for friends at once.
  if (ON) { const out = cloud.signOut; cloud.signOut = function () { stop(); return out.apply(this, arguments); }; }

  window.POCO_RT = {
    on: ON,
    start,
    stop,
    me: () => me,
    connected: () => !!(ws && ws.readyState === 1 && channels.get(mine()) && channels.get(mine()).state === "joined"),
    // Private messages arrive live (otherwise chat.js polls).
    inboxLive: () => !!(ws && ws.readyState === 1 && channels.get(inbox()) && channels.get(inbox()).state === "joined"),
    // Where you are now: { w: "home"|"en"|"geo"|"es", o: island owner id (home only), in: inside the house } or null.
    here(loc, lk) {
      if (!start()) return;
      here = loc && WORLDS.includes(loc.w) ? { w: loc.w, o: loc.w === "home" ? loc.o || me : null, in: !!loc.in, riding: ride(loc.riding) } : null;
      if (lk) look = { p: PLAYERS.includes(lk.p) ? lk.p : "girl", pk: isPet(lk.pk) ? lk.pk : "bunny", wear: wear(lk.wear) };
      track();
    },
    where: () => here,
    // Online friends: [{ id, name, loc }] with loc null while they are in the lists, not on an island.
    online() {
      const out = [];
      friends.forEach((f) => { const c = channels.get("user:" + f.id); if (c && c.presence[f.id]) out.push({ id: f.id, name: f.name, loc: where(f.id) }); });
      return out;
    },
    friend: (id) => friends.get(id) || null,
    // Broadcast on your own channel. Only your friends receive it.
    send(ev, data) { const c = channels.get(mine()); return !!(c && push(c, "broadcast", { type: "broadcast", event: ev, payload: data || {} })); },
    listen(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    refresh() { loaded = 0; if (me) loadFriends(); },
    // For the tests: each channel's state and who is present on it.
    debug: () => [...channels.values()].map((c) => [c.sub, c.state, Object.keys(c.presence)])
  };
  if (ON) setTimeout(start, 1500);
})();
