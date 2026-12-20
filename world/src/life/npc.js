// Talking to villagers, for every folk module (life/npc.js is the 2D side: window.POCO_LIFE_NPC).
//   import { chat, questMarkers } from "./npc.js";
//   ctx.npc(model, { name: "Rosa", at, onTap: (who) => chat(ctx, who, "baker_rosa") });
//   questMarkers(ctx, [{ id: "baker_rosa", object: rosaGroup, height: 2.2 }]);
// chat() says the line in a bubble and opens a card: the villager's learning quest when one is waiting
// (window.POCO_LIFE_QUESTS), else the villager's card (talk, gifts, requests, Villagers page).
// Without life/npc.js it still answers: a friendly bubble from `fallback`, or a plain hello.
import { CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace } from "three";

const PHASE = { dawn: "morning", day: null, golden: "afternoon", dusk: "evening", night: "night" };

export function timeTopic(ctx) {
  const t = ctx.timeOfDay?.();
  if (!t) return undefined;
  return PHASE[t.phase] ?? (t.morning ? "morning" : "afternoon");
}

// prefix: put before the line in the bubble ("Rosa · "). card: false for no card. quests: false to never open a quest.
// Returns { id, text, card, hearts, quest, dismiss }.
export function chat(ctx, who, id, { weather, card = true, quests = true, fallback, prefix = "", ms = 3500 } = {}) {
  const N = window.POCO_LIFE_NPC;
  const bubble = (text) => (who?.say ? who.say(prefix + text, ms) : ctx.say(who, prefix + text, ms));
  if (!N) {
    const text = fallback || ctx.two("Hello! Nice to see you.", "¡Hola! Qué gusto verte.");
    return { id, text, card: "", hearts: 0, quest: null, dismiss: bubble(text) };
  }
  const r = N.talk(id, { timeOfDay: timeTopic(ctx), weather });
  const dismiss = bubble(r.text);
  const Q = quests && window.POCO_LIFE_QUESTS, q = Q && Q.forNpc?.(id);
  if (card && q && q.state !== "done") Q.open(id);
  else if (card && r.card) ctx.card(r.card);
  ctx.sound?.("talk");
  return { ...r, quest: q || null, dismiss };
}

/* ---------- quest markers over villagers ----------
   list: [{ id, object, height }]. A floating "!" (new) or dots (started) from POCO_LIFE_QUESTS.marker(state), above the
   villager; nothing when there is no open quest. Updates on the "poco:quests" event and twice a second. */
const art = new Map(); // state -> texture
function texture(state) {
  if (art.has(state)) return art.get(state);
  const Q = window.POCO_LIFE_QUESTS, canvas = document.createElement("canvas");
  canvas.width = 68; canvas.height = 78;
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  const svg = Q && Q.marker ? Q.marker(state, 68) : "";
  if (svg) {
    const img = new Image();
    img.onload = () => { canvas.getContext("2d").drawImage(img, 0, 0, 68, 78); tex.needsUpdate = true; };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.includes("xmlns") ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
  }
  art.set(state, tex);
  return tex;
}
export function questMarkers(ctx, list) {
  if (!window.POCO_LIFE_QUESTS || !list?.length) return { refresh() {}, dispose() {} };
  const marks = list.filter((v) => v && v.object).map((v) => {
    const sprite = new Sprite(new SpriteMaterial({ transparent: true, depthWrite: false }));
    sprite.name = "quest_marker_" + v.id;
    sprite.scale.set(0.42, 0.48, 1);
    sprite.position.y = (v.height || 2.1) + 0.42;
    sprite.visible = false;
    sprite.renderOrder = 5;
    v.object.add(sprite);
    return { ...v, sprite, state: null };
  });
  function refresh() {
    const Q = window.POCO_LIFE_QUESTS;
    for (const m of marks) {
      const q = Q && Q.forNpc(m.id), state = q && q.state !== "done" ? q.state : null;
      if (state === m.state) continue;
      m.state = state;
      m.sprite.visible = !!state;
      if (state) { m.sprite.material.map = texture(state); m.sprite.material.needsUpdate = true; }
    }
  }
  refresh();
  let wait = 0, t = 0;
  const off = ctx.onTick?.((dt) => {
    t += dt;
    for (const m of marks) if (m.sprite.visible) m.sprite.position.y = (m.height || 2.1) + 0.42 + (ctx.reduce ? 0 : Math.sin(t * 2.4 + m.id.length) * 0.05);
    if ((wait -= dt) <= 0) { wait = 0.5; refresh(); }
  });
  addEventListener("poco:quests", refresh, ctx.signal ? { signal: ctx.signal } : undefined);
  function dispose() {
    off?.();
    removeEventListener("poco:quests", refresh);
    for (const m of marks) { m.sprite.removeFromParent(); m.sprite.material.dispose(); }
  }
  ctx.signal?.addEventListener("abort", dispose, { once: true });
  return { refresh, dispose };
}

// Nothing to place per island: the villagers belong to the folk modules.
export function install() {}
