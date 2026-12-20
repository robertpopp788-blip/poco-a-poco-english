/* App shell: tabs, Learn sections and rings, back (arrow, Escape, browser, swipe), page transitions. */
(function () {
  "use strict";
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; };
  const TABS = ["home", "learn", "stats", "settings"];
  const NO_BACK = ["", "home", "side", "onboarding", "placement"];
  let app = { side: () => "", view: () => "", acts: () => ({}), back: () => {}, icon: () => "" };
  let shut = {}; try { shut = JSON.parse(ls("pocoapoco.shut") || "{}") || {}; } catch (e) {   }
  const scrolls = {};
  let inVT = false, skipPop = false, backAt = 0, pushed = false;

  try { if (history.state && history.state.poco) history.replaceState(null, ""); } catch (e) {   }

  const tab = (v) => { if (v) ls("pocoapoco.tab", v); return ls("pocoapoco.tab") === "learn" ? "learn" : "today"; };

  function ring(pct, size, label) {
    const r = 15, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, +pct || 0));
    return `<svg class="ring${p >= 1 ? " full" : ""}" width="${size || 38}" height="${size || 38}" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="${r}" class="ring-bg"/>` +
      (p > 0 ? `<circle cx="18" cy="18" r="${r}" class="ring-fg" stroke-dasharray="${(p * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 18 18)"/>` : "") + (label ? `<text x="18" y="18" class="ring-tx">${label}</text>` : "") + `</svg>`;
  }

  function section(key, o, body) {
    const id = app.side() + ":" + key, closed = id in shut ? !!shut[id] : !!o.shut;
    return `<section class="lr-sec${closed ? " shut" : ""}" data-sec="${key}">
      <button class="lr-head" data-ui="sec" aria-expanded="${!closed}" aria-controls="lr-${key}">
        <span class="lr-ic">${o.ic || ""}</span><span class="lr-t"><b>${o.title}</b>${o.es ? `<small class="es">${o.es}</small>` : ""}${o.status ? `<small class="lr-st">${o.status}</small>` : ""}</span>
        ${o.pct != null ? ring(o.pct) : o.badge ? `<i class="lr-badge">${o.badge}</i>` : ""}<span class="lr-chev">${app.icon("down")}</span></button>
      <div class="lr-body" id="lr-${key}"><div class="lr-in">${body}</div></div></section>`;
  }
  function toggle(head) {
    const sec = head.closest(".lr-sec"), closed = sec.classList.toggle("shut");
    head.setAttribute("aria-expanded", String(!closed));
    shut[app.side() + ":" + sec.dataset.sec] = closed ? 1 : 0;
    ls("pocoapoco.shut", JSON.stringify(shut));
  }

  function leave(v) { if (v === "learn") scrolls[app.side()] = window.scrollY; }

  function restore() { const y = scrolls[app.side()]; if (y) window.scrollTo(0, y); }

  function shown(v) {
    const band = document.querySelector("#app .band"), acts = app.acts();
    if (band && !TABS.includes(v) && !band.querySelector(".ph-back")) {
      const k = ["back", "isl"].find((x) => acts[x]);
      if (k) band.insertAdjacentHTML("afterbegin", `<button class="ph-back" data-act="${k}" aria-label="Back">${app.icon("back", 26)}</button>`);
    }
    try {
      const inner = history.state && history.state.poco;
      if (!NO_BACK.includes(v) && !inner) { history.pushState({ poco: 1 }, ""); pushed = true; }
      else if (NO_BACK.includes(v) && inner) {
        if (pushed) { skipPop = true; pushed = false; history.back(); } else history.replaceState(null, "");
      }
    } catch (e) {   }
  }

  function back() {
    if (Date.now() - backAt < 450) return;
    backAt = Date.now();
    try { app.back(); } catch (e) { console.error("back", e); }
  }
  addEventListener("popstate", () => {
    if (skipPop) { skipPop = false; return; }

    if (history.state && history.state.poco) return;
    back();

    try { if (!NO_BACK.includes(app.view()) && !(history.state && history.state.poco)) { history.pushState({ poco: 1 }, ""); pushed = true; } } catch (e) {   }
  });

  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || app.view() === "island" || document.querySelector("dialog[open]")) return;
    back();
  });

  let t0 = null;
  document.addEventListener("touchstart", (e) => { const t = e.touches[0]; t0 = e.touches.length === 1 && t.clientX < 24 && app.view() !== "island" ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
  document.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    if (t0 && t && t.clientX - t0.x > 70 && Math.abs(t.clientY - t0.y) < 40) back();
    t0 = null;
  }, { passive: true });
  document.addEventListener("click", (e) => {
    const h = e.target.closest && e.target.closest("[data-ui]");
    if (!h) return;
    if (h.dataset.ui === "sec") toggle(h);
    else if (h.dataset.ui === "jump") { const to = document.getElementById(h.dataset.to); if (to) to.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });

  function swap(fn, dir) {
    const d = document;
    if (!d.startViewTransition || navigator.webdriver || matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
    d.documentElement.dataset.vt = dir || "tab";
    inVT = true;
    const done = () => { inVT = false; delete d.documentElement.dataset.vt; };
    try { d.startViewTransition(() => { try { fn(); } finally { inVT = false; } }).finished.then(done, done); }
    catch (e) { done(); fn(); }
  }

  window.POCO_UI = { init: (o) => Object.assign(app, o), tab, ring, section, leave, restore, shown, back, swap, get inVT() { return inVT; } };
})();
