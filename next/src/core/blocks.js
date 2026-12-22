/* Who she has blocked. The list lives where v90 keeps it, pocoapoco.chat.blocked.<my id>, an array of ids; everything that shows people reads it.
     await app.cloud.blocks()        asks the account for the list, once a visit; resolves also without a connection (the list on this device counts then)
     await app.cloud.block(id, on)   here at once, then in the account. true = it is there; false = it waits and is tried again
   Event "blocked" whenever the list changed. What the account hasn't heard of yet waits in pocoapoco.chat.blockq.<my id> = { id: on }, also over a
   restart, and counts more than what the account says. */
import { emit } from "./bus.js";

const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) || or; } catch (e) { return or; } };
export function blocker(cloud) { // cloud: { me(), chat(): Promise, readOnly }
  const KEY = (id) => "pocoapoco.chat.blocked." + id, QUEUE = (id) => "pocoapoco.chat.blockq." + id;
  let asked = null, whose = null, at = 0, timer = 0;
  const list = (id) => { const l = read(KEY(id), []); return Array.isArray(l) ? l : []; }, waits = (id) => { const q = read(QUEUE(id), {}); return q && typeof q === "object" && !Array.isArray(q) ? q : {}; };
  const put = (id, set) => { const now = [...set].sort(), was = list(id).slice().sort(); if (now.join() === was.join()) return; localStorage.setItem(KEY(id), JSON.stringify(now)); emit("blocked"); };
  const queue = (id, q) => (Object.keys(q).length ? localStorage.setItem(QUEUE(id), JSON.stringify(q)) : localStorage.removeItem(QUEUE(id)));
  const over = (id, l) => { const s = new Set(l); for (const [f, on] of Object.entries(waits(id))) on ? s.add(f) : s.delete(f); return s; };
  async function send(id) { // what waits, one by one
    if (cloud.readOnly) return; const chat = await cloud.chat();
    for (const [f, on] of Object.entries(waits(id))) { if (cloud.me() !== id) return; try { await chat.block(f, on); } catch (e) { clearTimeout(timer); timer = setTimeout(() => again(), 30000); continue; } const q = waits(id); if (q[f] === on) { delete q[f]; queue(id, q); } }
  }
  async function ask(id) { at = Date.now(); try { await send(id); const l = await (await cloud.chat()).blocks(); if (cloud.me() === id && Array.isArray(l)) put(id, over(id, l)); } catch (e) { at = 0; /* the list on this device counts */ } }
  const again = () => { const id = cloud.me(); if (id) asked = ask((whose = id)); return asked; };
  return {
    blocks: () => { const id = cloud.me(); if (!id) return Promise.resolve(); return whose === id && asked ? asked : again(); },
    async block(f, on = true) {
      const id = cloud.me(); if (!id || !f) return false; on = !!on; queue(id, { ...waits(id), [f]: on }); put(id, over(id, list(id)));
      await send(id).catch(() => {}); return !(f in waits(id));
    },
    /* She came back, or there is a connection again. */
    fresh: () => { const id = cloud.me(); if (id && (Object.keys(waits(id)).length || Date.now() - at > 6e5)) again(); }
  };
}
