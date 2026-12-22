/* The name of a presidents' best score, as v90 has them: "1-12", "type", "rand:13-24" ... and ":hard" */
import { PRES } from "./data.js";
export const ALL = () => `1-${PRES.length}`;
export const keyOf = (range, mode, hard) => { const m = { order: "type", random: "rand" }[mode]; return (m ? m + (range === ALL() ? "" : ":" + range) : range) + (hard ? ":hard" : ""); };
