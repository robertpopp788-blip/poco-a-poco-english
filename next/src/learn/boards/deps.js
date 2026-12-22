/* The only door from the boards to the rest of the game. Board and map code imports from here, so a change in another area is one line here. */
import app from "../../core/app.js";
import { game as music } from "../player/sound.js";
import * as speech from "../../core/speech.js";
export { app, music };
export { el, Button, IconButton, Chip, Tabs, Dialog, Toast, Sheet, Stage, Meter, Reward, Row, Card, Badge, Eave, Icon, iconSvg, carrotSvg } from "../../ui/index.js";
export const t = app.t, esc = app.esc, asset = app.asset;
export const say = speech.say, sayWord = speech.sayWord, hush = speech.hush, canListen = speech.canListen;
export const calm = () => app.calm();
/* Text as html: the main line, and the small help line when that setting is on. */
export const words = (en, es) => { const x = t(en, es); return esc(x.main) + (x.help ? `<span class="help" lang="es">${esc(x.help)}</span>` : ""); };
/* A short buzz, unless it's switched off in the settings (S.settings.buzz, as in v90). */
export function buzz(p) { try { if (app.S?.settings?.buzz !== false && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* no motor */ } }
