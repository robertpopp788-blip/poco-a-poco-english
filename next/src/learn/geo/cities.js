/* What a wrong capital really is ("Lagos was the capital until 1991."), and hearing the capitals. No DOM.

     cityNote(text, c)       -> { text, free } or null.   c: the place that is asked.   free: a fair answer, so no try is lost
     capHeard(text, c, R)    -> { end, wrong: [names] }, as presHeard in data.js */
import { REGIONS, mentions, earHit } from "./data.js";
import { checkTyped, deaccent, flat, normT } from "../boards/text.js";

/* Big cities people answer with. "City|other spelling: what to say"; with nothing to say it is just a big city there. */
const BIG = {
  Alabama: "Birmingham;Mobile", Alaska: "Anchorage;Fairbanks", Arizona: "Tucson", California: "Los Angeles|LA;San Francisco;San Diego;San Jose", Colorado: "Colorado Springs", Connecticut: "New Haven;Bridgeport", Delaware: "Wilmington",
  Florida: "Miami;Orlando;Tampa;Jacksonville", Georgia: "Savannah", Hawaii: "Hilo", Illinois: "Chicago", Indiana: "Fort Wayne", Iowa: "Cedar Rapids", Kansas: "Wichita;Kansas City", Kentucky: "Louisville;Lexington", Louisiana: "New Orleans",
  Maine: "Portland", Maryland: "Baltimore", Massachusetts: "Worcester", Michigan: "Detroit;Grand Rapids", Minnesota: "Minneapolis", Missouri: "Saint Louis|St Louis;Kansas City", Montana: "Billings", Nebraska: "Omaha", Nevada: "Las Vegas|Vegas;Reno",
  "New Hampshire": "Manchester", "New Jersey": "Newark;Jersey City", "New Mexico": "Albuquerque", "New York": "New York City|New York|NYC;Buffalo", "North Carolina": "Charlotte", "North Dakota": "Fargo", Ohio: "Cleveland;Cincinnati", Oklahoma: "Tulsa",
  Oregon: "Portland;Eugene", Pennsylvania: "Philadelphia|Philly;Pittsburgh", "South Carolina": "Charleston;Greenville", "South Dakota": "Sioux Falls;Rapid City", Tennessee: "Memphis;Knoxville", Texas: "Houston;Dallas;San Antonio;El Paso", Utah: "Provo",
  Vermont: "Burlington", Virginia: "Virginia Beach;Norfolk", Washington: "Seattle;Spokane;Tacoma", "West Virginia": "Huntington", Wisconsin: "Milwaukee", Wyoming: "Casper",
  Belgium: "Antwerp", Croatia: "Split;Dubrovnik", Denmark: "Aarhus", Estonia: "Tartu", Finland: "Tampere", France: "Marseille;Lyon;Nice", Germany: "Munich;Hamburg;Frankfurt;Cologne", Greece: "Thessaloniki", Ireland: "Cork;Galway", Italy: "Milan;Naples;Venice;Florence;Turin",
  Lithuania: "Kaunas", Netherlands: "Rotterdam;The Hague|Hague: The government sits in The Hague, but it isn't the capital.", Norway: "Bergen", Poland: "Krakow|Cracow;Gdansk", Portugal: "Porto", Russia: "Saint Petersburg|St Petersburg", Spain: "Barcelona;Seville;Valencia", Sweden: "Gothenburg;Malmo",
  Switzerland: "Zurich;Geneva;Basel", Ukraine: "Odesa|Odessa;Kharkiv;Lviv", "United Kingdom": "Manchester;Birmingham;Liverpool;Edinburgh: Edinburgh is the capital of Scotland.;Cardiff: Cardiff is the capital of Wales.;Belfast: Belfast is the capital of Northern Ireland.",
  Algeria: "Oran", Benin: "Cotonou: The government works in Cotonou, but it isn't the capital.", Burundi: "Bujumbura: Bujumbura was the capital until 2019.", Cameroon: "Douala", "Côte d'Ivoire": "Abidjan: Abidjan was the capital until 1983.", "DR Congo": "Lubumbashi", Egypt: "Alexandria;Giza;Luxor",
  "Equatorial Guinea": "Malabo:! Malabo was right for many years. The capital moved to Ciudad de la Paz in 2026.;Bata", Eswatini: "Manzini", Gambia: "Serekunda", Ghana: "Kumasi", Kenya: "Mombasa", Libya: "Benghazi", Malawi: "Blantyre", Morocco: "Casablanca;Marrakesh|Marrakech;Fez;Tangier", Mozambique: "Beira",
  Nigeria: "Lagos: Lagos was the capital until 1991.;Kano", "Republic of the Congo": "Pointe-Noire", Somalia: "Hargeisa", "South Africa": "Johannesburg;Durban;Cape Town:! South Africa has three capitals. Cape Town has the parliament. Which one has the president?;Bloemfontein:! South Africa has three capitals. Bloemfontein has the judges. Which one has the president?",
  Sudan: "Omdurman;Port Sudan", Tanzania: "Dar es Salaam;Arusha", Tunisia: "Sfax", Uganda: "Entebbe", Zambia: "Ndola", Zimbabwe: "Bulawayo"
};
const rows = (st) => (BIG[st] || "").split(";").filter(Boolean).map((r) => { const [names, note = ""] = r.split(/:(.*)/), all = names.split("|"); return { city: all[0], names: all, note: note.replace(/^!/, "").trim(), free: note[0] === "!" }; });
const places = () => Object.values(REGIONS).flatMap((R) => R.list), hit = (v, names) => /^(ok|close)$/.test(checkTyped(deaccent(v), names.map(deaccent)));

export function cityNote(v, c) {
  if (!flat(deaccent(v))) return null;
  const own = rows(c.st).find((x) => hit(v, x.names));
  if (own) return { text: own.note || `${own.city} is a big city there, but not the capital.`, free: own.free };
  if (hit(v, [c.st, c.name])) return { text: `${c.name} is the place. What's its capital?` };
  const all = places(), exact = (x) => x.alts.some((a) => flat(deaccent(a)) === flat(deaccent(v))), other = all.find(exact) || all.find((x) => hit(v, x.alts));
  if (other && other !== c) return { text: `${other.cap} is the capital of ${other.name}.` };
  const place = all.find((x) => hit(v, [x.st, x.name])); if (place) return { text: `${place.name} is a place, not its capital.` };
  for (const x of all) { const r = rows(x.st).find((y) => hit(v, y.names)); if (r) return { text: `${r.city} is a city in ${x.name}.` }; }
  return null;
}

/* What speech recognition tends to write instead. Only used for the capital being asked, never against you. */
const EAR = { "Des Moines": "the moin|demoine|da moin|de moines", Pierre: "peer|pier|pear", Boise: "boy see|boys he|boy z", Juneau: "juno|do you know|juneo", Cheyenne: "shy ann|cheyanne|shyanne|shian", Montpelier: "mont pelier|mount pillar|montpellier", Concord: "conquered|conquer", Helena: "helen a", Topeka: "to pick a", Olympia: "olympic", Dover: "do over", Raleigh: "rally|riley", Albany: "all bunny",
  Reykjavik: "reykavik|rick of ick|wreck a vic", Ljubljana: "lube liana|lub lana|lou bliana|liubliana|lub liana", Chisinau: "kishinev|keys now|chisel now|kishinau|kiss in now", Skopje: "scope ya|scopia|scopje|skopia", Vaduz: "va dos|va doots|faduts|vaduts", Podgorica: "pod gorica|podgoritza|pod go reeta", Tirana: "tyrana|to rana", Tallinn: "talent|tallin|talon", Kyiv: "keeve|kiev|keef|key iv|give", Bern: "burn|burned", Minsk: "means|mince", Riga: "rega|reega", Sofia: "sophia", Tunis: "tuna's|two nis|tunas", Rome: "roam", Prague: "prog|frog", Bucharest: "book a rest", Valletta: "valeta|val etta", Vilnius: "villainous|vilnus", "Andorra la Vella": "andorra la bella|and or a la vella",
  Yaoundé: "young day|ya under|yahoo day|yawn day|yaounde", Ouagadougou: "wagadugu|walk a doogoo|waga dugu|waga do go|wagadoogoo", "N'Djamena": "jamena|and jamena|in jamaica|end jamena|jam in a", Antananarivo: "antana narivo|anton a narrow|antenna narrow|tananarive", Nouakchott: "new ok shot|nwakshot|wack shot|new action|knock shot|nouak shot", Gaborone: "gabor own|gabarone|habarone|gab a roni", Gitega: "get a gun|kit ega|gitegah|get egg a", Lilongwe: "lee long way|lilong we|long way", Mbabane: "baba nay|umbabani|bob on|baba knee|m babane", Lomé: "low may|lomay|llama|lo may",
  Praia: "pry a|prayer|priya|pry ya|playa", Moroni: "maroney|macaroni|more oni", Dodoma: "do doma|the doma", Harare: "her ari|harari|her are a", Maputo: "map puto|ma puto", Windhoek: "wind hook|vin took|windhook|vint hook", Niamey: "knee amy|nee a may|niami|yamey", Accra: "a crowd|acura|a cra|akra", Conakry: "connor cree|conakri|con a cree", Bissau: "be sow|bee sow|bisou", "São Tomé": "sao tome|saint tome|south tome|sow tomey", Dakar: "the car|da car|decker|dockar", Khartoum: "cartoon|car tomb|cartoum", Bamako: "bam a co|bamaco", Asmara: "as mara|a smara", Juba: "jew bah|jubah", Kigali: "key golly|kigaly", "Porto-Novo": "port of novo|porta nova", "Ciudad de la Paz": "city of peace|la paz|sea of the la paz|ciudad la paz|oyala", Bangui: "bungee|bang gi|bon gi", Banjul: "ban jewel|banjo", Yamoussoukro: "yamasukro|yama sucro|yamma sue crow|yamoussou crow", Maseru: "ma siru|maseru", Kampala: "come palla", Lusaka: "lou saka", Rabat: "robot|ra bat", Mogadishu: "moga dishu", "Addis Ababa": "at is ababa|addis abba" };
const dicts = {};
const dict = (R) => (dicts[R.k] = dicts[R.k] || (() => { const exact = {}; R.list.forEach((c) => c.alts.forEach((a) => { exact[flat(deaccent(a))] = c.cap; })); return { exact, keys: Object.keys(exact) }; })());
export function capHeard(text, c, R) {
  const ws = normT(deaccent(text)).split(" ").filter(Boolean), m = mentions(ws, dict(R)), hit = m.find((x) => x.who === c.cap);
  if (hit) return { end: hit.end, wrong: [] };
  const e = earHit(ws, (EAR[c.cap] || "").split("|").filter(Boolean).map(flat), 5);
  return e ? { end: e, wrong: [] } : { end: 0, wrong: m.filter((x) => x.sure).map((x) => x.who) };
}
