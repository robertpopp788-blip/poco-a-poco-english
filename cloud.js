/* Accounts + progress sync through Supabase (free tier). Plain fetch, no libraries.
   Fill in config.js to turn it on. Without it the app just keeps progress on the device. */
(function () {
  "use strict";
  const CFG = window.POCO_CONFIG || {};
  const ON = !!(CFG.url && CFG.key);
  const SKEY = "pocoapoco.session";
  const base = ON ? CFG.url.replace(/\/+$/, "") : "";
  let sess = null;
  try { sess = JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) { sess = null; }
  // A "reset your password" email link lands here with a short-lived session in the address (#access_token=...&type=recovery).
  let recovering = null;
  if (ON && /type=recovery/.test(location.hash) && /access_token=/.test(location.hash)) {
    const h = new URLSearchParams(location.hash.slice(1));
    recovering = { access: h.get("access_token"), refresh: h.get("refresh_token"), exp: Date.now() + (+h.get("expires_in") || 3600) * 1000 - 60000 };
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* ignore */ }
  }

  function keep(s) {
    sess = s;
    try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) { /* ignore */ }
  }
  function pack(j) {
    return { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 - 60000, id: j.user && j.user.id, email: j.user && j.user.email };
  }
  async function auth(path, body) {
    const r = await fetch(base + "/auth/v1/" + path, { method: "POST", headers: { apikey: CFG.key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error_description || j.msg || j.message || "Something went wrong");
    return j;
  }
  async function token() {
    if (!sess) return null;
    if (Date.now() < sess.exp) return sess.access;
    try {
      const j = await auth("token?grant_type=refresh_token", { refresh_token: sess.refresh });
      keep(pack(j));
      return sess.access;
    } catch (e) {
      if (/network|fetch/i.test(String(e.message))) return sess.access;
      keep(null); return null;
    }
  }

  /* ---------- push notifications (reminders sent by the server) ---------- */
  const canPush = () => !!(ON && CFG.vapid && window.navigator && navigator.serviceWorker && window.PushManager && window.Notification);
  const b64 = (s) => Uint8Array.from(atob((s + "===".slice((s.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  async function rest(path, o) {
    const r = await fetch(base + path, Object.assign({}, o, { headers: Object.assign({ apikey: CFG.key, Authorization: "Bearer " + (await token()), "Content-Type": "application/json" }, o.headers) }));
    if (!r.ok) throw Object.assign(new Error("Couldn't reach the server"), { status: r.status });
    return r;
  }
  const current = async () => (canPush() ? (await navigator.serviceWorker.ready).pushManager.getSubscription() : null);
  async function saveSub(s, times) {
    await rest("/rest/v1/push_subs?on_conflict=endpoint", {
      method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ endpoint: s.endpoint, user_id: sess.id, sub: s.toJSON(), times: times.filter(Boolean), tz: Intl.DateTimeFormat().resolvedOptions().timeZone })
    });
  }
  const push = {
    supported: canPush,
    async isOn() { return !!(sess && canPush() && Notification.permission === "granted" && (await current())); },
    async enable(times) {
      if ((await Notification.requestPermission()) !== "granted") throw new Error("Notifications are blocked for this app. Allow them in your phone settings.");
      const reg = await navigator.serviceWorker.ready;
      const s = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(CFG.vapid) }));
      await saveSub(s, times);
    },
    async update(times) { if (await push.isOn()) await saveSub(await current(), times); },
    async disable() {
      const s = await current();
      if (!s) return;
      if (sess) await rest("/rest/v1/push_subs?endpoint=eq." + encodeURIComponent(s.endpoint), { method: "DELETE" });
      await s.unsubscribe();
    },
    async test() { return (await (await rest("/functions/v1/push", { method: "POST", body: "{}" })).json()).sent; }
  };

  const QKEY = "pocoapoco.protestq";
  async function flushProtests() {
    if (!ON || !sess) return;
    let q = [];
    try { q = JSON.parse(localStorage.getItem(QKEY) || "[]"); } catch (e) { q = []; }
    if (!q.length) return;
    try {
      await rest("/rest/v1/protests", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(q.map((x) => Object.assign({ user_id: sess.id }, x))) });
      localStorage.setItem(QKEY, "[]");
    } catch (e) { /* try again next time */ }
  }
  const protests = {
    log(row) {
      if (!ON) return;
      let q = [];
      try { q = JSON.parse(localStorage.getItem(QKEY) || "[]"); } catch (e) { q = []; }
      q.push(row); localStorage.setItem(QKEY, JSON.stringify(q.slice(-200)));
      flushProtests();
    },
    flush: flushProtests,
    async reviewedSince(id) {
      if (!ON || !sess) return [];
      const r = await rest("/rest/v1/protests?select=id,answer,expected,verdict&reviewed=is.true&id=gt." + (id || 0) + "&order=id", { method: "GET" });
      return r.json();
    }
  };

  /* ---------- English islands ---------- */
  async function islandRequest(path, options = {}) {
    if (!ON || !sess) throw new Error("Sign in required");
    return (await rest("/rest/v1/" + path, options)).json();
  }
  const rpc = (name, args) => islandRequest("rpc/" + name, { method: "POST", body: JSON.stringify(args) });
  const isl = {
    publish(eco, name, look) {
      // Explicit allowlist. The wallet, diary, inventory and progress stay private.
      // The public table permits five top-level fields. Keep the cottage and the ten farms with the land,
      // and who greets visitors (character p, companion pk; app.js look()) with the clothes.
      const { placed, coop, total, indoor, wall, floor } = eco;
      // The ten farms: crops and growth stages only (POCO_CROPS.publicView), never neglect or the harvest.
      const crops = (typeof window !== "undefined" && window.POCO_CROPS && window.POCO_CROPS.publicView(eco)) || {};
      const land = { ...eco.land, house: { indoor, wall, floor }, crops };
      const wear = look ? { player: look.wear.player, pet: look.wear.pet, p: look.p, pk: look.pk } : eco.wear;
      return rpc("publish_island", { eco: { placed, wear, coop, land, total }, name: name || "" });
    },
    async mine() { return (await rpc("get_island", { code: null }))[0] || null; },
    async byCode(code) { return (await rpc("get_island", { code }))[0] || null; },
    async addFriend(code) { return (await rpc("add_friend", { code }))[0]; },
    friends() { return rpc("list_friends", {}); },
    async visit(userId) {
      const island = (await islandRequest("islands?select=user_id,name,eco,updated&user_id=eq." + encodeURIComponent(userId)))[0] || null;
      const room = island?.eco?.land?.house;
      if (room) Object.assign(island.eco, { indoor: room.indoor, wall: room.wall, floor: room.floor });
      return island;
    },
    send(toId, kind, item, note) {
      return rpc("send_gift", { to: toId, kind, item: item || null, note: note || "" });
    },
    inbox() {
      return islandRequest("gifts?select=id,from_id,kind,item,note,created&opened=is.false&order=created.desc&to_id=eq." + sess.id);
    },
    async open(id) {
      // An empty result means another device already opened this gift.
      const rows = await islandRequest("gifts?id=eq." + encodeURIComponent(id) + "&to_id=eq." + sess.id + "&opened=is.false", {
        method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ opened: true })
      });
      return rows[0] || null;
    }
  };

  /* ---------- messages between friends (setup_chat.sql) ---------- */
  async function chatCall(path, options = {}) {
    if (!ON || !sess) throw new Error("Sign in required");
    const text = await (await rest("/rest/v1/" + path, options)).text();
    return text ? JSON.parse(text) : null;
  }
  const uuid = (id) => { if (!/^[0-9a-f-]{36}$/i.test(String(id))) throw new Error("Bad id"); return id; };
  const chat = {
    async send(to, body) { return (await chatCall("rpc/send_message", { method: "POST", body: JSON.stringify({ to: uuid(to), body }) }))[0]; },
    // Newest first, up to 60, both directions with one friend. RLS keeps everyone else's out.
    history(friend, before) {
      const me = sess.id, f = uuid(friend);
      return chatCall(`messages?select=id,sender,receiver,body,created,read,reported&or=(and(sender.eq.${me},receiver.eq.${f}),and(sender.eq.${f},receiver.eq.${me}))` +
        (before ? "&id=lt." + Number(before) : "") + "&order=id.desc&limit=60");
    },
    read(friend) { return chatCall("rpc/chat_read", { method: "POST", body: JSON.stringify({ friend: uuid(friend) }) }); },
    unread() { return chatCall("rpc/chat_unread", { method: "POST", body: "{}" }); },
    report(id) { return chatCall("rpc/chat_report", { method: "POST", body: JSON.stringify({ message: Number(id) }) }); },
    // Something said live on an island (not stored anywhere else): keep a copy for a person to look at.
    reportLive(friend, body, place) {
      return chatCall("chat_reports", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ reported: uuid(friend), body: String(body).slice(0, 280), place: String(place || "").slice(0, 80) }) });
    },
    async blocks() { return ((await chatCall("chat_blocks?select=blocked_id")) || []).map((r) => r.blocked_id); },
    block(friend, on) {
      return on ? chatCall("chat_blocks?on_conflict=user_id,blocked_id", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify({ user_id: sess.id, blocked_id: uuid(friend) }) })
        : chatCall("chat_blocks?user_id=eq." + sess.id + "&blocked_id=eq." + uuid(friend), { method: "DELETE" });
    }
  };

  // Overseer (setup_admin.sql): read-only view of every account. The server returns nothing to anyone else.
  const admin = {
    async is() { if (!sess) return false; try { return (await rpc("is_admin", {})) === true; } catch (e) { return false; } },
    list() { return rpc("overseer", {}); }
  };

  window.POCO_CLOUD = {
    admin,
    isl,
    chat,
    push,
    token,
    protests,
    on: ON,
    user: () => (sess ? { id: sess.id, email: sess.email } : null),
    async signUp(email, password) {
      const j = await auth("signup", { email, password });
      if (!j.access_token) throw new Error("Check your email to confirm your account, then sign in.");
      keep(pack(j));
    },
    async signIn(email, password) { keep(pack(await auth("token?grant_type=password", { email, password }))); },
    // Sends a "reset your password" email; its link opens the app on a "choose a new password" screen.
    async recover(email) { await auth("recover?redirect_to=" + encodeURIComponent(location.origin + location.pathname), { email }); },
    recovering: () => !!recovering,
    async setPassword(password) {
      const t = recovering ? recovering.access : await token();
      const r = await fetch(base + "/auth/v1/user", { method: "PUT", headers: { apikey: CFG.key, Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error_description || j.msg || j.message || "Something went wrong");
      if (recovering) { keep({ ...recovering, id: j.id, email: j.email }); recovering = null; }
    },
    signOut() { keep(null); },
    /* same shape the app already uses for the Claude-account doc: get() -> {exists, data()}, set({json, at}) */
    doc() {
      const hdr = async () => ({ apikey: CFG.key, Authorization: "Bearer " + (await token()), "Content-Type": "application/json" });
      return {
        async get() {
          const r = await fetch(base + "/rest/v1/progress?select=json,at&user_id=eq." + sess.id, { headers: await hdr() });
          if (!r.ok) throw new Error("load failed");
          const rows = await r.json();
          return { exists: rows.length > 0, data: () => ({ json: rows[0].json, at: Number(rows[0].at) }) };
        },
        async set(o) {
          const r = await fetch(base + "/rest/v1/progress?on_conflict=user_id", {
            method: "POST",
            headers: Object.assign(await hdr(), { Prefer: "resolution=merge-duplicates,return=minimal" }),
            body: JSON.stringify({ user_id: sess.id, json: o.json, at: o.at, updated: new Date().toISOString() })
          });
          if (!r.ok) throw new Error("save failed");
        }
      };
    }
  };
})();
