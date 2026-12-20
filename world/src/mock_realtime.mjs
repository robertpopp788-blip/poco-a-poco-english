// A local stand-in for Supabase, for test_multiplayer.mjs: serves the app from the repo root,
// answers the few REST calls the app makes, and speaks enough of the Realtime WebSocket
// (Phoenix channels, vsn 1.0.0: join, leave, heartbeat, broadcast, presence, access_token) for realtime.js.
// It enforces the same rule as setup_realtime.sql: "user:<id>" is readable by <id> and their
// friends, and writable only by <id>. It cannot test the SQL itself.
// Chat (setup_chat.sql): private messages between friends only, 1-280 characters, 20 a minute, blocks,
// reports, unread counts, and live delivery on "inbox:<id>", which only <id> may read and nobody may write.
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
  const stats = { joins: [], denied: [], broadcasts: {}, tracks: 0, dms: 0 };
  const chat = { messages: [], blocks: new Set(), reports: [], live: true, next: 1 };
  const life = { notes: [], next: 1 }; // setup_life_social.sql: guestbook lines and mailbox letters
  const STRIP = /[\u0000-\u0008\u000B-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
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
      // ---------- chat ----------
      if (path === "/rest/v1/rpc/send_message") {
        const to = String(args.to || ""), body = String(args.body ?? "").replace(STRIP, "").replace(/\s+/g, " ").trim();
        if (!pals(user.id).includes(to) || chat.blocks.has(to + "|" + user.id)) return json({ code: "42501", message: "new row violates row-level security policy" }, 403);
        if (!body || [...body].length > 280) return json({ code: "PT400", message: body ? "Message too long" : "Empty message" }, 400);
        if (chat.messages.filter((m) => m.sender === user.id && Date.now() - Date.parse(m.created) < 60000).length >= 20) return json({ code: "PT429", message: "Too many messages, wait a minute" }, 429);
        const m = { id: chat.next++, sender: user.id, receiver: to, body, created: new Date().toISOString(), read: false, reported: false };
        chat.messages.push(m);
        if (chat.live) for (const c of topics.get("realtime:inbox:" + to) || []) { stats.dms++; send(c, "realtime:inbox:" + to, "broadcast", { type: "broadcast", event: "dm", payload: { id: m.id, sender: m.sender, receiver: m.receiver, body: m.body, created: m.created } }); }
        return json([{ id: m.id, created: m.created, body: m.body }]);
      }
      if (path === "/rest/v1/messages" && req.method === "GET") {
        const ids = [...(url.searchParams.get("or") || "").matchAll(/(sender|receiver)\.eq\.([0-9a-f-]{36})/g)].map((x) => x[2]);
        const pair = new Set(ids), before = Number((url.searchParams.get("id") || "").replace(/^lt\./, "")) || Infinity;
        return json(chat.messages.filter((m) => (m.sender === user.id || m.receiver === user.id) && pair.has(m.sender) && pair.has(m.receiver) && m.id < before)
          .sort((a, b) => b.id - a.id).slice(0, 60));
      }
      if (path === "/rest/v1/rpc/chat_read") {
        let n = 0;
        for (const m of chat.messages) if (m.receiver === user.id && m.sender === args.friend && !m.read) { m.read = true; n++; }
        return json(n);
      }
      if (path === "/rest/v1/rpc/chat_unread") {
        const out = {};
        for (const m of chat.messages) if (m.receiver === user.id && !m.read && !m.reported && !chat.blocks.has(user.id + "|" + m.sender)) out[m.sender] = (out[m.sender] || 0) + 1;
        return json(Object.entries(out).map(([sender, n]) => ({ sender, n })));
      }
      if (path === "/rest/v1/rpc/chat_report") {
        const m = chat.messages.find((x) => x.id === Number(args.message) && x.receiver === user.id);
        if (!m) return json(false);
        m.reported = m.read = true;
        chat.reports.push({ reporter: user.id, reported: m.sender, message: m.id, body: m.body, place: "dm" });
        return json(true);
      }
      if (path === "/rest/v1/chat_reports" && req.method === "POST") { chat.reports.push({ reporter: user.id, ...args }); return json(undefined, 201); }
      if (path === "/rest/v1/chat_blocks") {
        if (req.method === "GET") return json([...chat.blocks].filter((k) => k.startsWith(user.id + "|")).map((k) => ({ blocked_id: k.split("|")[1] })));
        if (req.method === "POST") { if (args.user_id !== user.id) return json({ message: "row-level security" }, 403); chat.blocks.add(user.id + "|" + args.blocked_id); return json(undefined, 201); }
        if (req.method === "DELETE") { chat.blocks.delete(user.id + "|" + (url.searchParams.get("blocked_id") || "").replace(/^eq\./, "")); return json(undefined, 204); }
      }
      if (path === "/rest/v1/life_notes") {
        const q = (k) => (url.searchParams.get(k) || "").replace(/^eq\./, "");
        const blocked = (by, who) => chat.blocks.has(by + "|" + who);
        const readable = (n) => n.owner === user.id || n.author === user.id || (n.kind === "guest" && pals(user.id).includes(n.owner) && !blocked(user.id, n.author));
        if (req.method === "GET") {
          const lim = Math.min(60, +url.searchParams.get("limit") || 60);
          return json(life.notes.filter((n) => readable(n) && (!q("owner") || n.owner === q("owner")) && (!q("kind") || n.kind === q("kind")) && (!q("read") || String(n.read) === q("read")))
            .sort((x, y) => y.id - x.id).slice(0, lim));
        }
        if (req.method === "POST") {
          if ("author" in args || "read" in args) return json({ code: "42501", message: "permission denied for table life_notes" }, 401);
          if (!["guest", "mail"].includes(args.kind) || !pals(user.id).includes(args.owner) || blocked(args.owner, user.id)) return json({ code: "42501", message: "new row violates row-level security policy" }, 403);
          const text = String(args.body || "").replace(STRIP, "").replace(/\s+/g, " ").trim();
          if (!text || [...text].length > (args.kind === "guest" ? 120 : 280)) return json({ code: "PT400", message: text ? "Note too long" : "Empty note" }, 400);
          if (life.notes.filter((n) => n.author === user.id && Date.now() - Date.parse(n.created) < 600000).length >= 10) return json({ code: "PT429", message: "Too many notes, wait a little" }, 429);
          const n = { id: life.next++, owner: args.owner, author: user.id, kind: args.kind, body: text, created: new Date().toISOString(), read: false };
          life.notes.push(n);
          return json([n], 201);
        }
        if (req.method === "PATCH") {
          for (const n of life.notes) if (n.owner === user.id && n.owner === q("owner") && (!q("kind") || n.kind === q("kind"))) n.read = !!args.read;
          return json(undefined, 204);
        }
        if (req.method === "DELETE") {
          const id = +q("id");
          life.notes = life.notes.filter((n) => !(n.id === id && (n.owner === user.id || n.author === user.id)));
          return json(undefined, 204);
        }
      }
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
  const canRead = (user, sub) => sub === "inbox:" + user.id || (sub.startsWith("user:") && (sub.slice(5) === user.id || pals(user.id).includes(sub.slice(5))));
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
    port, stats, users: byId, chat, life,
    online: (topic) => state("realtime:" + topic),
    // Realtime down (every socket dropped, new ones refused) or back up. REST keeps working.
    realtime(on) { up = on; if (!on) for (const c of wss.clients) c.terminate(); },
    close: () => new Promise((resolve) => { for (const c of wss.clients) c.terminate(); server.close(resolve); })
  };
}
