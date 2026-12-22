/* Two pretend friends, on this machine only (?friends=1): the same shape as realtime.js. They walk about, answer, and say yes. */
import world from "../world/index.js";
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
export default function () {
  const fns = new Set(), emit = (e) => fns.forEach((f) => f(e)), sent = []; let at = null, timer = 0;
  const all = [{ id: uid(1), name: "Nube", p: "girl", pk: "fox", wear: { player: { hat: "beanie", scarf: "scarf_sky" }, pet: {} }, off: [1.8, -1.2] }, { id: uid(2), name: "Kiwi", p: "boy", pk: "penguin", wear: { player: { back: "backpack" }, pet: { neck: "scarf_sun" } }, off: [-2.2, -1.6] }];
  const loc = (f) => ({ ...at, p: f.p, pk: f.pk, wear: f.wear }), msg = (f, ev, data) => emit({ type: "msg", from: f.id, ev, data }), key = () => (at?.w === "home" ? `home|${at.o}|${at.in ? 1 : 0}` : at?.w);
  const walk = (f, x, z, r = 0) => { [f.x, f.z] = world.engine.nav.nearest(x, z); msg(f, "mv", { k: key(), x: f.x, z: f.z, r, m: 0 }); };
  function here(l) {
    const was = at && key(); if (l && was) { at = { ...l }; if (key() === was) return; } clearInterval(timer); at = l && { ...l }; if (!l) return; const p = () => world.engine?.player?.at || [0, 0];
    setTimeout(() => { if (!at) return; emit({ type: "presence" }); all.forEach((f) => walk(f, p()[0] + f.off[0], p()[1] + f.off[1])); }, 700);
    let n = 0; timer = setInterval(() => { const f = all[n++ % 2]; if (!f.busy && f.x !== undefined) { const [x, z] = p(); walk(f, x + (Math.random() - .5) * 5, z - 1 + (Math.random() - .5) * 4, Math.random() * 6); } }, 5200);
  }
  /* On a ride: Nube takes the second seat a moment after she gets on. ride("carousel", 16) puts Kiwi on one by himself, for "Ride along". */
  const seat = (f, r) => msg(f, "mv", { k: key(), x: f.x || 0, z: f.z || 0, r: 0, m: r ? 1 : 0, riding: r });
  let trip = 0, since = 0;
  function together(r) {
    const f = all[0]; if (!r || r.guest) { if (trip) { trip = 0; f.busy = false; seat(f, null); } return; }
    if (trip !== r.trip) { trip = r.trip; since = Date.now(); f.busy = true; } if (Date.now() - since > 1200) seat(f, { ...r, guest: true });
  }
  function ride(kind, s = 16) {
    const f = all[1], n = Date.now() % 1e9, from = Date.now(), s0 = world.engine.spots[kind]?.at; f.busy = true; if (s0) walk(f, ...s0); const go = setInterval(() => { const t = (Date.now() - from) / 1000, over = !at || (s && t > s) || f.off2; seat(f, over ? null : { kind, trip: n, guest: false, t, y: 0, s: kind === "bike" ? 0 : s }); if (over) { clearInterval(go); f.busy = f.off2 = false; } }, 240);
    return () => { f.off2 = true; };
  }
  function send(ev, d) {
    if (ev === "mv") together(d.riding);
    if (ev !== "mv") sent.push([ev, d]); const f = all.find((x) => x.id === d.to) || all[0], reply = (ms, data) => setTimeout(() => msg(f, "soc", { key: key(), ...data }), ms);
    if (ev === "chat") setTimeout(() => msg(f, "chat", { t: "Yes! Let's go.", key: key() }), 900);
    if (ev === "emo") setTimeout(() => msg(f, "emo", { k: "heart", key: key() }), 700);
    if (ev === "soc") {
      if (d.a === "ask" && d.to !== "*") { const [x, z] = world.engine.player.at; f.busy = d.w !== "no"; walk(f, x + 1, z + .1, -1.5); reply(900, { a: "yes", w: d.w, id: d.id, to: uid(9) }); setTimeout(() => { f.busy = ["ball", "disc", "hands", "sit"].includes(d.w); }, 3000); if (d.w === "hi5" || d.w === "hug") reply(1500, { a: "act", k: d.w === "hi5" ? "high5" : "hug", with: uid(9) }); if (d.w === "fw") reply(1800, { a: "fw", x: f.x, z: f.z, s: 7 }); if (d.w === "sit") reply(1700, { a: "act", k: "sit" }); }
      if (d.a === "ask" && d.to === "*") all.forEach((g) => setTimeout(() => msg(g, "soc", { key: key(), a: "act", k: "cheer" }), 900));
      if (d.a === "toss" && !d.end) reply(1900, { a: "toss", k: d.k, to: uid(9), n: (d.n || 0) + 1 }); if (d.a === "toss" && d.end) f.busy = false;
    }
    return true;
  }
  return world.pretend = { ride, on: true, start: () => true, stop() {}, me: () => uid(9), connected: () => true, here, where: () => at, online: () => (at ? all.map((f) => ({ id: f.id, name: f.name, loc: loc(f) })) : []), friend: (id) => all.find((f) => f.id === id) || null, send, listen: (f) => { fns.add(f); return () => fns.delete(f); }, refresh() {}, sent, from: msg, friends: all };
}
