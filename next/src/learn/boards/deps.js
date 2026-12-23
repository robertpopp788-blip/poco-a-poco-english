/* The only door from the boards to the rest of the game. Board and map code imports from here, so a change in another area is one line here. */
import app from "../../core/app.js";
import { game as sound } from "../player/sound.js";
import * as speech from "../../core/speech.js";
export { app, sound };
export { el, showOver, Button, IconButton, Chip, Tabs, Pick, Page, Meter, Reward, Row, List, Card, Badge, Icon, iconSvg, carrotSvg } from "../../ui/index.js";
export const t = app.t, esc = app.esc, asset = app.asset;
export const say = speech.say, sayWord = speech.sayWord, hush = speech.hush, canListen = speech.canListen;
export const calm = () => app.calm();
/* Text as html: the main line, and the small help line when that setting is on. */
export const words = (en, es) => { const x = t(en, es); return esc(x.main) + (x.help ? `<span class="help" lang="es">${esc(x.help)}</span>` : ""); };

/* What the memory (area 5) wants to know: every item the first time it comes up in a round, and the end of a round. */
const memory = () => import("../memory/index.js").catch(() => null);
export const seen = (game, raw, o) => { memory().then((m) => m?.seen?.(game, raw, o)); };
export const finished = async (game, key, o) => { const m = await memory(); try { return { news: m?.done?.(game, key, o) || [], m }; } catch (e) { console.error(e); return { news: [], m }; } };
