/* A capital's name comes up, you press its dot on the map. The country fills with colour when you win it. */
import { el, esc, t, words, Icon, IconButton, Button, hush } from "../boards/deps.js";
import { line, TRIES } from "../boards/score.js";
import { triesLeft, RIGHT } from "../boards/board.js";
import { slide, burst } from "../boards/fx.js";
import { MapView } from "./mapview.js";
import "../boards/boards.css";
import "./map.css";

export const mapGame = ({ R, map, list, hard, seen, tools, meet }) => (table) => {
  const root = table.el, L = line(list, table.kept, table.by), won = new Map((table.kept?.won || []).map(([id, ok]) => [table.by.get(id), !!ok])), save = () => table.save({ q: L.q, won: [...won] }), by = Object.fromEntries(R.list.map((c) => [c.st, c])), ctl = new AbortController(), touch = matchMedia("(hover: none)").matches;
  let over = false, tipOff = 0, timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  root.classList.add("bd", "mg");
  const label = el("p.bd-label", "Where is"), who = el("h1.display.bd-who"), sub = el("p.bd-sub"), msg = el("p.bd-msg", { role: "status" }), tool = el("span.so-tool");
  const skip = Button("Skip", () => { if (over || meet?.on() || !L.skip()) return; save(); say(""); ask(); }, { kind: "soft", end: Icon("next"), small: true, class: "bd-skip" });
  const head = el("div.bd-ask", el("div.bd-row", label, table.count, tool, skip), el("div.bd-q", who, sub), msg), host = el("div.mp.mg-map", { role: "group", "aria-label": `Map of ${R.where}` });
  const tip = el("p.mg-tip", touch ? "Pinch to zoom, drag to move" : "Scroll to zoom, drag to move");
  host.append(el("div.mg-zoom", IconButton("plus", "Zoom in", () => view.zoomBy(1.7)), IconButton("minus", "Zoom out", () => view.zoomBy(1 / 1.7)), IconButton("world", "The whole map", () => view.reset())), tip);
  root.replaceChildren(head, host);
  const say = (html, tone = "") => { msg.className = "bd-msg " + tone; msg.innerHTML = html || "&nbsp;"; };
  const hideTip = () => { clearTimeout(tipOff); tip.classList.add("gone"); };
  const view = new MapView(host, { map, active: L.total === R.list.length ? null : list.map((c) => c.st), state: Object.fromEntries([...won].map(([c, ok]) => [c.st, ok ? 2 : 1])), label: (id) => by[id]?.cap || id, onPick: press, onTooClose: () => say("Those are close together. Look closer and press again.", "tip") });
  host.view = view; tipOff = setTimeout(hideTip, 4500); host.addEventListener("wheel", hideTip, { once: true, passive: true }); host.addEventListener("pointerdown", hideTip, { once: true });
  function ask(first) {
    const c = L.cur.item; who.textContent = c.cap; sub.textContent = hard ? "" : c.name; sub.hidden = hard; tool.replaceChildren(tools(c)); skip.hidden = L.left < 2;
    if (!first) { slide(who); view.showHint(null); if (!view.inView(c.st, 10)) view.reset(); } // a place out of sight is never asked: the whole map comes back
    glow(); meet?.hold(c, () => {}, first ? 300 : 1100);
  }
  function glow() { const q = L.cur; if (q.tries < TRIES) return; view.showHint(q.item.st); say(`It's in <b>${esc(q.item.name)}</b>. Press the blinking dot.`, "tip"); }
  const spot = (id) => { const p = view.screen(id), b = host.getBoundingClientRect(), s = document.createElement("i"); s.className = "mg-spot"; s.style.left = p.x + "px"; s.style.top = p.y + "px"; host.append(s); setTimeout(() => s.remove(), 1500); return s; };
  function press(id) {
    if (over) { const c = by[id]; if (c) say(`<b>${esc(c.cap)}</b>, ${esc(c.name)}`); return; }
    if (meet?.on()) return;
    const q = L.cur, c = by[id]; if (!c) return;
    if (c !== q.item) {
      if (view.state[id]) { say(`That's <b>${esc(c.cap)}</b>, ${esc(c.name)}. You have it already.`, "tip"); return; }
      L.miss(); view.miss(id); table.no(null, R.mem + q.item.st); save();
      if (q.tries >= TRIES) glow(); else say(`That's ${esc(c.cap)}, ${esc(c.name)}. ${triesLeft(TRIES - q.tries)}`, "bad");
      return;
    }
    const ok = !q.tries; L.place(ok); won.set(c, ok); view.win(id, ok ? 2 : 1); table.ok(spot(id), ok, R.mem + c.st); save(); seen(c, ok);
    say(`${ok ? words(RIGHT[L.n % RIGHT.length]) + " " : ""}<b>${esc(c.cap)}</b>, ${esc(c.name)}`, "good");
    if (L.over) return end();
    ask();
  }
  function end() {
    over = true; meet?.done(); const pct = Math.round((L.clean / L.total) * 100);
    later(() => {
      root.classList.add("done"); label.textContent = "The map is yours"; who.textContent = pct + "%"; sub.hidden = false; sub.textContent = `${L.clean} of ${L.total} first try`; say(""); table.count.hidden = skip.hidden = true; tool.replaceChildren();
      const ms = view.parade(); if (pct >= 90) later(() => burst(who, { n: 24, far: 190 }), ms * 0.6);
      let gone = false; const go = () => { if (gone || !root.isConnected) return; gone = true; table.end(); };
      head.append(Button("Continue", () => go(), { small: true, end: Icon("next"), id: "on" })); later(() => { head.addEventListener("click", go); document.addEventListener("keydown", (e) => { if (e.key === "Enter" && !document.querySelector("dialog[open]")) { e.preventDefault(); go(); } }, { signal: ctl.signal }); }, 500);
    }, 900);
  }
  document.addEventListener("keydown", (e) => { if (over || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return; if (e.key === "/") { e.preventDefault(); skip.click(); } }, { signal: ctl.signal });
  if (table.kept) meet?.had([...won.keys()]);
  if (L.over) end(); else { ask(true); if (L.cur.tries < TRIES) say(touch ? "Press its dot." : "Click its dot."); }
  return () => { over = true; meet?.off(); timers.forEach(clearTimeout); clearTimeout(tipOff); view.destroy(); hush(); ctl.abort(); };
};
