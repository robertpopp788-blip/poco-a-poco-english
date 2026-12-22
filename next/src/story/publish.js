/* The copy of her island that friends visit while she isn't there. As in v90 it follows five seconds after a change (it used to wait until she
   opened Friends). Only when this device and the account agree, so an old copy on a second phone never shows; never in the preview. It writes the
   island's own row, and nothing of her progress but the friend code when the first one comes. */
import app from "../core/app.js";

let timer = 0, sent = "";
const may = () => !app.cloud.readOnly && app.cloud.on && !!app.cloud.user() && !!app.S?.eco && !!globalThis.POCO_CROPS;
export function soon() { if (!timer && may()) timer = setTimeout(go, 5000); }
async function go() {
  timer = 0; if (!may() || app.cloud.status !== "saved") return; // "cloud" calls again when it is
  const S = app.S, e = app.eco(), look = app.look(), id = app.cloud.user().id, now = JSON.stringify([id, S.settings.name, e.placed, e.indoor, e.wall, e.floor, e.wear, e.coop, e.land, e.total, look, globalThis.POCO_CROPS.publicView(e)]);
  if (now === sent) return;
  try {
    const code = await (await app.cloud.api()).isl.publish(e, S.settings.name, look); if (app.cloud.user()?.id !== id) return; sent = now;
    if (code && app.S === S && S.eco?.code !== code) { S.eco.code = code; app.save({ quiet: true }); }
  } catch (x) { /* the next change tries again */ }
}
for (const e of ["save", "cloud", "island"]) app.on(e, soon);
