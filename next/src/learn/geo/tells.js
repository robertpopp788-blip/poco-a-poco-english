/* What really tells the look-alike flags apart: one short line per flag, and what its family shares. Every flag of the families in
   flags.js has one (next/test/geo_rules_test.mjs checks it). Colours are read from the pole side, or from the top. No DOM. */
import { FLAGS, LOOKS } from "./data.js";

const TELL = {
  // blue, yellow, red
  td: "The darker blue, navy.", ro: "The brighter blue.", ad: "The coat of arms in the middle.",
  // orange, white, green
  ci: "Starts with orange. A shorter flag.", ie: "Starts with green. A longer flag.",
  // red and white
  id: "Red on top. A longer flag than Monaco's.", mc: "Red on top. Shorter, almost square.", pl: "White on top.", sg: "Red on top, with a white moon and five stars.",
  // red, white, blue
  nl: "Dark blue at the bottom.", lu: "Light, sky blue at the bottom.",
  // red, green, white, black
  jo: "Red triangle with a small white star.", ps: "Red triangle, no star.", sd: "Green triangle. Red on top.", kw: "A black shape with its tip cut off.", ae: "A red bar beside the pole, no triangle.",
  // green, yellow, red
  sn: "Green, yellow, red, with a green star.", ml: "Green, yellow, red, no star.", gn: "The other way round: red, yellow, green.", cm: "Red in the middle, with a yellow star.",
  // a triangle and stripes
  km: "Green triangle with a moon and four stars. Four stripes.", st: "Red triangle. Two black stars on yellow.",
  // blue over red
  ht: "A white box in the middle, with a palm tree.", li: "A gold crown in the corner.",
  // a band beside two stripes
  bj: "Green beside the pole, then yellow over red.", mg: "White beside the pole, then red over green.",
  // the British flag in the corner
  au: "White stars, with a big one under the British flag.", nz: "Only four stars, and they are red.", tv: "Light blue, with nine yellow stars.", fj: "Light blue, with a shield and no stars.",
  // red, white, black
  iq: "Green Arabic writing in the middle.", eg: "A gold eagle in the middle.", ye: "Nothing in the middle.",
  // blue, white, blue
  sv: "A round emblem with a green wreath.", hn: "Five blue stars, like the five dots on dice.", ni: "A triangle with a rainbow inside.", gt: "Its stripes stand up. A green bird in the middle.", ar: "A yellow sun with a face.",
  // red, yellow, green
  gh: "Red on top. A black star in the middle.", bo: "Red on top. A coat of arms in the middle.", lt: "Yellow on top, red at the bottom.",
  // red, white, red
  at: "Bright red. All three stripes are the same.", lv: "Dark red, with a thin white stripe.",
  // red, white, green
  hu: "Red on top, green at the bottom.", bg: "White on top, red at the bottom.",
  // a white star
  cu: "The star is in a red triangle. Blue and white stripes.", cl: "The star is in a blue square. White over red.",
  // red, blue, green
  gm: "Stripes from side to side, with thin white lines.", zm: "All green, with an orange eagle in the corner."
};
/* What the family has in common, by its first flag */
const SAME = {
  td: "Blue, yellow, red", ci: "Orange, white, green", id: "Red and white", nl: "Red, white, blue", jo: "Red, green, white, black", sn: "Green, yellow, red", km: "A triangle, stripes and stars", ht: "Blue over red", bj: "One band, two stripes",
  au: "The British flag in the corner", iq: "Red, white, black", sv: "Blue, white, blue", gh: "Red, yellow, green", at: "Red, white, red", hu: "Red, white, green", cu: "One white star", gm: "Red, green and more"
};
export const tell = (f) => TELL[f.code] || "";
export const famOf = (f) => LOOKS.lk?.fams.find((x) => x.includes(f)) || null;
export const same = (fam) => SAME[fam[0].code] || "";
export const near = (a, b) => { const x = famOf(a); return !!x && a !== b && x.includes(b); };
export const told = () => FLAGS.filter((f) => TELL[f.code]).length;
