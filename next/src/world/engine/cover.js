// The first picture: sky, sun or moon, sea and a little island, drawn at once from the mood's own colours, before any 3D has loaded.
// No three.js here. It fades into the real thing.
import { air, css, mood } from "./moods.js";
import { clock } from "./clock.js";

export function cover(host, name = "cozy", time = clock().now()) {
  const m = mood(name), a = air(m, time), c = k => css(a[k].map(v => Math.min(1, v)));
  const mix = (p, q, t) => css(a[p].map((v, i) => v + (a[q][i] - v) * t));
  const div = document.createElement("div"); div.className = "w-cover"; div.setAttribute("aria-hidden", "true");
  const night = a.night > 0.5, x = night ? 27 : 30 + 40 * Math.max(0, Math.min(1, (time.hour - time.sunrise) / (time.sunset - time.sunrise)));
  if (m.indoor) div.style.background = `linear-gradient(${c("top")}, ${c("horizon")})`;
  else {
    let seed = 5; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const stars = night ? Array.from({ length: 46 }, () => `<circle cx="${(r() * 100).toFixed(1)}" cy="${(r() * 40).toFixed(1)}" r="${(0.1 + r() ** 4 * 0.28).toFixed(2)}" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`).join("") : "";
    const cloud = (cx, cy, s, o) => `<g transform="translate(${cx} ${cy}) scale(${s})" fill="${c("cloud")}" opacity="${o}"><path d="M-14 3a4.500 4.500 0 0 1 1-8.800 7 7 0 0 1 12-3 5.600 5.600 0 0 1 9.500 2.600A5 5 0 0 1 13 3z"/></g>`;
    const land = mix("shallow", "bounce", 0.4), dark = mix("deep", "shade", 0.35);
    div.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><defs>
      <linearGradient id="wcS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c("top")}"/><stop offset="1" stop-color="${c("horizon")}"/></linearGradient>
      <linearGradient id="wcW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("deep", "horizon", 0.55)}"/><stop offset=".3" stop-color="${c("deep")}"/><stop offset="1" stop-color="${c("shallow")}"/></linearGradient>
      <radialGradient id="wcG"><stop offset="0" stop-color="#fff8e4" stop-opacity=".8"/><stop offset="1" stop-color="#fff8e4" stop-opacity="0"/></radialGradient></defs>
      <rect x="-100" y="-60" width="300" height="112" fill="url(#wcS)"/><g fill="#fff6e0">${stars}</g>
      <circle cx="${x}" cy="19" r="${night ? 13 : 20}" fill="url(#wcG)" opacity="${night ? 0.55 : 0.9}"/><circle cx="${x}" cy="19" r="${night ? 3.6 : 4.2}" fill="#fffbee"/>
      ${cloud(24, 37, 0.8, 0.75)}${cloud(78, 30, 1.05, 0.85)}${cloud(60, 44, 0.5, 0.6)}
      <rect x="-100" y="50" width="300" height="110" fill="url(#wcW)"/>
      <path d="M31 53c3-4.500 9-4 11-7 2-3.500 8-4.500 11-1 3-1.500 8 .3 9 3.500 3 .2 7 2 8 4.500z" fill="${dark}" opacity=".9"/><path d="M27 53.600c8-2.600 38-2.600 47 0-9 2-38 2-47 0z" fill="${land}"/>
      <g stroke="${c("horizon")}" stroke-width=".5" stroke-linecap="round" opacity=".55"><path d="M${x - 5} 58h10M${x - 8} 63h9M${x - 3} 69h13M${x - 9} 77h12"/></g></svg>`;
  }
  div.style.cssText += ";position:absolute;inset:0;z-index:2;opacity:1;transition:opacity .45s ease;pointer-events:none";
  const bar = document.createElement("div"); // only shows itself when it takes a while
  bar.style.cssText = "position:absolute;left:50%;top:62%;width:132px;height:8px;margin-left:-66px;border-radius:9px;background:rgb(255 255 255/.35);overflow:hidden;opacity:0;transition:opacity .4s";
  bar.innerHTML = '<i style="display:block;height:100%;width:100%;border-radius:9px;background:#fff;transform:translateX(-100%);transition:transform .3s"></i>';
  div.append(bar); host.append(div);
  const slow = setTimeout(() => { bar.style.opacity = 1; }, 1100);
  return {
    el: div,
    progress(p) { bar.firstChild.style.transform = `translateX(${Math.round(p * 100) - 100}%)`; },
    /** It doesn't come: say so, with a way on. */
    stuck(node) { clearTimeout(slow); bar.remove(); div.removeAttribute("aria-hidden"); div.querySelector("svg")?.setAttribute("aria-hidden", "true"); div.append(node);
      node.style.cssText = "position:absolute;inset:calc(var(--safe-t) + 60px) 16px calc(var(--clear-b) + 16px) calc(var(--clear-l) + 16px);display:grid;place-content:center";
      node.firstChild.style.cssText = "gap:14px;align-items:center;padding:20px 22px 24px;border-radius:var(--r3);font-weight:800;font-size:var(--t3);text-align:center;pointer-events:auto"; },
    /** Leave. now: without the fade. */
    lift(now) { clearTimeout(slow); if (now) return div.remove(); div.style.opacity = 0; setTimeout(() => div.remove(), 480); },
  };
}
