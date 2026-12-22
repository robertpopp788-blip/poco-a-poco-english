/* Sizes of the world in the units of who is reading. Geography and Spanish are played in the United States: miles, pounds and inches come
   first there. The English side is played in Mexico: metric.   far(1986) -> "1,234 mi (1,986 km)"   heavy(45) -> "99 lb"   size(38) -> "15 in" */
import app from "../core/app.js";
const us = () => app.side !== "en", n = (x) => Math.round(x).toLocaleString("en-US");
export const far = (km, step = 1) => { const near = (x) => n(Math.round(x / step) * step); return us() ? `${near(km * 0.621371)} mi (${near(km)} km)` : `${near(km)} km`; }; // step 10: rounded like the signposts
export const heavy = (kg) => (us() ? `${n(kg * 2.20462)} lb` : `${n(kg)} kg`);
export const size = (cm) => (us() ? `${n(cm / 2.54)} in` : `${n(cm)} cm`);
