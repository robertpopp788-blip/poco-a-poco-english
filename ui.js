/* Poco a Poco: the app shell.
   Remembers the last main tab, draws progress rings and the Learn tab's fold-away sections (and remembers which are shut
   and how far down Learn was scrolled), gives every page one way back (its arrow, Escape, the browser's back, a swipe
   from the left edge on a phone) and smooth page changes. Loaded before app.js; app.js calls POCO_UI.init() once. */
(function () {
  "use strict";
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; };
  const TABS = ["home", "learn", "stats", "settings"]; // pages with the tab bar (home is the Today tab)
  const NO_BACK = ["", "home", "side", "onboarding", "placement"]; // pages the browser's back button leaves alone
  let app = { side: () => "", view: () => "", acts: () => ({}), back: () => {}, icon: () => "" };
  let shut = {}; try { shut = JSON.parse(ls("pocoapoco.shut") || "{}") || {}; } catch (e) { /* start fresh */ }
  const scrolls = {}; // Learn's scroll position, by side
  let inVT = false, skipPop = false, backAt = 0, pushed = false; // pushed: we added an entry in this page load
  // A reload keeps the entry's state: make it plain again, so we never step back into the page before the app.
  try { if (history.state && history.state.poco) history.replaceState(null, ""); } catch (e) { /* no history here */ }

  // The main tab home() opens: "today" or "learn".
  const tab = (v) => { if (v) ls("pocoapoco.tab", v); return ls("pocoapoco.tab") === "learn" ? "learn" : "today"; };

  // A ring that fills with progress, pct from 0 to 1, with an optional label in the middle.
  function ring(pct, size, label) {
    const r = 15, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, +pct || 0));
    return `<svg class="ring${p >= 1 ? " full" : ""}" width="${size || 38}" height="${size || 38}" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="${r}" class="ring-bg"/>` +
      (p > 0 ? `<circle cx="18" cy="18" r="${r}" class="ring-fg" stroke-dasharray="${(p * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 18 18)"/>` : "") + (label ? `<text x="18" y="18" class="ring-tx">${label}</text>` : "") + `</svg>`;
  }

  // One Learn section: a header row that folds the body away. o = { ic, title, es, status, pct (a ring) or badge, shut (closed at first) }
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

  // Before a page is replaced: remember how far down Learn was.
  function leave(v) { if (v === "learn") scrolls[app.side()] = window.scrollY; }
  // Learn calls this after drawing, to land where it was.
  function restore() { const y = scrolls[app.side()]; if (y) window.scrollTo(0, y); }

  // After a page is drawn: give a banded page its back arrow, and keep the browser's history in step.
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
    } catch (e) { /* no history here */ }
  }

  // One step back, from any of the ways in. Two triggers at once (a phone's own swipe and ours) count once.
  function back() {
    if (Date.now() - backAt < 450) return;
    backAt = Date.now();
    try { app.back(); } catch (e) { console.error("back", e); }
  }
  addEventListener("popstate", () => {
    if (skipPop) { skipPop = false; return; }
    // Landing on our own inner-page entry means something above it was popped (the island phone closing): stay.
    if (history.state && history.state.poco) return;
    back();
    // Still on an inner page (she said no to leaving a lesson): put the step back.
    try { if (!NO_BACK.includes(app.view()) && !(history.state && history.state.poco)) { history.pushState({ poco: 1 }, ""); pushed = true; } } catch (e) { /* ignore */ }
  });
  // On window, so it runs after the page's own keys (a word board's typed letters take Escape first).
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || app.view() === "island" || document.querySelector("dialog[open]")) return;
    back();
  });
  // Swipe right from the left edge of a phone screen.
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

  // Change the page with a View Transition where the browser has them. dir "back" slides the other way.
  // Test browsers (navigator.webdriver) change at once, so a script never waits a frame for the new page.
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
