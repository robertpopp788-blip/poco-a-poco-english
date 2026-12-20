/* Social life with friends, the parts that live outside the 3D island (world/src/life/social.js has those):
   - S.life.social: your photo album (small previews and who was in each photo), counts of high fives, hugs,
     catches and fireworks. The full-size photos stay on this device (IndexedDB), so syncing stays light.
   - Guestbook lines and mailbox letters friends leave on your island (setup_life_social.sql), read and
     written over the REST API. Without the table or without an account they are simply unavailable.
   - The album, drawn into any element: a dialog on the island or a page of its own.
   All text from other people is shown with textContent, never as HTML. */
(function () {
  "use strict";
  const MAX_PHOTOS = 24, GUEST = 120, MAIL = 280;
  const ID = /^[0-9a-f-]{36}$/i;
  const app = () => window.POCO_APP;
  const bi = (en, es) => (app()?.bi ? app().bi(en, es) : en);
  const rules = () => window.POCO_CHAT_RULES;

  /* ---------- state in S.life.social, made on first use (old saves load as they are) ---------- */
  const spare = { album: [], stats: {}, seen: {} };
  function state() {
    const S = app()?.S;
    if (!S || typeof S !== "object") return spare;
    if (!S.life || typeof S.life !== "object") S.life = {};
    let s = S.life.social;
    if (!s || typeof s !== "object") s = S.life.social = {};
    if (!Array.isArray(s.album)) s.album = [];
    if (!s.stats || typeof s.stats !== "object") s.stats = {};
    if (!s.seen || typeof s.seen !== "object") s.seen = {};
    return s;
  }
  let saveT = 0;
  function save(now) {
    clearTimeout(saveT);
    if (now) return app()?.save?.();
    saveT = setTimeout(() => app()?.save?.(), 1200);
  }
  // Counts: stat("hi5"), stat("catchBest", n, "max").
  function stat(k, n = 1, how) {
    if (!/^[a-z][a-zA-Z0-9]{0,23}$/.test(k)) return 0;
    const st = state().stats, v = Number(st[k]) || 0;
    st[k] = how === "max" ? Math.max(v, n) : v + n;
    save();
    return st[k];
  }

  /* ---------- full-size photos on this device ---------- */
  let dbP = null;
  function db() {
    if (!window.indexedDB) return Promise.resolve(null);
    return (dbP ||= new Promise((ok) => {
      try {
        const r = indexedDB.open("poco-social", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("photos");
        r.onsuccess = () => ok(r.result);
        r.onerror = r.onblocked = () => ok(null);
      } catch (e) { ok(null); }
    }));
  }
  async function idb(mode, fn) {
    const d = await db();
    if (!d) return null;
    return new Promise((ok) => {
      try {
        const tx = d.transaction("photos", mode), req = fn(tx.objectStore("photos"));
        tx.oncomplete = () => ok(req?.result ?? true);
        tx.onerror = tx.onabort = () => ok(null);
      } catch (e) { ok(null); }
    });
  }
  const toBlob = (cv, q) => new Promise((ok) => cv.toBlob ? cv.toBlob((b) => ok(b), "image/jpeg", q) : ok(null));
  function shrink(cv, w) {
    const k = Math.min(1, w / cv.width), out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(cv.width * k)); out.height = Math.max(1, Math.round(cv.height * k));
    out.getContext("2d").drawImage(cv, 0, 0, out.width, out.height);
    return out;
  }
  const words = (s, n) => String(s ?? "").replace(/[\u0000-\u001F\u007F‎‏‪-‮⁦-⁩]/g, "").slice(0, n);
  // A finished photo (a canvas): the preview and details go in S, the photo itself on this device.
  async function addPhoto(cv, meta = {}) {
    const s = state();
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const thumb = shrink(cv, 200).toDataURL("image/jpeg", 0.62);
    const full = await toBlob(shrink(cv, 1600), 0.88);
    if (full) await idb("readwrite", (st) => st.put(full, id));
    const entry = { id, at: Date.now(), place: words(meta.place, 24), filter: words(meta.filter, 16), with: (Array.isArray(meta.with) ? meta.with : []).slice(0, 8).map((n) => words(n, 40)), thumb };
    s.album.unshift(entry);
    for (const old of s.album.splice(MAX_PHOTOS)) idb("readwrite", (st) => st.delete(old.id));
    stat("photos");
    save(true);
    return entry;
  }
  const photo = (id) => state().album.find((p) => p.id === id) || null;
  async function fullPhoto(id) { return (await idb("readonly", (st) => st.get(id))) || null; }
  async function photoURL(id) {
    const b = await fullPhoto(id);
    return b instanceof Blob ? URL.createObjectURL(b) : photo(id)?.thumb || "";
  }
  function fileName(p) {
    const d = new Date(p?.at || Date.now()), pad = (n) => String(n).padStart(2, "0");
    return `poco-photo-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.jpg`;
  }
  async function download(id) {
    const p = photo(id);
    if (!p) return false;
    const url = await photoURL(id), a = document.createElement("a");
    a.href = url; a.download = fileName(p); a.rel = "noopener";
    document.body.append(a); a.click(); a.remove();
    if (url.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  }
  async function removePhoto(id) {
    const s = state(), i = s.album.findIndex((p) => p.id === id);
    if (i < 0) return false;
    s.album.splice(i, 1);
    await idb("readwrite", (st) => st.delete(id));
    save(true);
    return true;
  }

  /* ---------- guestbook lines and mailbox letters (setup_life_social.sql) ---------- */
  const cloud = () => window.POCO_CLOUD, CFG = () => window.POCO_CONFIG || {};
  const me = () => (cloud()?.on && cloud().user?.()?.id) || null;
  let missing = false; // the table isn't there yet: stop asking
  async function rest(path, o = {}) {
    if (!me() || !CFG().url || missing) throw Object.assign(new Error("unavailable"), { status: 0 });
    const r = await fetch(CFG().url.replace(/\/+$/, "") + "/rest/v1/" + path, Object.assign({}, o, {
      headers: Object.assign({ apikey: CFG().key, Authorization: "Bearer " + (await cloud().token()), "Content-Type": "application/json" }, o.headers)
    }));
    if (r.status === 404) missing = true;
    if (!r.ok) throw Object.assign(new Error("Couldn't reach the server"), { status: r.status });
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  const uuid = (id) => { if (!ID.test(String(id))) throw new Error("Bad id"); return id; };
  function clean(text, max) {
    const c = rules()?.clean(String(text ?? ""));
    if (!c) { const t = String(text ?? "").replace(/\s+/g, " ").trim(); return t ? (Array.from(t).length > max ? { ok: false, why: "long", text: t } : { ok: true, text: t }) : { ok: false, why: "empty", text: "" }; }
    if (c.ok && Array.from(c.text).length > max) return { ok: false, why: "long", text: c.text };
    return c;
  }
  function note(n) {
    if (!n || typeof n !== "object" || !ID.test(String(n.owner)) || !ID.test(String(n.author)) || !["guest", "mail"].includes(n.kind)) return null;
    const c = clean(n.body, n.kind === "guest" ? GUEST : MAIL), id = Number(n.id), at = Date.parse(n.created);
    if (!c.ok || !Number.isSafeInteger(id) || id <= 0) return null;
    return { id, owner: n.owner, author: n.author, kind: n.kind, body: c.text, at: Number.isFinite(at) ? at : Date.now(), read: !!n.read, mine: n.author === me() };
  }
  const notes = {
    GUEST, MAIL, clean,
    get ready() { return !!me() && !missing; },
    // Newest first. kind "guest" for the guestbook, "mail" for letters (only yours, or the ones you wrote).
    async list(owner, kind, limit = 40) {
      const rows = await rest(`life_notes?select=id,owner,author,kind,body,created,read&owner=eq.${uuid(owner)}&kind=eq.${kind === "mail" ? "mail" : "guest"}&order=id.desc&limit=${Math.max(1, Math.min(60, limit | 0))}`);
      const blocked = (id) => !!window.POCO_CHAT?.blocked?.(id);
      return (rows || []).map(note).filter((n) => n && !blocked(n.author));
    },
    async write(owner, kind, body) {
      const c = clean(body, kind === "guest" ? GUEST : MAIL);
      if (!c.ok) throw Object.assign(new Error(c.why), { status: 400, why: c.why });
      const rows = await rest("life_notes", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ owner: uuid(owner), kind: kind === "mail" ? "mail" : "guest", body: c.text }) });
      return note(rows?.[0]);
    },
    async unread() {
      const id = me();
      if (!id) return 0;
      const rows = await rest(`life_notes?select=id&owner=eq.${id}&kind=eq.mail&read=eq.false&limit=60`);
      return (rows || []).length;
    },
    async markRead() {
      const id = me();
      if (id) await rest(`life_notes?owner=eq.${id}&kind=eq.mail&read=eq.false`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ read: true }) });
    },
    async remove(id) { await rest(`life_notes?id=eq.${Number(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }); }
  };

  /* ---------- the album, drawn into any element ---------- */
  function when(at) {
    try { return new Date(at).toLocaleDateString([], { month: "short", day: "numeric" }); } catch (e) { return ""; }
  }
  function albumView(root, { onClose } = {}) {
    let showing = null, url = "";
    const drop = () => { if (url.startsWith("blob:")) URL.revokeObjectURL(url); url = ""; };
    function grid() {
      drop(); showing = null;
      const list = state().album;
      root.innerHTML = "";
      root.classList.add("soc-album");
      const h = document.createElement("h2"); h.textContent = bi("Photo album", "Álbum de fotos");
      root.append(h);
      if (!list.length) {
        const p = document.createElement("p"); p.className = "soc-empty";
        p.textContent = bi("No photos yet. Open the camera on an island and take one.", "Aún no hay fotos. Abre la cámara en una isla y toma una.");
        root.append(p);
      }
      const ul = document.createElement("ul"); ul.className = "soc-shots";
      for (const p of list) {
        const li = document.createElement("li"), b = document.createElement("button"), img = new Image();
        b.type = "button"; b.dataset.photo = p.id;
        img.src = p.thumb; img.alt = (p.with?.length ? bi("With ", "Con ") + p.with.join(", ") + " · " : "") + (p.place || "") + " " + when(p.at);
        const cap = document.createElement("span"); cap.textContent = when(p.at);
        b.append(img, cap); li.append(b); ul.append(li);
      }
      root.append(ul);
      if (onClose) root.append(button(bi("Close", "Cerrar"), "soc-close", onClose));
    }
    async function one(id) {
      const p = photo(id);
      if (!p) return grid();
      showing = id; drop();
      root.innerHTML = "";
      const img = new Image(); img.className = "soc-big"; img.alt = bi("Photo", "Foto"); img.src = p.thumb;
      const cap = document.createElement("p"); cap.className = "soc-cap";
      cap.textContent = [p.place, when(p.at), p.with?.length ? bi("with ", "con ") + p.with.join(", ") : ""].filter(Boolean).join(" · ");
      const row = document.createElement("div"); row.className = "soc-row";
      row.append(button(bi("Back", "Volver"), "soc-back", grid), button(bi("Download", "Descargar"), "soc-save", () => download(id)),
        button(bi("Delete", "Borrar"), "soc-del", async () => { if (confirm(bi("Delete this photo?", "¿Borrar esta foto?"))) { await removePhoto(id); grid(); } }));
      root.append(img, cap, row);
      const u = await photoURL(id);
      if (showing === id && root.isConnected) { url = u; img.src = u; } else if (u.startsWith("blob:")) URL.revokeObjectURL(u);
    }
    function button(text, cls, fn) { const b = document.createElement("button"); b.type = "button"; b.className = "btn small " + cls; b.textContent = text; b.onclick = fn; return b; }
    root.addEventListener("click", (e) => { const b = e.target.closest("[data-photo]"); if (b) one(b.dataset.photo); });
    grid();
    return { grid, one, close: drop };
  }
  // A page of its own, for the 2D app (a "Photo album" link elsewhere can call this).
  function page(back) {
    const a = app();
    if (!a) return;
    a.setAct({ socBack: back || (() => a.home()) });
    a.show(`<div class="soc-page"><div class="topbar"><button data-act="socBack" aria-label="${bi("Back", "Volver")}">‹</button><h1>${bi("Photo album", "Álbum de fotos")}</h1></div><section class="card soc-card"></section></div>`, "album");
    albumView(document.querySelector(".soc-card"));
  }

  window.POCO_LIFE_SOCIAL = { state, stat, save, album: { add: addPhoto, list: () => state().album.slice(), get: photo, full: fullPhoto, url: photoURL, download, remove: removePhoto, view: albumView, fileName }, notes, page };
})();
