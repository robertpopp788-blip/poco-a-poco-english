/* Island life: shared pieces for every 2D page and bottom sheet of the life swarm (cards, sheets, lists, hearts, prices).
   A plain script after app.js. Everything returns HTML strings except sheet(), which opens a <dialog>.

   POCO_LIFE_UI.sheet({ title, es, sub, art, body, actions, on, cls, keep, onClose })
     A bottom sheet (a centred card on wide screens) above everything, the 3D island and its phone included.
     title/es: the heading (Spanish shows only on the English side). sub: a small line under it. art: HTML on the left
     (an <img>, an icon, a portrait). body: HTML. actions: [{ label, es, do, primary, disabled }] buttons at the bottom.
     on: { name(button, sheet, event) } runs when a [data-do="name"] inside the sheet is tapped; data-do="close" closes it.
     The sheet closes on Escape, a tap outside, a swipe down, the browser's back, and when the page under it changes
     (keep: true keeps it). Returns { el, body, set(html), close() }.
   POCO_LIFE_UI.list(items, { empty: [en, es], cls })
     Rows: { title, es, sub, art (HTML) or img (url), right (HTML), do, id, data: {k: v}, done, dim, dot }.
     A row with `do` is a button with data-do and data-id (plus data-* from data), for a sheet's or page's `on`.
   POCO_LIFE_UI.hearts(n, max = 5)   friendship hearts; halves show (2.5 = two and a half).
   POCO_LIFE_UI.price(n, { have, free })   carrots with the carrot icon; red when she has fewer than n.
   Also: t(en, es) plain bilingual text, two(en, es) a heading with Spanish under it, esc, icon(name), tile(name),
   bar(n, of), pill(text, kind), empty(en, es, icon), card(html), section(key, o, body) (Learn's folding sections).
   Text is bilingual (English · Spanish) on the English side, English only on Geography and Spanish. No emojis. */
(function () {
  "use strict";
  const app = () => window.POCO_APP || {};
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bilingual = () => { try { return app().side() === "en"; } catch (e) { return true; } };
  // Plain text: "Hearts · Corazones" on the English side, "Hearts" elsewhere. Pass already-escaped text.
  const t = (en, es) => (es && es !== en && bilingual() ? `${en} · ${es}` : en);
  // A heading: Spanish on its own smaller line.
  const two = (en, es) => (es && es !== en && bilingual() ? `${en}<small class="es" lang="es">${es}</small>` : en);

  // Line icons, drawn like the app's own (24 grid, round 2.3 strokes).
  const IC = {
    villagers: '<circle cx="9" cy="7.5" r="3.5"/><path d="M2.5 20c0-4 3-6.500 6.500-6.500S15.500 16 15.500 20"/><path d="M16 4.500a3 3 0 0 1 0 6M18 13.500c2 .8 3.500 3 3.500 6"/>',
    shops: '<path d="M4 10v10h16V10"/><path d="M3 10 5 4h14l2 6c0 1.500-1.300 2.500-3 2.500S15 11.500 15 10c0 1.500-1.300 2.500-3 2.500S9 11.500 9 10c0 1.500-1.300 2.500-3 2.500S3 11.500 3 10Z"/><path d="M10 20v-5h4v5"/>',
    museum: '<path d="M3 9 12 3l9 6Z"/><path d="M5 9v9m4.700-9v9m4.600-9v9M19 9v9M3 21h18M4 18h16"/>',
    events: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4m8-4v4"/><path d="m12 12.800.9 1.800 2 .3-1.450 1.400.35 2-1.800-.95-1.800.95.35-2L9.100 14.900l2-.3Z"/>',
    quests: '<path d="M6 21V4"/><path d="M6 5c3-2 5.500 1 8.500-.5S19 4 19 4v9s-1.500.8-4.500 1.500S9 12 6 14"/>',
    album: '<rect x="3" y="6" width="15" height="13" rx="2.500"/><path d="M7 6V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-1"/><circle cx="8" cy="10.500" r="1.500"/><path d="m3.500 17 4.500-4 3 2.500 2.500-2L18 17"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.500-7-11.500a7 7 0 0 1 14 0C19 14.500 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
    gift: '<rect x="3.500" y="9" width="17" height="11.500" rx="2"/><path d="M2.500 9h19M12 9v11.500"/><path d="M12 9C10 4.500 6 5 6.500 7.500S12 9 12 9Zm0 0c2-4.500 6-4 5.500-1.500S12 9 12 9Z"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
    star: '<path d="m12 3.500 2.600 5.300 5.800.8-4.200 4.100 1 5.800L12 16.800l-5.200 2.700 1-5.800-4.200-4.100 5.800-.8Z"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chat: '<path d="M12 4C6.500 4 3 7.300 3 11.300c0 2.300 1.200 4.300 3.100 5.600L5.500 20.500l4-2c.8.2 1.600.3 2.500.3 5.500 0 9-3.300 9-7.300S17.500 4 12 4Z"/>',
    cake: '<path d="M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2Z"/><path d="M4 16c2 1.500 3.500 1.500 5.300 0s3.400-1.500 5.300 0 3.500 1.500 5.400 0M12 12V8"/><path d="M12 3.500c1 1.200 1.300 2.300 0 3.200-1.300-.9-1-2 0-3.200Z"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    save: '<path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 20h14"/>',
    trash: '<path d="M4 7h16M9 7V4.500h6V7M6 7l1 13.500h10L18 7"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 6H4c0 3 1.500 4.500 3.500 4.500M17 6h3c0 3-1.500 4.500-3.500 4.500M12 14v4m-4 2.500h8"/>',
    bug: '<ellipse cx="12" cy="14" rx="5" ry="6.500"/><path d="M12 7.500a2.500 2.500 0 0 0-2.500-2.500M12 7.500A2.500 2.500 0 0 1 14.500 5M12 8v12.500M7 12 3.500 10M7 16l-3.500 2M17 12l3.500-2M17 16l3.500 2"/>',
    shell: '<path d="M12 20.500 3.500 9.500c2-5 15-5 17 0Z"/><path d="m12 20.500-4-12M12 20.500V7.500m0 13 4-12"/>',
    fossil: '<circle cx="12" cy="12" r="8.500"/><path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1 6 6"/>',
    fish: '<path d="M3 12c3-5 10-6 14-1l4-3v8l-4-3c-4 5-11 4-14-1Z"/><circle cx="8" cy="11.500" r=".800" fill="currentColor"/>',
    deep: '<path d="M5 12a7 6.500 0 0 1 14 0v1.500H5Z"/><path d="M7 14c0 3-1.500 4-1.500 6M10 14c0 3 1 4.500 0 6.500M14 14c-1 3 0 4.500 0 6.500M17 14c0 3 1.500 4 1.500 6"/>'
  };
  const icon = (k, size) => IC[k] ? `<svg class="ic" width="${size || "1.15em"}" height="${size || "1.15em"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>` : "";

  // Painted tiles in the island phone's style: a paper drawing on a coloured rounded square.
  const TILES = {
    life: ["#ffd7b0", "#8a4a1c", '<path d="M3 28V15l7-6 7 6v13Z" fill="#ff9d7a"/><path d="M8 28v-6h4v6"/><path d="M17 28V12l6-5 6 5v16Z" fill="#9ed8ff"/><path d="M21 16h4v4h-4z"/><path d="M1 28h30"/>'],
    villagers: ["#ffd6e4", "#8c3457", '<circle cx="11" cy="11" r="5" fill="#ffcf9e"/><path d="M2 28q0-10 9-10t9 10Z" fill="#ff8fab"/><circle cx="22" cy="10" r="4" fill="#ffe7a3"/><path d="M15 21q2-5 7-5 8 0 8 12h-8"/>'],
    shops: ["#c9f0d4", "#26693d", '<path d="M5 14h22v14H5z"/><path d="M3 14 6 6h20l3 8q0 4-4.500 4T20 14q0 4-4 4t-4-4q0 4-4.500 4T3 14Z" fill="#6fd08f"/><path d="M13 28v-6h6v6" fill="#ffd27d"/>'],
    museum: ["#e4dcff", "#4b3b8f", '<path d="M3 12 16 4l13 8Z" fill="#b6a4ff"/><path d="M7 13v11m6-11v11m6-11v11m6-11v11"/><path d="M3 28h26M5 24h22"/>'],
    events: ["#ffe7a1", "#8a5a12", '<rect x="4" y="6" width="24" height="22" rx="5"/><path d="M4 13h24" /><path d="M10 3v6m12-6v6"/><path d="m16 16 1.600 3 3.300.5-2.400 2.300.6 3.200-3.100-1.600-3.100 1.600.6-3.200-2.400-2.300 3.300-.5Z" fill="#ff9b4a"/>'],
    quests: ["#bfe9ff", "#1f5a85", '<path d="M8 29V4"/><path d="M8 5q5-3 10 0t10 0v12q-5 3-10 0t-10 0Z" fill="#ffa98f"/><path d="m13 11 3 3 6-6" stroke="#fff" fill="none"/>'],
    album: ["#ffcfd2", "#8f2f3a", '<rect x="5" y="9" width="20" height="18" rx="4" transform="rotate(-8 15 18)"/><rect x="8" y="7" width="20" height="18" rx="4" fill="#9fd9ff"/><circle cx="14" cy="13" r="2.500" fill="#ffe28a"/><path d="m9 23 6-5 4 3 3-2 6 5" fill="#66c08a"/>']
  };
  const tile = (k) => {
    const x = TILES[k]; if (!x) return "";
    return `<i class="phone-tile lf-tile" style="--tile:${x[0]};--pen:${x[1]}"><svg viewBox="0 0 32 32" width="34" height="34" fill="#fffdfa" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x[2]}</svg></i>`;
  };

  // Friendship hearts. n can be fractional: .5 and up draws half a heart.
  const HEART = "M12 20.500C5 15.600 2.500 12 2.500 8.600A4.600 4.600 0 0 1 12 6.200a4.600 4.600 0 0 1 9.500 2.400c0 3.400-2.500 7-9.500 11.900Z";
  const HALF = "M12 20.500C5 15.600 2.500 12 2.500 8.600A4.600 4.600 0 0 1 12 6.200Z";
  function hearts(n, max) {
    max = Math.max(1, Math.round(max || 5));
    n = Math.max(0, Math.min(max, Number(n) || 0));
    const full = Math.floor(n), half = n - full >= 0.5;
    let h = "";
    for (let i = 0; i < max; i++) {
      const kind = i < full ? "full" : i === full && half ? "half" : "empty";
      h += `<svg class="lf-heart ${kind}" viewBox="0 0 24 24" aria-hidden="true"><path class="lf-h-o" d="${HEART}"/>${kind === "half" ? `<path class="lf-h-f" d="${HALF}"/>` : ""}</svg>`;
    }
    const shown = full + (half ? 0.5 : 0);
    return `<span class="lf-hearts" role="img" aria-label="${esc(t(`${shown} of ${max} hearts`, `${shown} de ${max} corazones`))}">${h}</span>`;
  }

  // Carrots. Red when she can't afford it (have defaults to her wallet).
  const CARROT = '<svg class="lf-carrot" viewBox="0 0 36 36" aria-hidden="true"><path fill="#58bc76" stroke="#36895a" stroke-width="1.5" d="M20 14C15 3 22 1 23 9C27-2 35 2 27 10C36 6 37 14 23 16Z"/><path fill="#ff983f" stroke="#d86136" stroke-width="1.8" d="M4 32C1 29 10 12 15 10C22 7 30 16 25 22C21 27 7 35 4 32Z"/><path fill="none" stroke="#e76b32" stroke-width="2" stroke-linecap="round" d="M11 15l4 3m6 7-3-3m-12 2 3 2"/></svg>';
  function wallet() { try { return app().S.eco.carrots || 0; } catch (e) { return 0; } }
  function price(n, o) {
    o = o || {};
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n && o.free !== false) return `<span class="lf-price free">${t("Free", "Gratis")}</span>`;
    const have = o.have == null ? wallet() : o.have, short = have < n;
    return `<span class="lf-price${short ? " short" : ""}" role="img" aria-label="${esc(t(`${n} carrots`, `${n} zanahorias`))}${short ? esc(", " + t("not enough yet", "todavía no alcanza")) : ""}">${CARROT}<b>${n}</b></span>`;
  }

  const bar = (n, of) => {
    const p = of > 0 ? Math.max(0, Math.min(1, n / of)) : 0;
    return `<span class="lf-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${of}" aria-valuenow="${n}"><i style="width:${Math.round(p * 100)}%"></i></span>`;
  };
  // A small status label. kind: "open", "closed", "new", "done", "soon" (colours only; the words carry the meaning).
  const pill = (text, kind) => `<span class="lf-pill ${kind || ""}">${text}</span>`;
  const empty = (en, es, ic) => `<div class="lf-empty">${ic ? `<span class="lf-empty-ic">${tile(ic) || icon(ic, 30)}</span>` : ""}<p>${t(en, es)}</p></div>`;
  const card = (html, cls) => `<div class="card lf-card${cls ? " " + cls : ""}">${html}</div>`;
  const section = (key, o, body) => (window.POCO_UI ? window.POCO_UI.section(key, o, body) : `<section class="lr-sec" data-sec="${key}"><h2>${o.title}</h2>${body}</section>`);

  function list(items, o) {
    o = o || {};
    if (!items || !items.length) return o.empty ? empty(o.empty[0], o.empty[1], o.emptyIcon) : "";
    return `<ul class="lf-list${o.cls ? " " + o.cls : ""}">${items.map((x) => {
      const art = x.art || (x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : "");
      const data = Object.entries(x.data || {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("");
      const inner = `${art ? `<span class="lf-row-art">${art}</span>` : ""}<span class="lf-row-t"><b>${x.title}</b>${x.es && x.es !== x.title && bilingual() ? `<small class="es" lang="es">${x.es}</small>` : ""}${x.sub ? `<small class="lf-row-sub">${x.sub}</small>` : ""}</span>${x.right ? `<span class="lf-row-r">${x.right}</span>` : ""}${x.dot ? '<i class="lf-dot" aria-hidden="true"></i>' : ""}`;
      const cls = `lf-row${x.done ? " done" : ""}${x.dim ? " dim" : ""}`;
      return x.do ? `<li><button type="button" class="${cls}" data-do="${esc(x.do)}"${x.id != null ? ` data-id="${esc(x.id)}"` : ""}${data}>${inner}<span class="lf-chev">${icon("arrow")}</span></button></li>` : `<li class="${cls}"${data}>${inner}</li>`;
    }).join("")}</ul>`;
  }

  /* ---------- the bottom sheet ---------- */
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const open = new Set();
  function sheet(o) {
    o = o || {};
    const d = document.createElement("dialog");
    d.className = "lf-sheet" + (o.cls ? " " + o.cls : "");
    d.setAttribute("aria-label", o.title ? o.title.replace(/<[^>]+>/g, "") : t("Details", "Detalles"));
    const acts = (o.actions || []).map((a) => `<button type="button" class="btn ${a.primary ? "" : "alt"}" data-do="${esc(a.do || "close")}"${a.disabled ? " disabled" : ""}>${t(a.label, a.es)}</button>`).join("");
    d.innerHTML = `<div class="lf-sh-in" tabindex="-1" autofocus>
      <div class="lf-grab" aria-hidden="true"></div>
      <header class="lf-sh-head">${o.art ? `<div class="lf-sh-art">${o.art}</div>` : ""}<div class="lf-sh-t"><h2>${two(o.title || "", o.es)}</h2>${o.sub ? `<p class="lf-sh-sub">${o.sub}</p>` : ""}</div>
        <button type="button" class="lf-x" data-do="close" aria-label="${esc(t("Close", "Cerrar"))}">${icon("close", 22)}</button></header>
      <div class="lf-sh-body">${o.body || ""}</div>${acts ? `<footer class="lf-sh-acts">${acts}</footer>` : ""}</div>`;
    const back = document.activeElement;
    let done = false;
    const api = {
      el: d, body: d.querySelector(".lf-sh-body"),
      set(html) { api.body.innerHTML = html; },
      close() {
        if (done) return; done = true; open.delete(api);
        removeEventListener("popstate", api.close);
        if (watch) watch.disconnect();
        const end = () => { try { d.close(); } catch (e) { /* closed */ } d.remove(); try { back && back.isConnected && back.focus({ preventScroll: true }); } catch (e) { /* ignore */ } if (o.onClose) o.onClose(); };
        if (reduce() || !d.animate) return end();
        d.animate([{ transform: "none" }, { transform: "translateY(100%)" }], { duration: 160, easing: "ease-in" }).finished.then(end, end);
      }
    };
    d.addEventListener("cancel", (e) => { e.preventDefault(); api.close(); });
    d.addEventListener("click", (e) => {
      if (e.target === d) { // the backdrop
        const r = d.querySelector(".lf-sh-in").getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return api.close();
      }
      const b = e.target.closest("[data-do]");
      if (!b || b.disabled || !d.contains(b)) return;
      const k = b.dataset.do;
      if (k === "close") return api.close();
      if (o.on && o.on[k]) o.on[k](b, api, e);
    });
    // Swipe the top of the sheet down to put it away.
    let y0 = null, dy = 0;
    const inn = d.querySelector(".lf-sh-in"), grab = d.querySelector(".lf-sh-head"), handle = d.querySelector(".lf-grab");
    for (const h of [grab, handle]) {
      h.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; y0 = e.clientY; dy = 0; h.setPointerCapture?.(e.pointerId); });
      h.addEventListener("pointermove", (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); inn.style.transform = dy ? `translateY(${dy}px)` : ""; });
      const up = () => { if (y0 == null) return; y0 = null; inn.style.transform = ""; if (dy > 70) api.close(); };
      h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up);
    }
    document.body.append(d);
    try { d.showModal(); } catch (e) { d.setAttribute("open", ""); }
    if (!reduce() && inn.animate) inn.animate([{ transform: "translateY(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "cubic-bezier(.2,.8,.3,1)" });
    addEventListener("popstate", api.close);
    // A new page under the sheet puts it away (unless keep).
    const host = document.getElementById("app");
    const watch = !o.keep && host && window.MutationObserver ? new MutationObserver(() => api.close()) : null;
    if (watch) watch.observe(host, { childList: true });
    open.add(api);
    return api;
  }
  const closeAll = () => [...open].forEach((s) => s.close());

  window.POCO_LIFE_UI = Object.assign(window.POCO_LIFE_UI || {}, { sheet, list, hearts, price, bar, pill, empty, card, section, t, two, esc, icon, tile, closeAll, IC, TILES });
})();
