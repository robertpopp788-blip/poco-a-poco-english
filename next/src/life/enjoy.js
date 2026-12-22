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
  if (id === "fountain") return WISHES[wish++ % WISHES.length];
  return SAY[id] || null;
}
