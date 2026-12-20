// Plain script shared by the app, island modules and Node tests. Dates are LOCAL
// YYYY-MM-DD keys. UTC arithmetic on those keys avoids 23/25-hour DST days.
(function () {
  const day = key => Date.parse(key + "T00:00:00Z") / 86400000;
  const add = (key, days) => new Date((day(key) + days) * 86400000).toISOString().slice(0, 10);
  function status(through, today, canStarve = true) {
    const delta = day(today) - day(through);
    const missed = Math.max(0, delta);
    const dead = canStarve && missed >= 3;
    return { missed, reserve: Math.max(0, -delta), warning: missed >= 2 && !dead, dead };
  }
  globalThis.POCO_HUNGER = { add, status };
})();
