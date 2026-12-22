/* A tiny stand-in for the account server, on this machine only: sign in, the progress row, and the read-only functions.
     const c = await fakeCloud({ users: { "a@test.test": { password: "secret1", json, at } } })   open the page with ?cloud=c.url
     c.row(email) -> { json, at }   c.set(email, S, at)   c.down = true (every call fails)   c.log = ["POST /rest/v1/progress", ...]
     c.more = { "/rest/v1/rpc/add_friend": (body, email, method, url) => answer }   answers of your own (friends, chat) */
import { createServer } from "node:http";
export async function fakeCloud({ users = {} } = {}) {
  const c = { log: [], down: false, users, rows: {}, more: {} }, ids = {}; let n = 0;
  const id = (email) => (ids[email] ||= `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`);
  for (const e in users) if (users[e].json) c.rows[e] = { json: users[e].json, at: users[e].at || 0 };
  c.row = (e) => c.rows[e] || null; c.set = (e, S, at) => { c.rows[e] = { json: JSON.stringify(S), at }; };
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
    if (c.more[p]) { const r = c.more[p](body, email, req.method, u); return r?.status ? say(r.status, r) : say(200, r); }
    if (p === "/rest/v1/progress") { if (req.method === "GET") return say(200, c.rows[email] ? [c.rows[email]] : []); c.rows[email] = { json: body.json, at: body.at }; return say(201); }
    if (p === "/rest/v1/rpc/is_admin") return say(200, false);
    if (p === "/rest/v1/rpc/list_friends") return say(200, []);
    if (p === "/rest/v1/protests" && req.method === "POST") (c.protests ||= []).push(...[].concat(typeof body === "string" ? JSON.parse(body) : body));
    if (p === "/rest/v1/protests") return say(200, req.method === "GET" ? [{ id: 9, answer: "sofa", expected: "couch", verdict: "approved: same thing" }] : null);
    say(200, []);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  c.url = `http://127.0.0.1:${server.address().port}`; c.close = () => new Promise((r) => { server.closeAllConnections(); server.close(r); });
  return c;
}
