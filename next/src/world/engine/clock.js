// The island keeps the device's own clock. No location, no network. `?time=21:30` holds an hour.
const rad = Math.PI / 180;
export const smooth = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x));

export function parseHour(v) {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(v || "");
  return m ? +m[1] + m[2] / 60 : null;
}
/** Sunrise and sunset by the season at 35 degrees north, then two smooth factors everything is drawn from. */
export function timeOfDay(date, hold = null) {
  const year = date.getFullYear(), day = (Date.UTC(year, date.getMonth(), date.getDate()) - Date.UTC(year, 0, 0)) / 864e5;
  const lat = 35 * rad, tilt = 23.44 * rad * Math.sin(2 * Math.PI * (day - 81) / 365.25);
  const half = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(tilt)) / (Math.cos(lat) * Math.cos(tilt))) / (15 * rad);
  const standard = Math.max(new Date(year, 0, 1).getTimezoneOffset(), new Date(year, 6, 1).getTimezoneOffset());
  const noon = 12 + (standard - date.getTimezoneOffset()) / 60, sunrise = noon - half, sunset = noon + half;
  const hour = hold ?? date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  const am = hour - sunrise, pm = hour - sunset;
  const phase = am < -0.65 || pm >= 0.85 ? "night" : am < 0.85 ? "dawn" : pm < -1.5 ? "day" : pm < 0 ? "golden" : "dusk";
  const darkness = 1 - smooth((am + 0.8) / 1.35) + smooth((pm + 0.55) / 1.4);
  const warmth = smooth((am + 0.8) / 0.85) * smooth((1.45 - am) / 1.4) + smooth((pm + 1.75) / 1.35) * smooth((0.85 - pm) / 1.25);
  return { phase, isNight: phase === "night" || phase === "dusk", hour, sunrise, sunset, darkness, warmth, morning: hour < noon };
}
export function clock(hold = parseHour(new URLSearchParams(location.search).get("time"))) {
  return { set(v) { hold = typeof v === "string" ? parseHour(v) : v; }, now: () => timeOfDay(new Date(), hold) };
}
