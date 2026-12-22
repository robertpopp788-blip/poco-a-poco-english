/* The pieces the island life screens share, on top of ui/. Styles in life.css. Nothing here changes the game. */
import { PICTURES } from "./pictures.js";
import app from "../core/app.js";
import { el, Button, Chip, Icon, Meter, Page, Sheet, addIcons, carrotSvg, words } from "../ui/index.js";
import { item, collect } from "./eco.js";
import { wish } from "./wish.js";
import { farmName, nameOf } from "./words.js";
import "./life.css";

addIcons({
  drop: '<path class="d" d="M12 3c4 5 6 7.7 6 11a6 6 0 0 1-12 0c0-3.3 2-6 6-11z"/><path d="M12 3c4 5 6 7.7 6 11a6 6 0 0 1-12 0c0-3.3 2-6 6-11z"/>',
  bowl: '<path class="d" d="M4 13h16l-2 7H6z"/><path d="M4 13h16l-2 7H6zM8.5 9.5v0M12 7v0M15.5 9.5v0M12 10v0"/>',
  moon: '<path class="d" d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  knife: '<path class="d" d="M3 15C8 6 14 4 21 4l-9 11z"/><path d="M3 15C8 6 14 4 21 4l-9 11zM12 15l-4.5 5"/>'
});

/* [English, Spanish] -> what the ui components take. L() keeps only the main language, for places too small for two. */
export const T = (p) => (Array.isArray(p) ? app.t(p[0], p[1]) : p);
export const L = (p) => (Array.isArray(p) ? p[0] : p?.main ?? p);

/* ---------- pictures ---------- */
export const src = (id) => { const it = item(id); return PICTURES.has(id) ? app.own(`art/items/${id}.webp`) : id === "sea_meal" || it?.life === "shops" ? app.own(`art/life/${id}.webp`) : app.asset(`art/items/${id}.png`); };
export const findSrc = (kind, id) => app.own(`art/life/${kind === "fish" && id === "koi" ? "cherry_koi" : id}.webp`);
export const bigFish = (id) => app.own(`art/life/fish-${id === "koi" ? "cherry_koi" : id}.webp`);
const img = (s, alt = "", cls = "") => el("img.li-pic", { src: s, alt, class: cls, loading: "lazy", decoding: "async", draggable: "false" });
export const Pic = (id, cls) => img(src(id), "", cls);
export const Find = (kind, id, cls) => img(findSrc(kind, id), "", cls);
export const cropPic = (id, stage) => { const s = { dead: "wilted" }[stage] || stage, own = s === "growing" || s === "ready" ? `crop_${id}_${s}` : `crop_${s}`; return img(PICTURES.has(own) ? app.own(`art/items/${own}.webp`) : app.asset(`art/items/crop_${id}_${s}.png`), ""); };

/* ---------- money ---------- */
export const Carrots = (n) => el("span.li-price", { role: "img", "aria-label": `${n} carrots` }, el("span", { html: carrotSvg() }), n.toLocaleString("en"));
export const money = (n) => `${n} ${n === 1 ? "carrot" : "carrots"}`;
/* What you have, in the corner of every screen where carrots move. Counts to the new number after buying. */
export function Purse() {
  const p = el("span.li-purse.num", { "aria-live": "off" }), draw = (n) => p.replaceChildren(Carrots(n));
  p.n = app.eco().carrots; draw(p.n);
  p.sync = () => {
    const to = app.eco().carrots, from = p.n; if (to === from) return; p.n = to;
    if (app.calm() || !p.isConnected) return draw(to);
    const t0 = performance.now(), tick = (t) => { const u = Math.min(1, (t - t0) / 420); draw(Math.round(from + (to - from) * u)); if (u < 1 && p.isConnected && p.n === to) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  return p;
}
/* A button with its price. When it can't be used it says why, in words, where the button would be:  stop = { why: [en, es] } */
export function Buy(label, price, stop, run, { kind = "soft", wide, ...o } = {}) {
  if (stop) return el("span.li-why", { class: wide ? "wide" : "" }, stop.owned ? Icon("check") : Carrots(price), el("span", words(T(stop.why))));
  return Button(label ? T(label) : null, run, { kind, small: !wide, wide, end: Carrots(price), class: "li-buy", ...o });
}

/* Replace what a box holds; anything empty (null, false, 0) is left out. */
export const put = (box, ...kids) => { box.replaceChildren(...kids.flat(9).filter(Boolean)); return box; };

/* ---------- the frame ---------- */
/* An ordinary screen. draw(page.body-ish) fills it; page.redraw() keeps the place you had scrolled to. */
export function Screen(root, ctx, { title, sub, wide, tabs, foot, purse = true, back = app.back } = {}) {
  const coins = purse ? Purse() : null, holder = el("div.li-body");
  const page = Page({ title: T(title), sub: T(sub), back, end: coins, wide, foot, class: "li" }, tabs, holder);
  root.append(page);
  page.holder = holder; page.purse = coins;
  page.fill = (...kids) => { const y = page.body.scrollTop; holder.replaceChildren(...kids.flat(9).filter(Boolean)); page.body.scrollTop = y; coins?.sync(); };
  ctx.on("carrots", () => coins?.sync());
  return page;
}
/* A sentence with its small Spanish help. */
export const W = (en, es) => words(T([en, es]));
/* A heading inside a screen, with something at its right edge. */
export const Head = (title, end, sub) => el("header.li-head", el("div", el("h2.title", words(T(title))), sub && el("p.small.dim", words(T(sub)))), end);
export const Empty = (pic, title, sub, button) => el("div.li-empty", pic, el("h2.title", words(T(title))), sub && el("p.dim", words(T(sub))), button);

/* ---------- something happened ---------- */
/* The thing itself rises from where it was, with how many: +3. text alone when there is no picture. */
export function burst(from, pic, text, { bad } = {}) {
  if (!from?.isConnected) return;
  const r = from.getBoundingClientRect(), b = el("div.li-burst", { class: bad ? "bad" : "", "aria-hidden": "true" }, pic, text && el("b.num", text));
  b.style.left = r.left + r.width / 2 + "px"; b.style.top = r.top + Math.min(r.height / 2, 60) + "px";
  document.body.append(b);
  const up = app.calm() ? 0 : -78, done = () => b.remove();
  b.animate([{ opacity: 0, transform: "translate(-50%,-20%) scale(.7)" }, { opacity: 1, transform: `translate(-50%,calc(-50% + ${up * 0.7}px)) scale(1.08)`, offset: 0.3 }, { opacity: 1, transform: `translate(-50%,calc(-50% + ${up}px)) scale(1)`, offset: 0.75 }, { opacity: 0, transform: `translate(-50%,calc(-50% + ${up - 14}px)) scale(1)` }], { duration: 1050, easing: "cubic-bezier(.2,.8,.2,1)" }).finished.then(done, done);
}
export const shake = (n) => { if (n && !app.calm()) n.animate([{ translate: "0" }, { translate: "-7px 0" }, { translate: "6px 0" }, { translate: "-3px 0" }, { translate: "0" }], { duration: 300 }); };
/* What to say after an action (actions.js): the picture and the number at the thing, or why not. */
export function tell(r, from, live) {
  if (live) live.textContent = L(r.text);
  if (!r.ok) { shake(from); if (!live) app.toast(T(r.why)); return r; }
  const g = r.got?.[0];
  burst(from, g ? Pic(g.id) : null, g ? `+${g.n}` : r.cost ? `−${r.cost}` : L(r.text));
  return r;
}

/* ---------- the wish ---------- */
/* What the player is saving for, and how far they are. Used in the shop, on Today and on the lesson's end screen. */
export function WishBar({ onTap = () => app.go("shop", { item: wish()?.id }), quiet } = {}) {
  const w = wish(); if (!w) return null;
  return el("button.li-wish", { type: "button", onclick: onTap, class: w.ready ? "ready" : "" }, Pic(w.art),
    el("span.t", el("small", words(T(w.ready ? ["You can get it now", "Ya te alcanza"] : ["Saving for", "Ahorrando para"]))), el("b", L(w.name)), Meter(w.have, w.price, L(w.name), { tone: w.ready ? "good" : "carrot" })),
    el("span.n.num", quiet ? null : w.ready ? Carrots(w.price) : [String(w.have), el("small", `of ${w.price}`)]));
}
export { app, el, Button, Chip, Icon, Meter, Sheet, words, farmName, nameOf, collect };
export const carrotPic = () => el("span", { style: { display: "grid", width: "34px" }, html: carrotSvg() });
