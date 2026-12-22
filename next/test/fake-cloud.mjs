/* A tiny stand-in for the account server, on this machine only: sign in, the progress row, and the read-only functions.
     const c = await fakeCloud({ users: { "a@test.test": { password: "secret1", json, at } } })   open the page with ?cloud=c.url
     c.row(email) -> { json, at }   c.set(email, S, at)   c.down = true (every call fails)   c.log = ["POST /rest/v1/progress", ...]
     c.lose = true: the next save arrives, its answer doesn't      c.slow = ms: every answer waits      c.saves(email) -> how often the row was written
     The progress row works as in the real one: v90's POST replaces it, a PATCH only touches the row its address describes.
     c.more = { "/rest/v1/rpc/add_friend": (body, email, method, url) => answer }   answers of your own (friends, chat)
     The live socket works too (realtime.js): a friend's channel opens for whoever rpc/list_friends says is a friend. c.id(email) -> their id
     c.cast = [{ from, ev, data }]   everything that was broadcast   c.wall(email) hangs up on them */
import { createServer } from "node:http"; import { createRequire } from "node:module"; import { existsSync } from "node:fs";
const MAIN = "C:/Users/rober/.t3/projects/poco-a-poco/dev/";
/* The part of the Phoenix protocol that realtime.js speaks: join, track, broadcast, heartbeat, leave. */
function socket(c, server, id) {
  const { WebSocketServer } = createRequire(existsSync(MAIN) ? MAIN : import.meta.url)("ws"), hub = new WebSocketServer({ noServer: true }), on = new Map(); let n = 0; // on: ws -> { email, topics: Map topic -> { ref, meta } }
  const out = (ws, topic, event, payload, ref = null) => { const join = on.get(ws)?.topics.get(topic)?.ref; if (ws.readyState === 1) ws.send(JSON.stringify({ topic, event, payload, ref, join_ref: join })); };
  const who = (topic) => [...on].filter(([, u]) => u.topics.has(topic)), of = (topic) => topic.split(":")[2];
  const diff = (topic, was, now) => who(topic).forEach(([w]) => out(w, topic, "presence_diff", { joins: now ? { [of(topic)]: { metas: [now] } } : {}, leaves: was ? { [of(topic)]: { metas: [was] } } : {} }));
  const drop = (ws, topic) => { const u = on.get(ws), t = u?.topics.get(topic); if (!t) return; u.topics.delete(topic); if (t.meta) diff(topic, t.meta, null); };
  server.on("upgrade", (req, sock, head) => (c.down || !/^\/realtime\/v1\/websocket/.test(req.url) ? sock.destroy() : hub.handleUpgrade(req, sock, head, (ws) => {
    on.set(ws, { email: "", topics: new Map() }); ws.on("close", () => { for (const t of [...on.get(ws).topics.keys()]) drop(ws, t); on.delete(ws); });
    ws.on("message", (raw) => {
      const m = JSON.parse(raw), u = on.get(ws), ok = (status = "ok") => ws.send(JSON.stringify({ topic: m.topic, event: "phx_reply", payload: { status, response: {} }, ref: m.ref, join_ref: m.join_ref }));
      if (m.event === "heartbeat") return ok();
      if (m.event === "phx_join") {
        const email = String(m.payload.access_token).slice(2), [, kind, whose] = m.topic.split(":"), mine = c.users[email] && id(email) === whose, friend = kind === "user" && (c.more["/rest/v1/rpc/list_friends"]?.({}, email) || []).some((f) => f.user_id === whose);
        if (!mine && !friend) return ok("error"); u.email = email; u.topics.set(m.topic, { ref: m.join_ref }); ok();
        const meta = who(m.topic).map(([, x]) => x.topics.get(m.topic).meta).filter(Boolean); return kind === "user" && out(ws, m.topic, "presence_state", meta.length ? { [whose]: { metas: meta } } : {});
      }
      const t = u.topics.get(m.topic); if (!t) return; if (m.event === "phx_leave") return drop(ws, m.topic), ok();
      if (id(u.email) !== of(m.topic)) return; // only the owner speaks on a channel
      if (m.event === "presence") { const was = t.meta; t.meta = { ...m.payload.payload, phx_ref: "p" + ++n }; diff(m.topic, was, t.meta); return ok(); }
      if (m.event === "broadcast") { c.cast.push({ from: u.email, ev: m.payload.event, data: m.payload.payload }); who(m.topic).forEach(([w]) => w !== ws && out(w, m.topic, "broadcast", m.payload)); ok(); }
    });
  })));
  c.cast = []; c.wall = (email) => [...on].forEach(([ws, u]) => u.email === email && ws.terminate());
}
export async function fakeCloud({ users = {} } = {}) {
  const c = { log: [], down: false, lose: false, slow: 0, count: {}, users, rows: {}, more: {} }, ids = {}; let n = 0;
  const id = (email) => (ids[email] ||= `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`);
  const stamp = (t) => new Date(t || Date.now()).toISOString().replace("Z", "+00:00"); // as the database writes it
  for (const e in users) if (users[e].json) c.rows[e] = { json: users[e].json, at: users[e].at || 0, updated: stamp() };
  c.saves = (e) => c.count[e] || 0;
  c.row = (e) => c.rows[e] || null; c.set = (e, S, at) => { c.rows[e] = { json: JSON.stringify(S), at, updated: stamp() }; };
  const session = (email) => ({ access_token: "t:" + email, refresh_token: "r:" + email, expires_in: 3600, user: { id: id(email), email } });
  const server = createServer(async (req, res) => {
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "content-type": "application/json" };
    const say = (code, body) => { res.writeHead(code, cors); res.end(body == null ? "" : JSON.stringify(body)); };
    if (req.method === "OPTIONS") return say(204);
    let body = ""; for await (const x of req) body += x; body = body ? JSON.parse(body) : null;
    const u = new URL(req.url, "http://x"), p = u.pathname; c.log.push(req.method + " " + p);
    if (c.down) return say(503, { message: "down" });
    if (p === "/auth/v1/signup") { if (users[body.email]) return say(400, { msg: "User already registered" }); users[body.email] = { password: body.password }; return say(200, session(body.email)); }
    if (p === "/auth/v1/token") { const e = body.email || String(body.refresh_token).slice(2); return !users[e] || (body.password && users[e].password !== body.password) ? say(400, { error_description: "Invalid login credentials" }) : say(200, session(e)); }
    const email = String(req.headers.authorization || "").replace("Bearer t:", ""); if (!users[email]) return say(401, {});
    if (c.more[p]) { const r = await c.more[p](body, email, req.method, u); return r?.status ? say(r.status, r) : say(200, r); }
    if (c.slow) await new Promise((r) => setTimeout(r, c.slow));
    if (p === "/rest/v1/progress") {
      const row = c.rows[email], q = u.searchParams, cut = (x) => Object.fromEntries((q.get("select") || "json,at,updated").split(",").map((k) => [k, x[k]])), prefer = String(req.headers.prefer || "");
      if (req.method === "GET") return say(200, row ? [cut(row)] : []);
      const hit = req.method === "PATCH" ? row && q.get("user_id") === "eq." + id(email) && ["at", "updated"].every((k) => !q.get(k) || (k === "at" ? q.get(k) === "eq." + row.at : Date.parse(q.get(k).slice(3)) === Date.parse(row.updated))) : !(row && /ignore-duplicates/.test(prefer));
      if (!hit) return say(200, []);
      c.rows[email] = { json: body.json, at: body.at, updated: stamp(body.updated) }; c.count[email] = (c.count[email] || 0) + 1;
      if (c.lose) { c.lose = false; return void req.socket.destroy(); }
      return say(req.method === "PATCH" ? 200 : 201, /representation/.test(prefer) ? [cut(c.rows[email])] : null);
    }
    if (p === "/rest/v1/rpc/is_admin") return say(200, false);
    if (p === "/rest/v1/rpc/list_friends") return say(200, []);
    if (p === "/rest/v1/protests" && req.method === "POST") (c.protests ||= []).push(...[].concat(typeof body === "string" ? JSON.parse(body) : body));
    if (p === "/rest/v1/protests") return say(200, req.method === "GET" ? [{ id: 9, answer: "sofa", expected: "couch", verdict: "approved: same thing" }] : null);
    say(200, []);
  });
  c.id = id; socket(c, server, id);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  c.url = `http://127.0.0.1:${server.address().port}`; c.close = () => new Promise((r) => { server.closeAllConnections(); server.close(r); });
  return c;
}
