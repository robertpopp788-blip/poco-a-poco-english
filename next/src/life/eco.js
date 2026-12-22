/* The island's rules and the live game in one place, for everything in life/. The save (S.eco) has exactly v90's shape; core/eco.js
   fills it in and lives through missed days. What the remake adds is under S.next.life. */
import { root } from "./rules/links.js";
export * from "./rules/index.js";

export const game = () => root.POCO_APP;
export const ECO = () => game().ECO();
export const today = () => game().today();
export const save = (o) => game().save(o);
export const emit = (type, data) => root.app?.emit?.(type, data);
export const hour = () => new Date().getHours();
/* S.next.life: { back (the coming-back card), wish, seed (what grew last on a plot), stars (best cooking), quick } */
export function mine() {
  const S = game().S, n = (S.next ||= {});
  return (n.life ||= {});
}
/* Carrots that don't come from a round: goals and trophies. */
export function gain(n, why) {
  const e = ECO();
  if (!(n > 0)) return 0;
  e.carrots += n; e.total += n;
  save(); emit("carrots", { n, why });
  return n;
}
