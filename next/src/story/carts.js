/* The food carts of the Spanish village: a taste for free, made the way she asks (v90). Nothing is saved and nothing is paid.
     order(id) -> { ask, steps, item, done } or null for somebody without a cart. talk.js walks through the steps, one question each. */
const p = (en, es) => ({ en, es });
const CARTS = {
  es_elote: {
    ask: p("One corn, please", "Un elote, por favor"), item: { id: "dish_elote", en: "Street corn", es: "Elote" },
    steps: [
      { say: p("Coming right up! On the *cob* or in a *cup*?", "¡Sale! ¿En *mazorca* o en *vaso*?"), picks: [p("On the cob", "En mazorca"), p("In a cup", "En vaso")] },
      { say: p("And how do you want it?", "¿Y cómo lo quieres?"), picks: [p("With everything", "Con todo"), p("No chili", "Sin chile")] }
    ],
    done: ([how, top]) => p(`${how.en}, ${top.en.toLowerCase()}. Enjoy your free sample!`, `${how.es}, ${top.es.toLowerCase()}. ¡Provechito!`)
  },
  es_tamal: {
    ask: p("One tamal, please", "Un tamal, por favor"), item: { id: "dish_tamales", en: "Tamal", es: "Tamal" },
    steps: [{ say: p("With green *salsa* or a *sweet* one?", "¿De *salsa verde* o de *dulce*?"), picks: [p("Green salsa", "De salsa verde"), p("Sweet", "De dulce")] }],
    done: ([of]) => p(`${of.en}. Careful, it’s hot! Enjoy your free sample!`, `${of.es}. ¡Cuidado, está calientito! ¡Provechito!`)
  }
};
export const order = (id) => CARTS[id] || null;
