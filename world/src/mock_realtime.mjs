// A local stand-in for Supabase, for test_multiplayer.mjs: serves the app from the repo root,
// answers the few REST calls the app makes, and speaks enough of the Realtime WebSocket
// (Phoenix channels, vsn 1.0.0: join, leave, heartbeat, broadcast, presence, access_token) for realtime.js.
// It enforces the same rule as setup_realtime.sql: "user:<id>" is readable by <id> and their
// friends, and writable only by <id>. It cannot test the SQL itself.
// Deps (ws) resolve from MP_DEPS, a scratch folder with node_modules, or from world/src.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(process.env.MP_DEPS ? process.env.MP_DEPS.replace(/\/?$/, "/") : import.meta.url);
const { WebSocketServer } = require("ws");
const mime = { html: "text/html", js: "text/javascript", css: "text/css", wasm: "application/wasm", png: "image/png", jpg: "image/jpeg", glb: "model/gltf-binary", json: "application/json", mp3: "audio/mpeg" };

// users: [{ id, token, name, eco }], friends: [[idA, idB], ...] (mutual)
export async function startMock({ users, friends, log = () => {} }) {
  const byToken = new Map(users.map((u) => [u.token, u]));
  const byId = new Map(users.map((u) => [u.id, u]));
  const pals = (id) => friends.filter((p) => p.includes(id)).map((p) => (p[0] === id ? p[1] : p[0]));
  const stats = { joins: [], denied: [], broadcasts: {}, tracks: 0 };
  let port = 0;

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost"), path = url.pathname;
    const user = byToken.get(String(req.headers.authorization || "").replace(/^Bearer /, ""));
    const json = (body, status = 200) => { res.writeHead(status, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }); res.end(body === undefined ? "" : JSON.stringify(body)); };
    if (req.method === "OPTIONS") {
      res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*" });
      return res.end();
    }
    if (path.startsWith("/auth/v1/") || path.startsWith("/rest/v1/") || path.startsWith("/functions/v1/")) {
      let body = "";
      for await (const chunk of req) body += chunk;
      const args = body ? JSON.parse(body) : {};
      if (path.startsWith("/auth/v1/token")) {
        const u = users.find((x) => x.refresh === args.refresh_token);
        return u ? json({ access_token: u.token, refresh_token: u.refresh, expires_in: 3600, user: { id: u.id, email: u.id + "@example.test" } }) : json({ msg: "no" }, 400);
      }
      if (!user) return json({ message: "JWT required" }, 401);
      const row = (u) => ({ user_id: u.id, code: u.code, name: u.name, eco: u.eco, updated: new Date().toISOString() });
      if (path === "/rest/v1/rpc/list_friends") return json(pals(user.id).map((id) => ({ user_id: id, name: byId.get(id).name, sent_today: false })));
      if (path === "/rest/v1/rpc/get_island") return json(args.code ? users.filter((u) => u.code === args.code).map(row) : [row(user)]);
      if (path === "/rest/v1/rpc/publish_island") { user.eco = args.eco; user.name = args.name || user.name; return json(user.code); }
      if (path === "/rest/v1/rpc/is_admin") return json(false);
      if (path === "/rest/v1/islands") {
        const id = (url.searchParams.get("user_id") || "").replace(/^eq\./, "");
        return json(byId.has(id) ? [row(byId.get(id))] : []);
      }
      if (req.method === "GET") return json([]);
      return json(undefined, 201);
    }
    try {
      let file = await readFile(path === "/" ? "index.html" : "." + decodeURIComponent(path));
      if (path === "/config.js") file = `window.POCO_CONFIG = { url: "http://127.0.0.1:${port}", key: "anon-test-key", vapid: "" };`;
      res.writeHead(200, { "Content-Type": path === "/" ? mime.html : mime[path.split(".").pop()] || "application/octet-stream" });
      res.end(file);
    } catch { res.writeHead(404).end(); }
  });

  // ---------- Phoenix channels ----------
  const wss = new WebSocketServer({ noServer: true });
  const topics = new Map(); // topic -> Set(conn)
  const presence = new Map(); // topic -> Map(key -> [{ conn, ref, meta }])
  const send = (conn, topic, event, payload, ref = null, joinRef = null) => {
    if (conn.ws.readyState === 1) conn.ws.send(JSON.stringify({ topic, event, payload, ref, join_ref: joinRef }));
  };
  const reply = (conn, m, status, response = {}) => send(conn, m.topic, "phx_reply", { status, response }, m.ref, m.join_ref);
  const canRead = (user, sub) => sub.startsWith("user:") && (sub.slice(5) === user.id || pals(user.id).includes(sub.slice(5)));
  const canWrite = (user, sub) => sub === "user:" + user.id;
  function state(topic) {
    const out = {};
    for (const [key, list] of presence.get(topic) || []) if (list.length) out[key] = { metas: list.map((x) => ({ phx_ref: x.ref, ...x.meta })) };
    return out;
  }
  function diff(topic, joins, leaves) {
    for (const c of topics.get(topic) || []) send(c, topic, "presence_diff", { joins, leaves });
  }
  function untrack(conn, topic) {
    const keys = presence.get(topic);
    if (!keys) return;
    for (const [key, list] of keys) {
      const gone = list.filter((x) => x.conn === conn);
      if (!gone.length) continue;
      keys.set(key, list.filter((x) => x.conn !== conn));
      diff(topic, {}, { [key]: { metas: gone.map((x) => ({ phx_ref: x.ref, ...x.meta })) } });
    }
  }
  function leave(conn, topic) {
    untrack(conn, topic);
    topics.get(topic)?.delete(conn);
    conn.joins.delete(topic);
  }
  wss.on("connection", (ws, req) => {
    const params = new URL(req.url, "http://localhost").searchParams;
    const conn = { ws, user: null, joins: new Map(), keys: new Map() };
    if (params.get("apikey") !== "anon-test-key" || params.get("vsn") !== "1.0.0") { ws.close(4001); return; }
    ws.on("message", (data) => {
      let m; try { m = JSON.parse(data); } catch { return; }
      const sub = String(m.topic || "").replace(/^realtime:/, ""), p = m.payload || {};
      if (m.topic === "phoenix" && m.event === "heartbeat") return reply(conn, m, "ok");
      switch (m.event) {
        case "phx_join": {
          const user = byToken.get(p.access_token);
          if (!user || p.config?.private !== true || !canRead(user, sub)) {
            stats.denied.push([user?.name, sub]);
            return reply(conn, m, "error", { reason: "Unauthorized: You do not have permissions to read from this Channel topic: " + sub });
          }
          conn.user = user;
          if (conn.joins.has(m.topic)) leave(conn, m.topic);
          conn.joins.set(m.topic, m.join_ref);
          conn.keys.set(m.topic, p.config?.presence?.key || "");
          if (!topics.has(m.topic)) topics.set(m.topic, new Set());
          topics.get(m.topic).add(conn);
          stats.joins.push([user.name, sub]);
          reply(conn, m, "ok", { postgres_changes: [] });
          send(conn, m.topic, "presence_state", state(m.topic));
          return;
        }
        case "phx_leave": leave(conn, m.topic); return reply(conn, m, "ok");
        case "access_token": if (byToken.has(p.access_token)) conn.user = byToken.get(p.access_token); return;
      }
      if (!conn.joins.has(m.topic) || !conn.user) return;
      if (m.event === "broadcast") {
        if (!canWrite(conn.user, sub)) return;
        stats.broadcasts[p.event] = (stats.broadcasts[p.event] || 0) + 1;
        for (const c of topics.get(m.topic) || []) if (c !== conn) send(c, m.topic, "broadcast", p);
      } else if (m.event === "presence") {
        if (!canWrite(conn.user, sub)) return reply(conn, m, "error", { reason: "Unauthorized" });
        const key = conn.keys.get(m.topic);
        if (!presence.has(m.topic)) presence.set(m.topic, new Map());
        const keys = presence.get(m.topic), list = keys.get(key) || [];
        const old = list.filter((x) => x.conn === conn), keep = list.filter((x) => x.conn !== conn);
        const leaves = old.length ? { [key]: { metas: old.map((x) => ({ phx_ref: x.ref, ...x.meta })) } } : {};
        if (p.event === "track") {
          const entry = { conn, ref: randomUUID().slice(0, 12), meta: p.payload || {} };
          keys.set(key, keep.concat(entry));
          stats.tracks++;
          diff(m.topic, { [key]: { metas: [{ phx_ref: entry.ref, ...entry.meta }] } }, leaves);
        } else if (p.event === "untrack") {
          keys.set(key, keep);
          if (old.length) diff(m.topic, {}, leaves);
        }
        reply(conn, m, "ok");
      }
    });
    ws.on("close", () => { for (const topic of [...conn.joins.keys()]) leave(conn, topic); });
  });
  let up = true;
  server.on("upgrade", (req, socket, head) => {
    if (!up || !req.url.startsWith("/realtime/v1/websocket")) return socket.destroy();
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  port = server.address().port;
  log("mock Supabase on " + port);
  return {
    port, stats, users: byId,
    online: (topic) => state("realtime:" + topic),
    // Realtime down (every socket dropped, new ones refused) or back up. REST keeps working.
    realtime(on) { up = on; if (!on) for (const c of wss.clients) c.terminate(); },
    close: () => new Promise((resolve) => { for (const c of wss.clients) c.terminate(); server.close(resolve); })
  };
}
