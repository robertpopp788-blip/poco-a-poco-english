/* The end of a Geography round: the first finish of each game, group and mode pays, and the day counts. */
import * as base from "../boards/report.js";
import { geoRound, things } from "./state.js";
export const go = base.go;
export const finish = (o) => base.finish({ first: () => { const m = things(); return m.has(o.thing) && !m.get(o.thing); }, after: geoRound, ...o });
