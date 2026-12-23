/* The build swaps every `localStorage`, `fetch` and `WebSocket` in the bundle (new code and the old modules alike) for the ones here,
   so the preview can't touch the real save or write to the cloud, whichever file asks. See build.mjs. */
import { PREVIEW } from "./mode.js";
import "../../../util.js"; // here because every file leans on this one: split into chunks, a script that only sets a global has no guaranteed turn

const G = globalThis, real = () => { try { return G["local" + "Storage"]; } catch (e) { return null; } };
export const PREFIX = "pocoapoco.", MINE = PREVIEW ? "pocoapoco.next." : PREFIX;
export const key = (k) => (PREVIEW && String(k).startsWith(PREFIX) && !String(k).startsWith(MINE) ? MINE + String(k).slice(PREFIX.length) : String(k));

/* shut(): somebody else is signed in on this device by now, in another tab (cloud.js). This page starts again, and until it does nothing of it writes any more. */
let closed = false; export const shut = () => { closed = true; }, isShut = () => closed;
/* What cloud.js knows about who is signed in here. refuses(key, text or null): this write would put one person's things in another's place. session(): the session on
   this device, if it is still this page's person. */
let who = { refuses: null, session: null }; export const asking = (o) => { who = o; };
/* Same methods as localStorage. Reading never throws; a write that fails (private window, full disk) gives false. */
export const __pocoStorage = {
  getItem(k) { try { return real().getItem(key(k)); } catch (e) { return null; } },
  setItem(k, v) { if (closed || who.refuses?.(k, v)) return false; try { real().setItem(key(k), v); return true; } catch (e) { return false; } },
  removeItem(k) { if (closed || who.refuses?.(k, null)) return; try { real().removeItem(key(k)); } catch (e) { /* nothing to remove */ } }
};
/* The old game's own keys, for reading only. */
export const oldStorage = { getItem(k) { try { return real().getItem(k); } catch (e) { return null; } } };

const CLOUD = /^https:\/\/[^/]*\.supabase\.(co|in)\//;
const READS = /\/rest\/v1\/rpc\/(list_friends|chat_unread|is_admin|overseer)$/;
export class ReadOnly extends Error { constructor() { super("The preview doesn't save to your account."); this.readOnly = true; } }

/* In the preview the cloud may be read, never written: GET, the read-only functions above, and signing in (which only makes a session). */
export function allowed(url, o = {}) {
  if (!PREVIEW || !CLOUD.test(url)) return true;
  const method = String(o.method || "GET").toUpperCase(), path = url.split(/[?#]/)[0];
  if (method === "GET" || method === "HEAD") return true;
  if (method !== "POST") return false;
  if (READS.test(path)) return true;
  if (!/\/auth\/v1\/token$/.test(path)) return false;
  if (/grant_type=password/.test(url)) return true;
  // A session made in the preview may renew itself. The old game's may not: renewing it here would sign the old game out.
  try { return !!JSON.parse(o.body).refresh_token; } catch (e) { return false; }
}
/* Renewing the session. The old cloud.js, shared with the game before this one, signs out on every answer that isn't a new key, unless the error says "network".
   So everything that is not the account server itself saying no says that word: no connection in Safari's words ("Load failed"), 503, a page of somebody's wifi.
   A key works once: when another tab has renewed it meanwhile, this page takes that one over instead of trying its own old one (which would sign out both). */
const RENEW = /\/auth\/v1\/token\?grant_type=refresh_token/, away = () => new Error("network");
async function renew(url, o) {
  const s = who.session?.(); let was = null; try { was = JSON.parse(o.body).refresh_token; } catch (e) { /* as it is */ }
  if (s?.refresh && was && s.refresh !== was) {
    if (s.access && s.exp > Date.now()) return new Response(JSON.stringify({ access_token: s.access, refresh_token: s.refresh, expires_in: Math.round((s.exp - Date.now()) / 1000) + 60, user: { id: s.id, email: s.email } }), { status: 200 });
    o = { ...o, body: JSON.stringify({ refresh_token: s.refresh }) };
  }
  let r, j; const c = new AbortController(), t = setTimeout(() => c.abort(), 30000); // one that never answers would hold up every save
  try { r = await G["fet" + "ch"](url, { ...o, signal: c.signal }); j = await r.clone().json(); } catch (e) { throw away(); } finally { clearTimeout(t); }
  if (r.status >= 500 || r.status === 429 || r.status === 408 || (r.ok && !j?.access_token)) throw away();
  return r;
}
export function __pocoFetch(input, o) {
  const url = typeof input === "string" ? input : input && input.url ? input.url : String(input);
  if (!allowed(new URL(url, G.location ? G.location.href : "http://x/").href, input && input.url ? { method: input.method, ...o } : o)) return Promise.reject(new ReadOnly());
  return RENEW.test(url) && typeof input === "string" ? renew(url, o) : G["fet" + "ch"](input, o);
}
/* A live connection announces you to your friends, so the preview never opens one to the real server. */
export const __pocoSocket = (() => {
  const Real = G["Web" + "Socket"];
  if (!PREVIEW || !Real) return Real;
  return class PreviewSocket {
    constructor(url, protocols) {
      if (!/\.supabase\.(co|in)$/.test(new URL(url).hostname)) return new Real(url, protocols);
      this.readyState = 3; this.url = url;
    }
    send() {} close() {} addEventListener() {} removeEventListener() {}
  };
})();
