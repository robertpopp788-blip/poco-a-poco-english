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
    if (!r.ok) throw new Error("Couldn't reach the server");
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

  window.POCO_CLOUD = {
    push,
    protests,
    on: ON,
    user: () => (sess ? { id: sess.id, email: sess.email } : null),
    async signUp(email, password) {
      const j = await auth("signup", { email, password });
      if (!j.access_token) throw new Error("Check your email to confirm your account, then sign in.");
      keep(pack(j));
    },
    async signIn(email, password) { keep(pack(await auth("token?grant_type=password", { email, password }))); },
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
