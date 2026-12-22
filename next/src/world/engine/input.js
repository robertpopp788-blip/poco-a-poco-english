// Fingers, mouse and keys, turned into: tap(x, y), steer, zoom, twist, act.
const HOLD = 210, SLOP = 12;
// A finger that is gone again before we get here can't be held on to, and that is fine.
const grab = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch {} };
export function input(el, on) {
  const pts = new Map(), keys = new Set();
  let down = null, timer = 0, two = null, steer = null, used = false;
  const at = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const begin = () => { if (!down || two) return; steer = { x: down.x, y: down.y }; used = true; on.hold?.(true); };
  const end = () => { clearTimeout(timer); if (steer) { steer = null; on.hold?.(false); } };
  const pair = () => { const [a, b] = [...pts.values()]; return { d: Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, a: Math.atan2(b.y - a.y, b.x - a.x) }; };
  const L = {
    pointerdown(e) {
      on.wake?.();
      if (e.pointerType === "mouse" && e.button) { if (e.button === 2 || e.button === 1) { grab(el, e); two = { mouse: true, x: at(e).x }; pts.set(e.pointerId, at(e)); } return; }
      grab(el, e);
      pts.set(e.pointerId, at(e));
      if (pts.size === 1) { down = { ...at(e), t: performance.now() }; used = false; timer = setTimeout(begin, HOLD); }
      else { end(); used = true; two = pts.size === 2 ? pair() : null; }
    },
    pointermove(e) {
      if (!pts.has(e.pointerId)) return;
      const p = at(e); pts.set(e.pointerId, p);
      if (two?.mouse) { on.twist((two.x - p.x) * 0.005); two.x = p.x; return; }
      if (two && pts.size === 2) {
        const q = pair(); on.zoom(two.d / q.d);
        let da = q.a - two.a; da -= Math.PI * 2 * Math.round(da / (Math.PI * 2));
        on.twist((two.x - q.x) * 0.004 + da * 0.8); two = q; return;
      }
      if (steer) { steer.x = p.x; steer.y = p.y; }
      else if (down && !used && Math.hypot(p.x - down.x, p.y - down.y) > SLOP) { down.x = p.x; down.y = p.y; clearTimeout(timer); begin(); }
    },
    pointerup(e) {
      if (!pts.delete(e.pointerId)) return;
      const tap = down && !used && !two && e.type === "pointerup";
      end();
      if (tap) on.tap(down.x, down.y);
      if (!pts.size) { down = two = null; } else two = null;
    },
    wheel(e) {
      e.preventDefault(); on.wake?.();
      const d = e.deltaMode ? e.deltaY * 18 : e.deltaY;
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5) return on.twist((e.deltaX || d) * 0.002);
      on.zoom(Math.exp(Math.max(-60, Math.min(60, d)) * (e.ctrlKey ? 0.012 : 0.0035)));
    },
    contextmenu(e) { e.preventDefault(); },
  };
  L.pointercancel = L.lostpointercapture = L.pointerup;
  for (const [k, f] of Object.entries(L)) el.addEventListener(k, f, { passive: false });
  // Keys belong to the world only while nothing else wants them.
  const busy = e => e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || on.off?.() ||
    e.target.closest?.("input, textarea, select, dialog, [contenteditable=true], [role=dialog]");
  const MOVE = { arrowup: "n", w: "n", arrowdown: "s", s: "s", arrowleft: "w", a: "w", arrowright: "e", d: "e" };
  let tabbed = false; const tab = e => { if (e.type === "pointerdown") tabbed = false; else if (e.key === "Tab") tabbed = true; };
  const kd = e => {
    if (busy(e)) return;
    const k = e.key.toLowerCase();
    if (MOVE[k]) { on.wake?.(); keys.add(k); e.preventDefault(); }
    else if (k === "shift") keys.add(k);
    else if (k === "e" || k === "enter" || k === " ") {
      // A button she went to with the Tab key keeps its own Enter and Space. One that was only clicked before doesn't.
      if (k !== "e" && tabbed && e.target.closest?.("button, a, summary, [role=button], [role=tab], [tabindex='0']")) return;
      if (!e.repeat && on.act(true)) e.preventDefault();
    } else if (k === "+" || k === "=") on.zoom(0.85); else if (k === "-") on.zoom(1.18);
  };
  const ku = e => keys.delete(e.key.toLowerCase()), lost = () => { keys.clear(); pts.clear(); end(); down = two = null; };
  addEventListener("keydown", tab, true); addEventListener("pointerdown", tab, true); addEventListener("keydown", kd); addEventListener("keyup", ku); addEventListener("blur", lost);
  return {
    get finger() { return steer; },
    /** [x, z] on the screen, z down, or null. */
    keys() {
      let x = 0, z = 0;
      for (const k of keys) { const m = MOVE[k]; if (m === "n") z--; else if (m === "s") z++; else if (m === "w") x--; else if (m === "e") x++; }
      x = Math.sign(x); z = Math.sign(z);
      if (!x && !z) return null;
      const l = Math.hypot(x, z); return [x / l, z / l];
    },
    get fast() { return keys.has("shift"); },
    release: lost,
    dispose() { lost(); for (const [k, f] of Object.entries(L)) el.removeEventListener(k, f); removeEventListener("keydown", tab, true); removeEventListener("pointerdown", tab, true); removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("blur", lost); },
  };
}
