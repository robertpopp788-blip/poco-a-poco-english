// Name it: a vocabulary mode for every island. The "Name it" button turns it on; then a tap on anything shows its word in
// the language being learned (English on the English side, Mexican Spanish with el/la on the Spanish and Geography
// sides), says it out loud and gives the translation. Taps on the ground still walk.
// Two games: "Find it" (the companion names a thing nearby, walk to it and tap it) and "What's this?" (type the word for
// the marked thing). Words, answers, memory and carrots live in life/name-it.js (window.POCO_LIFE_NAME_IT).
// The village props (trees, benches, lamps...) are merged into a few meshes, so name-it-spots.json (made by
// build_name_it.py from the village scripts) says what stands where.
import { DoubleSide, Mesh, MeshBasicMaterial, Object3D, OctahedronGeometry, RingGeometry, Vector3 } from "three";
import SPOTS from "./name-it-spots.json";

const NEAR = 14, QUIZ_NEAR = 9, SKIP = new Set(["sea", "cloud", "island", "star", "ground", "prop", "grass", "sand"]);
const css = `
.ni-btn{position:absolute;right:10px;z-index:4;display:flex;align-items:center;gap:6px;border:0;border-radius:20px;padding:7px 12px;
  background:#fffefaef;color:#2a0a2e;font:700 .84rem/1.1 inherit;box-shadow:0 2px 8px #2a0a2e2e;cursor:pointer}
.ni-btn svg{width:18px;height:18px;flex:none}
.ni-btn span{display:grid;text-align:left}.ni-btn small{font-size:.7rem;font-weight:600;opacity:.85}
.ni-btn[aria-pressed=true]{background:#00837d;color:#fff}
.ni-bar{position:absolute;left:50%;transform:translateX(-50%);z-index:4;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;
  gap:5px;width:max-content;max-width:min(94%,520px);padding:6px 8px;border-radius:18px;background:#fffefaf2;color:#2a0a2e;
  box-shadow:0 2px 10px #2a0a2e2e;font-size:.8rem;line-height:1.2;text-align:center}
.ni-bar[hidden],.ni-btn[hidden],.ni-tag[hidden]{display:none}
.ni-bar button{border:0;border-radius:14px;padding:6px 10px;background:#ffc300;color:#2a0a2e;font:700 .82rem/1 inherit;cursor:pointer}
.ni-bar button.ni-alt{background:#eef6f5}
.ni-bar .ni-goal{flex-basis:100%;font-size:.95rem}
.ni-bar .ni-goal b{font-size:1.15rem}
.ni-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3}
.ni-tag{position:absolute;left:0;top:0;transform:translate(-50%,-100%);display:grid;justify-items:center;gap:1px;pointer-events:none;
  min-width:86px;max-width:min(280px,84%);padding:7px 12px 9px;border:3px solid #00837d;border-radius:18px;background:#fffdf6;color:#2a0a2e;
  box-shadow:0 3px 12px #2a0a2e33;text-align:center;line-height:1.15}
.ni-tag:after{content:"";position:absolute;left:50%;bottom:-9px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:inherit}
.ni-tag.ni-m{border-color:#2b59ff}.ni-tag.ni-f{border-color:#e4007c}
.ni-tag b{font-size:1.32rem}
.ni-tag small{font-size:.86rem;color:#5b4a60}
.ni-tag i{font-style:normal;font-size:.7rem;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:#00837d}
.ni-tag .ni-g{font-size:.7rem;font-weight:700;color:#fff;background:#2b59ff;border-radius:8px;padding:1px 6px}
.ni-tag.ni-f .ni-g{background:#e4007c}
.ni-tag .ni-w{display:flex;align-items:center;gap:7px}
.ni-say{flex:none;width:30px;height:30px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;pointer-events:auto;
  background:#ffc300;color:#2a0a2e;box-shadow:0 2px 6px #2a0a2e33;cursor:pointer}
.ni-say svg{width:17px;height:17px}
.life-card .ni-q{display:grid;gap:10px}
.life-card .ni-q input{font:inherit;font-size:1.15rem;padding:10px 12px;border:2px solid #c9b8cc;border-radius:14px;width:100%;box-sizing:border-box}
.life-card .ni-q .ni-row{display:flex;gap:8px;flex-wrap:wrap}
.life-card .ni-q button{border:0;border-radius:14px;padding:9px 14px;font:700 .95rem/1 inherit;background:#ffc300;color:#2a0a2e;cursor:pointer}
.life-card .ni-q button.ni-alt{background:#eef6f5}
.life-card .ni-q .ni-ok{color:#0b7a4b;font-weight:700}.life-card .ni-q .ni-no{color:#b0124f;font-weight:700}
.life-card .ni-q .ni-ans b{font-size:1.2rem}
.life-card .ni-list{list-style:none;padding:0;margin:0;columns:2;gap:14px}
.life-card .ni-list li{break-inside:avoid;margin:0 0 6px}
.life-card .ni-list .ni-m{color:#2b59ff}.life-card .ni-list .ni-f{color:#e4007c}
.life-card .ni-list i{font-style:normal;font-size:.75rem;color:#00837d}
`;
// Line icons, drawn in the app's style (no emoji).
const TAG_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>';
const SAY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function install(ctx) {
  const N = window.POCO_LIFE_NAME_IT;
  // Deep-sea trips have their own full-screen view and nothing named yet.
  if (!N || !ctx.el || !ctx.scene || ctx.island === "deep-sea") return;
  const { el, scene, signal } = ctx;
  const island = ctx.island, learn = N.learning(ctx.side);
  const two = (en, es) => ctx.two ? ctx.two(en, es) : en;
  const st = () => N.state() || {};
  if (!document.getElementById("ni-css")) {
    const style = document.createElement("style");
    style.id = "ni-css"; style.textContent = css;
    document.head.append(style);
  }

  // ---------- the button, the bar and the word tag ----------
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "ni-btn";
  // Stacked when bilingual, so the button stays narrow on a phone.
  btn.innerHTML = TAG_ICON + `<span>Name it${ctx.lang === "bi" ? "<small>Nómbralo</small>" : ""}</span>`;
  const bar = document.createElement("div");
  bar.className = "ni-bar"; bar.hidden = true;
  const layer = document.createElement("div");
  layer.className = "ni-layer";
  const tagEl = document.createElement("div");
  tagEl.className = "ni-tag"; tagEl.hidden = true;
  layer.append(tagEl);
  el.append(layer, bar, btn);
  let on = false, tagAt = null, tagEnd = 0, shown = null;

  function setOn(v) {
    on = !!v;
    const s = st();
    if (s) { s.on = on; ctx.save?.(); }
    btn.setAttribute("aria-pressed", String(on));
    btn.title = on ? two("Turn off Name it", "Apagar Nómbralo") : two("Name everything you see", "Nombra todo lo que ves");
    if (!on) { stopGame(); hideTag(); }
    drawBar();
    place?.();
  }
  btn.addEventListener("click", e => { e.stopPropagation(); setOn(!on); if (on) ctx.sound?.("tap"); }, { signal });

  function drawBar(extra) {
    if (!on) { bar.hidden = true; return; }
    bar.hidden = false;
    if (game) {
      const goal = N.label(game.key, learn);
      // The quiz never shows its answer here: the card asks for it.
      const ask = game.mode === "quiz" ? esc(two("What's this?", "¿Qué es esto?"))
        : learn === "en" ? `Find the <b lang="en">${esc(goal.big)}</b>${ctx.lang === "bi" ? ` <small>· ${esc("Búscalo")}</small>` : ""}` : `Find: <b lang="es">${esc(goal.big)}</b>`;
      bar.innerHTML = `<span class="ni-goal">${ask}${game.hint && game.mode === "find" ? ` <small>(${esc(goal.small)})</small>` : ""}</span>
        <span>${game.n + 1} / ${game.round.size}</span>${extra ? `<span>${extra}</span>` : ""}
        ${game.mode === "find" ? `<button type="button" class="ni-alt" data-ni="hear">${esc(two("Hear it", "Escuchar"))}</button>
        <button type="button" class="ni-alt" data-ni="hint">${esc(two("Hint", "Pista"))}</button>` : ""}
        <button type="button" class="ni-alt" data-ni="skip">${esc(two("Skip", "Saltar"))}</button>
        <button type="button" class="ni-alt" data-ni="stop">${esc(two("Stop", "Parar"))}</button>`;
      return;
    }
    bar.innerHTML = `<span class="ni-goal">${esc(two("Tap anything to hear its word", "Toca cualquier cosa para oír su nombre"))}</span>
      <button type="button" data-ni="find">${esc(two("Find it", "Encuéntralo"))}</button>
      <button type="button" data-ni="quiz">${esc(two("What's this?", "¿Qué es esto?"))}</button>
      <button type="button" class="ni-alt" data-ni="list">${esc(two("My words", "Mis palabras"))}</button>`;
  }
  bar.addEventListener("click", e => {
    const b = e.target.closest("[data-ni]");
    if (!b) return;
    e.stopPropagation();
    const k = b.dataset.ni;
    if (k === "find") startGame("find");
    else if (k === "quiz") startGame("quiz");
    else if (k === "list") showList();
    else if (k === "stop") stopGame(true);
    else if (k === "skip") skip();
    else if (k === "hear" && game) speakKey(game.key);
    else if (k === "hint" && game) hint();
  }, { signal });

  function speakKey(key, slow) {
    const l = N.label(key, learn);
    if (l) N.speak(l.say, l.lang, slow);
  }
  // The word over the tapped thing, for 5 seconds. "known": it is also on a word board or in the lessons.
  function showTag(key, point) {
    const l = N.label(key, learn);
    if (!l) return;
    const link = N.link(key, learn);
    const from = link.board ? two("On your word boards", "En tus tableros") : link.lesson ? two("From your lessons", "De tus lecciones") : "";
    tagEl.className = "ni-tag" + (l.g ? " ni-" + l.g : "");
    tagEl.innerHTML = `${l.g ? `<span class="ni-g">${l.g === "f" ? "femenino" : "masculino"}</span>` : ""}
      <span class="ni-w"><b lang="${learn}">${esc(l.big)}</b><button type="button" class="ni-say" aria-label="${esc(two("Say it again", "Dilo otra vez"))}">${SAY_ICON}</button></span><small>${esc(l.small)}</small>${from ? `<i>${esc(from)}</i>` : ""}`;
    tagEl.querySelector(".ni-say").onclick = e => { e.stopPropagation(); speakKey(key, true); };
    tagAt = point.clone(); tagEnd = performance.now() + 5200; shown = key;
    tagEl.hidden = false;
    speakKey(key);
  }
  function hideTag() { tagEl.hidden = true; tagAt = null; shown = null; }

  // ---------- what was tapped ----------
  const probe = new Object3D();
  probe.name = "name_it_probe";
  (ctx.root || scene).add(probe);
  const visible = o => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === scene) return true; } return false; };
  const mine = o => o === probe || o === ring || o === gem;
  let casting = false;
  // A tag the runtime asks about first: it returns the nearest visible thing in the whole scene, a hair closer,
  // so Name it answers before other taps while the mode is on.
  probe.raycast = (ray, out) => {
    if (!on || casting || ctx.busy) return;
    casting = true;
    try {
      const hit = ray.intersectObjects(scene.children, true).find(h => !mine(h.object) && visible(h.object));
      if (hit) out.push({ ...hit, distance: Math.max(0, hit.distance - 1e-3) });
    } finally { casting = false; }
  };
  const local = new Vector3();
  const toRoot = p => (ctx.root ? ctx.root.worldToLocal(local.copy(p)) : local.copy(p));
  function petWord(o) {
    const pk = o?.userData?.look?.pk || (o === ctx.pet ? window.POCO_APP?.look?.().pk : null);
    return N.fromId(pk) || "rabbit";
  }
  // Farm plots are one batched mesh: match its geometry sizes to the crop models in farms.glb.
  // farms.glb is already loaded (and cached) wherever there are plots; read it on the first tap on one.
  let cropSizes = null, cropLoad = null;
  function loadCrops() {
    cropLoad ||= ctx.load?.("farms.glb").then(m => {
      if (signal.aborted || !m?.scene) return;
      const seen = new Map();
      m.scene.traverse(o => {
        if (!o.isMesh || !o.geometry?.index) return;
        const k = N.fromName(o.name) || N.fromId(o.name), sig = o.geometry.attributes.position.count + ":" + o.geometry.index.count;
        if (k) seen.set(sig, seen.has(sig) && seen.get(sig) !== k ? null : k);
      });
      cropSizes = seen;
    }).catch(() => {});
  }
  function plotWord(hit) {
    if (!cropSizes) loadCrops();
    try {
      const gid = hit.object.getGeometryIdAt(hit.batchId), range = hit.object.getGeometryRangeAt(gid);
      return cropSizes?.get(range.vertexCount + ":" + range.indexCount) || null;
    } catch (e) { return null; }
  }
  // The village prop under a point of a merged chunk, from name-it-spots.json.
  const props = (SPOTS[island] || []).map(([k, x, z, r]) => ({ key: N.fromProp(SPOTS.kinds[k]), x, z, r })).filter(p => p.key);
  function propAt(p) {
    let best = null, score = 1.25;
    for (const s of props) {
      const d = Math.hypot(s.x - p.x, s.z - p.z) / (s.r + .45);
      if (d < score) { score = d; best = s; }
    }
    return best?.key || null;
  }
  function furnitureAt(p) {
    let best = null, d0 = 1e9;
    for (const e of ctx.furniture?.entries || []) {
      const d = Math.hypot(e.root.position.x - p.x, e.root.position.z - p.z);
      if (d < (e.def?.r || .6) + .6 && d < d0) { d0 = d; best = e; }
    }
    return best ? N.fromId(best.def?.id) : null;
  }
  const GUIDE = { en: "rabbit", geo: "parrot", es: "axolotl" };
  // A word key, "ground" (walk) or null (not ours: let the tap through).
  function wordOf(hit) {
    const p = toRoot(hit.point);
    for (let o = hit.object; o && o !== scene; o = o.parent) {
      if (o === ctx.player) return window.POCO_APP?.me?.() === "boy" ? "boy" : "girl";
      if (o === ctx.pet || o.name === "visit_host_pet" || /^friend_pet_/.test(o.name)) return petWord(o);
      if (o.name === "guide") return GUIDE[island] || "rabbit";
      if (o.name === "farm_plots" && o.isBatchedMesh) return plotWord(hit) || "soil";
      if (o.userData?.farm && !o.userData.place) return N.fromId(o.userData.farm);
      const k = N.resolve([{ name: o.name, place: o.userData?.place }], island);
      if (k === "prop") return propAt(p);
      if (k) return k;
      if (o.isInstancedMesh) return furnitureAt(p);
    }
    // The sea and the sky dome are outside the island model.
    const big = hit.object.geometry?.boundingSphere?.radius > 40;
    return big && hit.point.y < .3 ? "sea" : null;
  }
  const untap = ctx.tap(probe, hit => {
    if (!on || !hit) return false;
    const key = wordOf(hit);
    if (!key || key === "ground") return false; // walk there
    N.tapped(key);
    if (game?.mode === "find") return found(key, hit.point), true;
    showTag(key, hit.point);
    return true;
  }, "", { hidden: true });

  // ---------- things nearby, for the games ----------
  function nearby(range) {
    const me = ctx.player.position, out = [];
    const add = (key, x, z, r = .6) => {
      if (!key || SKIP.has(key) || !N.word(key)) return;
      const d = Math.hypot(x - me.x, z - me.z);
      if (d < range && d > .5) out.push({ key, x, z, r, d });
    };
    for (const s of props) add(s.key, s.x, s.z, s.r);
    for (const e of ctx.furniture?.entries || []) add(N.fromId(e.def?.id), e.root.position.x, e.root.position.z, e.def?.r || .6);
    const root = ctx.root || scene, w = new Vector3();
    const what = o => o && N.resolve([{ name: o.name, place: o.userData?.place }], island);
    const real = k => k && k !== "prop" && k !== "ground";
    root.traverse(o => {
      if (o === ctx.player || o === ctx.pet || o === probe || !o.visible) return;
      const k = what(o);
      // Only the outermost node of a thing: a building's meshes all carry its place.
      if (!real(k) || (o.parent !== root && real(what(o.parent)))) return;
      o.getWorldPosition(w); root.worldToLocal(w);
      add(k, w.x, w.z, o.userData?.place ? 2 : .7);
    });
    return out;
  }

  // ---------- the marker over the thing being asked about ----------
  let ring = null, gem = null, mark = null;
  function markAt(spot) {
    if (!ring) {
      ring = new Mesh(new RingGeometry(.82, 1, 40), new MeshBasicMaterial({ color: 0xffc300, transparent: true, opacity: .9, side: DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.renderOrder = 2;
      gem = new Mesh(new OctahedronGeometry(.24), new MeshBasicMaterial({ color: 0xe4007c }));
      ring.name = gem.name = "name_it_marker";
      (ctx.root || scene).add(ring, gem);
    }
    mark = spot;
    ring.visible = gem.visible = !!spot;
    if (!spot) return;
    const r = Math.min(3.2, spot.r + .35);
    ring.scale.setScalar(r);
    ring.position.set(spot.x, .07, spot.z);
    gem.position.set(spot.x, Math.min(6, 1.6 + spot.r * 1.6), spot.z);
  }

  // ---------- games ----------
  let game = null;
  function pickSpot(range, avoid) {
    let list = nearby(range);
    if (!list.length) list = nearby(range * 2);
    if (!list.length) return null;
    const keys = [...new Set(list.map(s => s.key))];
    const fresh = keys.filter(k => !avoid.includes(k));
    const pool = fresh.length ? fresh : keys;
    // New words first, so the new material runs out in step with what pays.
    const right = st().right || {};
    const unseen = pool.filter(k => !right[learn + ":" + k]);
    const from = unseen.length && Math.random() < .7 ? unseen : pool;
    const key = from[Math.floor(Math.random() * from.length)];
    return list.filter(s => s.key === key).sort((a, b) => a.d - b.d)[0];
  }
  function startGame(mode) {
    stopGame();
    game = { mode, round: N.round(learn, ctx.side), n: 0, asked: [] };
    next();
  }
  function next() {
    if (!game) return;
    const spot = pickSpot(game.mode === "find" ? NEAR : QUIZ_NEAR, game.asked);
    if (!spot) {
      stopGame();
      ctx.api?.toast?.(two("Walk somewhere with more things around, then try again.", "Camina a un lugar con más cosas y vuelve a intentarlo."));
      return;
    }
    Object.assign(game, { key: spot.key, spot, tries: 0, hint: false, t0: performance.now() });
    game.asked.push(spot.key);
    hideTag();
    if (game.mode === "find") {
      markAt(null);
      drawBar();
      const l = N.label(spot.key, learn);
      if (ctx.pet) ctx.say(ctx.pet, learn === "en" ? `Find the ${l.big}!` : `¡Busca ${l.big}!`, 3500);
      speakKey(spot.key);
    } else {
      markAt(spot);
      drawBar();
      ask();
    }
  }
  function stopGame(finish) {
    if (finish && game?.round.asked) return endRound();
    game = null;
    markAt(null);
    drawBar();
  }
  function skip() {
    if (!game) return;
    record(false);
    after();
  }
  function hint() {
    if (!game) return;
    game.hint = true;
    if (game.mode === "find") markAt(game.spot);
    drawBar();
  }
  function record(ok) {
    // Finding includes the walk, so its time says nothing about recall.
    const quiz = game.mode === "quiz";
    const { fresh } = N.answer(game.key, learn, ok, { ms: quiz ? performance.now() - game.t0 : 0, hint: game.hint, easy: !quiz });
    game.round.add(ok, ok && fresh);
  }
  function after() {
    if (!game) return;
    game.n++;
    if (game.round.asked >= game.round.size) return endRound();
    next();
  }
  function found(key, point) {
    if (!game) return;
    if (key === game.key) {
      record(game.tries === 0);
      ctx.sound?.("right");
      showTag(key, point);
      drawBar(two("Yes!", "¡Sí!"));
      game.busy = true;
      setTimeout(() => { if (game && !signal.aborted) { game.busy = false; after(); } }, 1600);
      return;
    }
    if (game.busy) return;
    game.tries++;
    ctx.sound?.("wrong");
    showTag(key, point);
    const goal = N.label(game.key, learn), that = N.label(key, learn);
    if (ctx.pet) ctx.say(ctx.pet, learn === "en" ? `That's the ${that.big}. Find the ${goal.big}.` : `That's ${that.big}. Find ${goal.big}.`, 3500);
    if (game.tries >= 2 && !game.hint) hint();
  }
  // "What's this?": type the word for the marked thing.
  function ask() {
    const l = N.label(game.key, learn);
    // Each question owns its card: a late click or close event from the one before must not move this one on.
    const question = game.question = {}, live = (dialog) => dialog.open && game?.question === question;
    const box = ctx.card(`<div class="ni-q">
        <b style="font-size:1.15rem">${esc(two("What's this?", "¿Qué es esto?"))}</b>
        <span>${esc(learn === "en" ? two("Type its name in English.", "Escribe su nombre en inglés.") : "Type its name in Spanish. Add el or la if you know it.")}</span>
        <input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="${learn}" aria-label="${esc(two("Your answer", "Tu respuesta"))}">
        <p class="ni-fb" aria-live="polite"></p>
        <div class="ni-row"><button type="button" data-action="check">${esc(two("Check", "Revisar"))}</button>
          <button type="button" class="ni-alt" data-action="hint">${esc(two("Hint", "Pista"))}</button>
          <button type="button" class="ni-alt" data-action="pass">${esc(two("I don't know", "No sé"))}</button></div>
        <small>${game.n + 1} / ${game.round.size}</small></div>`, {
      check: (b, dialog) => live(dialog) && check(dialog, l),
      hint: (b, dialog) => {
        if (!live(dialog)) return;
        game.hint = true;
        const w = learn === "en" ? l.big : N.word(game.key).bare;
        dialog.querySelector(".ni-fb").textContent = two(`It starts with "${w.slice(0, 2)}"`, `Empieza con "${w.slice(0, 2)}"`) + ` (${l.small})`;
        dialog.querySelector("input").focus();
      },
      pass: (b, dialog) => live(dialog) && reveal(dialog, l, false),
      next: (b, dialog) => { if (!live(dialog)) return; dialog.close(); after(); }
    });
    if (!box) return;
    const input = box.querySelector("input");
    input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); box.querySelector("[data-action=check],[data-action=next]")?.click(); } });
    box.addEventListener("close", () => { if (game?.question === question && !game.answered) stopGame(); }, { once: true });
    game.answered = false;
    setTimeout(() => input.focus(), 50);
  }
  function check(dialog, l) {
    const input = dialog.querySelector("input"), r = N.check(input.value, game.key, learn);
    const fb = dialog.querySelector(".ni-fb");
    if (r === "empty") { fb.textContent = two("Type an answer first.", "Escribe una respuesta primero."); return; }
    if (r === "close" && !game.tries) {
      game.tries++;
      fb.className = "ni-fb ni-no";
      fb.textContent = two("So close! Check the spelling.", "¡Casi! Revisa cómo se escribe.");
      return;
    }
    const ok = N.counts(r) && !game.tries;
    if (!N.counts(r) && !game.tries && r !== "article") {
      game.tries++;
      fb.className = "ni-fb ni-no";
      fb.textContent = two("Not that one. Try once more.", "No es esa. Inténtalo otra vez.");
      return;
    }
    reveal(dialog, l, N.counts(r), ok, r);
  }
  function reveal(dialog, l, right, first = right, r) {
    if (game.answered) return;
    game.answered = true;
    record(!!first);
    ctx.sound?.(right ? "right" : "wrong");
    speakKey(game.key);
    const note = r === "accent" ? "Watch the accent:" : r === "article" ? (l.g === "f" ? "It's la, not el:" : "It's el, not la:") : right ? two("Yes!", "¡Sí!") : two("It's", "Es");
    const q = dialog.querySelector(".ni-q");
    q.querySelector(".ni-row").innerHTML = `<button type="button" data-action="next">${esc(two("Next", "Siguiente"))}</button>`;
    const fb = q.querySelector(".ni-fb");
    fb.className = "ni-fb ni-ans " + (right ? "ni-ok" : "ni-no");
    fb.innerHTML = `${esc(note)} <b lang="${learn}">${esc(l.big)}</b> <small>${esc(l.small)}</small>`;
    q.querySelector("input").disabled = true;
    q.querySelector("[data-action=next]").focus();
  }
  function endRound() {
    const g = game;
    game = null;
    markAt(null); drawBar();
    if (!g) return;
    const html = g.round.finish();
    ctx.card(`<div class="ni-q"><b style="font-size:1.15rem">${esc(two("Round done", "Ronda terminada"))}</b>
      <span>${esc(two(`${g.round.right} of ${g.round.asked} right on the first try`, `${g.round.right} de ${g.round.asked} bien al primer intento`))}</span>
      ${html || (ctx.side === "en" && g.round.asked < g.round.size ? `<small>${esc(two(`Finish all ${g.round.size} to earn carrots.`, `Termina las ${g.round.size} para ganar zanahorias.`))}</small>` : "")}
      <div class="ni-row"><button type="button" data-action="again">${esc(two("Play again", "Otra vez"))}</button>
      <button type="button" class="ni-alt" data-life-close>${esc(two("Done", "Listo"))}</button></div></div>`,
    { again: (b, dialog) => { dialog.close(); startGame(g.mode); } });
    window.POCO_APP?.save?.();
  }
  function showList() {
    const list = N.listHtml(learn);
    ctx.card(`<div class="ni-q"><b style="font-size:1.15rem">${esc(two("My words", "Mis palabras"))}</b>
      ${list || `<span>${esc(two("Tap things on the island to collect their words.", "Toca cosas en la isla para juntar sus palabras."))}</span>`}</div>`);
  }

  // ---------- every frame ----------
  const P = new Vector3();
  let lastLayout = 0;
  // The button under the top bar, the mode's bar just above the island's own bottom bar (where the walking tip was).
  function place() {
    const box = el.getBoundingClientRect(), ui = el.querySelector(".isl-ui"), tools = el.querySelector(".isle-tools");
    const top = ui ? ui.getBoundingClientRect().bottom - box.top : 56;
    const bottom = tools && tools.offsetHeight ? box.bottom - tools.getBoundingClientRect().top : 70;
    btn.style.top = Math.round(top + 8) + "px";
    bar.style.bottom = Math.round(bottom + 10) + "px";
    el.querySelector(".isl-help")?.classList.toggle("gone", on || el.querySelector(".isl-help").classList.contains("gone"));
  }
  setOn(!!st().on);
  place();
  // For the browser test (world/src/life/test_name-it.mjs).
  window.__nameIt = { get on() { return on; }, get shown() { return shown; }, nearby,
    get game() { return game && { mode: game.mode, key: game.key, n: game.n, x: game.spot.x, z: game.spot.z, r: game.spot.r }; } };
  return {
    tick(dt, now) {
      const busy = ctx.busy;
      btn.hidden = busy; bar.hidden = busy || !on; layer.hidden = busy;
      if (now - lastLayout > 1) { lastLayout = now; place(); }
      if (mark && ring) {
        const s = 1 + .08 * Math.sin(now * 5);
        ring.scale.setScalar(Math.min(3.2, mark.r + .35) * s);
        gem.rotation.y = now * 2; gem.position.y = Math.min(6, 1.6 + mark.r * 1.6) + .15 * Math.sin(now * 3);
      }
      if (!tagAt || tagEl.hidden) return;
      if (performance.now() > tagEnd && !(game && shown === game.key && game.busy)) return hideTag();
      P.copy(tagAt); P.y += .5; P.project(ctx.camera);
      if (Math.abs(P.x) > 1.1 || Math.abs(P.y) > 1.1 || P.z > 1) { tagEl.style.visibility = "hidden"; return; }
      tagEl.style.visibility = "";
      const w = el.clientWidth, h = el.clientHeight, half = tagEl.offsetWidth / 2 + 8;
      tagEl.style.left = Math.round(Math.max(half, Math.min(w - half, (P.x + 1) / 2 * w))) + "px";
      tagEl.style.top = Math.round(Math.max(tagEl.offsetHeight + 70, (1 - P.y) / 2 * h - 6)) + "px";
    },
    dispose() {
      untap?.();
      btn.remove(); bar.remove(); layer.remove();
      probe.removeFromParent();
      if (ring) { ring.removeFromParent(); gem.removeFromParent(); ring.geometry.dispose(); ring.material.dispose(); gem.geometry.dispose(); gem.material.dispose(); }
      window.speechSynthesis?.cancel?.();
      if (window.__nameIt?.nearby === nearby) delete window.__nameIt;
    }
  };
}
