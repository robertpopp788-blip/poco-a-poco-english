/* What happens when you use a thing you put out: a line of your own, a wish at the fountain, the day's letter, a short story, the night sky.
   The words are the old game's. use(id) -> a pair to say, or null when it opened something. */
import { app, el, Button, L, T, put, words } from "./kit.js";
import { Sheet } from "../ui/index.js";
import { today } from "./eco.js";

const SAY = {
  bench: ["Room for two!", "¡Cabemos los dos!"],
  picnic: ["I packed a snack for us.", "Traje algo para compartir."],
  umbrella: ["A little shade, just for us.", "Un poco de sombrita para los dos."],
  campfire: ["Just a little more golden…", "Que se dore un poquito más…"],
  hammock: ["Five more minutes…", "Cinco minutitos más…"],
  swing: ["My toes can touch the clouds!", "¡Con los pies alcanzo las nubes!"],
  slide: ["Ready, set, go!", "¡En sus marcas, listos, fuera!"],
  trampoline: ["Boing! One more bounce!", "¡Otro brinco más!"],
  hottub: ["So warm and bubbly!", "¡Qué calientito! ¡Cuántas burbujas!"],
  kite: ["Catch the breeze!", "¡A volar con el viento!"],
  banner: ["A little fiesta in the wind.", "Una fiestita en el viento."],
  pond: ["Hello, little frog!", "¡Hola, ranita!"],
  easel: ["A fresh coat of paint!", "¡Una nueva pintura!"],
  windmill: ["The breeze is picking up!", "¡Ya sopla más fuerte!"],
  cherry: ["A shower of blossoms!", "¡Lluvia de flores!"],
  carrots: ["Look at those leafy tops!", "¡Mira esas hojitas!"],
  sunflower: ["A visitor for the sunflower!", "¡Una visita para el girasol!"],
  flowerbed: ["Fresh flowers!", "¡Flores frescas!"],
  table: ["Careful, it’s hot!", "¡Cuidado, está caliente!"],
  plantpot: ["A drink for my fern.", "Agüita para mi helecho."],
  aquarium: ["Hello down there!", "¡Hola, pececitos!"],
  toybox: ["Catch!", "¡Atrápala!"],
  rug: ["Dance break!", "¡A bailar!"], pondrug: ["Dance break!", "¡A bailar!"],
  memorial: ["A quiet moment to remember.", "Un momento para recordar."]
};
const WISHES = [
  ["I wish for a sky full of stars.", "Ojalá el cielo se llene de estrellas."],
  ["I wish for a visit from a friend.", "Ojalá venga a verme una amistad."],
  ["I wish for rain for every little seed.", "Ojalá llueva para todas las semillitas."]
];
const LETTERS = [
  ["The baker", "La panadera", "I baked a loaf shaped like our island. The dock was the crispiest bit!", "Hice un pan con la forma de nuestra isla. ¡El muelle quedó bien crujiente!"],
  ["The gardener", "El jardinero", "A sunflower came up where I dropped my lunch. I think the birds planted it.", "Brotó un girasol donde se me cayó el almuerzo. Creo que lo sembraron los pájaros."],
  ["The lighthouse keeper", "La farera", "Count the stars through your telescope tonight. I always lose count at the little bear.", "Cuenta las estrellas con tu telescopio esta noche. Siempre pierdo la cuenta en la Osa Menor."],
  ["The painter", "La pintora", "I mixed peach and a little purple and caught yesterday’s sunset in a jar.", "Mezclé durazno con un poquito de morado y guardé el atardecer de ayer en un frasco."],
  ["The ferryman", "El barquero", "A turtle swam beside my boat all morning. We raced home. The turtle won!", "Una tortuga nadó junto a mi lancha toda la mañana. Echamos una carrera de regreso. ¡Ganó la tortuga!"],
  ["The pianist", "El pianista", "Try playing a tune for the frogs. They always sing the last note.", "Tócales una canción a las ranas. Siempre cantan la última nota."],
  ["The florist", "La florista", "A gust shook the blossom tree today. For a moment, it snowed pink petals!", "Hoy el viento sacudió el cerezo. ¡Por un ratito nevó con pétalos rosas!"]
]; // who [en, es], what [en, es]
const STORIES = [
  [["The borrowed moon", "La luna prestada"], ["A frog kept the moon in a bucket. At dawn he tipped it back into the pond so the stars could find it tonight.", "Una rana guardó la luna en una cubeta. Al amanecer la devolvió al estanque para que las estrellas la encontraran esta noche."]],
  [["A letter to the sea", "Una carta al mar"], ["A fox wrote a letter in the sand. The tide took it away and left a shell. Inside was the sound of an answer.", "Un zorrito escribió una carta en la arena. La marea se la llevó y dejó una concha. Adentro se escuchaba la respuesta."]],
  [["The last seed", "La última semilla"], ["A bird planted her last seed next to the bakery. By summer the sunflower was tall enough to peek at the bread.", "Una pajarita sembró su última semilla junto a la panadería. En verano el girasol ya era tan alto que podía asomarse a ver el pan."]],
  [["Pocket lighthouse", "Faro de bolsillo"], ["A tiny lantern lit up a paper boat. For one whole evening, even the smallest puddle had a lighthouse.", "Una linterna iluminó un barquito de papel. Por una noche, hasta el charco más pequeño tuvo un faro."]]
];
let wish = 0, page = 0;
const nth = (n) => [...today()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % n; // the same all day
/* A text to read: Spanish first on the Spanish side, with the English under it; the other way round on the English side. */
const read = ([en, es]) => (app.side === "es" ? [el("p.lead", { lang: "es" }, es), el("p.dim", en)] : [el("p.lead", en), app.side === "en" && el("p.dim", { lang: "es" }, es)]).filter(Boolean);

function letter() {
  const [en, es, a, b] = LETTERS[nth(LETTERS.length)];
  Sheet(el("div.li-item.li-read", ...read([a, b])), { title: L(app.side === "es" ? [es, es] : [en, es]), sub: L(["Today's letter", "La carta de hoy"]), width: 460 });
}
function story() {
  const box = el("div.li-item.li-read"), s = Sheet(box, { title: L(["A short story", "Un cuento corto"]), width: 460 });
  const draw = () => { const [name, text] = STORIES[page % STORIES.length]; put(box, el("h2.title", app.side === "es" ? name[1] : name[0]), ...read(text), Button(T(["Another story", "Otro cuento"]), () => { page++; draw(); }, { kind: "soft", wide: true }), Button(T(["Close", "Cerrar"]), () => s.close(), { kind: "quiet", wide: true })); };
  draw();
}
/* The television: four programmes that go round, one drawn picture each. */
const S = (d) => `<svg viewBox="0 0 300 190" aria-hidden="true">${d}</svg>`, dots = (l, r, c) => l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");
const SHOWS = [
  [["Harbor news", "Noticias del puerto"], ["The ferry is carrying a whole garden of flowers today.", "Hoy el ferry lleva todo un jardín de flores."],
    S(`<rect width="300" height="190" fill="#96ddeb"/><circle cx="246" cy="42" r="20" fill="#ffd45c"/><path d="M62 112h176l-24 40H88z" fill="#e5533d"/><path d="M96 112V88h96v24z" fill="#fff8ec"/>${dots([[108, 82], [126, 76], [144, 82], [162, 75], [180, 82]], 11, "#f2719d")}${dots([[117, 86], [153, 86], [171, 86]], 8, "#ffb72e")}<path d="M0 146q25-12 50 0t50 0 50 0 50 0 50 0 50 0v44H0z" fill="#2f8fc0"/>`)],
  [["Moon patrol", "Patrulla lunar"], ["A little whale sings the moon to sleep.", "Una ballenita le canta a la luna para que se duerma."],
    S(`<rect width="300" height="190" fill="#322b68"/>${dots([[40, 40], [92, 22], [150, 52], [270, 84], [24, 96]], 3, "#fff3c4")}<circle cx="226" cy="56" r="27" fill="#ffe9a8"/><path d="M216 54q5 6 10 0M232 54q5 6 10 0M222 66q7 6 14 0" fill="none" stroke="#a8843c" stroke-width="3" stroke-linecap="round"/><path d="M62 134q10-46 66-46t66 40l26-22q4 22-16 40-30 22-76 22t-66-34z" fill="#6fa8dc"/><path d="M74 146q46 22 108 6-24 16-54 16t-54-22z" fill="#dcecf9"/><circle cx="96" cy="126" r="5" fill="#26204f"/><path d="M0 164q25-10 50 0t50 0 50 0 50 0 50 0 50 0v26H0z" fill="#1f1a4a"/>`)],
  [["The slow race", "La carrera lenta"], ["Two turtles, day three. The one in front stopped to smell a flower.", "Dos tortugas, tercer día. La que iba ganando se paró a oler una flor."],
    S(`<rect width="300" height="190" fill="#bfe8c4"/><rect y="118" width="300" height="72" fill="#e8c37a"/><path d="M0 154h300" stroke="#fff8ec" stroke-width="4" stroke-dasharray="18 14"/><path d="M262 96v60" stroke="#8a5630" stroke-width="5"/><path d="M262 96h34v22h-34z" fill="#e5533d"/>${[[84, 128, "#4f9a5a"], [176, 168, "#2f8f86"]].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle cx="36" cy="-6" r="10" fill="#9fcf7a"/><circle cx="40" cy="-8" r="2.4" fill="#2a2140"/><path d="M-20 6h12M10 6h12" stroke="#9fcf7a" stroke-width="9" stroke-linecap="round"/><path d="M-30 4a30 26 0 0 1 60 0z" fill="${c}"/><path d="M-12-2l12-12 12 12" fill="none" stroke="#fff8ec" stroke-width="3" opacity=".6"/></g>`).join("")}<path d="M226 176v-20" stroke="#4f9a5a" stroke-width="4"/>${dots([[226, 146], [218, 152], [234, 152]], 6, "#f2719d")}`)],
  [["Island weather", "El clima de la isla"], ["Sunny, with a small cloud that says it’s sorry.", "Soleado, con una nubecita que pide disculpas."],
    S(`<rect width="300" height="190" fill="#8fd3f0"/><circle cx="104" cy="72" r="34" fill="#ffd45c"/><path d="M70 150q80-54 170 0z" fill="#6fbf73"/><path d="M0 150h300v40H0z" fill="#2f8fc0"/><g fill="#fff"><circle cx="186" cy="86" r="20"/><circle cx="212" cy="76" r="26"/><circle cx="238" cy="88" r="19"/><rect x="180" y="86" width="64" height="21" rx="10"/></g><path d="M202 84q4-5 8 0M218 84q4-5 8 0M208 96q6-5 12 0" fill="none" stroke="#4a5f8a" stroke-width="3" stroke-linecap="round"/>`)]
];
let channel = 0;
export function tv() {
  const box = el("div.li-item.li-tv"), s = Sheet(box, { title: L(["Television", "La tele"]), width: 460 });
  const draw = () => { const [name, text, art] = SHOWS[channel % SHOWS.length]; put(box, el("div.li-screen", { html: art }), el("h2.title", app.side === "es" ? name[1] : name[0]), ...read(text), Button(T(["Next show", "Otro programa"]), () => { channel++; draw(); }, { kind: "soft", wide: true }), Button(T(["Turn it off", "Apagarla"]), () => s.close(), { kind: "quiet", wide: true })); };
  draw();
}
/* The drawing desk: paper, five pencils and an eraser. The drawing lies there until the game is closed. */
const INKS = [["Pink", "Rosa", "#c2185b"], ["Blue", "Azul", "#1f5fae"], ["Green", "Verde", "#2f7d4f"], ["Orange", "Naranja", "#d9691e"], ["Purple", "Morado", "#6a3fa0"]], sheet = []; // sheet: [{ ink, points: [[x, y], …] }]
let ink = 0;
function sketch() {
  const W = 640, H = 480, cv = el("canvas", { width: W, height: H, role: "img", "aria-label": L(["Your drawing", "Tu dibujo"]) }), g = cv.getContext("2d"), pens = el("div.li-pens", { role: "group", "aria-label": L(["Pencils", "Lápices"]) });
  const line = (s) => { g.strokeStyle = g.fillStyle = INKS[s.ink][2]; g.lineWidth = 9; g.lineCap = g.lineJoin = "round"; g.beginPath(); const [a, ...l] = s.points; if (!l.length) { g.arc(a[0], a[1], 4.5, 0, 7); return g.fill(); } g.moveTo(...a); l.forEach((p, i) => (l[i + 1] ? g.quadraticCurveTo(p[0], p[1], (p[0] + l[i + 1][0]) / 2, (p[1] + l[i + 1][1]) / 2) : g.lineTo(...p))); g.stroke(); };
  const draw = () => { g.clearRect(0, 0, W, H); sheet.forEach(line); undo.disabled = clear.disabled = !sheet.length; };
  const at = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H)]; };
  const undo = Button(T(["Undo", "Deshacer"]), () => { sheet.pop(); draw(); }, { kind: "soft" }), clear = Button(T(["New sheet", "Otra hoja"]), () => { sheet.length = 0; draw(); }, { kind: "soft" });
  let now = null;
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); sheet.push(now = { ink, points: [at(e)] }); draw(); });
  cv.addEventListener("pointermove", (e) => { if (!now) return; for (const x of e.getCoalescedEvents?.() || [e]) now.points.push(at(x)); draw(); });
  for (const e of ["pointerup", "pointercancel"]) cv.addEventListener(e, () => { now = null; });
  const pick = () => put(pens, ...INKS.map(([en, es, c], i) => el("button", { type: "button", "aria-label": L([en, es]), "aria-pressed": String(i === ink), style: { "--ink": c }, onclick: () => { ink = i; pick(); } }, el("i"))));
  pick(); const s = Sheet(el("div.li-item.li-draw", cv, pens, el("div.row2", undo, clear), Button(T(["Done", "Listo"]), () => s.close(), { kind: "main", wide: true })), { title: L(["Drawing desk", "Escritorio de dibujo"]), width: 460 }); draw();
}
/* Seven stars and a crescent moon by night, the hills beyond the sea by day. Tap to look closer. */
function sky() {
  const h = new Date().getHours(), now = app.life.world.state().time, night = now ? now.isNight : h >= 19 || h < 6, stars = [[62, 70], [96, 58], [128, 74], [158, 92], [150, 126], [196, 134], [204, 100]];
  const pic = night ? `<rect width="280" height="280" class="n"/><path class="m" d="M214 34a34 34 0 1 0 26 56 28 28 0 0 1-26-56z"/><path class="l" d="M${stars.map((s) => s.join(" ")).join("L")}"/>${stars.map(([x, y]) => `<circle class="s" cx="${x}" cy="${y}" r="4.5"/>`).join("")}`
    : `<rect width="280" height="280" class="d"/><circle class="m" cx="206" cy="66" r="24"/><path class="h2" d="M0 190q60-70 130-30t150-40v160H0z"/><path class="h1" d="M0 216q80-40 160-10t120-10v84H0z"/>`;
  const b = el("button.li-scope", { type: "button", "aria-label": L(["Look closer", "Acercar"]), html: `<svg viewBox="0 0 280 280" aria-hidden="true">${pic}</svg>`, onclick: () => b.classList.toggle("near") });
  Sheet(el("div.li-item", b, el("p.c", words(T(night ? ["Seven stars and a crescent moon", "Siete estrellas y una luna creciente"] : ["Beyond the hills", "Más allá de las colinas"])))), { title: L(["Telescope", "Telescopio"]), width: 460 });
}
export function use(id) {
  if (id === "mailbox") return letter(), null;
  if (id === "bookshelf") return story(), null;
  if (id === "telescope") return sky(), null;
  if (id === "desk") return sketch(), null;
  if (id === "clock") { const d = new Date(), h = d.getHours() % 12 || 12, m = d.getMinutes(); return [`Ding dong! It’s ${h}:${String(m).padStart(2, "0")}.`, `¡Din don! ${h === 1 ? "Es la" : "Son las"} ${h}:${String(m).padStart(2, "0")}.`]; }
  if (id === "fountain") return WISHES[wish++ % WISHES.length];
  return SAY[id] || null;
}
