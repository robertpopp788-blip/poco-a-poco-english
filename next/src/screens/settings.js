/* The panes of Me that change settings. S.settings keeps v90's fields: name, es, sound, buzz, answerSounds, voice, voiceEs, rate, every,
   from, to, times, remindersSet, weather, gameMusic. The music volume and the station are in S.life.sound. */
import app from "../core/app.js";
import { ALL_SKILLS, SIDES, firstIdx, hoursEvery, isSave, copyReal } from "../core/state.js";
import { SKILLS, LESSON } from "../core/progress.js";
import * as copies from "../core/copies.js";
import { rankedVoices, voice, voiceKey, voiceScore, say, canSpeak } from "../core/speech.js";
import { pad } from "../core/dates.js";
import { el, add, ask, Button, Field, Icon, List, Pick, Row, Slider, Toggle, words } from "../ui/index.js";
import { Figure } from "../ui/figures.js";
import { settingsFor } from "./more.js";

const t = app.t, st = () => app.S.settings, put = (k) => (v) => { st()[k] = v; app.save(); };
const block = (title, ...kids) => el("section.block", title && el("h3", words(title)), ...kids);
const tips = (title, ...ps) => el("details", el("summary", Icon("next"), title), ...ps.map((p) => el("p.small", { html: p })));

/* ---------- name and character ---------- */
export function you(box) {
  const name = Field(t("Your name", "Tu nombre"), { value: st().name, maxlength: 24, autocomplete: "given-name", onChange: (v) => { put("name")(v.trim()); app.emit("me", app.me); } });
  const chars = el("div.me-chars", { role: "group", "aria-label": "Your character" }, [["girl", "Girl", "Niña"], ["boy", "Boy", "Niño"]].map(([k, en, es]) => el("button.press.me-char", { type: "button", "aria-pressed": String(app.me === k), onclick: (e) => { app.setMe(k); chars.childNodes.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); } }, Figure(k), el("span", words(t(en, es))))));
  add(box, name, block(t("Your character", "Tu personaje"), chars));
}

/* ---------- learning ---------- */
const LEVELS = ["Beginner", "Elementary", "Intermediate", "Upper intermediate"], CODE = ["A1", "A2", "B1", "B2"];
export async function learning(box, { ctx }) {
  const lang = app.side !== "geo";
  if (app.side === "en") add(box, Toggle(t("Spanish help", "Ayuda en español"), st().es, (v) => { put("es")(v); ctx.redraw(); }, { icon: "translate", hue: 4, sub: t("A small line in Spanish under the English", "Una línea en español debajo del inglés") }));
  if (lang) {
    const c = await app.content.load(app.side); if (ctx.signal.aborted) return;
    const now = app.P().level || 1, to = async (l) => {
      if (l === now || !await ask(t(`Start from ${CODE[l - 1]}?`, `¿Empezar desde ${CODE[l - 1]}?`), { yes: t("Yes, change it", "Sí, cambiar"), text: t("New material will come from this level. What you learned stays.", "Lo nuevo será de este nivel. Lo que aprendiste se queda.") })) return;
      ALL_SKILLS.forEach((k) => { app.P().skills[k].ptr = firstIdx(c, k, l); });
      app.P().level = l; app.save(); app.toast(t(`New lessons start at ${CODE[l - 1]} now`, `Lo nuevo empieza ahora en ${CODE[l - 1]}`)); ctx.redraw();
    };
    add(box, block(t("How far you are", "Hasta dónde vas"), el("div.rows", SKILLS.map((k) => { const x = app.levelNow(k); return x && Row({ icon: k, hue: SKILLS.indexOf(k) + 1, title: t(...LESSON[k]), sub: `${x.learned} of ${x.of} learned${x.strong ? `, ${x.strong} strong` : ""}`, end: el("b", x.level) }); }))),
      block(t("New lessons start from", "Las lecciones nuevas empiezan en"), List(CODE.slice(0, app.side === "es" ? 4 : 3).map((x, i) => Row({ text: x, hue: [3, 2, 5, 6][i], title: LEVELS[i], end: i + 1 === now ? Icon("check") : null, onTap: () => to(i + 1), "aria-current": i + 1 === now ? "true" : null }))),
      app.hasScreen("levelcheck") && el("div.acts", Button(t("Check my level", "Ver mi nivel"), () => app.go("levelcheck", {}), { kind: "soft", icon: "level" }))));
  }
  add(box, Toggle(t("Bigger tiles on the boards", "Fichas más grandes en los tableros"), !!app.S.next.bigTiles, (v) => { app.S.next.bigTiles = v; app.save(); }, { icon: "boards", hue: 2, sub: t("The board scrolls instead of fitting the screen", "El tablero se desliza en vez de caber en la pantalla") }), ...settingsFor("learning"));
}

/* ---------- sound and voice ---------- */
export async function sound(box, { ctx }) {
  const { music, volume, refresh } = await import("../learn/player/sound.js"); if (ctx.signal.aborted) return;
  const T = (k, en, es, icon, hue, sub) => Toggle(t(en, es), st()[k] !== false, (v) => { put(k)(v); refresh(); }, { icon, hue, sub }), station = app.S.life?.sound?.station;
  add(box, el("div.rows", T("sound", "Sounds", "Sonidos", "sound", 5), T("answerSounds", "Answer sounds", "Sonidos al responder", "check", 3, t("Two notes when you are right", "Dos notas cuando aciertas")), T("gameMusic", "Game music", "Música del juego", "music", 2, t("A quiet beat while you play", "Un ritmo suave mientras juegas")), navigator.vibrate && Toggle(t("Buzz on answers", "Vibrar al responder"), st().buzz !== false, (v) => { put("buzz")(v); if (v) navigator.vibrate(20); }, { icon: "buzz", hue: 6 })),
    block(t("Music", "Música"), Slider(t("Music volume", "Volumen de la música"), volume(), volume),
      Field(t("Island radio", "Radio de la isla"), { value: station || "auto", options: [["auto", "The island's own band"], ...music.stations().map((s) => [s.id, app.side === "es" ? s.es : s.name]), ["off", "Off"]], onChange: (v) => (v === "auto" ? music.auto() : v === "off" ? music.stop() : music.play(v)) })), ...settingsFor("sound"));
  if (app.side === "geo") return;
  if (!canSpeak) return void add(box, block(t("Voice", "Voz"), el("p", words(t("This browser can't read text aloud. Try Chrome, Safari or Edge.", "Este navegador no puede leer en voz alta. Prueba Chrome, Safari o Edge.")))));
  const es = app.side === "es", hello = es ? "¡Hola! Vamos a aprender un poquito cada día." : "Hi! Let's learn a little every day.";
  const who = el("div"), draw = () => {
    const all = rankedVoices(), now = voice();
    who.replaceChildren(Field(t("Who reads to you", "Quién te lee"), { value: now?.name || "", options: all.length ? all.map((v, i) => [v.name, `${i < 3 && voiceScore(v) > 0 ? "★ " : ""}${v.name.replace(/^(Microsoft|Google) /, "")}`]) : [["", "The phone's own voice"]], onChange: (v) => { put(voiceKey())(v); say(hello); } }));
  };
  draw(); speechSynthesis.addEventListener?.("voiceschanged", draw, { once: true });
  add(box, block(t("Voice", "Voz"), who, el("div", el("p.lead", words(t("Speed", "Velocidad"))), Pick([{ id: 0.85, title: "Slower" }, { id: 1, title: "Normal" }, { id: 1.1, title: "Faster" }], st().rate || 1, (v) => { put("rate")(v); say(hello); }, { label: "Speed" })),
    el("div.acts", Button(t("Listen", "Escuchar"), () => say(hello), { kind: "soft", icon: "play" })),
    tips("Get a better voice, free", ...(es ? ["<b>iPhone:</b> Settings, Accessibility, Spoken Content, Voices, Spanish. Download Paulina (Mexico), then open this page again.", "<b>Android:</b> Settings, search “Text-to-speech”, Google engine, Install voice data, Spanish (Mexico).", "<b>Computer:</b> Microsoft Edge has Dalia and Jorge, very natural voices from Mexico."]
      : ["<b>iPhone:</b> Settings, Accessibility, Spoken Content, Voices, English. Download Ava or Zoe (Premium), then open this page again.", "<b>Android:</b> Settings, search “Text-to-speech”, Google engine, Install voice data, English (US).", "<b>Computer:</b> Microsoft Edge has very natural “Online” voices.", 'The word boards use a recorded voice by <a href="https://elevenlabs.io" target="_blank" rel="noopener">elevenlabs.io</a>.']))));
}

/* ---------- reminders ---------- */
export function ics(times, side, url = "", now = new Date()) {
  const p = pad, stamp = `${now.getUTCFullYear()}${p(now.getUTCMonth() + 1)}${p(now.getUTCDate())}T${p(now.getUTCHours())}${p(now.getUTCMinutes())}${p(now.getUTCSeconds())}Z`, day = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}`;
  const what = { en: "2 minutes of English", geo: "flags and presidents", es: "2 minutes of Spanish" }[side] || "2 minutes";
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Poco a Poco//EN", "CALSCALE:GREGORIAN", ...times.filter(Boolean).flatMap((x, i) => {
    const [h, m] = x.split(":").map(Number), e = new Date(2000, 0, 1, h, m + 10);
    return ["BEGIN:VEVENT", `UID:pocoapoco-${i}-${x.replace(":", "")}@pocoapoco`, `DTSTAMP:${stamp}`, `DTSTART:${day}T${p(h)}${p(m)}00`, `DTEND:${day}T${p(e.getHours())}${p(e.getMinutes())}00`, "RRULE:FREQ=DAILY", `SUMMARY:Poco a Poco: ${what}`, `DESCRIPTION:Practice time!${url ? " " + url : ""}`, ...(url ? [`URL:${url}`] : []), "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", "DESCRIPTION:Practice time!", "END:VALARM", "END:VEVENT"];
  }), "END:VCALENDAR"].join("\r\n");
}
export const download = (name, type, text) => { const a = el("a", { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
export function reminders(box, { ctx }) {
  const push = el("div.block"), when = el("p.dim"), hours = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, pad(a + i) + ":00"]);
  const change = (k) => (v) => {
    st()[k] = +v; st().times = hoursEvery(st().every, st().from, st().to); app.save(); say2();
    if (!app.cloud?.readOnly && app.cloud?.user?.()) app.cloud.api().then((c) => c.push.update(st().times)).catch(() => app.toast(t("The new times will be sent when you're online.", "Los nuevos horarios se enviarán con conexión.")));
  };
  const say2 = () => { when.replaceChildren(words(t(`At ${st().times.join(", ")}. Nothing while you sleep.`, `A las ${st().times.join(", ")}. Nada mientras duermes.`))); };
  say2();
  add(box, push, block(t("Remind me every", "Recordarme cada"), Pick([2, 3, 4].map((n) => ({ id: n, title: `${n} hours` })), st().every || 3, change("every"), { label: "Remind me every" }),
    el("div.two", Field(t("From", "Desde"), { value: st().from || 9, options: hours(5, 12), onChange: change("from") }), Field(t("Until", "Hasta"), { value: st().to || 21, options: hours(18, 23), onChange: change("to") })), when),
  block(t("In your calendar", "En tu calendario"), el("p", words(t("Adds each time to your phone's calendar, with an alarm.", "Pone cada hora en el calendario de tu teléfono, con alarma."))),
    el("div.acts", Button(t("Get the calendar file", "Bajar el archivo"), () => { download("poco-a-poco-reminders.ics", "text/calendar", ics(st().times, app.side, location.href.split("#")[0])); put("remindersSet")(true); app.toast(t("Open the file to add the reminders", "Abre el archivo para poner los recordatorios")); }, { kind: "soft", icon: "calendar" }))),
  tips(words(t("Put the game on your home screen", "Pon el juego en tu pantalla de inicio")), "<b>iPhone:</b> open this page in Safari, Share, Add to Home Screen.", "<b>Android:</b> in Chrome, the menu ⋮, Install app."));
  drawPush();
  async function drawPush() {
    const c = app.cloud, say = (...x) => { if (!ctx.signal.aborted) push.replaceChildren(el("h3", words(t("Notifications", "Notificaciones"))), ...x); };
    if (!c?.on) return void push.replaceChildren();
    if (c.readOnly) return say(el("p", words(t("Not in the preview. The old game keeps sending yours.", "No en la vista previa. El juego anterior sigue mandando los tuyos."))));
    if (!c.user?.()) return say(el("p", words(t("Sign in to get them on this phone.", "Entra a tu cuenta para recibirlas en este teléfono."))), el("div.acts", Button(t("Sign in", "Entrar"), () => app.go("me", { tab: "account" }), { kind: "soft", icon: "cloud" })));
    try {
      const api = await c.api();
      if (!api.push.supported()) return say(el("p", /iPhone|iPad/.test(navigator.userAgent) ? words(t("Add the game to your home screen and open it from there to get notifications.", "Agrega el juego a tu pantalla de inicio y ábrelo desde ahí.")) : words(t("This browser can't receive notifications. Try Chrome.", "Este navegador no recibe notificaciones. Prueba Chrome."))));
      const run = (fn) => async () => { try { await fn(); } catch (e) { app.toast(e.readOnly ? "Not in the preview" : e.message || "That didn't work"); } await drawPush(); };
      if (await api.push.isOn()) say(el("p", words(t("On for this phone, at the times below.", "Activas en este teléfono, a las horas de abajo."))), el("div.acts", Button(t("Send a test", "Mandar una prueba"), run(async () => app.toast(await api.push.test() ? t("Test sent", "Prueba enviada") : t("Couldn't send. Turn them off and on again.", "No se pudo enviar. Apágalas y vuelve a activarlas."))), { kind: "soft" }), Button(t("Turn off", "Apagar"), run(() => api.push.disable()), { kind: "quiet" })));
      else say(Button(t("Turn on notifications", "Activar notificaciones"), run(async () => { await api.push.enable(st().times); put("remindersSet")(true); }), { icon: "bell" }));
    } catch (e) { say(el("p", words(t("Couldn't reach your account. Try again with a connection.", "No pudimos llegar a tu cuenta. Intenta con conexión.")))); }
  }
}

/* ---------- backup and more ---------- */
/* Two different things with two different names: this device forgets, or the account starts from zero. */
function startOver() {
  const c = app.cloud, account = !!c.user() && !c.readOnly, all = `${Object.values(SIDES).join(", ")} and the island`, todo = "Todo tu progreso y la isla";
  const device = async () => {
    if (!await ask(t("Erase this device?", "¿Borrar este dispositivo?"), { yes: t("Erase it", "Borrar"), no: t("Keep it", "No, dejarlo"), danger: true, text: account ? t(`Your progress${copies.list().length ? " and the older copies kept here are" : " is"} removed from this device and you are signed out. ${copies.list().length ? "Your account keeps your progress, not the older copies." : "It stays in your account."} Sign in again to have it back.`, copies.list().length ? "Se borran tu progreso y las copias anteriores de este dispositivo. Tu cuenta guarda tu progreso, no las copias." : "Se borra de este dispositivo y sales de tu cuenta. Ahí sigue guardado: entra otra vez para recuperarlo.") : t("All your progress is gone for good. There is no other copy: make a backup first if you’re not sure.", "Todo tu progreso se borra para siempre. No hay otra copia: haz una primero si tienes dudas.") })) return;
    try { await c.eraseDevice(); } catch (e) {
      if (!e.unsaved) return app.toast(e.message);
      if (await ask(t("Erase it anyway?", "¿Borrar de todos modos?"), { yes: t("Erase it", "Borrar"), no: t("Keep it", "No, dejarlo"), danger: true, text: t("Your last progress hasn’t reached your account yet, and it would be lost. With a connection it takes a moment.", "Lo último que hiciste no ha llegado a tu cuenta y se perdería. Con conexión tarda un momento.") })) await c.eraseDevice({ force: true });
    }
    app.emit("me");
  };
  const zero = async () => {
    if (!await ask(t("Start your account over?", "¿Empezar tu cuenta de cero?"), { yes: t("Start over", "Empezar de cero"), no: t("Keep it", "No, dejarla"), danger: true, text: t("Your progress starts from zero on every device you use. A copy of what you have now stays on this device, under Your other progress.", "Tu progreso empieza de cero en todos tus dispositivos. Una copia de lo que tienes se queda aquí, en Tu otro progreso.") })) return;
    try { await c.eraseAccount(); app.emit("me"); } catch (e) { app.toast(e.message); }
  };
  return [block(t("Erase this device", "Borrar este dispositivo"), el("p", words(account ? t(`Removes ${all} from this device and signs you out. Your account keeps everything.`, `${todo} se borran de este dispositivo y sales de tu cuenta. Tu cuenta lo guarda todo.`) : t(`Erases ${all}. They are only on this device.`, `${todo} se borran. Solo están en este dispositivo.`))), el("div.acts", Button(t("Erase this device", "Borrar este dispositivo"), device, { kind: "quiet", icon: "trash", id: "erase-device" }))),
    account && block(t("Start your account over", "Empezar tu cuenta de cero"), el("p", words(t(`Puts ${all} back to zero in your account, so on all your devices.`, `${todo} empiezan de cero en tu cuenta, o sea en todos tus dispositivos.`))), el("div.acts", Button(t("Start over", "Empezar de cero"), zero, { kind: "quiet", icon: "refresh", id: "erase-account" })))];
}
export function more(box) {
  const paste = Field(t("Load a backup", "Cargar una copia"), { area: true, placeholder: "Paste it here", rows: 3, hint: t("Paste the text of your backup.", "Pega aquí el texto de tu copia.") });
  const load = async () => {
    let o = null; try { o = JSON.parse(paste.input.value); } catch (e) { /* not one */ }
    if (!isSave(o)) { paste.input.classList.add("wrong"); return app.toast(t("That isn't a backup.", "Eso no es una copia.")); }
    if (!await ask(t("Load this backup?", "¿Cargar esta copia?"), { yes: t("Load it", "Cargar"), text: t(`It takes the place of your progress here${app.cloud.user() && !app.cloud.readOnly ? " and in your account" : ""}. What you have now is kept under Your other progress.`, `Toma el lugar de tu progreso aquí${app.cloud.user() && !app.cloud.readOnly ? " y en tu cuenta" : ""}. Lo que tienes ahora queda en Tu otro progreso.`) })) return;
    if (!app.cloud.useCopy(o)) return app.toast(t("There is no room on this device to keep what you have now. Copy your backup first, then free some space.", "No hay espacio para guardar lo que tienes. Copia tu progreso y libera espacio."));
    app.toast(t("Progress loaded", "Progreso cargado")); app.reset("home");
  };
  const copy = async () => { const j = JSON.stringify(app.S); try { await navigator.clipboard.writeText(j); app.toast(t("Copied. Paste it somewhere safe.", "Copiada. Pégala en un lugar seguro.")); } catch (e) { download("poco-a-poco-backup.json", "application/json", j); } };
  add(box, el("div.rows", Toggle(t("Weather on the islands", "Clima en las islas"), st().weather !== false, put("weather"), { icon: "weather", hue: 4 })), ...settingsFor("more"),
    app.PREVIEW ? block(t("Preview", "Vista previa"), el("p", words(t("You are playing on a copy. Take a fresh one from the old game if you like; what you did here is thrown away.", "Juegas con una copia. Puedes tomar una nueva del juego anterior; lo que hiciste aquí se borra."))), el("div.acts", Button(t("Copy my progress again", "Copiar mi progreso otra vez"), async () => { if (await ask(t("Copy it again?", "¿Copiar otra vez?"), { yes: t("Copy", "Copiar"), text: t("What you did in this preview will be gone.", "Lo que hiciste en esta vista previa se borra.") })) { copyReal(true); location.reload(); } }, { kind: "soft", icon: "refresh" }))) : null,
    block(t("Backup", "Copia de seguridad"), el("p", words(t("A copy of everything you've learned and earned, as text.", "Una copia de todo lo que aprendiste y ganaste, en texto."))), el("div.acts", Button(t("Copy my backup", "Copiar"), copy, { kind: "soft", icon: "copy" })), paste, el("div.acts", Button(t("Load it", "Cargarla"), load, { kind: "soft" }))),
    !!app.S.next.aside?.length && block(t("Kept aside", "Guardado aparte"), el("p", words(t(`${app.S.next.aside.length === 1 ? "One part" : app.S.next.aside.length + " parts"} of your progress couldn't be read. Nothing was thrown away: it is kept in your backup, and it comes back by itself if a newer version knows it.`, "Una parte de tu progreso no se pudo leer. No se borró nada: está en tu copia y puede volver con una versión nueva.")))),
    !!copies.list().length && block(t("Your other progress", "Tu otro progreso"), el("p", words(copies.list().length === 1 ? t("One older copy is kept on this device.", "Hay una copia anterior en este dispositivo.") : t(`${copies.list().length} older copies are kept on this device.`, `Hay ${copies.list().length} copias anteriores en este dispositivo.`))), el("div.acts", Button(copies.list().length === 1 ? t("See it", "Verla") : t("See them", "Verlas"), () => app.go("copies"), { kind: "soft", icon: "clock", id: "other-progress" }))),
    ...startOver(),
    el("p.small.dim", `Version ${app.VERSION}`));
}
