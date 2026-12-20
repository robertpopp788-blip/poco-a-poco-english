// Loaded after the island catalog, before donations can award items.
// A separate category keeps these one-off trophies out of the shop tabs.
(() => {
  const items = window.ISLAND_CATALOG.items;
  const rewards = [
    ["bug_case", "Bug display case", "Vitrina de insectos", .64],
    ["shell_lamp", "Seashell lamp", "Lámpara de conchas", .49],
    ["fossil_bust", "Dinosaur skull bust", "Busto de cráneo de dinosaurio", .55],
    ["fish_tank", "Little aquarium", "Acuario chiquito", .74],
    ["ship_wheel", "Ship's wheel", "Timón de barco", .68],
    ["museum_bench", "Museum bench", "Banca de museo", .97],
    ["owl_statue", "Owl statue", "Estatua de búho", .56]
  ];
  for (const [key, en, es, r] of rewards) {
    const id = "life_" + key;
    if (items.some(item => item.id === id)) continue;
    const item = {id, en, es, r, cat:"museum", anim:"museum", max:1};
    if (key === "museum_bench") Object.assign(item, {use:"sit", seat:.49});
    items.push(item);
  }
})();
