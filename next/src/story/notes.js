/* What friends leave on an island: lines in its guestbook (120 characters, all the owner's friends read them) and letters in the mailbox
   (280, only the owner and the writer). The table life_notes and its rules are v90's (setup_life_social.sql). Also who she has blocked:
   the same list as the messages screen, on this device and in the account (core brings home what another phone blocked).
   In the preview reading works and writing throws an error with .readOnly. */
import app from "../core/app.js";

export const GUEST = 120, MAIL = 280;
const ID = /^[0-9a-f-]{36}$/i, STRIP = /[\u0000-\u0008\u000B-\u001F\u007F‎‏‪-‮⁦-⁩]/g;
export const me = () => app.cloud?.user?.()?.id || null;
export const tidy = (s, max) => { const t = String(s ?? "").replace(STRIP, "").replace(/\s+/g, " ").trim(); return t && Array.from(t).length <= max ? t : ""; };

/* ---------- blocked ---------- */
const KEY = () => "pocoapoco.chat.blocked." + me(), all = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY()) || "[]")); } catch (e) { return new Set(); } };
export const blockedText = () => (me() && localStorage.getItem(KEY())) || ""; // to see that it changed
export const blocked = (id) => !!me() && all().has(id);
export async function block(id, { text = "", place = "" } = {}) {
  if (!ID.test(String(id)) || !me()) return; const s = all(); s.add(id); localStorage.setItem(KEY(), JSON.stringify([...s]));
  const { chat } = await app.cloud.api(); if (text) chat.reportLive(id, text, place || "island").catch(() => {});
  await (app.cloud.block ? app.cloud.block(id, true) : chat.block(id, true))?.catch?.(() => {}); // core tries again later when there is no connection
}

/* ---------- notes ---------- */
async function rest(path, o = {}) {
  if (!me()) throw new Error("signed out"); const api = await app.cloud.api(), C = globalThis.POCO_CONFIG || {};
  const r = await fetch(C.url.replace(/\/+$/, "") + "/rest/v1/" + path, { ...o, headers: { apikey: C.key, Authorization: "Bearer " + (await api.token()), "Content-Type": "application/json", ...o.headers } });
  if (!r.ok) throw Object.assign(new Error("The server didn't answer."), { status: r.status }); const t = await r.text(); return t ? JSON.parse(t) : null;
}
const id36 = (id) => { if (!ID.test(String(id))) throw new Error("Bad id"); return id; }, kindOf = (k) => (k === "mail" ? "mail" : "guest");
export function note(n) {
  if (!n || typeof n !== "object" || !ID.test(String(n.owner)) || !ID.test(String(n.author)) || !["guest", "mail"].includes(n.kind)) return null;
  const body = tidy(n.body, n.kind === "guest" ? GUEST : MAIL), id = Number(n.id), at = Date.parse(n.created);
  return body && Number.isSafeInteger(id) && id > 0 ? { id, owner: n.owner, author: n.author, kind: n.kind, body, at: Number.isFinite(at) ? at : Date.now(), read: !!n.read, mine: n.author === me() } : null;
}
/** Newest first. */
export const list = async (owner, kind) => ((await rest(`life_notes?select=id,owner,author,kind,body,created,read&owner=eq.${id36(owner)}&kind=eq.${kindOf(kind)}&order=id.desc&limit=40`)) || []).map(note).filter((n) => n && !blocked(n.author));
export async function write(owner, kind, text) {
  const body = tidy(text, kind === "mail" ? MAIL : GUEST); if (!body) return null;
  return note((await rest("life_notes", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ owner: id36(owner), kind: kindOf(kind), body }) }))?.[0]);
}
export const markRead = () => rest(`life_notes?owner=eq.${me()}&kind=eq.mail&read=eq.false`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: '{"read":true}' });
export const remove = (id) => rest(`life_notes?id=eq.${Number(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
/** The names of her friends. -> Map id -> name */
export const names = async () => { const api = await app.cloud.api(); return new Map((await api.isl.friends()).map((f) => [f.user_id, f.name])); };
