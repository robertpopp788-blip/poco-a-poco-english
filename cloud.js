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

  window.POCO_CLOUD = {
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
