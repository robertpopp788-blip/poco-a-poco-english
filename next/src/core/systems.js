/* What opens when: the one table (areas 1 and 10). In this order, at most one new thing a day, each because of something she just did
   and only when there is something to do with it at once.
     earned(S)  the rule for a new player
     used(S)    she has used it already, here or in the old game: open, and it counts as that day's new thing. Only real use, never
                something the game wrote by itself
     needs      also in an old save it stays away until earned (there is nothing to see without it)
   Everybody who comes from the old game has all of it: nothing was ever locked there.
   Not in the table, so never locked: lessons and boards, the Geography games, the three islands and my own, the cottage, my things,
   companions, neighbours, trophies, diary, album, friends, settings, taxes (a bill shows when there is one). */
import { system, daysPlayed } from "./unlock.js";
const W = globalThis;
const any = (o) => !!o && Object.keys(o).length > 0;
const sum = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
const E = (S) => S.eco || {}, L = (S, k) => (S.life || {})[k] || {}, total = (S) => E(S).total || 0;
const missed = (S) => Object.values(S.mem?.items || {}).filter((x) => x?.l > 0).length;
const dishes = (S) => Object.keys(E(S).inv || {}).some((k) => k.startsWith("dish_") && E(S).inv[k] > 0);

[
  { id: "shop", name: "Shop", nameEs: "Tienda", line: "Your carrots buy things for your island here.", lineEs: "Con tus zanahorias compras cosas para tu isla.",
    earned: (S) => total(S) > 0, used: (S) => total(S) > (E(S).carrots || 0) },
  { id: "missions", name: "Goals", nameEs: "Metas", line: "Small goals each day pay a few extra carrots.", lineEs: "Cada día, metas pequeñas que dan más zanahorias.",
    earned: (S) => daysPlayed(S) >= 2, used: (S) => ["en", "geo", "es"].some((k) => [S.mission?.[k]?.d, S.mission?.[k]?.w].some((x) => (x?.list || []).some((m) => m?.got))) },
  { id: "farm", name: "Farm", nameEs: "Granja", line: "Plant something today, pick it in two days.", lineEs: "Siembra algo hoy y cosecha en dos días.",
    earned: (S) => (E(S).carrots || 0) >= 100, used: (S) => any(E(S).crops?.farms) || any(E(S).farm?.pens) || any(E(S).coop?.chickens) },
  { id: "kitchen", name: "Kitchen", nameEs: "Cocina", line: "You have everything for a dish. Cook it and share it.", lineEs: "Tienes todo para un platillo. Cocínalo y compártelo.",
    earned: (S) => { try { return !!W.POCO_KITCHEN?.core.canCook(E(S)); } catch (e) { return false; } }, used: (S) => dishes(S) || any(E(S).kitchen?.cooked) },
  { id: "museum", name: "Museum", nameEs: "Museo", line: "Alba the owl would love to see what you found.", lineEs: "A Alba, la lechuza, le encantaría ver lo que encontraste.",
    earned: (S) => any(L(S, "collect").found) || any(E(S).fish), used: (S) => any(L(S, "collect").donated) },
  { id: "reviews", name: "Warm up", nameEs: "Calentamiento", line: "A minute a day, so what you learned doesn't fade.", lineEs: "Un minuto al día, para que no se te olvide.",
    earned: (S) => Object.values(S.mem?.decks || {}).some((d) => d?.learned), used: (S) => Object.values(S.mem?.decks || {}).some((d) => d?.checks > 0) },
  { id: "quests", name: "Favors", nameEs: "Favores", line: "The villagers have a question or two for you.", lineEs: "La gente del pueblo tiene una o dos preguntas para ti.",
    earned: (S) => daysPlayed(S) >= 3, used: (S) => sum(L(S, "quests").count) > 0 },
  { id: "fishing", name: "Fishing", nameEs: "Pesca", line: "A rod from the shop, and any pier.", lineEs: "Una caña de la tienda y cualquier muelle.",
    earned: (S) => total(S) >= 250 && (E(S).carrots || 0) >= 150, used: (S) => !!E(S).inv?.rod || any(E(S).fish) },
  { id: "trouble", name: "Trouble board", nameEs: "Tablero de difíciles", line: "The ones you mix up, all in one place.", lineEs: "Los que confundes, todos en un lugar.",
    earned: (S) => missed(S) >= 6, used: (S) => Object.values(S.trouble || {}).some((x) => any(x?.ids)) },
  { id: "villages", name: "Village shops", nameEs: "Tiendas del pueblo", line: "Every village has its own shops, with something special each day.", lineEs: "Cada pueblo tiene sus tiendas, con algo especial cada día.",
    earned: (S) => total(S) >= 350, used: (S) => any(S.life?.shops?.visits) },
  { id: "jobs", name: "Crew", nameEs: "Equipo", line: "A second companion can work for you.", lineEs: "Un segundo compañero puede trabajar contigo.",
    earned: (S) => (E(S).pets?.owned || []).length > 1, used: (S) => any(E(S).jobs?.workers) || (E(S).jobs?.reports || []).some((r) => (r?.lines || []).some((l) => l?.job && l.job !== "manager")) || !!E(S).jobs?.house || !!E(S).jobs?.tavern },
  { id: "calendar", name: "Calendar", nameEs: "Calendario", line: "Market days, fiestas and full moons.", lineEs: "Días de mercado, fiestas y lunas llenas.",
    earned: (S) => daysPlayed(S) >= 5, used: (S) => any(L(S, "events").cups) },
  { id: "deepsea", name: "La Reina", nameEs: "La Reina", line: "Your fisher can take you out to sea.", lineEs: "Tu pescador puede llevarte a alta mar.", needs: true,
    earned: (S) => (E(S).jobs?.workers || []).some((w) => w?.job === "fisher"), used: (S) => any(E(S).offshore?.records) || !!E(S).offshore?.trips }
].forEach(system);
