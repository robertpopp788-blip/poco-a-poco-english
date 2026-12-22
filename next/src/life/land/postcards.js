/* The day's postcard at the Geography quay: a country, its capital and one true thing about it. In English only, like all of Geography. */
const CARDS = [
  ["jp", "Japan", "Tokyo", "Mount Fuji is our highest mountain."], ["br", "Brazil", "Brasília", "Most of the Amazon rainforest grows here."], ["ke", "Kenya", "Nairobi", "Lions live in a national park right beside the city."],
  ["is", "Iceland", "Reykjavik", "Hot water from under the ground warms our homes."], ["eg", "Egypt", "Cairo", "The Great Pyramid is about 4,500 years old."], ["nz", "New Zealand", "Wellington", "The kiwi is our national bird, and it can't fly."],
  ["pe", "Peru", "Lima", "Machu Picchu sits high in the Andes."], ["gr", "Greece", "Athens", "The first Olympic Games were held in Olympia."], ["in", "India", "New Delhi", "The Taj Mahal stands in the city of Agra."],
  ["ca", "Canada", "Ottawa", "We have the longest coastline in the world."], ["fr", "France", "Paris", "The Eiffel Tower opened in 1889."], ["mn", "Mongolia", "Ulaanbaatar", "Many families live in round tents called gers."],
  ["no", "Norway", "Oslo", "In the far north the sun doesn't set in midsummer."], ["ma", "Morocco", "Rabat", "The Atlas Mountains cross our country."], ["au", "Australia", "Canberra", "The Great Barrier Reef is the largest coral reef on Earth."],
  ["ar", "Argentina", "Buenos Aires", "Aconcagua is the highest mountain in the Americas."], ["nl", "Netherlands", "Amsterdam", "About a quarter of our land lies below sea level."], ["ch", "Switzerland", "Bern", "We have four national languages."],
  ["tz", "Tanzania", "Dodoma", "Kilimanjaro is the highest mountain in Africa."], ["np", "Nepal", "Kathmandu", "Ours is the only national flag that isn't a rectangle or a square."], ["cl", "Chile", "Santiago", "The Atacama is the driest desert outside the polar regions."],
  ["id", "Indonesia", "Jakarta", "We are made of more than 17,000 islands."], ["it", "Italy", "Rome", "The smallest country in the world lies inside our capital."], ["se", "Sweden", "Stockholm", "Our capital is built on fourteen islands."],
  ["za", "South Africa", "Pretoria", "We have three capital cities."], ["ec", "Ecuador", "Quito", "Our country is named after the equator."], ["fi", "Finland", "Helsinki", "We have more than 180,000 lakes."],
  ["mg", "Madagascar", "Antananarivo", "Wild lemurs live here and almost nowhere else."], ["pt", "Portugal", "Lisbon", "About half of the world's cork comes from our trees."], ["mx", "Mexico", "Mexico City", "Our capital was built where a lake used to be."], ["jm", "Jamaica", "Kingston", "Our flag has no red, white or blue in it."]
].map(([code, name, city, line]) => ({ code, name, city, line }));
/* A new one every day; every country once before any comes back. */
export const card = (day) => CARDS[Math.floor(Date.parse(day) / 86400000) % CARDS.length];
export { CARDS };
