/* The panes of Me that change settings. S.settings keeps v90's fields: name, es, sound, buzz, answerSounds, voice, voiceEs, rate, every,
   from, to, times, remindersSet, weather, gameMusic. The music volume and the station are in S.life.sound. */
import app from "../core/app.js";
import { ALL_SKILLS, SIDES, firstIdx, hoursEvery, isSave, replace, copyReal, storeSide } from "../core/state.js";
import { SKILLS, LESSON } from "../core/progress.js";
import { rankedVoices, voice, voiceKey, voiceScore, say, canSpeak } from "../core/speech.js";
import { pad } from "../core/dates.js";
import { el, ask, Button, Field, Icon, List, Pick, Row, Slider, Toggle, words } from "../ui/index.js";
import { Figure } from "../ui/figures.js";
import { settingsFor } from "./more.js";

const t = app.t, st = () => app.S.settings, put = (k) => (v) => { st()[k] = v; app.save(); };
const block = (title, ...kids) => el("section.block", title && el("h3", words(title)), ...kids);
const tips = (title, ...ps) => el("details", el("summary", Icon("next"), title), ...ps.map((p) => el("p.small", { html: p })));

/* ---------- name and character ---------- */
export function you(box) {
  const name = Field(t("Your name", "Tu nombre"), { value: st().name, maxlength: 24, autocomplete: "given-name", onChange: (v) => { put("name")(v.trim()); app.emit("me", app.me); } });
  const chars = el("div.me-chars", { role: "group", "aria-label": "Your character" }, [["girl", "Girl", "Niña"], ["boy", "Boy", "Niño"]].map(([k, en, es]) => el("button.press.me-char", { type: "button", "aria-pressed": String(app.me === k), onclick: (e) => { app.setMe(k); chars.childNodes.forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); } }, Figure(k), el("span", words(t(en, es))))));
  box.append(name, block(t("Your character", "Tu personaje"), chars));
}

/* ---------- learning ---------- */
const LEVELS = ["Beginner", "Elementary", "Intermediate", "Upper intermediate"], CODE = ["A1", "A2", "B1", "B2"];
export async function learning(box, { ctx }) {
  const lang = app.side !== "geo";
  if (app.side === "en") box.append(Toggle(t("Spanish help", "Ayuda en español"), st().es, (v) => { put("es")(v); ctx.redraw(); }, { icon: "translate", hue: 4, sub: "A small line in Spanish under the English" }));
  if (lang) {
    const c = await app.content.load(app.side); if (ctx.signal.aborted) return;
    const now = app.P().level || 1, to = async (l) => {
      if (l === now || !await ask(t(`Start from ${CODE[l - 1]}?`, `¿Empezar desde ${CODE[l - 1]}?`), { yes: t("Yes, change it", "Sí, cambiar"), text: "New material will come from this level. What you learned stays." })) return;
      ALL_SKILLS.forEach((k) => { app.P().skills[k].ptr = firstIdx(c, k, l); });
      app.P().level = l; app.save(); app.toast(`New lessons start at ${CODE[l - 1]} now`); ctx.redraw();
    };
    box.append(block(t("How far you are", "Hasta dónde vas"), el("div.rows", SKILLS.map((k) => { const x = app.levelNow(k); return x && Row({ icon: k, hue: SKILLS.indexOf(k) + 1, title: t(...LESSON[k]), sub: `${x.learned} of ${x.of} learned${x.strong ? `, ${x.strong} strong` : ""}`, end: el("b", x.level) }); }))),
      block(t("New lessons start from", "Las lecciones nuevas empiezan en"), List(CODE.slice(0, app.side === "es" ? 4 : 3).map((x, i) => Row({ text: x, hue: [3, 2, 5, 6][i], title: LEVELS[i], end: i + 1 === now ? Icon("check") : null, onTap: () => to(i + 1), "aria-current": i + 1 === now ? "true" : null }))),
      app.hasScreen("levelcheck") && el("div.acts", Button(t("Check my level", "Ver mi nivel"), () => app.go("levelcheck", {}), { kind: "soft", icon: "level" }))));
  }
  box.append(Toggle(t("Bigger tiles on the boards", "Fichas más grandes en los tableros"), !!app.S.next.bigTiles, (v) => { app.S.next.bigTiles = v; app.save(); }, { icon: "boards", hue: 2, sub: "The board scrolls instead of fitting the screen" }), ...settingsFor("learning"));
}

/* ---------- sound and voice ---------- */
export async function sound(box, { ctx }) {
  const { music, volume, refresh } = await import("../learn/player/sound.js"); if (ctx.signal.aborted) return;
  const T = (k, en, es, icon, hue, sub) => Toggle(t(en, es), st()[k] !== false, (v) => { put(k)(v); refresh(); }, { icon, hue, sub }), station = app.S.life?.sound?.station;
  box.append(el("div.rows", T("sound", "Sounds", "Sonidos", "sound", 5), T("answerSounds", "Answer sounds", "Sonidos al responder", "check", 3, "Two notes when you are right"), T("gameMusic", "Game music", "Música del juego", "music", 2, "A quiet beat while you play"), navigator.vibrate && Toggle(t("Buzz on answers", "Vibrar al responder"), st().buzz !== false, (v) => { put("buzz")(v); if (v) navigator.vibrate(20); }, { icon: "buzz", hue: 6 })),
    block(t("Music", "Música"), Slider(t("Music volume", "Volumen de la música"), volume(), volume),
      Field(t("Island radio", "Radio de la isla"), { value: station || "auto", options: [["auto", "The island's own band"], ...music.stations().map((s) => [s.id, app.side === "es" ? s.es : s.name]), ["off", "Off"]], onChange: (v) => (v === "auto" ? music.auto() : v === "off" ? music.stop() : music.play(v)) })), ...settingsFor("sound"));
  if (app.side === "geo") return;
  if (!canSpeak) return void box.append(block(t("Voice", "Voz"), el("p", "This browser can't read text aloud. Try Chrome, Safari or Edge.")));
  const es = app.side === "es", hello = es ? "¡Hola! Vamos a aprender un poquito cada día." : "Hi! Let's learn a little every day.";
  const who = el("div"), draw = () => {
    const all = rankedVoices(), now = voice();
    who.replaceChildren(Field(t("Who reads to you", "Quién te lee"), { value: now?.name || "", options: all.length ? all.map((v, i) => [v.name, `${i < 3 && voiceScore(v) > 0 ? "★ " : ""}${v.name.replace(/^(Microsoft|Google) /, "")}`]) : [["", "The phone's own voice"]], onChange: (v) => { put(voiceKey())(v); say(hello); } }));
  };
  draw(); speechSynthesis.addEventListener?.("voiceschanged", draw, { once: true });
  box.append(block(t("Voice", "Voz"), who, el("div", el("p.lead", words(t("Speed", "Velocidad"))), Pick([{ id: 0.85, title: "Slower" }, { id: 1, title: "Normal" }, { id: 1.1, title: "Faster" }], st().rate || 1, (v) => { put("rate")(v); say(hello); }, { label: "Speed" })),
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
  const say2 = () => { when.textContent = `At ${st().times.join(", ")}. Nothing while you sleep.`; };
  say2();
  box.append(push, block(t("Remind me every", "Recordarme cada"), Pick([2, 3, 4].map((n) => ({ id: n, title: `${n} hours` })), st().every || 3, change("every"), { label: "Remind me every" }),
    el("div.two", Field(t("From", "Desde"), { value: st().from || 9, options: hours(5, 12), onChange: change("from") }), Field(t("Until", "Hasta"), { value: st().to || 21, options: hours(18, 23), onChange: change("to") })), when),
  block(t("In your calendar", "En tu calendario"), el("p", "Adds each time to your phone's calendar, with an alarm."),
    el("div.acts", Button(t("Get the calendar file", "Bajar el archivo"), () => { download("poco-a-poco-reminders.ics", "text/calendar", ics(st().times, app.side, location.href.split("#")[0])); put("remindersSet")(true); app.toast("Open the file to add the reminders"); }, { kind: "soft", icon: "calendar" }))),
  tips("Put the game on your home screen", "<b>iPhone:</b> open this page in Safari, Share, Add to Home Screen.", "<b>Android:</b> in Chrome, the menu ⋮, Install app."));
  drawPush();
  async function drawPush() {
    const c = app.cloud, say = (...x) => { if (!ctx.signal.aborted) push.replaceChildren(el("h3", words(t("Notifications", "Notificaciones"))), ...x); };
    if (!c?.on) return void push.replaceChildren();
    if (c.readOnly) return say(el("p", "Not in the preview. The old game keeps sending yours."));
    if (!c.user?.()) return say(el("p", "Sign in to get them on this phone."), el("div.acts", Button(t("Sign in", "Entrar"), () => app.go("me", { tab: "account" }), { kind: "soft", icon: "cloud" })));
    try {
      const api = await c.api();
      if (!api.push.supported()) return say(el("p", /iPhone|iPad/.test(navigator.userAgent) ? words(t("Add the game to your home screen and open it from there to get notifications.", "Agrega el juego a tu pantalla de inicio y ábrelo desde ahí.")) : "This browser can't receive notifications. Try Chrome."));
      const run = (fn) => async () => { try { await fn(); } catch (e) { app.toast(e.readOnly ? "Not in the preview" : e.message || "That didn't work"); } await drawPush(); };
      if (await api.push.isOn()) say(el("p", "On for this phone, at the times below."), el("div.acts", Button(t("Send a test", "Mandar una prueba"), run(async () => app.toast(await api.push.test() ? "Test sent" : "Couldn't send. Turn them off and on again.")), { kind: "soft" }), Button(t("Turn off", "Apagar"), run(() => api.push.disable()), { kind: "quiet" })));
      else say(Button(t("Turn on notifications", "Activar notificaciones"), run(async () => { await api.push.enable(st().times); put("remindersSet")(true); }), { icon: "bell" }));
    } catch (e) { say(el("p", "Couldn't reach your account. Try again with a connection.")); }
  }
}

/* ---------- backup and more ---------- */
export function more(box) {
  const paste = Field(t("Load a backup", "Cargar una copia"), { area: true, placeholder: "Paste it here", rows: 3 });
  const load = async () => {
    let o = null; try { o = JSON.parse(paste.input.value); } catch (e) { /* not one */ }
    if (!isSave(o)) { paste.input.classList.add("wrong"); return app.toast(t("That isn't a backup.", "Eso no es una copia.")); }
    if (!await ask(t("Load this backup?", "¿Cargar esta copia?"), { yes: t("Load it", "Cargar"), text: "It takes the place of the progress on this device." })) return;
    replace(o); app.toast("Progress loaded"); app.reset("home");
  };
  const copy = async () => { const j = JSON.stringify(app.S); try { await navigator.clipboard.writeText(j); app.toast(t("Copied. Paste it somewhere safe.", "Copiada. Pégala en un lugar seguro.")); } catch (e) { download("poco-a-poco-backup.json", "application/json", j); } };
  box.append(el("div.rows", Toggle(t("Weather on the islands", "Clima en las islas"), st().weather !== false, put("weather"), { icon: "weather", hue: 4 })), ...settingsFor("more"),
    app.PREVIEW && block("Preview", el("p", "You are playing on a copy. Take a fresh one from the old game if you like; what you did here is thrown away."), el("div.acts", Button("Copy my progress again", async () => { if (await ask("Copy it again?", { yes: "Copy", text: "What you did in this preview will be gone." })) { copyReal(true); location.reload(); } }, { kind: "soft", icon: "refresh" }))),
    block(t("Backup", "Copia de seguridad"), el("p", "A copy of everything you've learned and earned, as text."), el("div.acts", Button(t("Copy my backup", "Copiar"), copy, { kind: "soft", icon: "copy" })), paste, el("div.acts", Button(t("Load it", "Cargarla"), load, { kind: "soft" }))),
    app.S.next.aside?.length && block("Kept aside", el("p", `${app.S.next.aside.length === 1 ? "One part" : app.S.next.aside.length + " parts"} of your progress couldn't be read. Nothing was thrown away: it is kept in your backup, and it comes back by itself if a newer version knows it.`)),
    block(t("Start over", "Empezar de cero"), el("p", `Erases ${Object.values(SIDES).join(", ")} and the island on this device.`), el("div.acts", Button(t("Erase everything", "Borrar todo"), async () => {
      if (!await ask(t("Erase everything?", "¿Borrar todo?"), { yes: t("Erase it all", "Borrar todo"), no: t("Keep it", "No, dejarlo"), danger: true, text: "This can't be undone. Make a backup first if you're not sure." })) return;
      replace(null); storeSide(null); app.emit("me"); app.reset("welcome");
    }, { kind: "quiet", icon: "trash" }))),
    el("p.small.dim", `Version ${app.VERSION}`));
}
