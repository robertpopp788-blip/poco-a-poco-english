/* The farm: every pen, companion and field on one board. The big button always holds the next job (round.js); tapping a plot does
   that plot's job, and sliding a finger along a bed does the same job all the way. go("farm"), go("fields", { farm: "garden" }) */
import { app, el, Screen, Head, Pic, cropPic, Carrots, Buy, Button, Icon, Sheet, T, L, tell, words, money } from "../kit.js";
import { ECO, today, farm, crops, jobs, item } from "../eco.js";
import * as A from "../actions.js";
import * as R from "../round.js";
import { round } from "../index.js";
import { addD, dnum } from "../rules/dates.js";
import { dayName, days, farmName, low, nameOf } from "../words.js";
import { wishId } from "../wish.js";

const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], KORT = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const seeds = {};      // the seed picked for each field, while the game is open
let showAll = false;

export default async function (root, params, ctx) {
  await app.needEco();
  if (ctx.signal.aborted) return;
  const live = el("p.small.dim.li-live", { "aria-live": "polite" }), next = el("div.li-next");
  const page = Screen(root, ctx, { title: ["Farm", "Granja"], wide: true, foot: next });
  page.classList.add("li-farm");
  let sweep = null;

  const done = (r, from) => {
    tell(r, from, live);
    if (r.recipes?.length) app.toast(T([`New recipe: ${low(nameOf(r.recipes[0]))[0]}`, `Receta nueva: ${low(nameOf(r.recipes[0]))[1]}`]), { icon: "pot" });
    const focus = document.activeElement?.closest?.("[data-id]")?.dataset.id;
    draw();
    if (focus) root.querySelector(`[data-id="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
    return r;
  };
  const run = (j, from) => (j.kind === "tax" ? app.go("taxes") : done(A.doJob(j), from));

  /* ---------- the next job ---------- */
  function drawNext() {
    const list = round(), j = list[0];
    next.replaceChildren();
    if (!j) {
      const s = R.soonest(ECO(), today()), when = s && dayName(addD(today(), s.days), today());
      next.append(el("p.li-rest", s ? cropPic(s.crop, "growing") : Icon("check"), el("span", words(T(s ? [`All done. ${nameOf(s.crop)[0]} is ready ${when[0]}.`, `Todo listo. ${nameOf(s.crop)[1]}: ${when[1]}.`] : ["All done for today.", "Todo listo por hoy."])))));
      return;
    }
    const b = Button(L(R.line(j)), () => {
      const from = root.querySelector(`[data-id="${CSS.escape(j.id)}"]`);
      from?.scrollIntoView({ block: "center", behavior: app.calm() ? "auto" : "smooth" });
      run(j, from || b);
    }, { wide: true, icon: Pic(j.art), end: j.cost ? Carrots(j.cost) : null, id: "next-job" });
    if (list.length > 1) live.textContent ||= `${list.length - 1} more after this`;
    next.append(live, b);
    if (document.activeElement === document.body) b.focus({ preventScroll: true, focusVisible: false });
  }

  /* ---------- fields ---------- */
  const seedOf = (f) => { const e = f.plots.find((p) => p.stage === "empty"); return (seeds[f.key] ||= e ? A.seedFor(e.id, f) : f.crops[0].id); };
  function plot(f, p, j) {
    const c = f.crops.find((x) => x.id === p.crop), name = p.crop ? nameOf(p.crop) : null, left = Math.max(1, (p.days || 0) - (p.grown || 0)), on = addD(today(), left);
    const wd = (dnum(on) + 4) % 7, soon = left === 1 ? "tomorrow" : SHORT[wd], cls = p.ready ? "ready" : p.stage === "empty" ? "empty" : p.stage === "dead" ? "" : p.watered ? "wet" : j?.urgent ? "late" : "";
    const what = p.stage === "empty" ? `Empty plot. Plant ${low(nameOf(seedOf(f)))[0]}` : p.ready ? `${name[0]}, ready to pick` : p.stage === "dead" ? `Dry ${low(name)[0]}. Clear it` : `${name[0]}, ready ${dayName(on, today())[0]}${p.watered ? "" : f.kind === "fish" ? ", hungry" : ", needs water"}`;
    return el("button.li-plot", { type: "button", class: cls, "data-stage": p.stage, "data-id": "plot:" + p.id, "data-plot": p.id, "data-do": p.stage === "empty" ? "plant" : j?.kind || "", "aria-label": what },
      p.stage === "empty" ? Pic(seedOf(f)) : cropPic(p.crop, p.ready ? "ready" : p.stage),
      p.ready ? el("span.w.num", `×${c?.yield || ""}`) : p.stage === "empty" ? null : p.stage === "dead" ? el("span.w", "Clear") : p.watered ? el("span.w", soon) : [el("span.d", Icon(f.kind === "fish" ? "bowl" : "drop")), el("span.w", soon)]);
  }
  function doPlot(b) {
    const id = b.dataset.plot, kind = b.dataset.do, [key] = id.split(":");
    if (kind === "plant") return done(A.plant(id, seeds[key] || A.seedFor(id)), b);
    const f = crops.farms().find((x) => x.key === key), p = f.plots.find((x) => x.id === id), j = R.field(ECO(), f).find((x) => x.plot === id);
    if (j) return run(j, b);
    const on = A.readyOn(Math.max(1, p.days - p.grown));
    live.textContent = `${nameOf(p.crop)[0]}: ready ${on[0]}.`;
  }
  function field(f) {
    const js = R.field(ECO(), f), empty = f.plots.some((p) => p.stage === "empty"), ready = js.filter((j) => j.kind === "pick").length, dry = js.filter((j) => j.kind === "water").length;
    const sub = ready ? [`${ready} ready to pick`, `${ready} por cosechar`] : dry ? (f.kind === "fish" ? [`${dry} to feed`, `${dry} por alimentar`] : [`${dry} to water`, `${dry} por regar`]) : empty ? ["Room to plant", "Hay lugar para sembrar"] : ["Growing", "Creciendo"];
    const bed = el("div.li-bed", { class: f.kind }, f.plots.map((p) => plot(f, p, js.find((j) => j.plot === p.id))));
    // One finger along the bed: the same job on every plot it passes
    bed.addEventListener("click", (e) => { const b = e.target.closest(".li-plot"); if (b && !sweep?.moved) doPlot(b); sweep = null; });
    bed.addEventListener("pointerdown", (e) => { const b = e.target.closest(".li-plot"); sweep = b?.dataset.do ? { kind: b.dataset.do, id: b.dataset.plot, moved: false } : null; });
    return el("section.li-field", { "data-farm": f.key },
      el("header.li-head", Pic("farm_" + f.key), el("div", el("h2.title", L(farmName(f.key))), el("p.small.dim", L(sub))), Button(T(["Improve", "Mejorar"]).main, () => improve(f.key), { kind: "soft", small: true, "aria-label": `Improve the ${low(farmName(f.key))[0]}` })),
      empty && f.crops.length > 1 && el("div.li-seeds", { role: "group", "aria-label": "What to plant" }, f.crops.map((c) => el("button.li-seed", { type: "button", "data-id": "seed:" + c.id, "aria-pressed": String(seedOf(f) === c.id), "aria-label": `${c.en}, ${money(c.seed)}, ${days(c.days)[0]}`, onclick: () => { seeds[f.key] = c.id; draw(); root.querySelector(`[data-id="seed:${c.id}"]`)?.focus({ preventScroll: true }); } }, Pic(c.id), Carrots(c.seed), el("small", days(c.days)[0])))),
      bed);
  }
  root.addEventListener("pointermove", (e) => {
    if (!sweep || !e.buttons) return;
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".li-plot");
    if (!b || b.dataset.plot === sweep.id && !sweep.moved) return;
    if (!sweep.moved) { sweep.moved = true; const first = root.querySelector(`[data-plot="${sweep.id}"]`); if (first) doPlot(first); }
    const now = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".li-plot");
    if (now?.dataset.do === sweep.kind) doPlot(now);
  }, { signal: ctx.signal });
  for (const ev of ["pointerup", "pointercancel"]) addEventListener(ev, () => { const s = sweep; setTimeout(() => { if (sweep === s) sweep = null; }, 0); }, { signal: ctx.signal });

  /* A better field: more plots and a sprinkler, with what each gives. */
  function improve(key) {
    const f = crops.farms().find((x) => x.key === key), fish = f.kind === "fish", box = el("div.li-more");
    const d = Sheet(box, { title: farmName(key)[0] });
    const again = (r) => { if (r.ok) { d.close(); done(r, root.querySelector(`[data-farm="${key}"] .li-pic`)); } else app.toast(T(r.why)); };
    const e = ECO(), stop = (price) => (jobs.locked() ? { why: ["Closed until your taxes are paid", "Cerrado hasta que pagues tus impuestos"] } : e.carrots < price ? { why: [`Need ${price - e.carrots} more`, `Te faltan ${price - e.carrots}`] } : null);
    const line = (pic, name, sub, end) => el("div.li-offer", Pic(pic), el("div.t", el("b", L(name)), el("small", L(sub))), end);
    box.append(...[
      f.plots.length < f.maxPlots ? line("farm_" + key, ["One more plot", "Una parcela más"], [`You have ${f.plots.length} of ${f.maxPlots}`, `Tienes ${f.plots.length} de ${f.maxPlots}`], Buy(null, f.plotPrice, stop(f.plotPrice), () => again(A.addPlot(key)))) : null,
      ...[3, 7].filter((n) => f.sprinkler < n).map((n) => line("sprinkler" + n, fish ? [`${n}-day feeder`, `Comedero de ${n} días`] : [`${n}-day sprinkler`, `Aspersor de ${n} días`], fish ? [`Feed once, good for ${n} days`, ""] : [`Water once, good for ${n} days`, ""], Buy(null, f.sprinklers[n], stop(f.sprinklers[n]), () => again(A.sprinkler(key, n))))),
      ...f.crops.map((c) => line(c.id, [c.en, c.es], [`Seed ${c.seed}, ready in ${days(c.days)[0]}, gives ${c.yield}${c.regrow ? `, again every ${days(c.regrow)[0]}` : ""}`, ""], null))
    ].filter(Boolean));
    if (f.sprinkler > 1) box.prepend(el("p.dim", fish ? `One feeding lasts ${f.sprinkler} days here.` : `One watering lasts ${f.sprinkler} days here.`));
  }

  /* ---------- animals and companions ---------- */
  const food = (d, max = 7, low = 1) => el("span.li-days", { class: d <= low ? "low" : "", role: "img", "aria-label": `Food for ${days(d)[0]}` }, Array.from({ length: Math.min(7, max) }, (_, i) => el("i", { class: i < d ? "on" : "" })));
  function pen(id, p, js) {
    const mineJobs = js.filter((j) => j.pen === id), j = mineJobs[0], kind = farm.species[id].animal === "egg" ? "chicken" : farm.species[id].animal, left = farm.days(p), hungry = p.animals.some((a) => a.hunger > 0);
    const eggs = id === "coop" ? ECO().coop.eggs.length : 0, names = p.animals.map((a) => a.name).join(", ");
    return el("div.li-pen", { "data-id": "pen:" + id }, el("button.home", { type: "button", "aria-label": `${nameOf(id)[0]}: names and more`, onclick: () => penSheet(id) }, Pic(p.animals.length ? kind : id), p.animals.length > 1 && el("span.chip.pop.n.num", `×${p.animals.length}`)),
      el("div.t", el("b", nameOf(id)[0]), !p.animals.length ? el("small", eggs ? `${eggs} ${eggs === 1 ? "egg" : "eggs"} to hatch: finish a lesson` : "No animals yet") : hungry ? el("small.bad", `${p.animals.length > 1 ? "They are" : names + " is"} hungry`) : el("small", names), p.animals.length > 0 && food(left, p.limit)),
      j ? Button(j.kind === "collect" ? `Collect ${j.n}` : j.kind === "buyfeed" ? "Buy feed" : "Feed", () => run(j, root.querySelector(`[data-id="pen:${id}"] .home`)), { kind: j.kind === "collect" ? "pop" : "soft", small: true, end: j.cost ? Carrots(j.cost) : null }) : !p.animals.length && !eggs ? Button("Shop", () => app.go("shop", { cat: "farm" }), { kind: "soft", small: true }) : null);
  }
  function penSheet(id) {
    const p = ECO().farm.pens[id], box = el("div.rows"), d = Sheet(box, { title: nameOf(id)[0], sub: p.animals.length ? "Tap a name to change it" : null });
    for (const a of p.animals) {
      const i = el("input.input", { value: a.name, maxlength: 22, "aria-label": "Name", onchange: () => { const r = A.renameAnimal(id, a.id, i.value); if (r.ok) draw(); else i.value = a.name; } });
      box.append(el("div.li-offer", Pic(farm.species[id].animal === "egg" ? "chicken" : farm.species[id].animal), i, a.born && el("small.dim", dayName(a.born, today())[0])));
    }
    const babe = farm.species[id].animal, one = (iid, sub, penId) => { const it = item(iid), stop = A.blocked(iid); return el("div.li-offer", Pic(iid), el("div.t", el("b", it.en), el("small", sub)), Buy(null, it.price, stop, () => { const r = A.buy(iid, penId); if (r.ok) { d.close(); done(r, root.querySelector(`[data-id="pen:${id}"] .home`)); } else app.toast(T(r.why)); })); };
    box.append(one(babe, `${p.animals.length} of ${item(babe).max} here`));
    for (const [iid, n] of [["feeder", 3], ["silo", 7]]) if (p.limit < n) box.append(one(iid, `Holds ${n} days of food`, id));
  }
  function animals(js) {
    const e = ECO(), pens = Object.entries(e.farm.pens);
    if (!pens.length) return null;
    const it = item("feed"), stop = A.blocked("feed");
    return el("section", Head(["Animals", "Animales"], el("span.li-price", el("span.small.dim", `Feed: ${e.farm.feed}`), Buy(null, it.price, stop, (ev) => done(A.buyFeed(), ev.currentTarget), { "aria-label": `Buy a feed bag, ${it.portions} portions, ${money(it.price)}` }))), el("div.li-pens", pens.map(([id, p]) => pen(id, p, js))));
  }
  function friends(js) {
    const ms = js.filter((j) => j.kind === "meal"); if (!ms.length) return null;
    return el("section", Head(["Companions", "Compañeros"], Button("Bowls", () => app.go("pets"), { kind: "quiet", small: true })), el("div.li-pens", ms.map((j) => el("div.li-pen", { "data-id": j.id }, el("div.home", Pic(j.art)), el("div.t", el("b", L(j.name)), el(j.urgent ? "small.bad" : "small", j.urgent ? "Very hungry" : "Hasn't eaten today")), Button("Feed", () => run(j, root.querySelector(`[data-id="${j.id}"] .home`)), { kind: "soft", small: true, end: Carrots(j.cost) })))));
  }

  /* ---------- fields you don't have yet ---------- */
  function offers(have) {
    const locked = crops.farms().filter((f) => !f.unlocked).sort((a, b) => a.price - b.price); if (!locked.length) return null;
    const w = wishId(), first = locked.filter((f) => "farm_" + f.key === w).concat(locked.filter((f) => "farm_" + f.key !== w)), list = showAll ? first : first.slice(0, have ? 1 : 2), e = ECO();
    return el("section.li-all", Head(have ? ["Another field", "Otro campo"] : ["Your first field", "Tu primer campo"], locked.length > list.length ? Button(`See all ${locked.length}`, () => { showAll = true; draw(); }, { kind: "quiet", small: true }) : null, have ? null : ["Plant today, pick in two days, keep what grows.", "Siembra hoy, cosecha en dos días."]),
      el("div.li-more", list.map((f) => el("div.li-offer", { "data-id": "field:" + f.key }, Pic("farm_" + f.key), el("div.t", el("b", L(farmName(f.key))), el("small", `${f.crops.map((c) => c.en).join(", ")}. ${farmDefPlots(f.key)} plots`)),
        Buy(null, f.price, jobs.locked() ? { why: ["Closed until your taxes are paid", ""] } : e.carrots < f.price ? { why: [`Need ${f.price - e.carrots} more`, ""] } : null, (ev) => { const r = A.openField(f.key); done(r, ev.currentTarget); root.querySelector(`[data-farm="${f.key}"]`)?.scrollIntoView({ block: "center", behavior: app.calm() ? "auto" : "smooth" }); })))));
  }
  const farmDefPlots = (key) => crops.core.farmDef(key).plots;

  function draw() {
    const js = R.list(ECO(), today(), { seed: A.seedFor }), all = crops.farms().filter((f) => f.unlocked);
    page.fill(friends(js), animals(js), all.map(field), offers(all.length));
    drawNext();
  }
  draw();
  if (params.farm) root.querySelector(`[data-farm="${params.farm}"]`)?.scrollIntoView({ block: "center" });
  ctx.on("day", draw); ctx.on("state", draw); ctx.on("eco:ready", draw);
}
