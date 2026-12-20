// Friends on the same island in real time. The transport is window.POCO_RT (realtime.js).
// Rooms: a home island is "home|<owner>|0" outside and "home|<owner>|1" in the house; a learning
// island is "en", "geo" or "es". You only ever see your own friends, because each person
// broadcasts on a private channel only their friends can read.
import { Vector3 } from "three";
import { readLook, avatar } from "./look.js";
import { islandChat } from "./chat.js";
import { publicFields } from "./fields.js";

const svg = (body, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const face = (eyes, mouth) => `<circle cx="12" cy="12" r="9.5" fill="#ffd65e" stroke="#c98a12" stroke-width="1.4"/>${eyes}${mouth}`;
export const EMOTES = {
  wave: ['<path d="M9 13.5V6.2a1.4 1.4 0 0 1 2.8 0V11m0-5.6V4.4a1.4 1.4 0 0 1 2.8 0V11m0-5.2a1.4 1.4 0 0 1 2.8 0V12m0-3a1.4 1.4 0 0 1 2.8 0v5.2A7.3 7.3 0 0 1 12.9 21.5h-.6a7 7 0 0 1-5.4-2.6l-3.2-4.1a1.5 1.5 0 0 1 2.3-1.9L9 15.3" fill="#ffd9b8" stroke="#a5603a" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M3.5 7.5q.4-2.6 2.6-3.8M2 4.8Q3 2.4 5 1.5" fill="none" stroke="#e4007c" stroke-width="1.5" stroke-linecap="round"/>', "Wave", "Saludar"],
  heart: ['<path d="M12 21C8 18 2.2 14 2.2 8.3a5.3 5.3 0 0 1 9.8-2.9 5.3 5.3 0 0 1 9.8 2.9C21.8 14 16 18 12 21Z" fill="#ff5c93" stroke="#c4245c" stroke-width="1.4" stroke-linejoin="round"/><path d="M6.4 7.6a2.4 2.4 0 0 1 2.2-1.9" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>', "Heart", "Corazón"],
  laugh: [face('<path d="M7.4 10.2q1.6-2.1 3.2 0M13.4 10.2q1.6-2.1 3.2 0" fill="none" stroke="#5b3612" stroke-width="1.5" stroke-linecap="round"/>', '<path d="M6.8 13h10.4a5.2 5.2 0 0 1-10.4 0Z" fill="#7a2e1d"/><path d="M9 16.4a4.2 3 0 0 0 6 0" fill="#ff8aa6"/>'), "Laugh", "Reír"],
  wow: [face('<circle cx="9" cy="9.8" r="1.5" fill="#5b3612"/><circle cx="15" cy="9.8" r="1.5" fill="#5b3612"/><path d="M7 6.6q2-1.3 3.6-.4M17 6.6q-2-1.3-3.6-.4" fill="none" stroke="#5b3612" stroke-width="1.2" stroke-linecap="round"/>', '<ellipse cx="12" cy="15.6" rx="2.4" ry="3" fill="#7a2e1d"/>'), "Wow", "Guau"]
};
export const PHRASES = [["Hi!", "¡Hola!"], ["Come to my island!", "¡Ven a mi isla!"], ["Let's study!", "¡A estudiar!"], ["Good job!", "¡Bien hecho!"], ["Love you", "Te quiero"]];
const SMILE = svg(face('<circle cx="9" cy="10" r="1.3" fill="#5b3612"/><circle cx="15" cy="10" r="1.3" fill="#5b3612"/>', '<path d="M7.8 13.6a4.6 4 0 0 0 8.4 0" fill="none" stroke="#5b3612" stroke-width="1.6" stroke-linecap="round"/>'), 26);
const PEOPLE = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 20v-1a7 6 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 7m1 2q6 0 6 6"/></svg>';
const DELAY = 220, SEND = 160, KEEP = 3000;
const num = (v, lo, hi) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null);
const ID = /^[a-z][a-z0-9_]{0,23}$/;
// Live avatars for ride seats. Keep references out of the serializable scene.
export const ridePeers = new WeakMap();

// Decorations from the owner, read as defensively as anything else from the network.
function decorFrom(d) {
  const items = (list) => Array.isArray(list) ? list.slice(0, 300).filter((p) => p && ID.test(p.id) && num(p.x, -60, 60) !== null && num(p.z, -60, 60) !== null)
    .map((p) => ({ id: p.id, uid: String(p.uid || "").slice(0, 24), x: p.x, z: p.z, rot: num(p.rot, -10, 10) || 0 })) : null;
  const flock = (list) => Array.isArray(list) ? list.slice(0, 12).map((x) => ({ color: ["white", "brown", "gold"].includes(x?.color) ? x.color : "white" })) : [];
  const out = {}, placed = items(d.placed), indoor = items(d.indoor);
  if (d.fields || d.land?.crops) out.fields = publicFields(d.fields || d.land.crops);
  if (placed) out.placed = placed;
  if (indoor) out.indoor = indoor;
  for (const k of ["wall", "floor"]) if (d[k] === null || (typeof d[k] === "string" && ID.test(d[k]))) out[k] = d[k];
  if (d.coop && typeof d.coop === "object") out.coop = { eggs: flock(d.coop.eggs), chickens: flock(d.coop.chickens) };
  return out;
}

export function multiplayer(ctx) {
  const RT = window.POCO_RT;
  if (!RT?.on || !RT.start()) return null;
  const { el, api, esc, scene, characters, shade, player, pet, home, visit, reduce, turn } = ctx;
  const two = api.two, self = RT.me();
  const owner = home ? (visit?.id || self) : null;
  const world = home ? "home" : api.world;
  const myKey = () => world === "home" ? `home|${owner}|${ctx.room() ? 1 : 0}` : world;
  const keyOf = (loc) => !loc?.w ? "" : loc.w === "home" ? `home|${loc.o}|${loc.in ? 1 : 0}` : loc.w;
  const own = api.eco;
  // The same look you see on your own screen, everywhere (app.js look(), look.js).
  // Clothes can change while here; the character and companion are the ones this island drew.
  const look = () => ({ ...readLook(window.POCO_APP?.look?.() || ctx.look, ctx.look), p: ctx.look.p, pk: ctx.look.pk });
  let key = myKey(), lookJSON = JSON.stringify(look()), ours;
  // Say where you are. The next island may start before this one has stopped, so remember
  // which location is ours and only clear that one.
  let riding = null;
  const announce = (lk) => { RT.here({ w: world, o: owner, in: !!ctx.room(), riding }, lk); ours = RT.where(); };
  announce(look());

  // ---------- the overlay: name tags, bubbles, the wave-and-chat button and the online chip ----------
  const layer = document.createElement("div");
  layer.className = "mp-layer";
  const mine = document.createElement("div");
  mine.className = "mp-bub";
  layer.append(mine);
  const dock = document.createElement("div");
  dock.className = "mp-dock"; dock.hidden = true;
  dock.innerHTML = `<div class="mp-panel" id="islChat" hidden role="group">
      <div class="mp-emos">${Object.entries(EMOTES).map(([k, [art, en, es]]) => `<button type="button" data-mp-emo="${k}" aria-label="${esc(two(en, es))}" title="${esc(two(en, es))}">${svg(art, 30)}</button>`).join("")}</div>
      <div class="mp-says">${PHRASES.map(([en, es], i) => `<button type="button" data-mp-say="${i}">${esc(two(en, es))}</button>`).join("")}</div>
    </div>
    <button type="button" class="mp-open" aria-controls="islChat" aria-expanded="false" aria-label="${esc(two("Wave and quick replies", "Saludos y respuestas"))}">${SMILE}<span>Wave${api.bilingual ? "<small>Saludar</small>" : ""}</span></button>`;
  const panel = dock.querySelector(".mp-panel"), opener = dock.querySelector(".mp-open");
  const { tools } = ctx;
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "mp-chip"; chip.hidden = true;
  el.append(layer);
  tools.bar.append(dock, chip);
  chip.addEventListener("click", tools.friends);
  opener.addEventListener("click", () => {
    if (panel.hidden) tools.panel(panel, opener, two("Wave", "Saludar"));
    else tools.close(true);
  });
  const rules = window.POCO_CHAT_RULES, muted = (id) => !!window.POCO_CHAT?.blocked(id);
  let talk = null;
  try { talk = islandChat({ el, api, tools, place: world, say: (text) => { RT.send("chat", { t: text, key }); bubble(mine, "txt", text); } }); }
  catch (e) { console.error("chat", e); }
  panel.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mp-emo], [data-mp-say]");
    if (!b) return;
    if (b.dataset.mpEmo) { RT.send("emo", { k: b.dataset.mpEmo, key }); bubble(mine, "emo", b.dataset.mpEmo); }
    else { const i = +b.dataset.mpSay; RT.send("say", { k: i, key }); bubble(mine, "say", i); }
    tools.close(true);
  });
  function bubble(node, kind, k) {
    if (kind === "txt") {
      node.textContent = k; // plain text, never HTML
      node.className = "mp-bub on txt";
      clearTimeout(node.t);
      node.t = setTimeout(() => node.classList.remove("on"), Math.min(9000, 3500 + k.length * 60));
      return;
    }
    if (kind === "emo") {
      if (!EMOTES[k]) return;
      node.innerHTML = svg(EMOTES[k][0], 34);
      node.className = "mp-bub on emo" + (k === "wave" ? " wave" : "");
    } else {
      const p = PHRASES[k];
      if (!p) return;
      node.innerHTML = esc(p[0]) + (two("a", "b") !== "a" ? `<small lang="es">${esc(p[1])}</small>` : "");
      node.className = "mp-bub on say";
    }
    clearTimeout(node.t);
    node.t = setTimeout(() => node.classList.remove("on"), kind === "emo" ? 2600 : 4200);
  }

  // ---------- friends' characters ----------
  const avatars = new Map(); // id -> avatar
  ridePeers.set(player, avatars);
  let following = null, followT = 0;
  const last = new Map(); // id -> latest movement packet (so a friend can appear after a room change)
  function build(id, lk) {
    const { body, buddy, hop } = avatar({ look: readLook(lk), characters, extras: ctx.extras, shade, dress: ctx.dress });
    const bodyPart = body.getObjectByName(body.name + "_body");
    const mats = [];
    for (const root of [body, buddy]) root.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone(); o.material.opacity = 0; o.material.transparent = true;
      o.castShadow = true; o.userData.friend = id;
      mats.push(o.material);
    });
    body.name = "friend_" + id; buddy.name = "friend_pet_" + id;
    const tag = document.createElement("button");
    tag.type = "button"; tag.className = "mp-tag"; tag.dataset.mp = id;
    const bub = document.createElement("div");
    bub.className = "mp-bub";
    layer.append(tag, bub);
    scene.add(body, buddy);
    return { id, look: JSON.stringify(lk), body, buddy, hop, bodyPart, earL: buddy.getObjectByName("pet_earL"), earR: buddy.getObjectByName("pet_earR"),
      mats, tag, bub, buf: [], alpha: 0, gone: false, t: 0, idle: 0 };
  }
  function drop(a) {
    scene.remove(a.body, a.buddy);
    a.tag.remove(); a.bub.remove(); clearTimeout(a.bub.t);
    a.mats.forEach((m) => m.dispose());
    avatars.delete(a.id);
    if (following === a.id) unfollow();
  }
  function here(id) {
    const f = RT.online().find((x) => x.id === id);
    return f && keyOf(f.loc) === key ? f : null;
  }
  function add(id, pkt) {
    const f = here(id);
    if (!f) return null;
    let a = avatars.get(id);
    const lk = JSON.stringify({ p: f.loc.p, pk: f.loc.pk, wear: f.loc.wear });
    if (a && a.look !== lk) {
      // New clothes or a new companion: swap the model in place, already visible.
      const old = a;
      a = build(id, { p: f.loc.p, pk: f.loc.pk, wear: ctx.dress ? f.loc.wear : null });
      a.body.position.copy(old.body.position); a.body.rotation.y = old.body.rotation.y;
      a.buddy.position.copy(old.buddy.position); a.buf = old.buf; a.alpha = old.alpha;
      const follow = following;
      drop(old); following = follow;
      a.look = lk;
      avatars.set(id, a);
    }
    if (!a) {
      if (!pkt) return null;
      a = build(id, { p: f.loc.p, pk: f.loc.pk, wear: ctx.dress ? f.loc.wear : null });
      a.look = lk;
      a.body.position.set(pkt.x, 0, pkt.z); a.body.rotation.y = pkt.r;
      a.buddy.position.set(pkt.x + 0.9, 0, pkt.z + 0.7);
      avatars.set(id, a);
    }
    a.tag.textContent = f.name || two("Friend", "Amistad");
    return a;
  }
  function receive({ from, ev, data }) {
    if (!data || typeof data !== "object") return;
    if (ev === "mv") {
      const x = num(data.x, -80, 80), z = num(data.z, -80, 80), r = num(data.r, -50, 50);
      if (x === null || z === null || typeof data.k !== "string") return;
      const pkt = { k: data.k, x, z, r: r || 0, m: !!data.m, at: performance.now() };
      const seat = data.riding;
      if (typeof seat?.kind === "string" && ID.test(seat.kind)) {
        pkt.riding = { kind: seat.kind, trip: num(seat.trip, 0, 0xffffffff), guest: !!seat.guest,
          y: num(seat.y, -1, 24) ?? 0, t: num(seat.t, 0, 3600) ?? 0 };
      }
      last.set(from, pkt);
      if (pkt.k !== key) { const a = avatars.get(from); if (a) a.gone = true; return; }
      const a = avatars.get(from) || add(from, pkt);
      if (!a) return;
      a.gone = false;
      a.buf.push(pkt);
      if (a.buf.length > 24) a.buf.shift();
    } else if (ev === "emo" || ev === "say") {
      const a = avatars.get(from);
      if (a && !a.gone && data.key === key && !muted(from)) bubble(a.bub, ev, ev === "emo" ? String(data.k) : Number(data.k));
    } else if (ev === "chat") {
      const a = avatars.get(from), c = rules?.clean(data.t);
      if (!a || a.gone || data.key !== key || !c?.ok || muted(from)) return;
      bubble(a.bub, "txt", c.text);
      talk?.heard(from, a.tag.textContent, c.text);
    } else if (ev === "decor" && visit && from === owner && ctx.redecorate) {
      const d = decorFrom(data);
      if (JSON.stringify(d) !== JSON.stringify(decorFrom(visit.eco))) ctx.redecorate(d);
    }
  }
  // Someone new is here: tell them where you stand (and, on your own island, how it looks).
  let seen = new Set(), sentAt = -1e9, sentPos = new Vector3(1e9, 0, 0), sentRot = 0, wasMoving = false, decorJSON = "";
  function decor() {
    if (!home || visit || !own) return null;
    const fields = window.POCO_CROPS?.publicView(own);
    return { placed: own.placed || [], indoor: own.indoor || [], wall: own.wall ?? null, floor: own.floor ?? null, coop: own.coop || { eggs: [], chickens: [] }, fields };
  }
  function sendDecor(force) {
    const d = decor();
    if (!d) return;
    const json = JSON.stringify(d);
    if ((!force && json === decorJSON) || json.length > 60000) return;
    decorJSON = json;
    if (seen.size) RT.send("decor", d);
  }
  function presence() {
    const now = new Set(RT.online().filter((f) => keyOf(f.loc) === key).map((f) => f.id));
    let fresh = false;
    now.forEach((id) => { if (!seen.has(id)) fresh = true; });
    seen = now;
    for (const a of [...avatars.values()]) {
      if (!now.has(a.id)) a.gone = true;
      else { const p = last.get(a.id); if (p && p.k === key) { a.gone = false; add(a.id); } }
    }
    // A friend who came into this room before their first step here.
    for (const id of now) { const p = last.get(id); if (!avatars.has(id) && p && p.k === key) receive({ from: id, ev: "mv", data: p }); }
    if (fresh) { sentAt = -1e9; sendDecor(true); }
    drawChip();
    talk?.here(seen.size);
  }
  function drawChip() {
    const n = RT.online().length;
    chip.hidden = !n;
    chip.innerHTML = `<i class="mp-dot"></i>${PEOPLE}<b>${n}</b>`;
    chip.setAttribute("aria-label", two(`${n} ${n === 1 ? "friend" : "friends"} online`, `${n} en línea`));
    chip.title = chip.getAttribute("aria-label");

  }
  const off = RT.listen((e) => {
    if (e.type === "msg") receive(e);
    else if (e.type === "presence") presence();
  });
  presence();
  // Your own changes (decorating, new clothes) reach friends right away.
  const onSave = () => {
    if (!el.isConnected) return;
    const lk = JSON.stringify(look());
    if (lk !== lookJSON) { lookJSON = lk; announce(look()); }
    sendDecor(false);
  };
  const hooks = window.POCO_APP?.onSave;
  hooks?.push(onSave);
  decorJSON = JSON.stringify(decor());

  // ---------- follow a friend: tap their character or name ----------
  function follow(id) {
    const a = avatars.get(id);
    if (!a || a.gone) return;
    following = id; followT = 0;
    avatars.forEach((x) => x.tag.classList.toggle("following", x.id === id));
    api.toast?.(two(`Walking to ${esc(a.tag.textContent)}`, `Caminando hacia ${esc(a.tag.textContent)}`));
  }
  function unfollow() {
    following = null;
    avatars.forEach((x) => x.tag.classList.remove("following"));
  }
  layer.addEventListener("click", (e) => { const t = e.target.closest(".mp-tag"); if (t) follow(t.dataset.mp); });
  function pick(ray) {
    const roots = [...avatars.values()].filter((a) => !a.gone && a.alpha > 0.5).map((a) => a.body);
    const hit = roots.length && ray.intersectObjects(roots, true)[0];
    if (!hit) return false;
    let o = hit.object;
    while (o && !o.userData.friend) o = o.parent;
    return o && {key:o.name,pos:o.position,mobile:true,label:ctx.api.two("Follow","Seguir"),run:()=>follow(o.userData.friend)};
  }

  // ---------- every frame ----------
  const want = new Vector3(), back = new Vector3(), side = new Vector3(), tmp = new Vector3(), ahead = new Vector3();
  let clock = 0, joined = false;
  const pending = RT.pending, host = visit && ctx.world.getObjectByName("visit_host");
  function tick(dt) {
    clock += dt;
    const now = performance.now();
    // Moving between the lawn and the house is a new room: friends outside vanish behind the fade at once.
    const k = myKey();
    if (k !== key) {
      key = k;
      [...avatars.values()].forEach(drop);
      announce();
      sentAt = -1e9;
      presence();
    }
    // "Join" from the Friends page into a house: go in once the boat has landed.
    if (!joined && pending && home && pending.owner === owner && pending.inside && !ctx.busy() && !ctx.room()) {
      joined = true; RT.pending = null; ctx.enterHouse?.();
    }
    // Send your steps about six times a second while someone is here, and a keepalive now and then.
    const seat = player.userData.riding;
    if ((seat?.kind || null) !== riding) {
      riding = seat?.kind || null;
      sentAt = -1e9;
      announce();
    }
    if (seen.size && !ctx.busy()) {
      const moved = player.position.distanceTo(sentPos) > 0.02 || Math.abs(player.rotation.y - sentRot) > 0.05;
      if ((moved && now - sentAt > SEND) || (!moved && wasMoving) || now - sentAt > KEEP) {
        RT.send("mv", { k: key, x: +player.position.x.toFixed(2), z: +player.position.z.toFixed(2), r: +player.rotation.y.toFixed(2), m: moved ? 1 : 0, riding: seat });
        sentAt = now; sentPos.copy(player.position); sentRot = player.rotation.y; wasMoving = moved;
      }
    }
    let anyone = false;
    for (const a of avatars.values()) {
      if (!a.gone) anyone = true;
      step(a, dt, now);
    }
    if (following) {
      const a = avatars.get(following);
      if (!a || a.gone) unfollow();
      else if ((followT -= dt) <= 0 && !ctx.busy()) {
        followT = 0.6;
        const d = player.position.distanceTo(a.body.position);
        if (d > 1.7) {
          ahead.subVectors(player.position, a.body.position).setY(0).normalize().multiplyScalar(1.1).add(a.body.position);
          ctx.navigate(ahead.clone());
        }
      }
    }
    if (dock.hidden === anyone) dock.hidden = !anyone;
    if (!anyone && !panel.hidden) tools.close();
    // On a visit the owner stands still by the cottage, unless they are really here.
    if (host) host.visible = !seen.has(owner);
  }
  function step(a, dt, now) {
    a.alpha = Math.max(0, Math.min(1, a.alpha + (a.gone ? -dt * 3 : dt * 2.5)));
    if (a.gone && a.alpha === 0) return drop(a);
    for (const m of a.mats) { m.opacity = a.alpha; m.transparent = a.alpha < 1; m.depthWrite = a.alpha > 0.5; }
    a.tag.style.opacity = a.alpha;
    // Play back the received steps a moment late, so they come out smooth.
    const buf = a.buf, at = now - DELAY;
    let x, z, r, m;
    if (buf.length) {
      let i = buf.length - 1;
      while (i > 0 && buf[i].at > at) i--;
      const p = buf[i], q = buf[i + 1];
      a.riding = p.riding;
      if (q && Math.hypot(q.x - p.x, q.z - p.z) < 5) {
        const f = Math.max(0, Math.min(1, (at - p.at) / Math.max(1, q.at - p.at)));
        if (p.riding && q.riding && p.riding.trip === q.riding.trip) {
          a.riding = { ...p.riding, y: p.riding.y + (q.riding.y - p.riding.y) * f,
            t: p.riding.t + (q.riding.t - p.riding.t) * f };
        }
        x = p.x + (q.x - p.x) * f; z = p.z + (q.z - p.z) * f; r = q.r; m = p.m || q.m;
      } else { const s = q && q.at <= at ? q : p; x = s.x; z = s.z; r = s.r; m = s.m; }
      while (buf.length > 2 && buf[1].at < at) buf.shift();
    }
    if (x !== undefined) {
      tmp.set(x - a.body.position.x, 0, z - a.body.position.z);
      const d = tmp.length();
      a.body.position.set(x, a.riding?.y || 0, z);
      const walking = d > 0.004;
      if (a.riding) a.body.rotation.y = r;
      else if (walking) turn(a.body, Math.atan2(tmp.x, tmp.z), dt * 12);
      else turn(a.body, r, dt * 6);
      a.t += dt;
      if (walking || m) { if (a.bodyPart) { a.bodyPart.position.y = reduce ? 0 : Math.abs(Math.sin(a.t * 13)) * 0.12; a.bodyPart.rotation.z = Math.sin(a.t * 13) * 0.08; } }
      else if (a.bodyPart) { a.bodyPart.position.y *= 0.8; a.bodyPart.rotation.z *= 0.8; }
    }
    a.buddy.visible = !a.riding;
    if (a.riding) return;
    // Their companion trails behind them, like yours does.
    back.set(Math.sin(a.body.rotation.y), 0, Math.cos(a.body.rotation.y));
    side.set(back.z, 0, -back.x);
    want.copy(a.body.position).addScaledVector(back, -1.25).addScaledVector(side, 0.75);
    ctx.guide?.avoid(want);
    tmp.subVectors(want, a.buddy.position).setY(0);
    const bl = tmp.length();
    if (bl > 6) a.buddy.position.copy(want);
    else if (bl > 0.25) {
      a.buddy.position.addScaledVector(tmp.normalize(), Math.min(bl * 3.2, 6.5) * dt);
      turn(a.buddy, Math.atan2(tmp.x, tmp.z), dt * 10);
      a.hop.position.y = reduce ? 0 : Math.abs(Math.sin(clock * 11)) * 0.28;
      if (a.earL) a.earL.rotation.x = a.earR.rotation.x = -0.35 + Math.abs(Math.sin(clock * 11)) * 0.3;
    } else {
      a.hop.position.y *= 0.8;
      turn(a.buddy, Math.atan2(a.body.position.x - a.buddy.position.x, a.body.position.z - a.buddy.position.z), dt * 4);
    }
    ctx.guide?.avoid(a.buddy.position);
  }
  // After the frame is drawn: keep the names and bubbles over the right heads.
  function draw() {
    const show = !ctx.busy();
    layer.style.display = show ? "" : "none";
    if (!show) return;
    for (const a of avatars.values()) {
      ctx.project(a.body.position, ctx.room() ? 1.9 : 2.05, a.tag);
      ctx.project(a.body.position, ctx.room() ? 2.6 : 2.75, a.bub);
    }
    ctx.project(player.position, ctx.room() ? 1.85 : 2.4, mine);
  }
  function stop() {
    ridePeers.delete(player);
    off(); unfollow();
    if (hooks) { const i = hooks.indexOf(onSave); if (i >= 0) hooks.splice(i, 1); }
    [...avatars.values()].forEach(drop);
    layer.remove(); dock.remove(); chip.remove(); talk?.stop();
    if (RT.where() === ours) RT.here(null);
  }
  // For the tests: who is drawn here, where, and how visible.
  window.__mp = {
    get key() { return key; },
    get friends() { return [...avatars.values()].map((a) => ({ id: a.id, name: a.tag.textContent, x: +a.body.position.x.toFixed(2), z: +a.body.position.z.toFixed(2), alpha: +a.alpha.toFixed(2), gone: a.gone, bubble: a.bub.classList.contains("on") ? a.bub.textContent || a.bub.querySelector("svg") && "svg" : "" })); },
    get following() { return following; },
    get here() { return [...seen]; }
  };
  return { tick, draw, pick, unfollow, stop, follow, get hasTags() { return avatars.size > 0; } };
}
