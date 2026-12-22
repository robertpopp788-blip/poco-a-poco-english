/* When each part of island life opens for a new player: always because of something they just did (DESIGN.md). used = an older
   save already has it, so it's open from the start. Rows for core/unlock.js. */
const E = (S) => S.eco || {};
const any = (o) => !!o && Object.keys(o).length > 0;
const n = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
const total = (S) => E(S).total || 0;
const fields = (S) => any(E(S).crops?.farms), harvest = (S) => n(E(S).crops?.harvested);
const pens = (S) => any(E(S).farm?.pens);
const basket = (S) => harvest(S) + n(E(S).farm?.collected);

export const OPENING = [
  { id: "shop", name: "Shop", nameEs: "Tienda", line: "Your carrots buy things for the island here.", lineEs: "Aquí tus zanahorias compran cosas para la isla.",
    earned: (S) => total(S) > 0, used: (S) => total(S) > 120 },
  { id: "farm", name: "Farm", nameEs: "Granja", line: "Plant something tonight, pick it in two days.", lineEs: "Siembra algo hoy y cosecha en dos días.",
    earned: (S) => total(S) >= 60, used: fields },
  { id: "missions", name: "Goals", nameEs: "Metas", line: "Small goals each day pay a few extra carrots.", lineEs: "Cada día, metas pequeñas que dan más zanahorias.",
    earned: (S) => new Set([S, S.es, S.geo].flatMap((x) => Object.keys(x?.days || {}))).size >= 2, used: (S) => any(S.mission?.en) || any(S.mission?.geo) || any(S.mission?.es) },
  { id: "animals", name: "Farm animals", nameEs: "Animales", line: "Animals give something back every day you feed them.", lineEs: "Los animales dan algo cada día que les das de comer.",
    earned: (S) => harvest(S) > 0, used: pens },
  { id: "kitchen", name: "Kitchen", nameEs: "Cocina", line: "Cook what you grow and share it.", lineEs: "Cocina lo que cosechas y compártelo.",
    earned: (S) => (E(S).kitchen?.known || []).length > 0 || basket(S) >= 6, used: (S) => any(E(S).kitchen?.cooked) || basket(S) >= 20 },
  { id: "fishing", name: "Fishing", nameEs: "Pesca", line: "A rod from the shop, and any pier.", lineEs: "Una caña de la tienda y cualquier muelle.",
    earned: (S) => total(S) >= 250, used: (S) => !!E(S).inv?.rod || any(E(S).fish) },
  { id: "villages", name: "Village shops", nameEs: "Tiendas del pueblo", line: "Every village has its own shops, with something special each day.", lineEs: "Cada pueblo tiene sus tiendas, con algo especial cada día.",
    earned: (S) => total(S) >= 250, used: (S) => any(S.life?.shops?.visits) },
  { id: "museum", name: "Museum", nameEs: "Museo", line: "Alba the owl would love to see what you found.", lineEs: "A Alba, la lechuza, le encantaría ver lo que encontraste.",
    earned: (S) => any(S.life?.collect?.found) || any(E(S).fish), used: (S) => any(S.life?.collect?.donated) },
  { id: "taxes", name: "Taxes", nameEs: "Impuestos", line: "Each Monday the otter asks for 5% of last week's carrots.", lineEs: "Cada lunes la nutria pide el 5% de las zanahorias de la semana.",
    earned: (S) => (E(S).tax?.bills || []).length > 0, used: (S) => (E(S).tax?.bills || []).some((b) => b.paid) },
  { id: "jobs", name: "Crew", nameEs: "Equipo", line: "A second companion can work for you.", lineEs: "Un segundo compañero puede trabajar contigo.",
    earned: (S) => (E(S).pets?.owned || []).length > 1, used: (S) => (E(S).jobs?.workers || []).length > 0 || (E(S).jobs?.reports || []).length > 0 },
  { id: "deepsea", name: "La Reina", nameEs: "La Reina", line: "Your fisher can take you out to sea.", lineEs: "Tu pescador puede llevarte a alta mar.",
    earned: (S) => (E(S).jobs?.workers || []).some((w) => w.job === "fisher"), used: (S) => any(E(S).offshore?.records) || !!E(S).offshore?.trips }
];
