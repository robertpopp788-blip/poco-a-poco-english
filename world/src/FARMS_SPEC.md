# Ten new farms (v73 plan)

Personal (home) island only, like the animal farm. All art original, no emojis. Carrots still come ONLY from learning: produce is never sold for carrots.

## The ten farms
| key | farm | crops / products | days to grow |
|---|---|---|---|
| garden | Vegetable garden | tomato, lettuce, pumpkin | 1-3 |
| orchard | Fruit orchard (trees) | apple, orange, mango | 3-5 |
| berries | Berry patch | strawberry, blueberry | 2 |
| flowers | Flower farm | sunflower, tulip, marigold (cempasuchil) | 2 |
| mushrooms | Mushroom logs (shady) | button, oyster, golden | 2-3 |
| pond | Fish pond | tilapia, koi, golden carp | 3-4 (fed with feed) |
| agave | Agave & cactus field | nopal, prickly pear (tuna), agave heart | 2-6 |
| milpa | Milpa | corn, beans, squash (plant all 3 = bonus) | 3 |
| greenhouse | Greenhouse | chile, tomatillo, herbs (cilantro) | 2 |
| cacao | Cacao & coffee grove | cacao pod, coffee cherry, vanilla | 4-6 |

## Rules (shared engine `crops-state.js`, `window.POCO_CROPS`, data in `ECO().crops`)
- Unlock a farm once with carrots (plot area + its building). Each farm has plots; more plots bought with carrots.
- Seeds/saplings/fry cost carrots. Water (or feed, for the pond) once a day. A crop not watered for 2 days wilts; 3 days dies (it leaves a withered plant to clear). Trees don't die, they just stop fruiting until watered.
- Ready crops wait to be harvested; harvest gives produce into the bag (`ECO().inv`).
- Days count by local date like farm-state.js (catch-up on missed days, no double counting, clamp a clock set ahead).
- Visitors see the farms (no names/state of private stuff), can't harvest.
- Sprinklers (3-day/7-day) like the animal feeders.

## What produce is for (kitchen.js, `window.POCO_KITCHEN`)
- Cooking in the house kitchen: recipes combine produce (+ eggs, milk, honey from the animal farm) into dishes, e.g. salsa, guacamole-style dip, tamales, pozole, hot chocolate, cafe de olla, fruit cup, pumpkin pie, mushroom soup, berry jam, flower bouquet. Names in English; on the English side bilingual (Mexican Spanish).
- Dishes feed companions and farm animals (a dish = some days of food, so it saves carrots), can be gifted to friends, and fill a cookbook/collection album.
- Missions can ask for harvests or dishes.

## Who builds what
- Astra: all 3D/2D design: the ten farm buildings/plot areas, every crop at each growth stage (seed, sprout, growing, ready, wilted), trees, pond fish, kitchen counter/stove for the house, produce and dish icons (art/items/*.png), placement on the home island, tap targets, watering/harvest animations. Models in build_items.py (or a new build script), node names `farm_<key>`, `crop_<crop>_<stage>`, `dish_<id>`, item ids = same names.
- Opus (crops): crops-state.js engine + crops_test.js, farm shop/plot/care pages in shop.js, app.js wiring through a guarded `CROPS()` like `FARM()`, catalog entries and prices, sync.
- Opus (kitchen): kitchen.js + kitchen_test.js (recipes, cooking, eating, gifting via send_gift allowlist in setup_friends.sql, cookbook album, missions hooks).
