/* What opens when (unlock.js). In this order; `earned` = the rule for a new player, `used` = an older save already has it. */
import { system, daysPlayed, any } from "./unlock.js";
const days = (n) => (S) => daysPlayed(S) >= n;
const life = (k) => (S) => any(S.life?.[k]);
const E = (S) => S.eco || {};
[
  { id: "boards", name: "Boards", nameEs: "Tableros", earned: days(1), used: (S) => ["a1", "a2", "b1", "b2", "c1", "c2"].some((k) => any(S[k]?.bests) || any(S.es?.[k]?.bests)) }
].forEach(system);
void life; void E;
