/* What Today will have to say today, tomorrow and the day after if nobody touches the island meanwhile, for early.js. The real rules live those
   days on a copy: nothing here changes the save, and the cook stays out of it (cooking tells the kitchen, which would write).
     forecast(e, date, o) -> { "2026-12-22": care() | { news: true } | null, … }     o: as for round.list */
import { crops, jobs, pets } from "./eco.js";
import { addD } from "./rules/dates.js";
import { care, list } from "./round.js";

const living = (e, date) => (e.pets?.owned || []).filter((p) => !pets.mood(p, date).dead).length + Object.values(e.farm?.pens || {}).reduce((n, p) => n + p.animals.length, 0);
const withered = (e) => Object.values(e.crops?.farms || {}).reduce((n, f) => n + f.plots.filter((p) => p?.dead).length, 0);
export function forecast(e, date, o, days = 2) {
  const c = JSON.parse(JSON.stringify(e)), out = { [date]: care(list(c, date, o)) }, all = living(c, date), dry = withered(c);
  if (c.jobs?.workers) c.jobs.workers = c.jobs.workers.filter((w) => w.job !== "cook");
  for (let n = 1; n <= days; n++) {
    const d = addD(date, n); jobs.core.sync(c, d); globalThis.POCO_FARM.sync(c, d); crops.core.sync(c, d);
    out[d] = living(c, d) < all || withered(c) > dry ? { news: true } : care(list(c, d, o));
  }
  return out;
}
