/* The build swaps every `localStorage`, `fetch` and `WebSocket` in the bundle (new code and the old modules alike) for the ones here,
   so the preview can't touch the real save or write to the cloud, whichever file asks. See build.mjs. */
import { PREVIEW } from "./mode.js";
import "../../../util.js"; // here because every file leans on this one: split into chunks, a script that only sets a global has no guaranteed turn

const G = globalThis, real = () => { try { return G["local" + "Storage"]; } catch (e) { return null; } };
export const PREFIX = "pocoapoco.", MINE = PREVIEW ? "pocoapoco.next." : PREFIX;
export const key = (k) => (PREVIEW && String(k).startsWith(PREFIX) && !String(k).startsWith(MINE) ? MINE + String(k).slice(PREFIX.length) : String(k));

/* shut(): somebody else is signed in on this device by now, in another tab (cloud.js). This page starts again, and until it does nothing of it writes any more. */
let closed = false; export const shut = () => { closed = true; }, isShut = () => closed;
/* Same methods as localStorage. Reading never throws; a write that fails (private window, full disk) gives false. */
export const __pocoStorage = {
  getItem(k) { try { return real().getItem(key(k)); } catch (e) { return null; } },
  setItem(k, v) { if (closed) return false; try { real().setItem(key(k), v); return true; } catch (e) { return false; } },
  removeItem(k) { if (closed) return; try { real().removeItem(key(k)); } catch (e) { /* nothing to remove */ } }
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
export function __pocoFetch(input, o) {
  const url = typeof input === "string" ? input : input && input.url ? input.url : String(input);
  if (!allowed(new URL(url, G.location ? G.location.href : "http://x/").href, input && input.url ? { method: input.method, ...o } : o)) return Promise.reject(new ReadOnly());
  return G["fet" + "ch"](input, o);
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
