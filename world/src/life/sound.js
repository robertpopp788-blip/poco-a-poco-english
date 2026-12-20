// Island sounds in 3D: tells life/sound.js (window.POCO_LIFE_SOUND) which island this is, plays the player's
// footsteps on what they walk on, and turns the waves, the market and the plaza bell up or down with where they stand.
// The sounds themselves live in life/sound.js; this file only listens to the world.
const BED = { en: "en", geo: "geo", es: "es", home: "home", house: "house", bunkhouse: "house", tavern: "tavern", "deep-sea": "sea" };
const INSIDE = new Set(["house", "bunkhouse", "tavern"]);
const STRIDE = 0.72; // metres between footsteps

export function install(ctx) {
  const L = window.POCO_LIFE_SOUND;
  if (!L || !ctx.player || typeof L.scene !== "function") return; // a stand-in with only play() (tests): nothing to steer
  const island = ctx.island || ctx.id;
  L.scene({ island: BED[island] || "home", inside: INSIDE.has(island) });

  // where things are: shore and dock are sand and planks, plaza and streets are stone, the rest is grass
  const grab = (kind) => { try { return (ctx.spots(kind) || []).map((p) => [p.x, p.z]); } catch (e) { return []; } };
  const spots = { shore: grab("shore"), dock: grab("dock"), plaza: grab("plaza"), street: grab("street").concat(grab("sidewalk")) };
  const nearest = (list, x, z) => { let d = Infinity; for (const [a, b] of list) { const r = (a - x) * (a - x) + (b - z) * (b - z); if (r < d) d = r; } return Math.sqrt(d); };
  const indoor = INSIDE.has(island), deck = island === "deep-sea";
  const clamp = (v) => Math.max(0, Math.min(1, v));

  let surface = indoor ? "floor" : deck ? "wood" : "grass", look = 0, walked = 0;
  const p = ctx.player.position, last = { x: p.x, z: p.z };
  function where() {
    if (indoor || deck) return;
    const x = p.x, z = p.z, dShore = nearest(spots.shore, x, z), dDock = nearest(spots.dock, x, z), dPlaza = nearest(spots.plaza, x, z), dStreet = nearest(spots.street, x, z);
    surface = dDock < 2.2 ? "wood" : dShore < 3.5 ? "sand" : Math.min(dPlaza, dStreet) < 2.5 ? "stone" : "grass";
    const mix = {};
    if (spots.shore.length) mix.waves = clamp(1.35 - dShore / 28);
    if (spots.plaza.length || spots.street.length) mix.market = clamp(1.3 - Math.min(dPlaza, dStreet + 6) / 32);
    if (spots.plaza.length) mix.bell = clamp(1.25 - dPlaza / 45);
    if (spots.dock.length) mix.horns = clamp(1.2 - dDock / 60) * 0.7 + 0.3;
    L.near(mix);
  }
  where();

  return {
    tick(dt) {
      look += dt; if (look > 0.5) { look = 0; where(); }
      const dx = p.x - last.x, dz = p.z - last.z, moved = Math.hypot(dx, dz);
      last.x = p.x; last.z = p.z;
      if (moved > 2) { walked = 0; return; } // a jump (sailing, a door): no steps
      if (moved / Math.max(dt, 1e-3) < 0.6) { walked = Math.min(walked, STRIDE * 0.6); return; } // standing still
      walked += moved;
      if (walked >= STRIDE) { walked -= STRIDE; if (!ctx.paused) L.step(surface); }
    },
    dispose() { L.near({ waves: 1, market: 1, bell: 1, horns: 1 }); }
  };
}
