/* Play screens on a computer: no mouse needed on the tap grids.
   - Arrow keys move between the cells of a word, flag or president board; Enter or Space taps the one in focus.
   - On a word board, typing the first letters of a word jumps to it (Backspace undoes, Esc clears).
   All of it is optional: app.js works the same without this file. */
(function () {
  "use strict";
  const GRIDS = ".wb-grid, .fb-grid, .pb-grid";
  const CELLS = ".wb-cell, .fb-cell, .pb-cell";
  let buf = "", bufAt = 0;

  const typing = (t) => t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
  const grid = () => document.querySelector("#app " + GRIDS);
  const cells = (g) => Array.from(g.querySelectorAll(CELLS)).filter((c) => !c.disabled && c.offsetParent !== null);
  const cols = (list) => { if (list.length < 2) return 1; const top = list[0].offsetTop; const i = list.findIndex((c) => c.offsetTop !== top); return i < 0 ? list.length : i; };
  const go = (c) => { if (!c) return; c.focus({ preventScroll: true }); c.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  const label = (c) => (c.dataset.w || c.textContent || "").trim().toLowerCase();

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
    const g = grid(); if (!g) return;
    const list = cells(g); if (!list.length) return;
    const at = list.indexOf(document.activeElement);
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols(list), ArrowUp: -cols(list) }[e.key];
    if (step) {
      e.preventDefault();
      go(list[at < 0 ? 0 : Math.max(0, Math.min(list.length - 1, at + step))]);
      return;
    }
    if (!g.classList.contains("wb-grid")) return;
    if (e.key === "Escape") { if (buf) { e.preventDefault(); buf = ""; } return; } // typed letters: Esc clears them; else ui.js goes back
    if (e.key === "Backspace") { if (buf) { e.preventDefault(); buf = buf.slice(0, -1); } return; }
    if (e.key.length !== 1 || e.key === " ") return;
    const now = Date.now(); if (now - bufAt > 1200) buf = ""; bufAt = now;
    buf += e.key.toLowerCase();
    const hit = list.find((c) => !c.classList.contains("face") && label(c).startsWith(buf)) || list.find((c) => label(c).startsWith(buf));
    if (hit) { e.preventDefault(); go(hit); }
  });
})();
