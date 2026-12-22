/* The crew: who works, and the money that leaves. go("jobs") the team, go("taxes") the otter's bill. Two tabs of one screen. */
import { app, el, Screen, Head, Pic, Carrots, Buy, Button, Icon, Sheet, T, L, put, money, Meter, Empty } from "../kit.js";
import { Tabs, ask } from "../../ui/index.js";
import { ECO, item, items, jobs, pets, today, hour } from "../eco.js";
import * as A from "../actions.js";
import { dayName, low, nameOf } from "../words.js";
import { addD } from "../rules/dates.js";

const WHY = { rod: ["Needs the fishing rod", "Necesita la caña"], animals: ["Needs farm animals", "Necesita animales"], fields: ["Needs a field", "Necesita un campo"], kitchen: ["Needs the kitchen", "Necesita la cocina"], taken: ["Taken", "Ocupado"] };
const MOOD = { miserable: ["Very unhappy", "Muy triste"], low: ["Unhappy, works at half pace", "Desanimado, a medio ritmo"], ok: ["Doing fine", "Bien"], great: ["Happy, does a little extra", "Feliz, hace un poco más"] };
const jobOf = (id) => jobs.jobs.find((j) => j.id === id);

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const live = el("div.li-body"), page = Screen(root, ctx, { title: ["Crew", "Equipo"], wide: true });
  let on = ctx.name === "taxes" ? "taxes" : "jobs";
  const redraw = () => { (on === "taxes" ? bills : team)(); page.purse.sync(); };
  const act = (r) => { app.toast(T(r.ok ? r.text : r.why), r.ok ? { icon: "check" } : {}); redraw(); return r; };

  /* ---------- the team ---------- */
  function team() {
    const t = jobs.team(), h = jobs.housing(), rep = jobs.report(1)[0], free = jobs.jobs.filter((j) => !t.workers.some((w) => w.job === j.id)), cost = t.workers.reduce((n, w) => n + w.wage, 0) + Math.min(h.beds, h.crew) * h.board;
    jobs.seen();
    put(live,
      !t.workers.length && !t.free.length ? Empty(Pic("job_gardener"), ["Companions can work for you", "Tus compañeros pueden trabajar"], ["The one who walks with you is the manager. A second companion can take a job.", "Quien camina contigo es quien manda. Otro compañero puede tener un trabajo."], Button("Find a companion", () => app.go("shop", { cat: "companions" }), { kind: "main" })) : null,
      t.workers.length > 0 && el("section", Head(["At work", "Trabajando"], el("span.small.dim", `${cost} a day in all`)), el("div.li-more", t.workers.map((w) => worker(w)))),
      t.workers.length > 0 && pets.capacity(ECO()) < 3 && el("div.li-offer", Pic("bowl"), el("div.t", el("b", "They need breakfast before work"), el("small", "With a food bowl, tomorrow's meal is already waiting")), Buy(null, item("bowl").price, A.blocked("bowl"), () => act(A.buy("bowl")))),
      rep && t.workers.length > 0 && el("section", Head([`What they did ${dayName(rep.date, today())[0]}`, `Lo que hicieron ${dayName(rep.date, today())[1]}`]), el("ul.li-log", rep.lines.map((l) => el("li", Pic(l.pet), el("span", app.side === "es" ? l.es : l.en))))),
      t.free.length > 0 && free.length > 0 && el("section", Head(["Jobs to fill", "Puestos libres"], null, [`${t.free.length} ${t.free.length === 1 ? "companion is" : "companions are"} free`, ""]), el("div.li-more", free.map((j) => { const why = jobs.why(j.id); return el("div.li-offer", Pic("job_" + j.id), el("div.t", el("b", L([j.en, j.es])), el("small", app.side === "es" ? j.what[1] : j.what[0]), el("small", `${j.wage} carrots a day`)), why ? el("span.li-why", el("span", L(WHY[why] || WHY.taken))) : Button("Hire", () => pick(j, t.free), { kind: "soft", small: true })); }))),
      (t.workers.length > 0 || h.level > 0) && home(h));
  }
  function worker(w) {
    const off = w.off && w.off > today(), st = off ? "Off tomorrow" : { worked: "Worked today", idle: "Nothing to do today", unfed: "Too hungry to work", unhappy: "Too unhappy to work", broke: "No carrots for the wage", off: "Day off", manager: "Is the manager today", waiting: "Starts tomorrow" }[w.today];
    return el("button.li-pet", { type: "button", "data-id": "crew:" + w.pet, onclick: () => sheet(w.pet) }, el("span.home", Pic(w.pet)), el("div.t", el("b", nameOf(w.pet)[0]), el("small", `${L([w.en, w.es])}, ${w.wage} a day`), el("small", { class: ["unfed", "unhappy", "broke"].includes(w.today) ? "bad" : "" }, st), Meter(w.morale, 100, "Morale", { tone: w.morale < 40 ? "carrot" : "good" })), Icon("next"));
  }
  function pick(j, free) {
    const box = el("div.li-grid.small"), s = Sheet(box, { title: `Who will be the ${j.en.toLowerCase()}?`, sub: `${j.wage} carrots a day. They work every morning there's a meal waiting for them.`, width: 480 });
    box.append(...free.map((id) => el("button.li-tile", { type: "button", onclick: () => { s.close(); act(A.hire(id, j.id)); } }, el("span.p", Pic(id)), el("b", nameOf(id)[0]))));
  }
  function sheet(pet) {
    const box = el("div.li-item"), s = Sheet(box, { title: nameOf(pet)[0], width: 460 });
    const draw = () => {
      const w = jobs.team().workers.find((x) => x.pet === pet); if (!w) return s.close();
      const m = jobs.morale(pet), raw = ECO().jobs.workers.find((x) => x.pet === pet), gave = raw.gift === today(), dishes = items.filter((it) => it.cat === "dish" && ECO().inv[it.id] > 0);
      put(box, el("div.big", Pic(pet)), el("p.c", el("b", L(MOOD[m.mood])), `. Morale ${m.value} of 100.`), Meter(m.value, 100, "Morale", { tone: m.value < 40 ? "carrot" : "good" }),
        el("p.small.dim.c", `${L([w.en, w.es])} since ${dayName(w.since, today())[0]}. Paid ${money(w.paid)} so far.`),
        dishes.length > 0 && !gave ? el("section", Head(["Give a dish", "Regálale un platillo"], el("span.small.dim", "Morale +12")), el("div.li-bits.big", dishes.slice(0, 6).map((d) => el("button", { type: "button", "aria-label": `Give ${d.en}`, onclick: () => { act(A.treat(pet, d.id)); draw(); } }, Pic(d.id))))) : gave && el("p.small.dim.c", "Had a dish from you today."),
        Button(m.off ? "Works tomorrow after all" : "Give tomorrow off", () => { act(A.dayOff(pet)); draw(); }, { wide: true, kind: "soft", end: m.off ? null : el("span.small", "Morale +") }),
        Button("End the job", async () => { if (await ask(`${nameOf(pet)[0]} stops working?`, { yes: "End the job", no: "Keep working", text: "They stay with you. You can hire them again any time." })) { act(A.letGo(pet)); s.close(); } }, { wide: true, kind: "quiet" }));
    };
    draw();
  }
  /* Where they sleep and where they celebrate. */
  function home(h) {
    const late = hour() >= jobs.core.OPENS, o = jobs.lastOuting(), stop = (p) => (jobs.locked() ? { why: ["Closed until your taxes are paid", ""] } : ECO().carrots < p ? { why: [`Need ${p - ECO().carrots} more`, `Te faltan ${p - ECO().carrots}`] } : null);
    return el("section", Head(["Beds and evenings", "Camas y tardes"]), el("div.li-more",
      el("div.li-offer", Pic("bunkhouse"), el("div.t", el("b", "Bunkhouse"), el("small", `${h.used} of ${h.crew} sleep in a bed. ${h.board} carrot a night each.`), h.used < h.crew && el("small.bad", "Without a bed they work at half pace")), h.nextPrice === null ? el("span.li-why", el("span", "All built")) : Buy(h.level ? ["Add beds", ""] : null, h.nextPrice, stop(h.nextPrice), () => act(A.buildBunks()))),
      el("div.li-offer", Pic("tavern"), el("div.t", el("b", "Tavern"), el("small", h.tavern ? (o ? "Everyone went out tonight" : late ? "Open. Morale +25 for everyone" : "Opens at 5 pm") : "Take the crew out in the evening")), h.tavern ? (o ? null : Button("Go out", () => outing(h.crew), { kind: "soft", small: true, disabled: !late })) : Buy(null, h.tavernPrice, stop(h.tavernPrice), () => act(A.buildTavern())))));
  }
  function outing(n) {
    const box = el("div.li-more"), s = Sheet(box, { title: "What are you having?", sub: `${n} ${n === 1 ? "glass" : "glasses"}. Everyone's morale goes up 25.`, width: 460 });
    box.append(...jobs.drinks.map((d) => el("div.li-offer", el("div.t", el("b", L([d.en, d.es])), el("small", `${d.price} each`)), Buy(null, d.price * n, jobs.outingWhy(d.id) === "carrots" ? { why: ["Not enough carrots", ""] } : null, () => {
      const r = A.outing(d.id); if (!r.ok) return act(r);
      put(box, el("div.li-bits.big", r.card.crew.map((p) => el("span", Pic(p)))), el("p.lead", app.side === "es" ? r.card.toast.es : r.card.toast.en), ...r.card.lines.map((l) => el("p", app.side === "es" ? l.es : l.en)), el("p.li-yes", Icon("check"), "Everyone's morale +25"), Button("Good night", () => s.close(), { wide: true, kind: "main" })); redraw();
    }))));
  }

  /* ---------- taxes ---------- */
  function bills() {
    const t = jobs.tax(), e = ECO(), earned = Math.max(0, (e.total || 0) - (e.tax?.mark || 0)), soon = Math.round((earned * t.rate) / 100) + t.perProperty * t.property, first = !t.history.some((b) => b.paid);
    put(live, el("div.li-bill", Pic("tax_collector"),
      t.bills.length ? el("div.paper", el("h2.title", t.late ? "This bill is late" : `Please pay by ${dayName(addD(t.bills[0].due, -1), today())[0]}`),
        t.bills.map((b) => [b.base - b.property * (b.accountant ? 1 : 2) > 0 && sum(`${b.accountant ? 2 : 5}% of the ${b.earned} carrots you earned`, b.base - b.property * (b.accountant ? 1 : 2)), b.property > 0 && sum(`Your ${b.property} properties`, b.property * (b.accountant ? 1 : 2)), b.fee > 0 && sum("Late fee", b.fee)].filter(Boolean)), el("div.sum.all", el("b", "To pay"), Carrots(t.total)),
        t.accountant ? el("p", `Your ${low(nameOf(t.accountant.pet || jobs.team().workers.find((w) => w.job === "accountant")?.pet))[0]} pays this for you.`) : Buy(["Pay", "Pagar"], t.total, e.carrots < t.total ? { why: [`Need ${t.total - e.carrots} more. A lesson helps`, ""] } : null, () => { const r = A.payTax(); act(r); }, { wide: true, kind: "main" }),
        t.locked && el("p.small", "Shops for big things stay closed until it's paid. Learning, feeding and watering always work."))
        : el("div.paper", el("h2.title", "Nothing to pay"), el("p", first ? "Every Monday the otter asks for a small part of what you earned last week. It keeps the paths and the pier in good shape." : `The next bill comes ${dayName(t.next, today())[0]}.`))),
    el("section", Head(["Next Monday, so far", "El próximo lunes, hasta ahora"]), el("div.li-sums", sum(`${t.rate}% of ${earned} carrots earned`, Math.round((earned * t.rate) / 100)), sum(`${t.property} properties, ${t.perProperty} each`, t.property * t.perProperty), el("div.sum.all", el("b", "About"), Carrots(soon))), !t.accountant && el("p.small.dim", "An accountant brings it down to 2% and pays on time.")),
    t.history.some((b) => b.paid) && el("section", Head(["Paid", "Pagado"]), el("div.li-sums", t.history.filter((b) => b.paid).slice(0, 5).map((b) => sum(`Week of ${dayName(b.week, today())[0]}`, b.base + b.fee)))));
  }
  const sum = (what, n) => el("div.sum", el("span", what), Carrots(n));
  page.fill(Tabs([{ id: "jobs", title: "Team", draw: (p) => { on = "jobs"; p.append(live); team(); } }, { id: "taxes", title: jobs.taxBadge() ? "Taxes (1)" : "Taxes", draw: (p) => { on = "taxes"; p.append(live); bills(); } }], { on }));
  ctx.on("state", redraw); ctx.on("day", redraw);
  if (params.pet && jobs.team().workers.some((w) => w.pet === params.pet)) sheet(params.pet); // "Their work", from the island
}
