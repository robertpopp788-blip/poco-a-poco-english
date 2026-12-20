// Talking to villagers, for every folk module (life/npc.js is the 2D side: window.POCO_LIFE_NPC).
//   import { chat } from "./npc.js";
//   ctx.npc(model, { name: "Rosa", at, onTap: (who) => chat(ctx, who, "baker_rosa") });
// chat() says the line in a bubble and opens the villager's card (talk, gifts, requests, Villagers page).
// Without life/npc.js it still answers: a friendly bubble from `fallback`, or a plain hello.
const PHASE = { dawn: "morning", day: null, golden: "afternoon", dusk: "evening", night: "night" };

export function timeTopic(ctx) {
  const t = ctx.timeOfDay?.();
  if (!t) return undefined;
  return PHASE[t.phase] ?? (t.morning ? "morning" : "afternoon");
}

export function chat(ctx, who, id, { weather, card = true, fallback, ms = 3500 } = {}) {
  const N = window.POCO_LIFE_NPC;
  const bubble = (text) => (who?.say ? who.say(text, ms) : ctx.say(who, text, ms));
  if (!N) {
    const text = fallback || ctx.two("Hello! Nice to see you.", "¡Hola! Qué gusto verte.");
    bubble(text);
    return { id, text, card: "", hearts: 0 };
  }
  const r = N.talk(id, { timeOfDay: timeTopic(ctx), weather });
  bubble(r.text);
  if (card && r.card) ctx.card(r.card);
  ctx.sound?.("talk");
  return r;
}

// Nothing to place per island: the villagers belong to the folk modules.
export function install() {}
