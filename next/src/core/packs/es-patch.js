/* Small repairs to the Spanish content. The files in es/ also feed the old game and stay as they are, so what the remake changes is laid over
   them here, item by item. An item keeps its id (or, on a word board, its Spanish word): what she has saved about it stays hers. */
const ITEMS = {
  grammar: {
    "eg1-3-3": { s: "___ una tienda en la esquina.", full: "Hay una tienda en la esquina." }, // no brands
    "eg3-0-2": { s: "Hoy el mole ___ más rico que ayer.", full: "Hoy el mole está más rico que ayer." } // "Este mole es riquísimo" is good Spanish too, so it can't be the wrong answer
  },
  vocab: { "ev4-145": { ex: "Te mando el enlace por mensaje.", exEn: "I'll send you the link in a message." } } // no brands
};
const BOARD_MEANINGS = { quincena: "pay every two weeks" }; // "fortnightly" is British

export default function patch(W) {
  for (const [skill, byId] of Object.entries(ITEMS)) for (const it of W.ES_CONTENT[skill]) if (byId[it.id]) Object.assign(it, byId[it.id]);
  for (const src of [W.ES_BOARDS_LO, W.ES_BOARDS_HI]) for (const level of Object.values(src || {})) for (const board of level) for (const row of board?.w || []) if (Array.isArray(row) && BOARD_MEANINGS[row[1]]) row[0] = BOARD_MEANINGS[row[1]];
}
