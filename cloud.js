/* Cloud: Supabase sign in and progress sync. */
(function () {
  "use strict";
  const CFG = window.POCO_CONFIG || {};
  const ON = !!(CFG.url && CFG.key);
  const SKEY = "pocoapoco.session";
  const base = ON ? CFG.url.replace(/\/+$/, "") : "";
  let sess = null;
  try { sess = JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) { sess = null; }

  let recovering = null;
  if (ON && /type=recovery/.test(location.hash) && /access_token=/.test(location.hash)) {
    const h = new URLSearchParams(location.hash.slice(1));
    recovering = { access: h.get("access_token"), refresh: h.get("refresh_token"), exp: Date.now() + (+h.get("expires_in") || 3600) * 1000 - 60000 };
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  }

  function keep(s) {
    sess = s;
    try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) {}
  }
  function pack(j) {
    return { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 - 60000, id: j.user && j.user.id, email: j.user && j.user.email };
  }
  async function auth(path, body, method = "POST", bearer) {
    const r = await fetch(base + "/auth/v1/" + path, { method, headers: { apikey: CFG.key, "Content-Type": "application/json", ...(bearer && { Authorization: "Bearer " + bearer }) }, body: JSON.stringify(body) });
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

  const canPush = () => !!(ON && CFG.vapid && window.navigator && navigator.serviceWorker && window.PushManager && window.Notification);
  const b64 = (s) => Uint8Array.from(atob((s + "===".slice((s.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  async function rest(path, o) {
    const r = await fetch(base + path, Object.assign({}, o, { headers: Object.assign({ apikey: CFG.key, Authorization: "Bearer " + (await token()), "Content-Type": "application/json" }, o.headers) }));
    if (!r.ok) throw Object.assign(new Error("Couldn't reach the server"), { status: r.status });
    return r;
  }
  const current = async () => (canPush() ? (await navigator.serviceWorker.ready).pushManager.getSubscription() : null);
  const saveSub = (s, times) => rest("/rest/v1/push_subs?on_conflict=endpoint", {
    method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ endpoint: s.endpoint, user_id: sess.id, sub: s.toJSON(), times: times.filter(Boolean), tz: Intl.DateTimeFormat().resolvedOptions().timeZone })
  });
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
  const protests = {
    async flush() {
      let q = [];
      try { q = JSON.parse(localStorage.getItem(QKEY) || "[]"); } catch (e) {}
      if (!ON || !sess || !q.length) return;
      try { await post("protests", q.map((x) => ({ user_id: sess.id, ...x })), { Prefer: "return=minimal" }); localStorage.setItem(QKEY, "[]"); } catch (e) {}
    },
    reviewedSince: async (id) => ON && sess ? req("protests?select=id,answer,expected,verdict&reviewed=is.true&id=gt." + (id || 0) + "&order=id") : []
  };

  async function req(path, options = {}) {
    if (!ON || !sess) throw new Error("Sign in required");
    const text = await (await rest("/rest/v1/" + path, options)).text();
    return text ? JSON.parse(text) : null;
  }
  const post = (path, body, headers) => req(path, { method: "POST", headers, body: JSON.stringify(body) });
  const rpc = (name, args) => post("rpc/" + name, args);
  const uuid = (id) => { if (!/^[0-9a-f-]{36}$/i.test(String(id))) throw new Error("Bad id"); return id; };
  const isl = {
    publish(eco, name, look) {
      const { placed, coop, total, indoor, wall, floor } = eco;
      const crops = window.POCO_CROPS?.publicView(eco) || {};
      const land = { ...eco.land, house: { indoor, wall, floor }, crops };
      const wear = look ? { player: look.wear.player, pet: look.wear.pet, p: look.p, pk: look.pk } : eco.wear;
      return rpc("publish_island", { eco: { placed, wear, coop, land, total }, name: name || "" });
    },
    addFriend: async (code) => (await rpc("add_friend", { code }))[0],
    friends: () => rpc("list_friends", {}),
    async visit(userId) {
      const island = (await req("islands?select=user_id,name,eco,updated&user_id=eq." + encodeURIComponent(userId)))[0] || null;
      const room = island?.eco?.land?.house;
      if (room) Object.assign(island.eco, { indoor: room.indoor, wall: room.wall, floor: room.floor });
      return island;
    },
    send: (to, kind, item, note) => rpc("send_gift", { to, kind, item: item || null, note: note || "" }),
    inbox: () => req("gifts?select=id,from_id,kind,item,note,created&opened=is.false&order=created.desc&to_id=eq." + sess.id),
    open: async (id) => (await req("gifts?id=eq." + encodeURIComponent(id) + "&to_id=eq." + sess.id + "&opened=is.false", {
      method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ opened: true })
    }))[0] || null
  };
  const chat = {
    send: async (to, body) => (await rpc("send_message", { to: uuid(to), body }))[0],
    history(friend) {
      const me = sess.id, f = uuid(friend);
      return req(`messages?select=id,sender,receiver,body,created,read,reported&or=(and(sender.eq.${me},receiver.eq.${f}),and(sender.eq.${f},receiver.eq.${me}))&order=id.desc&limit=60`);
    },
    read: (friend) => rpc("chat_read", { friend: uuid(friend) }),
    unread: () => rpc("chat_unread", {}),
    report: (id) => rpc("chat_report", { message: Number(id) }),
    reportLive: (friend, body, place) => post("chat_reports", { reported: uuid(friend), body: String(body).slice(0, 280), place: String(place || "").slice(0, 80) }, { Prefer: "return=minimal" }),
    blocks: async () => ((await req("chat_blocks?select=blocked_id")) || []).map((r) => r.blocked_id),
    block: (friend, on) => on ? post("chat_blocks?on_conflict=user_id,blocked_id", { user_id: sess.id, blocked_id: uuid(friend) }, { Prefer: "resolution=ignore-duplicates,return=minimal" })
      : req("chat_blocks?user_id=eq." + sess.id + "&blocked_id=eq." + uuid(friend), { method: "DELETE" })
  };
  const admin = {
    async is() { if (!sess) return false; try { return (await rpc("is_admin", {})) === true; } catch (e) { return false; } },
    list: () => rpc("overseer", {})
  };

  window.POCO_CLOUD = {
    admin, isl, chat, push, token, protests,
    on: ON,
    user: () => (sess ? { id: sess.id, email: sess.email } : null),
    async signUp(email, password) {
      const j = await auth("signup", { email, password });
      if (!j.access_token) throw new Error("Check your email to confirm your account, then sign in.");
      keep(pack(j));
    },
    async signIn(email, password) { keep(pack(await auth("token?grant_type=password", { email, password }))); },
    async recover(email) { await auth("recover?redirect_to=" + encodeURIComponent(location.origin + location.pathname), { email }); },
    recovering: () => !!recovering,
    async setPassword(password) {
      const j = await auth("user", { password }, "PUT", recovering ? recovering.access : await token());
      if (recovering) { keep({ ...recovering, id: j.id, email: j.email }); recovering = null; }
    },
    signOut() { keep(null); },
    doc: () => ({
      async get() {
        const rows = await (await rest("/rest/v1/progress?select=json,at&user_id=eq." + sess.id, {})).json();
        return { exists: rows.length > 0, data: () => ({ json: rows[0].json, at: Number(rows[0].at) }) };
      },
      async set(o) { await rest("/rest/v1/progress?on_conflict=user_id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ user_id: sess.id, json: o.json, at: o.at, updated: new Date().toISOString() }) }); }
    })
  };
})();
