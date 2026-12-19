// The initial phase event can precede the lawn (loading models is asynchronous).
// Read the clock once, then switch routines only at dusk and dawn. In particular,
// dusk -> night must leave a walk home or a visit to the cantina in progress.
export function crewClock(api, onChange) {
  let isNight = !!api.timeOfDay?.()?.isNight;
  function change({ detail }) {
    if (typeof detail?.isNight !== "boolean" || detail.isNight === isNight) return;
    isNight = detail.isNight;
    onChange(isNight);
  }
  window.addEventListener("poco:time-of-day", change);
  return {
    get isNight() { return isNight; },
    stop() { window.removeEventListener("poco:time-of-day", change); }
  };
}
