// Small painted tiles. Each uses a dark outline, a paper fill and a second spot colour.
const tiles = {
  map: ["#acf1dc", "#156261", '<circle cx="16" cy="16" r="13"/><path fill="#ff7371" d="m24 6-12 7 7 6z"/><path fill="#53cdb9" d="m8 26 4-13 7 6z"/><circle cx="16" cy="16" r="2.5"/>'],
  missions: ["#ffe098","#954127",'<path d="M7 27V4m-3 23h7"/><path fill="#ff7865" d="M7 6q5-4 11-1t9 0l-3 7 3 6q-4 2-9 0T7 19Z"/><path d="m12 11 3 3 6-6" stroke="white" fill="none"/>'],
  chat: ["#a9e1ff","#245d99",'<path d="M16 4Q3 4 3 15q0 5 5 8l-1 5 8-3q14 1 14-10Q29 4 16 4Z"/><path stroke-width="4" d="M10 15h.1m5.9 0h.1m5.9 0h.1"/>'],
  friends: ["#d6c5ff","#5d419c",'<path fill="#ffa4ae" d="M16 26q0-11 7-11t7 11Z"/><circle cx="22" cy="11" r="5" fill="#ffcb96"/><path d="M2 27q0-11 10-11t10 11Z"/><circle cx="12" cy="10" r="6"/><path d="M10 23h4" stroke="#ff7797"/>'],
  shop: ["#ffbed0","#99365b",'<path d="M6 12h20v15H6z"/><path d="M13 27v-8h6v8" fill="#ffca7c"/><path fill="#fa8296" d="M3 12 7 5h18l4 7q0 7-9 2-4 5-8 0-9 5-9-2Z"/><path d="m14 6-2 7q4 6 8 0l-2-7" stroke-width="1.4"/>'],
  bag: ["#fbd69c","#85442f",'<rect x="5" y="7" width="22" height="22" rx="7" fill="#f59b4b"/><path fill="none" d="M12 7q0-7 8-4v4"/><rect x="9" y="17" width="14" height="8" rx="3"/><path d="M13 12h6m-3 5v3"/>'],
  home: ["#b5eed3","#20685a",'<path d="M6 14h20v13H6z"/><path d="M13 27v-8h6v8" fill="#84d9b4"/><path d="M2 15 16 3l14 12h-5L16 8l-9 7Z" fill="#fd8a72"/>'],
  decorate: ["#b5eed3","#20685a",'<path d="M21 9h6v8H15v6" fill="none"/><rect x="4" y="4" width="19" height="10" rx="3" fill="#ff96af"/><path d="M8 8h10"/><rect x="12" y="20" width="6" height="9" rx="2" fill="#ffde8c"/>'],
  farm: ["#d7ed91","#386535",'<path d="M16 28V15" fill="none"/><path fill="#66c973" d="M16 21Q3 21 3 8q13 0 13 13Z"/><path d="M16 16Q16 3 29 3q0 13-13 13Z"/><path d="M7 29q9-9 18 0" fill="#ffb574"/>'],
  kitchen: ["#ffd9b8","#8a3f0e",'<path d="M4 14h24v4q0 9-9 9h-6q-9 0-9-9Z" fill="#ff8a5c"/><path d="M2 14h28"/><path d="M11 10q-2-3 0-6m5 6q-2-3 0-6m5 6q-2-3 0-6" fill="none"/><path d="M9 20h14" stroke="#ffe0b8"/>'],
  taxes: ["#92e0d5","#1b4b5c",'<path d="M6 3l3 2 4-2 3 2 3-2 4 2 3-2v25H6Z"/><path d="M11 10h10m-10 5h6m-6 5h3"/><circle cx="23" cy="23" r="6" fill="#ff866d"/><path d="m20 23 2 2 4-5" stroke="white" fill="none"/>'],
  pets: ["#ffc5a9","#984631",'<path d="M16 25C-4 33 7 12 16 13s20 20 0 12Z"/><g fill="#ff9275"><ellipse cx="6" cy="12" rx="3" ry="4"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="21" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="13" rx="3" ry="4"/></g>'],
  trophy: ["#ffe58c","#8a5017",'<path d="M9 8H3q0 9 9 9m10-9h7q0 9-9 9M16 20v6m-6 2h12"/><path d="M8 5h16q0 16-8 16T8 5Z" fill="#ffb137"/><path d="m16 7 1.4 3 3 .4-2.2 2.1.6 3-2.8-1.4-2.8 1.4.6-3-2.2-2.1 3-.4Z" stroke="none"/>'],
  diary: ["#c4d6ff","#404f97",'<path d="M8 4h17v24H8q-3 0-3-3V7q0-3 3-3Z" fill="#95adff"/><path d="M25 23H8q-5 3 0 5h17"/><path d="M10 4v19m3-13h8m-8 4h5"/>'],
  wardrobe: ["#edc8fb","#794086",'<path d="m3 8 8-4a5 5 0 0 0 10 0l8 4-3 8-4-2v14H10V14l-4 2Z"/><path d="M16 23c-10-6-2-10 0-6 2-4 10 0 0 6" fill="#ff8cac"/>'],
  camera: ["#bce7ff","#325479",'<path d="M6 9h4l2-4h8l2 4h4q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V12q0-3 3-3Z"/><circle cx="16" cy="18" r="6" fill="#84c3ee"/><circle cx="14" cy="16" r="2" stroke="none"/><path d="M24 13h1"/>'],
  settings: ["#d0d9ea","#465377",'<path d="M4 10h24M4 22h24"/><circle cx="11" cy="10" r="5"/><circle cx="21" cy="22" r="5" fill="#ffcc89"/>'],
  list: ["#ffcbdc","#8d4469",'<rect x="5" y="4" width="22" height="24" rx="5"/><path d="M15 11h7m-7 5h7m-7 5h7m-12-10h.5m-.5 5h.5m-.5 5h.5"/>'],
  heart: ["#ffbed0","#983652",'<path d="M16 28C-10 9 10-3 16 10 22-3 42 9 16 28Z" fill="#ff7c91"/>']
};
export function tile(id) {
  const [color, ink, drawing] = tiles[id];
  return `<i class="phone-tile" style="--tile:${color};--pen:${ink}"><svg viewBox="0 0 32 32" width="34" height="34" fill="#fffdfa" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawing}</svg></i>`;
}

// The wallpaper continues behind the clock. Colours follow the island's sky and hills.
export const scenery = `<svg class="phone-sky" aria-hidden="true" viewBox="0 0 340 124" preserveAspectRatio="none">
  <circle cx="275" cy="54" r="30" fill="#ffcf66"/><circle cx="275" cy="54" r="24" fill="#ffe690"/>
  <path d="M185 63q0-8 10-8 5-20 24-10 7 4 7 10 14 0 14 8ZM295 43q0-8 10-8 13-19 24 0 12 0 12 8Z" fill="white" opacity=".88"/>
  <path d="M0 95Q48 59 120 90T243 88Q300 57 340 78V124H0Z" fill="var(--hill)"/>
  <path d="M0 87Q41 75 115 101T254 97Q310 83 340 97V124H0Z" fill="var(--grass)"/>
  <g class="cozy-scene">
  <g stroke="var(--trunk)" stroke-width="3" stroke-linejoin="round"><path d="M220 100V69m-22 38V87"/><path d="M220 54q-7 0-14 21t14 14q20 2 13-14t-13-21Zm-22 18q-12 0-12 15t23 0q0-15-11-15Z" fill="var(--leaf)"/></g>
  <g stroke="#884b49" stroke-width="2.5" stroke-linejoin="round"><path fill="#fff7da" d="M249 71h47v26h-47Z"/><path fill="#f87869" d="M241 74l31-22 31 22Z"/><path d="M266 98V87a6 6 0 0 1 12 0v11" fill="#f5a883"/><path d="M255 81h5v7h-5zm30 0h5v7h-5Z" fill="#91d6f9"/></g>
  </g>
  <g class="fiesta-scene">
    <path d="M162 0q92 42 178 4" stroke="#7c53bc" stroke-width="2" fill="none"/>
    <path d="m176 7 5 15 9-10m32 6 6 15 9-13m32 2 8 11 7-14m32-7 10 10 4-14" fill="#ff707b"/>
    <path d="m198 14 5 16 10-13m32 3 8 15 8-15m32-3 11 12 5-14" fill="#129b97"/>
    <path d="M210 106q9-26 2-45m85 39q-8-17 0-30" stroke="#97523f" stroke-width="6" fill="none"/>
    <path d="M212 62q-13-23-30-1 13-3 21 2-16-1-17 16l23-13 6 16 2-16 19 10q-3-15-15-15 10-6 15-4-14-15-24 5m85 8q-7-16-20-5l15 5q-12 2-12 12l16-8 8 9-1-10 14 2q-2-8-13-8l10-6q-10-4-17 9Z" fill="#21947a"/>
    <g stroke="#663f78" stroke-width="2.5" stroke-linejoin="round">
      <path d="m239 102 7-44h20l7 44Z" fill="#fff9ee"/><path d="m245 66 23 11 1 10-26-12Z" fill="#ff7554" stroke="none"/>
      <path d="M246 59V46h20v13ZM239 59h34" fill="#ffdb5e"/><path d="m241 46 15-11 15 11Z" fill="#ff7963"/>
    </g>
  </g>
  <g class="tile-scene" stroke="#204e90" stroke-width="2.5" stroke-linejoin="round">
    <path d="M217 106V81h83v18M229 101V68h57v31" fill="#ffce6a"/>
    <path d="M233 68v-6q0-13 24-22 24 9 24 22v6Z" fill="#37bcc6"/>
    <path d="M250 68q-6-17 7-28 13 11 7 28" fill="#ffde79"/><path d="M257 40V30m-4 4h8"/>
    <path d="M249 101V85a8 8 0 0 1 16 0v16m-39-33h63" fill="#2569b0"/>
    <path d="m237 78 5 5-5 5-5-5Zm40 0 5 5-5 5-5-5Z" fill="white"/>
    <path d="M200 110V63m0 24q-14 0-14-10m14 1q12 0 12-9" stroke="#238674" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="200" cy="58" r="5" fill="#fb6d65" stroke="none"/>
  </g>
  <path d="M0 105Q52 90 130 108T267 101Q318 86 340 102V124H0Z" fill="var(--screen)"/>
  <g fill="#fffbea"><circle cx="71" cy="93" r="3"/><circle cx="84" cy="96" r="2"/><circle cx="178" cy="103" r="3"/><circle cx="316" cy="86" r="3"/></g>
</svg>`;
