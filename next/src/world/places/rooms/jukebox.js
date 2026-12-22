/* The jukebox is the island radio: the same stations, and "the island's own band" to give it back. */
import app from "../../../core/app.js";
import { el, List, Sheet } from "../../../ui/index.js";
import { music } from "../../../learn/player/sound.js";

/* The radio at home plays the same: jukebox(ctx, { title, look }); look: null leaves the camera alone. */
export function jukebox(ctx, { title, look } = {}) {
  const { world } = ctx, box = el("div"); let on = music.now?.()?.id || null;
  world.look(look !== undefined ? look : { at: [1.05, innerHeight > innerWidth ? -1.15 : 0.4, -3.2], dist: 5.6, pitch: 12, yaw: 0, ms: 800, her: false });
  const row = (id, title, run) => ({ icon: on === id ? "check" : "play", title, "aria-current": on === id ? "true" : undefined, onTap: () => { run(); on = id; draw(); } });
  const draw = () => box.replaceChildren(List([...music.stations().map((s) => row(s.id, app.t(s.name, s.es), () => music.play(s.id))), row("auto", app.t("The island's own band", "La banda de la isla"), () => music.auto())]));
  draw(); Sheet(box, { title: title || app.t("Pick a record", "Elige un disco"), width: 420 }).done.then(() => world.place === ctx.place && world.look(null));
}
