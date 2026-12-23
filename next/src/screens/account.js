/* Signing in, making an account, a forgotten password, signing out. One job a screen.
   Everything goes through app.cloud (core/cloud.js): on, user(), status, readOnly, signIn, signUp, recover, setPassword, signOut. */
import app from "../core/app.js";
import { el, ask, Button, Field, Icon, words } from "../ui/index.js";
import { cloudLine } from "./me.js";

const t = app.t, LAST = "pocoapoco.email";
/* Plain words for what the server says. */
export function trouble(e) {
  const m = String((e && e.message) || "");
  if (e?.readOnly) return t("The preview can't make or change accounts. Sign in with one you have, or use the old game.", "La vista previa no puede crear ni cambiar cuentas. Entra con una que ya tengas.");
  if (/invalid login/i.test(m)) return t("Wrong email or password. Try again, or ask for a new password.", "Correo o contraseña incorrectos. Intenta otra vez o pide otra contraseña.");
  if (/already (registered|been registered|exists)/i.test(m)) return t("This email already has an account. Sign in instead.", "Este correo ya tiene cuenta. Mejor entra.");
  if (/check your email/i.test(m)) return t("Almost done: open the email we sent you, then sign in.", "Ya casi: abre el correo que te mandamos y luego entra.");
  if (/rate limit|too many|seconds/i.test(m)) return t("Too many tries. Wait a minute and try again.", "Demasiados intentos. Espera un minuto.");
  if (/fetch|network|failed/i.test(m)) return t("No connection. Try again when you're online.", "Sin conexión. Intenta cuando tengas internet.");
  if (/password/i.test(m)) return t("That password won't work. Use at least 6 characters.", "Esa contraseña no sirve. Usa al menos 6 caracteres.");
  return m || t("Something went wrong. Try again.", "Algo salió mal. Intenta otra vez.");
}
const FORMS = {
  up: { title: ["Keep your progress", "Guarda tu progreso"], text: ["An account saves it and brings it to any phone.", "Una cuenta lo guarda y lo lleva a cualquier teléfono."], go: ["Create my account", "Crear mi cuenta"], pw: "new-password" },
  in: { title: ["Welcome back", "Hola de nuevo"], text: ["Sign in with the email and password you used before.", "Entra con el correo y la contraseña de antes."], go: ["Sign in", "Entrar"], pw: "current-password" },
  forgot: { title: ["Forgot your password?", "¿Olvidaste tu contraseña?"], text: ["We'll email you a link to choose a new one.", "Te mandamos un enlace para elegir otra."], go: ["Send me the link", "Mándame el enlace"] }
};
export function account(box, { params, title, ctx }) {
  const c = app.cloud || {};
  if (c.user?.()) return signedIn(box, ctx);
  if (!c.on) return void box.append(el("p", words(t("Accounts aren't available here. Your progress is safe on this device.", "Aquí no hay cuentas. Tu progreso está seguro en este dispositivo."))));
  const form = (mode) => {
    const F = FORMS[mode], last = localStorage.getItem(LAST) || "";
    if (title) title.replaceChildren(words(t(...F.title)));
    const mail = Field(t("Email", "Correo"), { type: "email", value: box.querySelector("input[type=email]")?.value || last, autocomplete: "email", inputmode: "email", autocapitalize: "off", spellcheck: "false", placeholder: "name@example.com", id: "email" });
    const pw = F.pw && Field(t("Password", "Contraseña"), { type: "password", autocomplete: F.pw, placeholder: mode === "up" ? "6 characters or more" : "", id: "password", hint: mode === "up" ? t("You'll use it to sign in on another phone.", "La usarás para entrar en otro teléfono.") : null });
    const msg = el("p.me-msg", { role: "status" }), say = (x, tone = "bad") => { msg.className = "me-msg " + tone; msg.replaceChildren(words(x)); };
    const send = async () => {
      const email = mail.input.value.trim().toLowerCase(), pass = pw ? pw.input.value : "";
      if (!/^\S+@\S+\.\S+$/.test(email)) { mail.input.focus(); return say(t("Type your email, like name@example.com.", "Escribe tu correo, por ejemplo nombre@example.com.")); }
      if (pw && pass.length < 6) { pw.input.focus(); return say(t("The password needs at least 6 characters.", "La contraseña necesita al menos 6 caracteres.")); }
      localStorage.setItem(LAST, email);
      go.classList.add("busy");
      try {
        if (mode === "forgot") { await c.recover(email); return say(t("Done! Look in your email for the link.", "¡Listo! Busca el enlace en tu correo."), "good"); }
        if (mode === "in") await c.signIn(email, pass);
        else try { await c.signUp(email, pass); } catch (e) { if (!/already/i.test(e.message || "")) throw e; await c.signIn(email, pass); } // it existed and the password is right
        app.toast(mode === "up" ? t("Your account is ready", "Tu cuenta está lista") : t("Welcome back!", "¡Hola de nuevo!"), { icon: "check" });
        if (!ctx.signal.aborted) await app.reset(app.isNew ? "welcome" : "home");
      } catch (e) { say(trouble(e)); } finally { go.classList.remove("busy"); }
    };
    const go = Button(t(...F.go), null, { wide: true, type: "submit", id: "send" });
    const link = (en, es, to) => Button(t(en, es), () => form(to), { kind: "quiet", id: "to-" + to });
    box.replaceChildren(el("form.block", { novalidate: true, onsubmit: (e) => { e.preventDefault(); if (!go.classList.contains("busy")) send(); } }, el("p", words(t(...F.text))), mail, pw, msg, go),
      el("div.acts", mode === "up" ? link("I have an account", "Ya tengo cuenta", "in") : mode === "in" ? [link("New password", "Otra contraseña", "forgot"), link("I'm new here", app.gx("Soy nuev{o|a}"), "up")] : link("Back to sign in", "Volver a entrar", "in")));
  };
  form(params.mode || (localStorage.getItem(LAST) || c.readOnly ? "in" : "up"));
}
function signedIn(box, ctx) {
  const c = app.cloud, line = el("p");
  const draw = () => { if (c.user()) line.replaceChildren(Icon(c.status === "waiting" ? "clock" : "check"), el("span", words(cloudLine()))); };
  draw(); ctx.on("cloud", draw);
  box.append(el("div.block", el("p.lead", c.user().email || "Signed in"), line), el("div.acts", Button(t("Sign out", "Salir"), async () => {
    if (!await ask(t("Sign out?", "¿Salir?"), { yes: t("Sign out", "Salir"), no: t("Stay", "Quedarme"), text: t("This clears the progress on this device. It stays safe in your account.", "Se borra el progreso de este dispositivo. En tu cuenta sigue seguro.") })) return;
    try { await c.signOut(); } catch (e) {
      if (!e.unsaved) return app.toast(e.message);
      if (await ask(t("Sign out anyway?", "¿Salir de todos modos?"), { yes: t("Sign out", "Salir"), no: t("Stay", "Quedarme"), danger: true, text: t("Your last progress hasn't reached your account yet. With a connection it takes a moment. If you sign out now, a copy waits on this device until you sign in here again.", "Lo último que hiciste no ha llegado a tu cuenta. Con conexión tarda un momento. Si sales ahora, una copia te espera en este dispositivo.") })) await c.signOut({ force: true }).catch((x) => app.toast(x.full ? t("This device is full, so there's no room to keep your last progress. You're still signed in. Free some space or find a connection, then sign out.", "Este dispositivo está lleno y no cabe la copia. Sigues dentro. Haz espacio o busca conexión.") : x.message, x.full ? { ms: 12000 } : undefined));
    }
  }, { kind: "soft", icon: "leave" })));
}
/* Answers she reported as right ("I was right"), looked at since the last time. */
export function reports(box) {
  const list = app.cloud?.reviews || [];
  if (!list.length) return void box.append(el("p", words(t("Nothing new. When you report an answer, what was decided appears here.", "Nada nuevo. Cuando reportes una respuesta, aquí verás qué se decidió."))));
  box.append(el("ul.block", list.map((r) => {
    const yes = /^approved/.test(r.verdict || ""), why = (r.verdict || "").split(":").slice(1).join(":").trim();
    return el("li.card", { class: yes ? "good" : "" }, el("b", words(yes ? t("You were right", "Tenías razón") : t("Not this time", "Esta vez no"))), el("p", `“${r.answer}”`), el("p.small", `The answer was “${r.expected}”`), why && el("p.small", why));
  })));
  app.cloud.seen?.();
}
/* Opened by the link in the "new password" email. */
export function password(box, { ctx }) {
  const pw = Field(t("New password", "Contraseña nueva"), { type: "password", autocomplete: "new-password", placeholder: "6 characters or more", id: "password" }), msg = el("p.me-msg.bad", { role: "status" }), go = Button(t("Save and sign in", "Guardar y entrar"), null, { wide: true, type: "submit", id: "send" });
  box.append(el("form.block", { novalidate: true, onsubmit: async (e) => {
    e.preventDefault(); if (go.classList.contains("busy")) return;
    if (pw.input.value.length < 6) return msg.replaceChildren(words(t("The password needs at least 6 characters.", "La contraseña necesita al menos 6 caracteres.")));
    go.classList.add("busy");
    try { await app.cloud.setPassword(pw.input.value); app.toast(t("New password saved", "Contraseña guardada"), { icon: "check" }); if (!ctx.signal.aborted) await app.reset(app.isNew ? "welcome" : "home"); } catch (x) { msg.replaceChildren(words(trouble(x))); } finally { go.classList.remove("busy"); }
  } }, pw, msg, go));
}
