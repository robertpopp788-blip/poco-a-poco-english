/* Friends and messages. The rules are v90's (friends.js, chat.js): six-character codes, one heart a day, a gift is one unused thing,
   messages up to 280 characters, block and report.   app.cloud.api() gives isl and chat, app.cloud.live() who is online. */
import app from "../core/app.js";
import { add, el, ask, Button, Field, Icon, IconButton, List, Row, Sheet, words } from "../ui/index.js";
import { Companion, START } from "../ui/companion.js";
import { setDot } from "./more.js";
import { src } from "../life/pic.js";

const t = app.t, me = () => app.cloud?.user?.()?.id;
const oops = (e) => app.toast(e?.readOnly ? t("Not in the preview: nothing is sent from here.", "En la vista previa no se manda nada.") : e?.status === 429 ? t("Slow down: wait a minute.", "Más despacio: espera un minuto.") : t("Couldn't connect. Try again.", "No se pudo conectar. Inténtalo de nuevo."));
/* Without an account: what friends are for, and the way in. */
const nobody = (box) => add(box, el("div.fr-hello", { "aria-hidden": "true" }, Object.values(START).map((id) => Companion({ id, mood: "happy" }))),
  List([Row({ icon: "boat", hue: 4, title: t("Visit their islands", "Visita sus islas"), sub: "Walk around and see what they made" }), Row({ icon: "gift", hue: 2, title: t("Send a gift or a heart", "Manda un regalo o un corazón") }), Row({ icon: "chat", hue: 3, title: t("Write to each other", "Escríbanse") })]),
  el("p", words(t("You need an account for this. It also keeps your progress safe.", "Para esto necesitas una cuenta. También guarda tu progreso."))), app.cloud?.on ? el("div.acts", Button(t("Sign in", "Entrar"), () => app.go("me", { tab: "account" }), { icon: "cloud" })) : null);

/* ---------- what may be said (chat.js) ---------- */
export const MAX = 280;
const STRIP = /[\u0000-\u0008\u000B-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, ID = /^[0-9a-f-]{36}$/i;
export function clean(text) {
  const x = typeof text === "string" ? text.replace(STRIP, "").replace(/\s+/g, " ").trim() : "";
  return !x ? { ok: false, text: "", why: "empty" } : Array.from(x).length > MAX ? { ok: false, text: x, why: "long" } : { ok: true, text: x, why: "" };
}
export function incoming(m, mine) {
  if (!m || !ID.test(String(m.sender)) || !ID.test(String(m.receiver))) return null;
  const c = clean(m.body), id = Number(m.id), at = Date.parse(m.created);
  if (!c.ok || !Number.isSafeInteger(id) || id <= 0) return null;
  return { id, sender: m.sender, receiver: m.receiver, body: c.text, at: Number.isFinite(at) ? at : Date.now(), reported: !!m.reported, mine: m.sender === mine };
}
const clock = (at) => { const d = new Date(at), h = d.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" }); return new Date().toDateString() === d.toDateString() ? h : `${d.toLocaleDateString("en", { month: "short", day: "numeric" })}, ${h}`; };

/* Blocked people, on this device and in the account. */
const BK = () => "pocoapoco.chat.blocked." + me();
const blocked = () => { try { return new Set(JSON.parse(localStorage.getItem(BK()) || "[]")); } catch (e) { return new Set(); } };
/* On this device at once; the account hears of it now, or with the next connection (core/blocks.js keeps what couldn't be sent). */
function shutOut(id, on) {
  app.cloud.block(id, on).then((sent) => sent || app.toast(t("Saved here. Your account gets it when you're online.", "Guardado aquí. Tu cuenta lo recibe cuando tengas conexión.")));
}
/* The way back: one quiet line under everything, with the names only once it is opened. */
function shut(list, ctx) {
  const l = [...blocked()]; if (!l.length) return null;
  return el("details.fr-shut", el("summary", Icon("next"), el("span", words(t(`${l.length} blocked`, `Personas bloqueadas: ${l.length}`)))), l.map((id) => Row({ icon: "shield", hue: 6, title: list.find((f) => f.user_id === id)?.name || "Someone", end: Button(t("Unblock", "Desbloquear"), () => { shutOut(id, false); ctx.redraw(); }, { kind: "soft", small: true }) })));
}
/* Unread messages and unopened gifts, for the number on "Me". Nothing of somebody she blocked. -> { from: Map(sender -> n), gifts } */
export async function news(api) {
  const known = Promise.race([app.cloud.blocks(), new Promise((r) => setTimeout(r, 4000))]); // whom she blocked on another phone too; slow line: the list on this one
  const [rows, gifts] = await Promise.all([api.chat.unread().catch(() => []), api.isl.inbox().catch(() => []), known]), no = blocked();
  const from = new Map((rows || []).filter((r) => r.n > 0 && !no.has(r.sender)).map((r) => [r.sender, r.n | 0]));
  const open = (gifts || []).filter((g) => !no.has(g.from_id));
  setDot("me", [...from.values()].reduce((a, b) => a + b, 0) + open.length);
  return { from, gifts: open };
}

/* Where a friend is right now: { text, go: how to join, or null }   loc = live.online()[i].loc */
const ISLE = { en: "On English Island", geo: "On Geography Island", es: "On Spanish Island" };
export function whereabouts(loc, id, list, mine) {
  if (ISLE[loc?.w]) return { text: ISLE[loc.w], go: () => (app.side === loc.w ? app.go("home", { walk: true }) : app.setSide(loc.w, { params: { walk: true } })) };
  if (loc?.w !== "home" || !loc.o) return { text: "Here now", go: null };
  const own = loc.o === mine, host = own ? null : list.find((f) => f.user_id === loc.o), spot = loc.in ? "house" : "island", at = loc.in ? "In" : "On";
  if (!own && !host && loc.o !== id) return { text: "Visiting a friend", go: null };
  return { text: `${at} ${own ? "your" : loc.o === id ? "their" : (host.name || "a friend") + "’s"} ${spot}`, go: () => app.go("home", own ? { place: loc.in ? "house" : "home" } : { place: loc.in ? "house" : "home", visit: loc.o }) };
}

/* ---------- friends ---------- */
/* Things she has more of than she uses, by v90's rules. */
export function spare(e) {
  const pen = e.farm?.pens?.coop;
  return (globalThis.ISLAND_CATALOG?.items || []).filter((x) => {
    if (["companions", "land", "fields", "crew"].includes(x.cat) || x.id === "memorial" || (x.cat === "farm" && x.id !== "coop") || (x.id === "coop" && (e.coop.eggs?.length || e.coop.chickens?.length || pen?.ready || pen?.limit > 1)) || (x.finish && e[x.finish] === x.id)) return false;
    const used = ((x.cat === "home" ? e.indoor : e.placed) || []).filter((p) => p.id === x.id).length, w = x.who && e.wear?.[x.who]?.[x.slot];
    return (e.inv[x.id] || 0) > used + (w && (w === x.id || w === x.color) ? 1 : 0);
  });
}
export async function friends(box, { ctx }) {
  if (!me()) return nobody(box);
  const wait = el("p.dim", "One moment…"); box.append(wait);
  let api, code = app.S.eco?.code || "", list, everyone, got, live;
  try {
    await app.needEco(); api = await app.cloud.api(); live = await app.cloud.live?.();
    if (!app.cloud.readOnly) { code = await api.isl.publish(app.eco(), app.S.settings.name, app.look()); if (code !== app.S.eco.code) { app.S.eco.code = code; app.save({ quiet: true }); } }
    [list, got] = await Promise.all([api.isl.friends(), news(api)]);
    everyone = list; list = list.filter((f) => !blocked().has(f.user_id)); // whoever she blocked is on no list, only behind the line at the foot
  } catch (e) {
    if (ctx.signal.aborted) return;
    return box.replaceChildren(el("p", words(t("Couldn't load your friends.", "No se pudieron cargar tus amistades."))), el("div.acts", Button(t("Try again", "Intentar de nuevo"), () => ctx.redraw(), { kind: "soft", icon: "refresh" })));
  }
  if (ctx.signal.aborted) return;
  const nameOf = (id) => list.find((f) => f.user_id === id)?.name || "A friend", online = () => new Map((live?.on ? live.online() : []).map((f) => [f.id, f]));
  const field = Field(t("A friend's code", "El código de una amistad"), { maxlength: 6, autocomplete: "off", autocapitalize: "characters", spellcheck: "false" });
  const add = async () => {
    const v = field.input.value.trim().toUpperCase();
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(v)) return app.toast(t("A code has six letters and numbers.", "Un código tiene seis letras y números."));
    if (v === code) return app.toast(t("That's your own code.", "Ese es tu propio código."));
    try { const f = await api.isl.addFriend(v); app.toast(list.some((x) => x.user_id === f.user_id) ? t("You're friends already", "Ya son amigos") : t("Friend added", "Amistad agregada"), { icon: "check" }); live?.refresh?.(); app.emit("friend", { id: f.user_id }); ctx.redraw(); } catch (e) { if (e.status === 404) app.toast(t("Nobody has that code.", "Nadie tiene ese código.")); else oops(e); }
  };
  const visit = async (id, name) => { try { const isle = await api.isl.visit(id); if (!isle) return app.toast(t("This island isn't there yet.", "Esa isla todavía no está.")); app.emit("visit", { id }); app.go("home", { place: "home", visit: id, name }); } catch (e) { oops(e); } };
  const one = (f) => {
    const on = online().get(f.user_id), w = on && whereabouts(on.loc, f.user_id, list, me()), n = got.from.get(f.user_id) || 0;
    const heart = Button(f.sent_today ? "Heart sent" : t("Heart", "Corazón"), async () => { try { const ok = await api.isl.send(f.user_id, "heart"); app.toast(ok ? t("Heart sent", "Corazón enviado") : t("One heart a day. Tomorrow again!", "Un corazón al día. ¡Mañana otro!"), { icon: "heart" }); heart.disabled = true; } catch (e) { oops(e); } }, { kind: "soft", small: true, icon: "heart", disabled: !!f.sent_today });
    return el("article.fr-one", Row({ icon: "boat", hue: 4, title: f.name || "Friend", sub: w ? w.text : "", end: w?.go ? Button(t("Join", "Ir"), w.go, { kind: "pop", small: true }) : Button(t("Visit", "Visitar"), () => visit(f.user_id, f.name || ""), { kind: "soft", small: true }) }),
      el("div.acts", Button(n ? `${n} new` : t("Write", "Escribir"), () => app.go("chat", { id: f.user_id, name: f.name || "" }), { kind: n ? "pop" : "soft", small: true, icon: "chat" }), heart, Button(t("Gift", "Regalo"), () => give(api, f), { kind: "soft", small: true, icon: "gift" }), Button(t("Mailbox", "Buzón"), () => app.go("mailbox", { owner: f.user_id, name: f.name || "" }), { kind: "soft", small: true, icon: "letter" })));
  };
  const who = el("section.block"), draw = () => who.replaceChildren(el("h3", words(t("My friends", "Mis amistades"))), ...(list.length ? list.slice().sort((a, b) => online().has(b.user_id) - online().has(a.user_id)).map(one) : [el("p", words(t("Give your code to a friend, or type theirs.", "Dale tu código a una amistad o escribe el suyo.")))]));
  draw();
  box.replaceChildren(...[
    got.gifts.length && el("section.block", el("h3", words(t("For you", "Para ti"))), List(got.gifts.map((g) => Row({ icon: g.kind === "heart" ? "heart" : "gift", hue: g.kind === "heart" ? 2 : 1, title: `${nameOf(g.from_id)} sent you ${g.kind === "heart" ? "a heart" : "a gift"}`, sub: g.note ? `“${g.note}”` : "", end: Button(t("Open", "Abrir"), (e) => open(api, g, e.currentTarget.closest(".row")), { kind: "pop", small: true }) })))),
    list.length && who,
    el("section.card.fr-code", el("div", el("span", words(t("Your code", "Tu código"))), el("b", code || "······")), code && Button(t("Copy", "Copiar"), async () => { try { await navigator.clipboard.writeText(code); app.toast(t("Code copied", "Código copiado")); } catch (e) { app.toast("Press and hold the code to copy it"); } }, { kind: "soft", small: true, icon: "copy" })),
    el("form.fr-add", { onsubmit: (e) => { e.preventDefault(); add(); } }, field, Button(t("Add", "Agregar"), null, { kind: "soft", type: "submit" })), !list.length && who, shut(everyone, ctx)].filter(Boolean));
  if (live?.on) { live.start(); ctx.signal.addEventListener("abort", live.listen((e) => { if (e.type === "presence" && !ctx.signal.aborted) draw(); })); }
}
export function give(api, f) {
  const e = app.eco(), items = spare(e);
  if (!items.length) return app.toast(t("You have nothing to spare yet.", "Todavía no tienes nada de sobra."));
  const pic = (x) => el("label.gv-i", el("input", { type: "radio", name: "gift", value: x.id }), el("img", { src: src(x.id), alt: "", loading: "lazy", onerror: (e) => { e.target.style.visibility = "hidden"; } }), el("span", words(t(x.en, x.es))), e.inv[x.id] > 1 && el("b.num", "×" + e.inv[x.id]));
  const what = el("fieldset.gv", { onchange: () => { ok.disabled = false; } }, el("legend", words(t("Which one?", "¿Cuál?"))), items.map(pic)), note = Field(t("A note, if you like", "Una nota, si quieres"), { maxlength: 140 });
  const ok = Button(t("Send it", "Mandar"), async () => {
    const id = what.querySelector("input:checked")?.value, item = items.find((x) => x.id === id);
    if (!spare(app.eco()).some((x) => x.id === id)) return d.close();
    try {
      if (!await api.isl.send(f.user_id, "item", id, note.input.value.trim())) return oops();
      const inv = app.eco().inv; if (--inv[id] <= 0) delete inv[id];
      app.save(); app.emit("gift:sent", { item }); d.close(); app.toast(t("Gift sent", "Regalo enviado"), { icon: "gift" });
    } catch (x) { oops(x); }
  }, { wide: true, icon: "gift", disabled: true });
  const d = Sheet(el("div.me-body", what, note, ok), { title: `A gift for ${f.name || "your friend"}`, width: 480 });
}
async function open(api, g, row) {
  const e = app.eco(), item = (globalThis.ISLAND_CATALOG?.items || []).find((x) => x.id === g.item);
  if (g.kind === "item" && !item) return app.toast("Load the page again to open this gift");
  if (g.kind === "item" && !["basket", "produce", "dish"].includes(item.cat) && (e.inv[item.id] || 0) >= (item.max || 1)) return app.toast(t("You have all you can hold of these. Your gift will wait.", "Ya tienes el máximo. Tu regalo te espera."));
  try {
    const got = await api.isl.open(g.id);
    if (got && g.kind === "item") { const inv = app.eco().inv; inv[item.id] = (inv[item.id] || 0) + 1; app.save(); app.toast(item.en, { icon: "gift" }); } else app.toast(got ? t("A heart for you!", "¡Un corazón para ti!") : "Already opened", { icon: "heart" });
    row.remove(); news(api);
  } catch (x) { oops(x); }
}

/* ---------- one conversation ---------- */
export async function chat(box, { params, ctx, title }) {
  const id = params.id, mine = me();
  if (!mine) return nobody(box);
  if (!ID.test(String(id))) return void app.go("friends", {}, { replace: true });
  const name = String(params.name || "").slice(0, 64) || "Friend", api = await app.cloud.api(), msgs = new Map(); let pend = 0;
  title.replaceChildren(name);
  const list = el("ol.ch-list", { "aria-live": "polite" }), input = el("input.input", { type: "text", maxlength: MAX, enterkeyhint: "send", autocapitalize: "sentences", "aria-label": "Message", placeholder: t("Write a message", "Escribe un mensaje").main });
  const send = Button(null, null, { type: "submit", icon: "send", "aria-label": "Send", kind: "pop" }), form = el("form.ch-form", input, send), block = Button("Block", async () => {
    const s = blocked(), on = !s.has(id);
    if (on && !await ask(t(`Block ${name}?`, `¿Bloquear a ${name}?`), { yes: t("Block", "Bloquear"), text: t("They can't write to you, and you won't see each other. You can undo it on the page of your friends.", "No podrá escribirte y no se verán. Puedes deshacerlo en la página de tus amistades.") })) return;
    shutOut(id, on); drawBlock();
    if (on) { app.toast(t(`${name} is blocked`, `Bloqueaste a ${name}`), { icon: "shield" }); app.go("friends", {}, { replace: true }); }
  }, { kind: "quiet", icon: "shield" });
  const drawBlock = () => { const on = blocked().has(id); block.querySelector(".tx").textContent = (on ? t("Unblock", "Desbloquear") : t("Block", "Bloquear")).main; input.disabled = send.disabled = on; input.placeholder = on ? "You blocked this person" : t("Write a message", "").main; };
  const scroller = () => box.closest(".me-pane") && getComputedStyle(box.closest(".me-pane")).overflowY === "auto" ? box.closest(".me-pane") : box.closest(".panel-in");
  const row = (m) => el("li.ch-m", { class: m.mine ? "mine" : "" }, el("p", m.body), !m.mine && IconButton("flag", "Hide and report", async () => {
    if (!await ask(t("Hide this message and report it?", "¿Ocultar este mensaje y reportarlo?"), { yes: "Report" })) return;
    m.reported = true; draw(); app.toast(t("Reported", "Reportado")); api.chat.report(m.id).catch(oops);
  }, { kind: "bare" }), el("time", m.id < 0 ? "Sending…" : clock(m.at)));
  const draw = () => {
    const all = [...msgs.values()].filter((m) => !m.reported).sort((a, b) => (a.id < 0) - (b.id < 0) || Math.abs(a.id) - Math.abs(b.id));
    list.replaceChildren(...(all.length ? all.map(row) : [el("li.dim", words(t(`Say hi to ${name}!`, `¡Saluda a ${name}!`)))]));
    const s = scroller(); if (s) s.scrollTop = s.scrollHeight;
  };
  const load = async () => {
    try {
      let more = !msgs.size;
      for (const r of await api.chat.history(id) || []) { const m = incoming(r, mine); if (!m || (m.sender !== id && m.receiver !== id)) continue; const old = msgs.get(m.id); if (!old || old.reported !== m.reported) { msgs.set(m.id, m); more = true; } }
      if (ctx.signal.aborted) return;
      if (more) draw();
      api.chat.read(id).then(() => news(api)).catch(() => {});
    } catch (e) { if (!msgs.size && !ctx.signal.aborted) list.replaceChildren(el("li.dim", "Couldn't load your messages.")); }
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); if (blocked().has(id)) return;
    const c = clean(input.value); if (!c.ok) return void (c.why === "long" && app.toast(`Keep it under ${MAX} characters`));
    const tmp = { id: -(++pend), sender: mine, receiver: id, body: c.text, at: Date.now(), mine: true };
    msgs.set(tmp.id, tmp); input.value = ""; draw();
    try { const m = incoming({ sender: mine, receiver: id, ...(await api.chat.send(id, c.text)) }, mine); msgs.delete(tmp.id); if (m) msgs.set(m.id, m); } catch (x) { msgs.delete(tmp.id); if (!input.value) input.value = c.text; oops(x); }
    draw(); input.focus();
  });
  box.append(list, form, el("div.acts", el("p.small.dim", `Only you and ${name} can read these.`), block));
  drawBlock(); await load();
  const timer = setInterval(() => { if (!document.hidden) load(); }, 6000); ctx.signal.addEventListener("abort", () => clearInterval(timer));
  if (app.cloud.live) app.cloud.live().then((rt) => { if (!rt?.on || ctx.signal.aborted) return; const off = rt.listen((e) => { if (e.type === "dm" && e.data?.sender === id) load(); }); ctx.signal.addEventListener("abort", off); }).catch(() => {});
}
