# What island life saves

For merge.js: every saved field of this area, who writes it, and what two copies of it should become.

**Who** · **P** she did it (a press) · **D** the day did it (the missed days, `sync`, the same on every device) · **C** the crew did it on that day (also the same everywhere, from the same start) · **A** the app wrote it, on nobody's behalf (opening a page, looking).
Only **P** means "somebody did something here". D and C change with the calendar: they must not make a copy look touched.

**Together** · **one** never mixed: it comes with the island that goes on (goods and carrots would be there twice) · **later / more / less / both** may be taken from either copy, also when the other island goes on: it costs nothing, gives nothing away and only saves somebody from hunger or keeps a memory · **day** worked out again tomorrow, take any.

Rule of thumb: *goods, carrots and places: one. Meals, water and memories: the kinder of the two.*

## S.eco

| Field | Who | Together |
|---|---|---|
| `carrots`, `total` | P (pay, spend), C (wages, beds, replanting, the accountant) | one, plus what the other copy earned by learning (`owed`) |
| `inv[id]` things, produce, dishes, tools | P; C (farmhand, harvester, cook); D: `inv.memorial` | one |
| `inv.farm_*`, `inv.bunkhouse`, `inv.tavern`, `inv.egg` | mirrors of `crops.farms`, `jobs.house`, `jobs.tavern`, `coop.eggs.length` | must come from the same copy as those |
| `placed`, `indoor` `[{ uid, id, x, z, rot }]`, `wall`, `floor` | P | one |
| `wear.player`, `wear.pet` | P | one (or the later copy: it costs nothing, but only what `inv` has) |
| `land.size` | P | one (it was paid) |
| `fish[id]` how many were caught | P; C (fisher) | more, per fish: only a record, nothing is sold from it |
| `diary` `[{ id, date, en, es, pet? }]` | P (first meal of a day, first dish, first feeding); D (`memorial`, "In memory of …"); A (friends' stories) | both: the same `id + date + en` once, by date. "In memory of" only if that animal is gone in the island that goes on |
| `offshore.records[fish] { kg, date, night }` | P | more kg, per fish |
| `offshore.stars`, `offshore.released` | P | more |
| `offshore.date`, `offshore.trips` | P | the later date; same date: more (two a day) |
| `day { date, earned, runs, paid }` | A | as merge.js does it now |

### Companions: `pets`
| Field | Who | Together |
|---|---|---|
| `starter` | A (the side she began on) | one |
| `owned[].id` | P (adopting); D (gone after three days) | one. A companion alive in the other copy only because she fed it there: see `through` |
| `owned[].through` the last day that is paid for | **P only**: `feed`, a shared dish, a shop snack, a sea meal. The days never move it, except `excuse.js` (a fault of ours adds a day) | **later**, per companion. **This is "a meal"; it isn't in the projection yet.** Before the missed days are lived through on the merged copy, or a companion fed on the phone dies on the laptop |
| `owned[].lastMeal` | P, first meal of a day | later |
| `owned[].name`, `born` | P | the later copy |
| `active` | P; D (when that one is gone) | one |
| `stones` | D | one |

### Animals: `farm`, `coop`
| Field | Who | Together |
|---|---|---|
| `farm.date` | D | one, together with everything below: the days since are lived through again |
| `farm.feed` portions in the bag | P (`buyFeed`, `feed`, fish food, a dish for the animals); C (farmhand, gardener's fish) | one |
| `farm.pens[id].stock` what lies in the trough | P (`feed`); C; D eats from it | one. **Feeding = `stock` up, `hunger` 0, `feed` down** |
| `…animals[].hunger` 0 to 3 | P sets it to 0; D adds one a day | **less**, for the same animal (`id`, `name`) when both copies have the same `farm.date` |
| `…animals[]` who is there | P (buying, hatching: by a lesson); D (gone at 3) | one |
| `…animals[].name` | P (renaming) | the later copy |
| `…ready` eggs, wool, milk waiting | D adds, P or C takes | one |
| `…limit` 1, 3 or 7 days | P (feeder, silo); A (`gift7`) | one (it was paid) |
| `farm.next`, `farm.losses`, `farm.gift7` | D, A | one |
| `farm.collected[id]`, `farm.mission { date, count }` | P, C | one, or more: a count for goals |
| `farm.firstFed` | P | earlier |
| `coop.eggs [{ laid, color }]` | P (buying); a lesson hatches it | one |
| `coop.chickens`, `coop.counts` | A, copies of the pens for v90 | one, with the pens |

For the projection: feeding is `farm.pens[*].stock` or `hunger` or `farm.feed` changing by a press. All three also move by themselves, so a comparison alone can't tell who it was. In the remake `S.next.did` knows (its text is taken again after the days, `eco.js`); in a copy v90 saved last, compare them only when both copies have the same `farm.date`.

### Fields: `crops`
| Field | Who | Together |
|---|---|---|
| `crops.date` | D | one, with the plots |
| `farms[key]`, its `since`, `sprinkler`, how many `plots` | P | one (paid) |
| `plots[n].crop`, `planted` | P; C (harvester) | one |
| `plots[n].wet` watered until this day | P (`water`, planting); C (gardener) | **later**, for the same plant (`crop` and `planted` the same). **This is "watering"; not in the projection yet.** Fish: watering takes food from `farm.feed` |
| `plots[n].dry` 0 to 3, `dead` | D; P sets it to 0 | less; dead only when dead in both (same plant) |
| `plots[n].grown`, `mature` | D; a tree that is picked goes back | one. Never the larger one: a tree picked on one copy would be ripe again |
| `plots[n].trio`, `picked` | P, by planting | one |
| `harvested[crop]` | P, C | more: a count for goals and recipes |

### Kitchen: `kitchen`
| Field | Who | Together |
|---|---|---|
| `seen[id]`, `known[]` | P, by picking (also A: filled in from the bag when a page opens) | both. **Opening a page can change it: leave it out of the projection, or count only `cooked`** |
| `cooked[dish]` | P; C (cook) | more |
| `last { date, id }` | P, C | later |

### Crew: `jobs`
| Field | Who | Together |
|---|---|---|
| `jobs.date` | D | one |
| `workers[].pet`, `job`, `since` | P | one |
| `workers[].morale` | P (+12 a dish, +25 an evening out); D and C | one |
| `workers[].off` a free day | **P** | one. Not in the projection yet |
| `workers[].gift` the day of the last dish | **P** | later. Not in the projection yet |
| `workers[].last`, `today`, `paid` | C | one |
| `house` 0 to 3, `tavern` (the day it was bought) | P | one (paid). **`tavern` isn't in the projection itself, but `inv.tavern` is** |
| `outing { date, drink, heads, cost, crew, toast, lines }` | **P**: the evening out, once a day, costs carrots | one: it raised the morale there. **This is "the tavern"; compare `outing.date`** |
| `outings[]` the last ones | P | with `outing` |
| `night { date, inBed, fresh }` | C; P (hiring adds to `fresh`) | one |
| `reports[] { date, lines }` | C | one |
| `seen` the day the crew's report was last looked at | A | later |

### Taxes: `tax`
| Field | Who | Together |
|---|---|---|
| `week`, `mark` (what `total` was at the last bill) | D | one, with `total`: adding what the other copy earned to `total` puts it on the next bill, once. Right as it is |
| `bills[] { week, issued, due, base, … }` | D. `due` is three days after the day she was **seen**, so two devices can give the same week another due day | one; the same `week` once, the **later** `due` |
| `bills[].paid`, `by`, `fee` | P (`you`), C (`accountant`) | one: the carrots went from that island. Never "paid" from the copy that lost |

## S.life
| Field | Who | Together |
|---|---|---|
| `shops.day`, `shops.sold` | **A/D**: `day` moves and `sold` is emptied when a shop is looked at. Take both **out of the projection** | same day: more, per thing (what is sold out stays sold out); else the later day |
| `shops.visits[shop]`, `shops.last[shop]` | P, but only by walking in: once a day, gives a friend's discount | more / later. Out of the projection too: `inv` shows a real purchase |
| `collect.bag["beach:x"]` | P | one (it is given away from there) |
| `collect.found[key]` the first day | P | both, the earlier day |
| `collect.donated[key]` | P | fish and deep-sea fish: both, the earlier day (giving them away takes nothing). Beach and fossils: one, with the bag (a piece leaves it) |
| `collect.pieces[fossil][]` | P | one, with the bag |
| `collect.rewards[id]`, `collect.title` | A, from what was donated / P | both / the later copy |
| `collect-3d[island] { day, spots }` what was dug up today | P | the later day; same day: both |
| `events["…"]` the companion's birthday cake was seen | A | both |
| `social.album` photos | area 9 | both |

## S.next.life
| Field | Who | Together |
|---|---|---|
| `wish` what she picked to save for | P | the later copy |
| `goal` what was picked for her | A (with the next save, never by itself) | any |
| `seed[plot]` what grew there last | P | the later copy |
| `back` the card after days away | D | one. **Drop it when the islands were merged and the names on it are alive again** |
| `farewell.seen["pet:fox" or "id\|born"]` who was said goodbye to (a companion: the last day it was fed, an animal: the day) | P: watched to its end | **both**, the later one (`care.js`, `keepsakes`). Never emptied: it is what keeps the other device from showing it again |
| `farewell.wait[]` who still waits for it: `{ pet, through }` or `{ id, born, name, kind }` | D | one. Whoever is in `seen`, or alive after the merge, is left out when it is read (`farewell.js`) |
| `back.mourned` how many of the days away were said goodbye to: the card doesn't name them | D | with `back` |
| `seen` the last day the island was looked at | A | later |
| `filter`, `stars` how the bag and the cookbook are sorted | P | any |
| `faults[day] { load, show, rules, eaten }` | A | both: `eaten` if either has it |

## S.next.half (area 4, learn/boards/half.js)
| Field | Who | Together |
|---|---|---|
| `half[side][board] { id, x, params, hard, total, q, won, cells, packs, best, marks, slip, secs, at }` a board or map left half way | P | by `id`: the same one on both, the farther; two different ones, the later; six on a side at most, the newest. Two weeks |
| `half.done [id]` finished or started over, the last 60 | P | both: whatever is in here is over on every device, however far one went on with it |

It never makes anybody choose and holds no carrots: only the end of a board pays, by its name, once. `core/mend.js` throws out what is damaged or bigger than 20 KB, without putting it aside.
A copy that lacks a whole piece of `S.next` never had it (v90 from before the switch): it stays (`merge.js`).

Only on the device, never in the progress: `pocoapoco.care` `{ mark, days }`, what Today will say about the island the next days before the rules have loaded (`early.js`). It counts only for exactly the island it was worked out for.

## Goals: S.mission
merge.js does it right: per side, the newer day or week; `n` the larger, `done` and `got` from either.

## Three traps
1. Lived days first, then merge, is the wrong way round: merge two copies **before** `eco()` runs the days, and the kinder `through`, `hunger` and `wet` save whoever was cared for on either device.
2. If `through`, `hunger` or `wet` come from the other copy, the carrots and the feed for it were paid there and aren't taken here. That is a gift of a few carrots, and right: the other way somebody dies.
3. A companion or animal that is dead in one copy and alive in the other: the copy where it lives is the one she looked after. If both islands were touched and one has it alive, say so when she is asked ("Your kitten is here").
