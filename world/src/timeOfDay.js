// Civil clock, independent of the animation timeline. No location or network access.
const rad = Math.PI / 180;
function smooth(x) {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
}

export function clockHour(value) {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(value);
  return m ? Number(m[1]) + Number(m[2]) / 60 : null;
}

export function timeOfDay(date, override = null) {
  const year = date.getFullYear();
  const day = (Date.UTC(year, date.getMonth(), date.getDate()) - Date.UTC(year, 0, 0)) / 86400000;
  const latitude = 35 * rad;
  const declination = 23.44 * rad * Math.sin(2 * Math.PI * (day - 81) / 365.25);
  // Sunrise hour angle with refraction and the apparent radius of the sun.
  const half = Math.acos((Math.sin(-.833 * rad) - Math.sin(latitude) * Math.sin(declination)) /
    (Math.cos(latitude) * Math.cos(declination))) / (15 * rad);
  const standard = Math.max(new Date(year, 0, 1).getTimezoneOffset(), new Date(year, 6, 1).getTimezoneOffset());
  const noon = 12 + (standard - date.getTimezoneOffset()) / 60;
  const sunrise = noon - half, sunset = noon + half;
  const hour = override ?? date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  const morning = hour - sunrise, evening = hour - sunset;
  const phase = morning < -.65 || evening >= .85 ? "night" : morning < .85 ? "dawn" :
    evening < -1.5 ? "day" : evening < 0 ? "golden" : "dusk";
  const darkness = 1 - smooth((morning + .8) / 1.35) + smooth((evening + .55) / 1.4);
  const warmth = smooth((morning + .8) / .85) * smooth((1.45 - morning) / 1.4) +
    smooth((evening + 1.75) / 1.35) * smooth((.85 - evening) / 1.25);
  return Object.freeze({ phase, isNight: phase === "night" || phase === "dusk",
    hour, sunrise, sunset, darkness, warmth, morning: hour < noon });
}

export function islandClock() {
  const override = clockHour(new URLSearchParams(location.search).get("time"));
  let value = timeOfDay(new Date(), override), next = 0, phase;
  return {
    read: () => value,
    refresh(now) {
      if (now < next) return;
      next = override == null ? now + 1000 : Infinity;
      value = timeOfDay(new Date(), override);
      if (phase !== value.phase) {
        phase = value.phase;
        window.dispatchEvent(new CustomEvent("poco:time-of-day", { detail: value }));
      }
    }
  };
}
