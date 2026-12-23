/* Your companions at home, besides the one who walks with you: whoever works stands at their work, the hungry wait by the cottage, the others
   rest on the lawn; from 5 pm the crew is at the tavern, and at night everybody sleeps. They stand still, they never wander.
   The models are area 9's (world.models "kitten", "fox" ...): without them nobody is shown, and everything still works. */
import { app, T, L } from "../kit.js";
import world from "../../world/index.js";
import { ECO, jobs, hour } from "../eco.js";
import * as A from "../actions.js";
import { nameOf } from "../words.js";
import { talk } from "../talk.js";

const MOST = 6; // people on the island at once, for the phone's sake
const OPEN = [1.6, 6.2]; // the open lawn below the cottage: where somebody new is met, with room around them


export class Crew {
  constructor(land) { this.land = land; this.who = new Map(); this.said = null; this.fresh = null; this.met = false; } // fresh: just bought (world.js, newPet)
  /* Where each one belongs at this hour: [x, z] to try first, and what they look at. */
  spots() {
    const { land } = this, c = land.ctx, s = (n) => c.spot(n)?.at, first = (f) => [...(land.plots?.values() || [])].find((p) => f.includes(p.farm)), pen = (ECO().placed || []).find((p) => ECO().farm?.pens?.[p.id]);
    const h = hour(), team = jobs.team().workers, late = h >= jobs.core.OPENS, out = [], lawn = [[-3.4, 3.6], [4.6, 5.2], [-1.8, 5.6], [-5, 2.2], [5.4, 3], [3.6, -3.4], [-4.4, 6.6]];
    const work = { farmhand: pen && [+pen.x - 1.4, +pen.z + 1.4, [+pen.x, +pen.z]], gardener: s("field_1") && [s("field_1")[0] + 1.3, s("field_1")[1] + 0.2, first(["garden"])?.at], harvester: s("field_2") && [s("field_2")[0] - 1.2, s("field_2")[1] + 0.3, first(["orchard", "milpa"])?.at],
      fisher: s("pier") && [s("pier")[0] - 0.3, s("pier")[1] - 1.9, [s("pier")[0] - 6, s("pier")[1]]], cook: s("cottage") && [s("cottage")[0] + 2.3, s("cottage")[1] + 0.9], accountant: s("mailbox") && [s("mailbox")[0] + 0.9, s("mailbox")[1] + 0.5] };
    if (h < 6 || h >= 22) return this.fresh ? [{ id: this.fresh, at: OPEN }] : out; // asleep, but whoever came today was awake to meet you
    for (const p of ECO().pets?.owned || []) {
      if (p.id === ECO().pets.active) continue;
      if (p.id === this.fresh) { out.push([-1, p.id, OPEN]); continue; }
      const w = team.find((x) => x.pet === p.id), busy = w && ["worked", "idle"].includes(w.today);
      if (land.jobs.at("pet:" + p.id)) out.push([0, p.id, [(s("cottage")?.[0] || 0) - 1.3 - out.filter((o) => !o[0]).length * 0.9, (s("cottage")?.[1] || 0) + 1.5]]);
      else if (late && w && s("tavern")) out.push([1, p.id, [s("tavern")[0] - 1.6 + out.length * 1.1, s("tavern")[1] + 1.1]]);
      else if (busy && work[w.job] && !late) out.push([1, p.id, work[w.job]]);
      else out.push([2, p.id, lawn[out.length % lawn.length]]);
    }
    return out.sort((a, b) => a[0] - b[0]).slice(0, MOST).map(([, id, at]) => ({ id, at: [at[0], at[1]], face: at[2] }));
  }
  look() {
    if (this.fresh && !(ECO().pets?.owned || []).some((p) => p.id === this.fresh)) this.fresh = null;
    const { land } = this, c = land.ctx; if (!c || land.visiting || land.over) return this.clear();
    const want = this.spots(), taken = [];
    for (const [id, a] of this.who) if (!want.some((w) => w.id === id)) { a.remove(); this.who.delete(id); }
    for (const w of want) {
      const near = [[0, 0], [0.8, 0.5], [-0.8, 0.5], [0, 1.1], [1.4, 1], [-1.4, 1], [2, -0.6], [-2, -0.6]].map(([x, z]) => [w.at[0] + x, w.at[1] + z]).find((p) => c.free(p[0], p[1], 0.35) && !taken.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.85)) || c.nav.nearest(...w.at);
      if (!near) continue; taken.push(near); const key = near.map((v) => v.toFixed(1)).join(), old = this.who.get(w.id);
      if (old?.spot === key) continue;
      if (old) { old.spot = key; old.walkTo(near); continue; }
      const model = world.models.make(w.id, {}); if (!model) return;
      const a = c.cast("crew:" + w.id, { make: () => model, at: near, name: L(nameOf(w.id)), radius: 0.25, turn: 0 }); a.spot = key; if (w.face) a.face(w.face, true); this.who.set(w.id, a);
    }
  }
  clear() { this.who.forEach((a) => a.remove()); this.who.clear(); }
  /* Stop for a word; once they have said it, the same button goes on to their work, or takes them along. */
  things() {
    const crew = this;
    return [...this.who.keys()].map((id) => {
      const job = () => jobs.team().workers.find((w) => w.pet === id), more = () => this.said === id && Date.now() - this.at < 9000;
      return { id: "chat:" + id, at: "crew:" + id, get radius() { return crew.fresh === id && !crew.met ? 2.4 : 1.5; }, get priority() { return crew.fresh === id && !crew.met ? 4 : 1; }, icon: "speaking", label: () => { const n = nameOf(id), w = job(), j = w && [w.en, w.es]; return T(j ? [`${n[0]}, ${j[0].toLowerCase()}`, `${n[1]}, ${j[1].toLowerCase()}`] : n); },
        action: () => T(!more() ? ["Say hi", "Saludar"] : job() ? ["Their work", "Su trabajo"] : ["Walk with me", "Ven conmigo"]), when: () => !this.land.visiting && !app.life.world.frozen,
        run: () => {
          if (id === this.fresh) this.met = true;
          if (more()) { this.said = null; if (job()) return app.go("jobs", { pet: id }); const r = A.follow(id); app.toast(T(r.ok ? r.text : r.why)); return; }
          const a = world.actor("crew:" + id); a?.face("player"); a?.play("hop"); world.actor("player")?.face("crew:" + id); this.said = id; this.at = Date.now(); const [en, es] = talk(id); a?.say(app.side === "es" ? { main: es, small: en } : T([en, es]), { ms: 6000 });
        } };
    });
  }
}
