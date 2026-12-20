import { rig } from "./companions.js";
import { awardPennant, cruiser } from "./charterArt.js";
import { charterScene } from "./charterScene.js";

const fare = 25,
  limit = 2;
const captainId = () => window.POCO_JOBS?.working?.().find((w) => w.job === "fisher")?.pet;
const clamp = (n) => Math.max(0, Math.min(1, n));

function catchOfDay(night) {
  const list = window.ISLAND_CATALOG.offshore,
    time = night ? "night" : "day";
  let pick = Math.random() * list.reduce((sum, f) => sum + f[time], 0);
  const species = list.find((f) => (pick -= f[time]) < 0) || list.at(-1);
  const kg = Math.round(species.min + (species.max - species.min) * Math.random() ** 1.4);
  return { species, kg, meals: kg >= 100 ? 3 : kg >= 40 ? 2 : 1, stars: ["marlin", "sail"].includes(species.shape) ? 3 : 1 };
}

export function deepSea({ el, world, api, eco, player, characters, extras, shade, pause, resume, reduce }) {
  const { two } = api;
  const date = () => api.today?.() || eco.day.date;
  const record = () => (eco.offshore ||= { records: {}, stars: 0 });
  const trips = () => (eco.offshore?.date === date() ? eco.offshore.trips : 0);
  const boat = cruiser(eco.offshore?.stars >= 3);
  boat.position.set(-0.97, -0.9, 18.68);
  boat.rotation.y = Math.PI;
  boat.userData.place = "charter";
  world.add(boat);
  let captain, view, state, elapsed, strikeAt, pointer, keyboard, latest;
  const panel = document.createElement("div");
  panel.className = "charter";
  panel.hidden = true;
  el.append(panel);
  const abort = new AbortController(),
    options = { signal: abort.signal };
  function isNight() {
    const hour = new Date().getHours();
    return api.timeOfDay?.().isNight ?? (hour < 6 || hour >= 18);
  }
  function resetInput() {
    pointer = null;
    keyboard = false;
  }
  function close() {
    resetInput();
    panel.hidden = true;
    panel.replaceChildren();
    el.classList.remove("charter-open");
    view?.dispose();
    view = state = null;
    resume();
  }
  function stop() {
    abort.abort();
    view?.dispose();
    boat.geometry.dispose();
    boat.material.dispose();
  }
  function button(action, text, style = "") {
    return `<button type="button" data-sea="${action}" class="${style}">${text}</button>`;
  }
  function open() {
    if (view) return;
    pause();
    const id = captainId();
    captain = id;
    const worker = id && rig(id, characters, extras);
    worker?.traverse(shade);
    state = { night: isNight(), progress: 0, tension: 0.23, run: false, cycle: 0 };
    view = charterScene({ boat, player: player.clone(), captain: worker, night: state.night, reduce });
    panel.hidden = false;
    el.classList.add("charter-open");
    phase("preview");
  }
  function phase(name) {
    resetInput();
    elapsed = 0;
    state.phase = panel.dataset.phase = name;
    const dock = button("dock", two("Back to dock", "Al muelle"), "light");
    const album = window.POCO_SHOP?.album ? button("album", two("Trophy wall", "Trofeos"), "light") : "";
    const head = state.night ? two("Night trip", "Pesca nocturna") : two("Day trip", "Pesca de día");
    const brand = `<div class="sea-brand"><small>${head}</small><strong>La Reina</strong></div>`;
    const box = (title, text, buttons = "") =>
      `<section class="sea-card"><h2>${title}</h2><p>${text}</p>${buttons}</section>`;
    const banner = (title, text) =>
      `<div class="sea-banner" role="status"><strong>${title}</strong><span>${text}</span></div>`;
    const f = state.species;
    if (name === "preview") {
      const type = window.POCO_PETS?.types.get(captain);
      const title = type ? two("Captain " + type.en, "Capitán " + type.es) : two("Deep-sea fishing", "Pesca de altura");
      let description,
        action = "";
      if (!captain) {
        description = two(
          "Closed. Hire a fisher in Jobs. Your captain needs a rod, food and today’s wage.",
          "Cerrado. Contrata un pescador en Trabajos. Necesita caña, comida y el sueldo de hoy."
        );
        if (window.POCO_JOBS?.page) action = button("jobs", two("Jobs", "Trabajos"));
      } else if (trips() >= limit) {
        description = two("Both trips used today. Come back tomorrow.", "Ya hiciste dos viajes. Vuelve mañana.");
      } else if (eco.carrots < fare) {
        description = two(
          "You need 25 carrots for fuel and crew.",
          "Necesitas 25 zanahorias para combustible y tripulación."
        );
      } else {
        const left = limit - trips();
        description = two(
          `Fuel and crew · ${left}/2 trips left today`,
          `Combustible y tripulación · ${left}/2 viajes disponibles`
        );
        action = button("board", two("Board for 25 carrots", "Embarcar por 25 zanahorias"));
      }
      panel.innerHTML = brand + box(title, description, action + `<div>${dock}${album}</div>`);
    } else if (name === "out" || name === "back") {
      panel.innerHTML =
        brand +
        banner(
          name === "out" ? two("Leaving port", "Rumbo al mar") : two("Homeward bound", "De vuelta a casa"),
          name === "out"
            ? two("Watch for feeding birds", "Busca aves pescando")
            : two("Returning to the dock", "Regresando al muelle")
        );
    } else if (name === "troll") {
      strikeAt = 2.8 + Math.random() * 3.4;
      panel.innerHTML =
        brand +
        banner(
          two("Lines out", "Líneas al agua"),
          two("Hold to reel. Let go when it runs.", "Mantén para recoger. Suelta cuando tire.")
        );
    } else if (name === "strike") {
      Object.assign(state, catchOfDay(state.night));
      view.hook(state.species);
      panel.innerHTML = banner(two("Fish on!", "¡Picó!"), two("Get ready to reel", "Prepárate para recoger"));
    } else if (name === "fight") {
      panel.innerHTML = `<div class="sea-meter"><div><b>${two("Line tension", "Tensión")}</b><span></span></div>
        <meter min="0" max="1" low=".06" high=".79" optimum=".46" aria-label="${two("Line tension", "Tensión")}"></meter>
        <div class="sea-track"><i></i></div>
        <div><b>${two("Catch", "Captura")}</b><output></output></div><progress max="1" value="0"></progress></div>
        <div class="sea-controls"><strong role="status"></strong>
        ${button("reel", two("Hold to reel", "Mantén para recoger"))}
        <small>${two("Hold or tap · Space on keyboard", "Mantén o toca · Barra espaciadora")}</small></div>`;
      state.ui = {
        hint: panel.querySelector("strong"),
        tension: panel.querySelector("meter"),
        needle: panel.querySelector("i"),
        percent: panel.querySelector("span"),
        progress: panel.querySelector("progress"),
        total: panel.querySelector("output"),
      };
    } else if (name === "lost") {
      panel.innerHTML =
        brand +
        box(
          state.tension >= 1 ? two("The line snapped", "Se rompió el hilo") : two("It got away", "Se escapó"),
          two("Reel on green and let go when it jumps.", "Recoge en verde y suelta cuando salte."),
          button("return", two("Return to port", "Volver al puerto"))
        );
    } else if (name === "land") {
      panel.innerHTML = banner(
        two("Alongside!", "¡Al costado!"),
        two("The captain takes the leader", "El capitán sujeta la línea")
      );
    } else if (name === "photo") {
      const log = record(),
        prev = log.records[f.id];
      latest = !prev || prev.kg < state.kg;
      if (latest) log.records[f.id] = { kg: state.kg, date: date(), night: state.night };
      eco.fish[f.id] = (eco.fish[f.id] || 0) + 1;
      api.save();
      const releaseText =
        state.stars === 1 ? two("Release +1 star", "Liberar +1 estrella") : two("Release +3 stars", "Liberar +3 estrellas");
      const keepText =
        state.meals === 1
          ? two("Keep · 1 meal", "Guardar · 1 ración")
          : two(`Keep · ${state.meals} meals`, `Guardar · ${state.meals} raciones`);
      const bonus = log.stars < 3 && log.stars + state.stars >= 3;
      panel.innerHTML = `<div class="sea-brand"><small>${latest ? two("Personal best", "Récord personal") : head}</small><strong>${two(f.en, f.es)} · ${state.kg} kg</strong></div>
        <section class="sea-card">${button("photo", two("Save photo", "Guardar foto"), "light")}
        <p>${bonus ? two("Release to earn the gold pennant", "Libera para ganar el banderín dorado") : two("Release for stars or keep for companion meals", "Libera para ganar estrellas o guarda para alimentar a tu compañero")}</p>
        <div>${button("release", releaseText)}${button("keep", keepText, "light")}</div></section>`;
    } else if (name === "release" || name === "keep") {
      const log = record(),
        released = name === "release";
      if (released) {
        log.stars += state.stars;
        if (log.stars >= 3) awardPennant(boat);
        log.released = (log.released || 0) + 1;
      } else eco.inv.sea_meal = (eco.inv.sea_meal || 0) + state.meals;
      api.save();
      panel.innerHTML = banner(
        released ? two("Free again", "Libre de nuevo") : two("Catch on board", "Captura a bordo"),
        released
          ? log.stars === 1
            ? two("1 release star", "1 estrella")
            : two(`${log.stars} release stars`, `${log.stars} estrellas`)
          : two("Meals saved in Album", "Raciones en el álbum")
      );
    }
  }
  function board() {
    // Repeat all checks at the paid action, including after a midnight rollover.
    if (!captain || captainId() !== captain || trips() >= limit || eco.carrots < fare || state.night !== isNight()) {
      close();
      open();
      return;
    }
    const n = trips(),
      log = record();
    log.trips = n + 1;
    log.date = date();
    eco.carrots -= fare;
    api.save();
    phase("out");
  }
  function photo() {
    const { renderer, w, h } = state;
    view.draw(renderer, w, h, state, elapsed, 0);
    const cv = renderer.domElement,
      print = document.createElement("canvas");
    print.width = cv.width;
    print.height = cv.height;
    const ctx = print.getContext("2d"),
      size = Math.round(Math.min(cv.width, cv.height) * 0.048);
    ctx.drawImage(cv, 0, 0);
    ctx.fillStyle = "#0a2949";
    ctx.fillRect(0, cv.height - size * 3, cv.width, size * 3);
    ctx.textAlign = "center";
    ctx.fillStyle = "white";
    ctx.font = "bold " + size + "px sans-serif";
    ctx.fillText(state.species.en + " · " + state.kg + " kg", cv.width / 2, cv.height - size * 1.72);
    ctx.font = size * 0.7 + "px sans-serif";
    ctx.fillStyle = "#ffdb80";
    ctx.fillText("La Reina · " + date(), cv.width / 2, cv.height - size * 0.62);
    const link = document.createElement("a");
    link.href = print.toDataURL("image/png");
    link.download = "la-reina-" + state.species.id + ".png";
    link.click();
  }
  panel.onclick = (e) => {
    const id = e.target.closest("button")?.dataset.sea;
    if (!id || !state) return;
    if (state.phase === "preview") {
      if (id === "board") board();
      else if (id === "dock") close();
      else if (id === "jobs") {
        close();
        window.POCO_JOBS.page();
      } else if (id === "album") {
        close();
        window.POCO_SHOP.album();
      }
    } else if (id === "return" && state.phase === "lost") phase("back");
    else if (state.phase === "photo") {
      if (id === "release" || id === "keep") phase(id);
      if (id === "photo") photo();
    }
  };
  panel.onpointerdown = (e) => {
    if (e.target.dataset.sea !== "reel" || pointer != null) return;
    e.preventDefault();
    pointer = e.pointerId;
    panel.setPointerCapture(pointer);
    state.tapUntil = elapsed + 0.17;
  };
  panel.onpointerup =
    panel.onpointercancel =
    panel.onlostpointercapture =
      (e) => {
        if (e.pointerId === pointer) pointer = null;
      };
  function key(e) {
    if (!view) return;
    if (e.code === "Escape" && state.phase === "preview") close();
    if (e.code !== "Space" || state?.phase !== "fight") return;
    e.preventDefault();
    keyboard = e.type === "keydown";
    if (keyboard && !e.repeat) state.tapUntil = elapsed + 0.13;
  }
  window.addEventListener("keydown", key, options);
  window.addEventListener("keyup", key, options);
  window.addEventListener("blur", resetInput, options);
  function fight(dt) {
    const s = state,
      ui = s.ui;
    s.held = keyboard || pointer != null || s.tapUntil > elapsed;
    s.cycle = (elapsed + 1.9) % 4.6;
    s.run = s.cycle < 1.9;
    const tension = s.held ? (s.run ? 0.81 : 0.095) : s.run ? -0.14 : -0.27;
    s.tension = Math.min(1, Math.max(0.08, s.tension + tension * dt));
    s.progress = clamp(s.progress + dt * (s.held && !s.run ? 0.148 : s.run ? -0.013 : -0.008));
    const hint = s.run
      ? two("Let go! It’s running", "¡Suelta! Está tirando")
      : s.tension > 0.76
        ? two("Ease off", "Afloja")
        : two("Reel now", "Recoge ahora");
    if (ui.hint.textContent !== hint) ui.hint.textContent = hint;
    panel.dataset.run = String(s.run || s.tension > 0.76);
    ui.tension.value = s.tension;
    ui.percent.textContent = Math.round(s.tension * 100) + "%";
    ui.needle.style.left = ui.percent.textContent;
    ui.progress.value = s.progress;
    ui.total.textContent = Math.round(s.progress * 100) + "%";
    if (s.tension >= 1 || elapsed > 45) phase("lost");
    else if (s.progress >= 1) phase("land");
  }
  function tick(renderer, w, h, seconds) {
    const dt = document.hidden ? 0 : Math.min(0.12, seconds);
    elapsed += dt;
    const { phase: name } = state;
    if (name === "out" && elapsed > (reduce ? 0.5 : 4)) phase("troll");
    else if (name === "troll" && elapsed > strikeAt) phase("strike");
    else if (name === "strike" && elapsed > 1.25) phase("fight");
    else if (name === "fight") fight(dt);
    else if (name === "land" && elapsed > 1.75) phase("photo");
    else if ((name === "keep" || name === "release") && elapsed > 1.9) phase("back");
    else if (name === "back" && elapsed > (reduce ? 0.5 : 4)) {
      close();
      return;
    }
    Object.assign(state, { renderer, w, h });
    view.draw(renderer, w, h, state, elapsed, dt);
  }
  return {
    boat,
    open,
    stop,
    tick,
    get view() { return view; },
    get active() {
      return !!view;
    },
  };
}
