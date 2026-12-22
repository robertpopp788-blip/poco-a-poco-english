/* The ways to play each game: what they are called, in one place. No DOM. */
export const WAYS = {
  words: { tap: ["Find every word", "Encuentra cada palabra", "boards"], one: ["One at a time", "Una por una", "cards"] },
  presidents: { find: ["Find their number", "", "boards"], order: ["Name them in order", "", "order"], random: ["Name them, any order", "", "shuffle"] },
  caps: { map: ["Find them on the map", "", "map"], type: ["Type the capital", "", "type"] },
  flags: { tap: ["Find the flag", "", "boards"], one: ["One flag at a time", "", "cards"], type: ["Type or say each country", "", "type"] }
};
export const way = (set, mode) => { const [title, titleEs, icon] = WAYS[set]?.[mode] || Object.values(WAYS[set] || WAYS.words)[0]; return { title, titleEs, icon }; };
